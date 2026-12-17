import React from 'react'
import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  DESK_WINDOWS_ENDPOINT,
  WebsiteNodeDeskWindow,
  closeDeskWindow,
  deskWindowViewerUrl,
  deskWindowsAvailable,
  resetDeskWindowsAvailabilityForTests,
} from '../../../src/contexts/workspace/presentation/renderer/components/WebsiteNode.deskWindow'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('WebsiteNode desk window', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    resetDeskWindowsAvailabilityForTests()
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('is offered only when the gate answers available', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(200, { available: true }))
    await expect(deskWindowsAvailable()).resolves.toBe(true)
    // asked once per page
    await expect(deskWindowsAvailable()).resolves.toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    resetDeskWindowsAvailabilityForTests()
    fetchMock.mockResolvedValueOnce(new Response('not found', { status: 404 }))
    await expect(deskWindowsAvailable()).resolves.toBe(false)

    resetDeskWindowsAvailabilityForTests()
    fetchMock.mockRejectedValueOnce(new Error('offline'))
    await expect(deskWindowsAvailable()).resolves.toBe(false)
  })

  it('shows the node window and loads a new address in the same window', async () => {
    fetchMock.mockImplementation(async () => jsonResponse(200, { node: 'n1', wid: 4194307 }))
    const { rerender } = render(
      <WebsiteNodeDeskWindow
        nodeId="n1"
        url="https://example.org/"
        displayTitle="Example"
        openingLabel="Opening"
        failedLabel="Could not open"
      />,
    )

    const frame = await screen.findByTitle('Example')
    expect(frame).toHaveAttribute('src', deskWindowViewerUrl(4194307))
    expect(frame.getAttribute('src')).toContain('/_xpra/node.html?wid=4194307')
    const first = JSON.parse(String(fetchMock.mock.calls.at(-1)?.[1]?.body))
    expect(first).toEqual({ node: 'n1', url: 'https://example.org/', navigate: false })

    rerender(
      <WebsiteNodeDeskWindow
        nodeId="n1"
        url="https://www.debian.org/"
        displayTitle="Example"
        openingLabel="Opening"
        failedLabel="Could not open"
      />,
    )
    await waitFor(() => {
      const last = JSON.parse(String(fetchMock.mock.calls.at(-1)?.[1]?.body))
      expect(last).toEqual({ node: 'n1', url: 'https://www.debian.org/', navigate: true })
    })
    expect(fetchMock.mock.calls.every(call => call[0] === DESK_WINDOWS_ENDPOINT)).toBe(true)
  })

  it('says so when the desk cannot open the page', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(502, { error: 'the new window did not appear on the screen' }),
    )
    render(
      <WebsiteNodeDeskWindow
        nodeId="n1"
        url="https://example.org/"
        displayTitle="Example"
        openingLabel="Opening"
        failedLabel="Could not open"
      />,
    )

    expect(
      await screen.findByText('the new window did not appear on the screen'),
    ).toBeInTheDocument()
    expect(screen.queryByTitle('Example')).toBeNull()
  })

  it('closes the node window on the desk', () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { node: 'n 1' }))
    closeDeskWindow('n 1')
    expect(fetchMock).toHaveBeenCalledWith(`${DESK_WINDOWS_ENDPOINT}?node=n%201`, {
      method: 'DELETE',
      credentials: 'same-origin',
    })
  })
})
