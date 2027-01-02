import { expect, test, type Page } from '@playwright/test'
import {
  buildAppState,
  createWorkspaceDir,
  invokeValue,
  openAuthedCanvas,
  writeAppState,
} from './helpers'

async function seedSpace(page: Page, name: string): Promise<void> {
  const workspacePath = await createWorkspaceDir(name)
  await writeAppState(page.request, () =>
    buildAppState({
      workspacePath,
      spaces: [
        {
          id: 'space-1',
          name: 'Main',
          directoryPath: workspacePath,
          nodeIds: ['note-1'],
          rect: { x: 0, y: 0, width: 1200, height: 800 },
        },
      ],
      nodes: [
        {
          id: 'note-1',
          title: 'note',
          kind: 'note',
          position: { x: 40, y: 40 },
          width: 240,
          height: 180,
          text: 'anchor',
        },
      ],
    }),
  )
}

const noteTexts = (page: Page): Promise<string[]> =>
  page
    .locator('[data-testid="note-node-textarea"]')
    .evaluateAll(nodes => nodes.map(node => (node as HTMLTextAreaElement).value))

test.describe('Worker web canvas after a Worker restart', () => {
  test('catches up once the event stream is served again', async ({ page }) => {
    await seedSpace(page, 'sync-reconnect')
    // EventSource gives up for good on such an answer, as on a proxy's 502 during a restart.
    await page.route('**/events', route => route.fulfill({ status: 502, body: 'Bad gateway' }))
    await openAuthedCanvas(page)
    await expect.poll(() => noteTexts(page)).toContain('anchor')

    await page.unroute('**/events')
    await invokeValue(page.request, 'command', 'note.create', {
      spaceId: 'space-1',
      text: 'written while the stream was away',
      x: 520,
      y: 180,
    })
    await expect
      .poll(() => noteTexts(page), { timeout: 20_000 })
      .toContain('written while the stream was away')
    await expect(page.getByTestId('app-header-update')).toHaveCount(0)
  })

  test('asks for a new login while the old one is refused', async ({ page }) => {
    await seedSpace(page, 'sign-in-again')
    await page.route('**/events', route => route.fulfill({ status: 502, body: 'Bad gateway' }))
    await openAuthedCanvas(page)
    await expect.poll(() => noteTexts(page)).toContain('anchor')

    await page.route('**/invoke', route => route.fulfill({ status: 401, body: 'Sign in first.' }))
    await expect(page.getByTestId('app-header-update')).toHaveText('Sign in')

    // Another tab signed in: this one goes on without a reload.
    await page.unroute('**/invoke')
    await page.unroute('**/events')
    await expect(page.getByTestId('app-header-update')).toHaveCount(0, { timeout: 20_000 })
  })

  test('offers a reload when the Worker runs another build than the page', async ({ page }) => {
    await seedSpace(page, 'reload-to-update')
    await page.route('**/invoke', async route => {
      if (!route.request().postData()?.includes('"system.capabilities"')) {
        await route.continue()
        return
      }
      const response = await route.fetch()
      const envelope = await response.json()
      envelope.value.runtimeBuild.buildId = 'f'.repeat(64)
      await route.fulfill({ response, json: envelope })
    })
    await openAuthedCanvas(page)

    const reload = page.getByTestId('app-header-update')
    await expect(reload).toHaveText('Reload')

    await page.unroute('**/invoke')
    await Promise.all([page.waitForEvent('load'), reload.click()])
    await expect.poll(() => noteTexts(page)).toContain('anchor')
    await expect(reload).toHaveCount(0)
  })
})
