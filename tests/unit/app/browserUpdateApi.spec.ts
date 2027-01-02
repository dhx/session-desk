// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createBrowserUpdateApi } from '../../../src/app/renderer/browser/browserOpenCoveApi.update'
import { probeBrowserWorker } from '../../../src/app/renderer/browser/browserWorkerProbe'
import type { RuntimeBuildIdentity } from '../../../src/shared/contracts/runtimeBuild'

function build(id: string, overrides: Partial<RuntimeBuildIdentity> = {}): RuntimeBuildIdentity {
  return {
    schemaVersion: 1,
    buildId: id.repeat(64),
    appVersion: '1.0.0',
    channel: 'stable',
    protocolVersion: 2,
    ptyProtocolVersion: 1,
    launchContractVersion: 1,
    dataSchemaVersion: 1,
    ...overrides,
  }
}

describe('browser update API', () => {
  it('offers a reload while the Worker runs another build', async () => {
    let worker = build('b', { appVersion: '1.1.0' })
    const reload = vi.fn()
    const onState = vi.fn()
    const updates = createBrowserUpdateApi({
      pageBuild: build('a'),
      probeWorker: async () => ({ kind: 'reachable', build: worker }),
      reload,
    })
    updates.api.onState(onState)

    await updates.checkWorkerBuild()
    await updates.checkWorkerBuild()
    expect(onState).toHaveBeenCalledTimes(1)
    expect(await updates.api.configure()).toMatchObject({
      status: 'downloaded',
      currentVersion: '1.0.0',
      latestVersion: '1.1.0',
    })
    await updates.api.installUpdate()
    expect(reload).toHaveBeenCalledTimes(1)

    worker = build('a')
    await updates.checkWorkerBuild()
    expect(onState).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'unsupported' }))
  })

  it.each([
    ['the same build', build('a'), { kind: 'reachable' as const, build: build('a') }],
    ['an unreachable Worker', build('a'), { kind: 'unreachable' as const }],
    ['a Worker without a build', build('a'), { kind: 'reachable' as const, build: null }],
    [
      'a development page',
      build('a', { channel: 'dev' }),
      { kind: 'reachable' as const, build: build('b') },
    ],
    ['a page without a build', null, { kind: 'reachable' as const, build: build('b') }],
  ])('offers nothing for %s', async (_name, pageBuild, probe) => {
    const updates = createBrowserUpdateApi({ pageBuild, probeWorker: async () => probe })
    await updates.checkWorkerBuild()
    expect((await updates.api.getState()).status).toBe('unsupported')
  })
})

describe('browser worker probe', () => {
  afterEach(() => vi.unstubAllGlobals())

  const answer = (status: number, body: string) =>
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ status, text: async () => body })),
    )

  it('reads the build the Worker runs', async () => {
    answer(200, JSON.stringify({ ok: true, value: { runtimeBuild: build('c') } }))
    expect(await probeBrowserWorker()).toEqual({ kind: 'reachable', build: build('c') })
  })

  it('tells an ended login from a Worker that is away', async () => {
    answer(401, 'Sign in first.')
    expect(await probeBrowserWorker()).toEqual({ kind: 'signed_out' })
    answer(502, '<html>Bad gateway</html>')
    expect(await probeBrowserWorker()).toEqual({ kind: 'unreachable' })
  })
})
