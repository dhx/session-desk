import { useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'

// The desk's windows (dhx): in the Web UI of a container desk, the gate in front of it can
// run a real Chromium window per website node on the desk's own screen (Xpra) and show it under /_xpra/. The page
// then runs in the desk (its network, its sign-ins) instead of an iframe in the person's browser, and the window
// takes the node's size. Without that gate (the desktop app, a plain worker) the endpoint is missing and the
// node stays as it was.
export const DESK_WINDOWS_ENDPOINT = '/_gate/xpra/windows'

// The viewer is the gate's own page (same origin, Xpra's client), not the website: it needs scripts, its origin
// for the websocket and the sign-in cookie, and the keyboard. The website itself runs in the desk's Chromium.
export const DESK_WINDOW_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-modals'

let availability: Promise<boolean> | null = null

/** Whether this Web UI's gate offers the desk's windows; asked once per page. */
export function deskWindowsAvailable(): Promise<boolean> {
  if (!availability) {
    availability = fetch(DESK_WINDOWS_ENDPOINT, { credentials: 'same-origin' })
      .then(async res => {
        if (!res.ok) {
          return false
        }
        const body = (await res.json()) as { available?: unknown }
        return body.available === true
      })
      .catch(() => false)
  }
  return availability
}

/** @internal Tests ask again on the next call. */
export function resetDeskWindowsAvailabilityForTests(): void {
  availability = null
}

export function useDeskWindowsAvailable(enabled: boolean): boolean {
  const [available, setAvailable] = useState(false)
  useEffect(() => {
    if (!enabled) {
      setAvailable(false)
      return
    }
    let live = true
    void deskWindowsAvailable().then(value => {
      if (live) {
        setAvailable(value)
      }
    })
    return () => {
      live = false
    }
  }, [enabled])
  return available
}

type DeskWindow = { wid: number }

// A website node that shows a window someone else opened (an agent in a terminal) has this address: the desk's own
// origin, the X window, and the terminal it belongs to. It stays an ordinary HTTPS URL, so node.create and the
// workspace keep it as it is; the node attaches to the window instead of opening one.
const DESK_WINDOW_PATH = /^\/_xpra\/window\/(\d+)$/

export function deskWindowNodeUrl(
  wid: number,
  ownerNodeId: string,
  origin = window.location.origin,
): string {
  const url = new URL(`/_xpra/window/${wid}`, origin)
  url.searchParams.set('terminal', ownerNodeId)
  return url.toString()
}

export function parseDeskWindowNodeUrl(
  raw: string,
  origin = window.location.origin,
): { wid: number; ownerNodeId: string | null } | null {
  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }
  const match = url.origin === origin ? DESK_WINDOW_PATH.exec(url.pathname) : null
  if (!match) {
    return null
  }
  return { wid: Number(match[1]), ownerNodeId: url.searchParams.get('terminal') }
}

async function requestDeskWindow(
  nodeId: string,
  url: string,
  navigate: boolean,
): Promise<DeskWindow> {
  const attached = parseDeskWindowNodeUrl(url)
  const res = await fetch(DESK_WINDOWS_ENDPOINT, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(
      attached ? { node: nodeId, wid: attached.wid } : { node: nodeId, url, navigate },
    ),
  })
  const body = (await res.json().catch(() => ({}))) as { wid?: unknown; error?: unknown }
  if (!res.ok || typeof body.wid !== 'number') {
    throw new Error(typeof body.error === 'string' ? body.error : `HTTP ${res.status}`)
  }
  return { wid: body.wid }
}

/** Closes the node's window on the desk's screen; for the node's own close button. */
export function closeDeskWindow(nodeId: string): void {
  void fetch(`${DESK_WINDOWS_ENDPOINT}?node=${encodeURIComponent(nodeId)}`, {
    method: 'DELETE',
    credentials: 'same-origin',
  }).catch(() => undefined)
}

export function deskWindowViewerUrl(wid: number): string {
  const params = new URLSearchParams({
    wid: String(wid),
    path: '/_xpra/',
    sharing: 'true',
    floating_menu: 'false',
    sound: 'false',
  })
  return `/_xpra/node.html?${params.toString()}`
}

export function WebsiteNodeDeskWindow({
  nodeId,
  url,
  displayTitle,
  openingLabel,
  failedLabel,
}: {
  nodeId: string
  url: string
  displayTitle: string
  /** The body, which owns the translations, names the two states. */
  openingLabel: string
  failedLabel: string
}): JSX.Element {
  const [wid, setWid] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The URL the window last loaded: a new URL from the node's address bar loads in the same window. Asking twice
  // for the same URL is harmless (the gate keeps one window per node), so the effect may run again freely.
  const loaded = useRef<string | null>(null)

  useEffect(() => {
    const navigate = loaded.current !== null && loaded.current !== url
    let live = true
    setError(null)
    requestDeskWindow(nodeId, url, navigate)
      .then(next => {
        loaded.current = url
        if (live) {
          setWid(next.wid)
        }
      })
      .catch((e: unknown) => {
        if (live) {
          setError(e instanceof Error ? e.message : String(e))
        }
      })
    return () => {
      live = false
    }
  }, [nodeId, url])

  if (error) {
    return (
      <div className="website-node__native-placeholder nodrag" role="status">
        <div className="website-node__native-placeholder-title">{failedLabel}</div>
        <div className="website-node__native-placeholder-detail">{error}</div>
      </div>
    )
  }
  if (wid === null) {
    return (
      <div className="website-node__native-placeholder nodrag" role="status">
        <div className="website-node__native-placeholder-title">{openingLabel}</div>
      </div>
    )
  }
  return (
    <iframe
      className="website-node__desk-window nodrag nowheel"
      title={displayTitle}
      src={deskWindowViewerUrl(wid)}
      sandbox={DESK_WINDOW_SANDBOX}
      allow="clipboard-read; clipboard-write"
    />
  )
}

export type TerminalDeskWindow = {
  wid: number
  title: string
  program: string
  kind: 'browser' | 'app'
  url?: string
  /** The agent was started with SESSION_DESK_WINDOWS=background: only the icon, the window does not open. */
  background?: boolean
  /** A dialog or menu of another window (its X window id): only the icon. */
  transient?: number
}

/** The windows the programs of a terminal node opened on the desk's screen (an agent's pages, its apps). */
export async function listTerminalDeskWindows(ownerNodeId: string): Promise<TerminalDeskWindow[]> {
  const res = await fetch(`${DESK_WINDOWS_ENDPOINT}?owner=${encodeURIComponent(ownerNodeId)}`, {
    credentials: 'same-origin',
  })
  if (!res.ok) {
    return []
  }
  const body = (await res.json().catch(() => ({}))) as { windows?: unknown }
  return Array.isArray(body.windows)
    ? (body.windows as TerminalDeskWindow[]).filter(w => Number.isInteger(w?.wid) && w.wid > 0)
    : []
}

export function deskWindowIconUrl(
  window: Pick<TerminalDeskWindow, 'wid' | 'url' | 'title'>,
): string {
  // The page's favicon changes with the page: the address carries what it depends on, so the browser asks again.
  const version = encodeURIComponent(window.url ?? window.title)
  return `${DESK_WINDOWS_ENDPOINT}/icon?wid=${window.wid}&v=${version}`
}
