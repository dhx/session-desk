import { useEffect, useRef, useState } from 'react'
import type { JSX } from 'react'
import { useTranslation } from '@app/renderer/i18n'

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

async function requestDeskWindow(
  nodeId: string,
  url: string,
  navigate: boolean,
): Promise<DeskWindow> {
  const res = await fetch(DESK_WINDOWS_ENDPOINT, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ node: nodeId, url, navigate }),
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
}: {
  nodeId: string
  url: string
  displayTitle: string
}): JSX.Element {
  const { t } = useTranslation()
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
        <div className="website-node__native-placeholder-title">
          {t('websiteNode.deskWindowFailedTitle')}
        </div>
        <div className="website-node__native-placeholder-detail">{error}</div>
      </div>
    )
  }
  if (wid === null) {
    return (
      <div className="website-node__native-placeholder nodrag" role="status">
        <div className="website-node__native-placeholder-title">
          {t('websiteNode.deskWindowOpening')}
        </div>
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
