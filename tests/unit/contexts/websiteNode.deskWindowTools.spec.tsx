import React from 'react'
import { render, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WebsiteNode } from '@contexts/workspace/presentation/renderer/components/WebsiteNode'
import type { WebsiteNodeProps } from '@contexts/workspace/presentation/renderer/components/WebsiteNode.types'
import { resetDeskWindowsAvailabilityForTests } from '@contexts/workspace/presentation/renderer/components/WebsiteNode.deskWindow'
import { useWebsiteWindowStore } from '@contexts/workspace/presentation/renderer/store/useWebsiteWindowStore'

vi.mock('@xyflow/react', () => ({
  useStoreApi: () => ({ getState: () => ({ transform: [0, 0, 1] }), subscribe: () => () => {} }),
  useStore: (selector: (state: unknown) => unknown) => selector({ transform: [0, 0, 1] }),
}))

function props(): WebsiteNodeProps {
  return {
    nodeId: 'website-1',
    title: 'GitLab',
    url: 'https://repo.example/',
    pinned: false,
    sessionMode: 'shared',
    profileId: null,
    browserMode: 'native',
    browserDefaultMode: 'native',
    browserSearchEngine: 'google',
    isFullscreen: false,
    previousFrame: null,
    labelColor: null,
    position: { x: 0, y: 0 },
    width: 640,
    height: 480,
    onClose: vi.fn(),
    onResize: vi.fn(),
    onUrlCommit: vi.fn(),
    onPinnedChange: vi.fn(),
    onSessionChange: vi.fn(),
    onModeChange: vi.fn(),
    onFullscreenChange: vi.fn(),
  }
}

describe('WebsiteNode as a desk window', () => {
  beforeEach(() => {
    resetDeskWindowsAvailabilityForTests()
    window.opencoveApi = {} as never
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
  })

  afterEach(() => {
    useWebsiteWindowStore.getState().clearAll()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('leaves out its own address bar and navigation, the window has them', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) =>
        String(input).includes('/_gate/xpra/windows')
          ? new Response(JSON.stringify({ available: true }), { status: 200 })
          : new Response('{}', { status: 200 }),
      ),
    )
    const { container } = render(<WebsiteNode {...props()} />)
    await waitFor(() => expect(container.querySelector('.website-node__address-input')).toBeNull())
    expect(container.querySelector('.website-node__session')).toBeNull()
  })

  it('keeps them without the desk windows', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('not found', { status: 404 })),
    )
    const { container } = render(<WebsiteNode {...props()} />)
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(container.querySelector('.website-node__address-input')).not.toBeNull()
  })
})
