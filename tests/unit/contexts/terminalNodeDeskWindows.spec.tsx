import React from 'react'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const documentState = vi.hoisted(() => ({ nodes: [] as unknown[] }))
vi.mock('../../../src/contexts/workspace/presentation/renderer/store/canvasStoreContext', () => ({
  useReadCanvasDocument: () => () => documentState,
}))

import {
  TerminalNodeDeskWindows,
  resolveFocusGroupNode,
  selectShownDeskWindows,
  selectWindowsToOpen,
} from '../../../src/contexts/workspace/presentation/renderer/components/terminalNode/TerminalNodeDeskWindows'
import {
  deskWindowNodeUrl,
  parseDeskWindowNodeUrl,
  resetDeskWindowsAvailabilityForTests,
} from '../../../src/contexts/workspace/presentation/renderer/components/WebsiteNode.deskWindow'

type AnyNode = Parameters<typeof resolveFocusGroupNode>[0][number]

function node(
  id: string,
  kind: string,
  x: number,
  y: number,
  w: number,
  h: number,
  url?: string,
): AnyNode {
  return {
    id,
    position: { x, y },
    data: { kind, width: w, height: h, website: url ? { url } : null },
  } as unknown as AnyNode
}

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('desk window node address', () => {
  it('round-trips window and terminal on the own origin only', () => {
    const url = deskWindowNodeUrl(4194307, 'term-1', 'https://desk.example')
    expect(url).toBe('https://desk.example/_xpra/window/4194307?terminal=term-1')
    expect(parseDeskWindowNodeUrl(url, 'https://desk.example')).toEqual({
      wid: 4194307,
      ownerNodeId: 'term-1',
    })
    expect(parseDeskWindowNodeUrl(url, 'https://other.example')).toBeNull()
    expect(
      parseDeskWindowNodeUrl('https://desk.example/_xpra/window/x', 'https://desk.example'),
    ).toBeNull()
    expect(parseDeskWindowNodeUrl('not a url', 'https://desk.example')).toBeNull()
  })
})

describe('terminal with its windows', () => {
  const origin = window.location.origin

  it('lists the nodes that show its windows and centres them together', () => {
    const nodes = [
      node('term-1', 'agent', 0, 0, 600, 400),
      node('w1', 'website', 620, -50, 500, 300, deskWindowNodeUrl(7, 'term-1', origin)),
      node('w2', 'website', 620, 300, 500, 300, deskWindowNodeUrl(8, 'term-2', origin)),
      node('w3', 'website', 0, 500, 500, 300, 'https://example.org/'),
    ]
    expect(selectShownDeskWindows({ nodes } as never, 'term-1')).toBe('7=w1')
    const group = resolveFocusGroupNode(nodes, 'term-1')
    expect(group?.position).toEqual({ x: 0, y: -50 })
    expect([group?.data.width, group?.data.height]).toEqual([1120, 450])
    expect(resolveFocusGroupNode(nodes, 'term-2')).toBeNull()
    expect(resolveFocusGroupNode(nodes, 'w3')).toBe(nodes[3])
  })
})

describe('TerminalNodeDeskWindows', () => {
  const fetchMock = vi.fn<typeof fetch>()
  const invoke = vi.fn()

  beforeEach(() => {
    resetDeskWindowsAvailabilityForTests()
    window.sessionStorage.clear()
    documentState.nodes = []
    fetchMock.mockReset()
    invoke.mockReset().mockResolvedValue({})
    vi.stubGlobal('fetch', fetchMock)
    ;(window as unknown as { opencoveApi: unknown }).opencoveApi = { controlSurface: { invoke } }
    fetchMock.mockImplementation(async input => {
      const url = String(input)
      if (url.includes('owner=term-1')) {
        return jsonResponse(200, {
          windows: [
            {
              wid: 7,
              title: 'Debian',
              program: 'chromium',
              kind: 'browser',
              url: 'https://www.debian.org/',
            },
          ],
        })
      }
      return jsonResponse(200, { available: true })
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const renderWindows = (): ReturnType<typeof render> =>
    render(
      <TerminalNodeDeskWindows
        nodeId="term-1"
        showLabel={title => `Show ${title}`}
        hideLabel={title => `Hide ${title}`}
      />,
    )

  const createCall = {
    kind: 'command',
    id: 'node.create',
    payload: {
      kind: 'website',
      title: 'Debian',
      data: { url: deskWindowNodeUrl(7, 'term-1') },
      near: { nodeId: 'term-1', target: 'reference-container' },
    },
  }

  it('opens a new window next to the terminal at once and shows its icon', async () => {
    renderWindows()
    const button = await screen.findByTestId('terminal-node-desk-window')
    expect(button.querySelector('img')?.getAttribute('src')).toContain(
      '/_gate/xpra/windows/icon?wid=7',
    )
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1))
    expect(invoke.mock.calls[0]?.[0]).toMatchObject(createCall)
  })

  it('does not open a window again that this terminal has seen', async () => {
    window.sessionStorage.setItem('session-desk.desk-windows.seen.term-1', '[7]')
    renderWindows()
    const button = await screen.findByTestId('terminal-node-desk-window')
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(invoke).not.toHaveBeenCalled()
    expect(button).toHaveAttribute('data-shown', 'false')
    fireEvent.click(button)
    await waitFor(() => expect(invoke).toHaveBeenCalledTimes(1))
    expect(invoke.mock.calls[0]?.[0]).toMatchObject(createCall)
  })

  it('keeps background windows and dialogs to their icons', () => {
    const win = { title: 'x', program: 'chromium', kind: 'browser' as const }
    const windows = [
      { ...win, wid: 1 },
      { ...win, wid: 2, background: true },
      { ...win, wid: 3, transient: 1 },
      { ...win, wid: 4 },
      { ...win, wid: 5 },
    ]
    expect(selectWindowsToOpen(windows, new Set([4]), new Set([5])).map(w => w.wid)).toEqual([1])
  })

  it('marks a shown window and takes its node away on a second click', async () => {
    documentState.nodes = [node('w1', 'website', 0, 0, 100, 100, deskWindowNodeUrl(7, 'term-1'))]
    render(
      <TerminalNodeDeskWindows
        nodeId="term-1"
        showLabel={title => `Show ${title}`}
        hideLabel={title => `Hide ${title}`}
      />,
    )
    const button = await screen.findByTestId('terminal-node-desk-window')
    expect(button).toHaveAttribute('data-shown', 'true')
    fireEvent.click(button)
    await waitFor(() =>
      expect(invoke).toHaveBeenCalledWith({
        kind: 'command',
        id: 'node.delete',
        payload: { nodeId: 'w1' },
      }),
    )
  })

  it('shows nothing without the desk windows', async () => {
    fetchMock.mockImplementation(async () => new Response('not found', { status: 404 }))
    const { container } = render(
      <TerminalNodeDeskWindows
        nodeId="term-1"
        showLabel={title => `Show ${title}`}
        hideLabel={title => `Hide ${title}`}
      />,
    )
    await new Promise(resolve => setTimeout(resolve, 20))
    expect(container).toBeEmptyDOMElement()
  })
})
