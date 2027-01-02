import { useCallback, useEffect, useLayoutEffect, useState, type JSX } from 'react'
import { WindowIconButton } from '../shared/WindowCloseButton'
import { invokeNodeCommand, isNativeWebsiteWindowAvailable } from '../../utils/deskWindowApi'
import type { WorkspaceDocument } from '../../store/workspaceDocument'
import { useReadCanvasDocument } from '../../store/canvasStoreContext'
import {
  deskWindowIconUrl,
  deskWindowNodeUrl,
  listTerminalDeskWindows,
  parseDeskWindowNodeUrl,
  useDeskWindowsAvailable,
  type TerminalDeskWindow,
} from '../WebsiteNode.deskWindow'

// dhx: the windows the programs of this terminal opened on the desk's screen (an agent's
// pages, a program it started), one icon each in the title bar. A click shows the window as a node next to the
// terminal (the icon gets a frame), another click takes that node away again; the window itself keeps running.
// A window the terminal has not seen before opens next to it at once, so what an agent does stays in view, unless
// the agent asked for the background (SESSION_DESK_WINDOWS=background) or it is a dialog; a window the person
// took away stays away. What a terminal has seen lasts the browser tab (sessionStorage), across reloads.
// Only in a container desk's Web UI whose gate offers the desk's windows. The node reads the document when it
// polls and right after a click, not by subscription (canvas nodes are not document subscribers, #738).
const POLL_MS = 3000

/** "wid=nodeId,…" of the website nodes that show this terminal's windows: a primitive for the store. */
export function selectShownDeskWindows(
  document: WorkspaceDocument,
  terminalNodeId: string,
): string {
  const shown: string[] = []
  for (const node of document.nodes) {
    const url = node.data.website?.url
    const parsed = url ? parseDeskWindowNodeUrl(url) : null
    if (parsed && parsed.ownerNodeId === terminalNodeId) {
      shown.push(`${parsed.wid}=${node.id}`)
    }
  }
  return shown.sort().join(',')
}

const SEEN_PREFIX = 'session-desk.desk-windows.seen.'

function readSeenDeskWindows(terminalNodeId: string): Set<number> {
  try {
    const raw = window.sessionStorage.getItem(SEEN_PREFIX + terminalNodeId)
    const list: unknown = raw ? JSON.parse(raw) : []
    return new Set(Array.isArray(list) ? list.filter(Number.isInteger) : [])
  } catch {
    return new Set()
  }
}

function writeSeenDeskWindows(terminalNodeId: string, wids: readonly number[]): void {
  try {
    window.sessionStorage.setItem(SEEN_PREFIX + terminalNodeId, JSON.stringify(wids))
  } catch {
    // Without storage a reload shows the windows again; nothing else depends on it.
  }
}

/** The windows that open on their own: new to this terminal, not kept in the background, no dialog. */
export function selectWindowsToOpen(
  windows: readonly TerminalDeskWindow[],
  seen: ReadonlySet<number>,
  shown: ReadonlySet<number>,
): TerminalDeskWindow[] {
  return windows.filter(
    win => !seen.has(win.wid) && !win.background && !win.transient && !shown.has(win.wid),
  )
}

function parseShown(value: string): Map<number, string> {
  const map = new Map<number, string>()
  for (const pair of value ? value.split(',') : []) {
    const [wid, nodeId] = pair.split('=')
    if (wid && nodeId) {
      map.set(Number(wid), nodeId)
    }
  }
  return map
}

function useTerminalDeskWindows(nodeId: string, enabled: boolean): TerminalDeskWindow[] {
  const [windows, setWindows] = useState<TerminalDeskWindow[]>([])
  useEffect(() => {
    if (!enabled) {
      setWindows([])
      return
    }
    let live = true
    const poll = (): void => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return
      }
      void listTerminalDeskWindows(nodeId)
        .then(next => {
          if (live) {
            setWindows(prev => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
          }
        })
        .catch(() => undefined)
    }
    poll()
    const timer = window.setInterval(poll, POLL_MS)
    return () => {
      live = false
      window.clearInterval(timer)
    }
  }, [enabled, nodeId])
  return windows
}

export function TerminalNodeDeskWindows({
  nodeId,
  showLabel,
  hideLabel,
}: {
  nodeId: string
  /** "Show <title> next to the terminal" and "Hide <title>": the header, which owns the translations, names them. */
  showLabel: (title: string) => string
  hideLabel: (title: string) => string
}): JSX.Element | null {
  const available = useDeskWindowsAvailable(!isNativeWebsiteWindowAvailable())
  const windows = useTerminalDeskWindows(nodeId, available)
  const readDocument = useReadCanvasDocument()
  const [shownKey, setShownKey] = useState('')
  const refreshShown = useCallback(() => {
    setShownKey(selectShownDeskWindows(readDocument(), nodeId))
  }, [nodeId, readDocument])
  useLayoutEffect(() => {
    if (windows.length > 0) {
      refreshShown()
    }
  }, [refreshShown, windows])
  const shown = parseShown(shownKey)
  const [busy, setBusy] = useState<number | null>(null)

  const toggle = useCallback(
    async (win: TerminalDeskWindow, shownNodeId: string | undefined) => {
      setBusy(win.wid)
      try {
        if (shownNodeId) {
          await invokeNodeCommand('node.delete', { nodeId: shownNodeId })
        } else {
          await invokeNodeCommand('node.create', {
            kind: 'website',
            title: win.title || win.program,
            data: { url: deskWindowNodeUrl(win.wid, nodeId) },
            near: { nodeId, target: 'reference-container' },
          })
        }
      } catch {
        // The canvas shows nothing new; the next click tries again.
      } finally {
        setBusy(null)
        // The new or removed node reaches the document a moment later.
        refreshShown()
        window.setTimeout(refreshShown, 400)
      }
    },
    [nodeId, refreshShown],
  )

  useEffect(() => {
    if (!available || windows.length === 0) {
      return
    }
    const seen = readSeenDeskWindows(nodeId)
    if (windows.every(win => seen.has(win.wid))) {
      return
    }
    const shownNow = parseShown(selectShownDeskWindows(readDocument(), nodeId))
    const toOpen = selectWindowsToOpen(windows, seen, new Set(shownNow.keys()))
    // Seen first, so the next poll does not open them a second time; gone windows drop out of the list.
    writeSeenDeskWindows(
      nodeId,
      windows.map(win => win.wid),
    )
    for (const win of toOpen) {
      void toggle(win, undefined)
    }
  }, [available, windows, nodeId, readDocument, toggle])

  if (!available || windows.length === 0) {
    return null
  }

  return (
    <span className="terminal-node__desk-windows" data-testid="terminal-node-desk-windows">
      {windows.map(win => {
        const shownNodeId = shown.get(win.wid)
        const label = shownNodeId
          ? hideLabel(win.title || win.program)
          : showLabel(win.title || win.program)
        return (
          <WindowIconButton
            key={win.wid}
            label={label}
            className="terminal-node__desk-window"
            data-shown={shownNodeId ? 'true' : 'false'}
            data-testid="terminal-node-desk-window"
            pressed={Boolean(shownNodeId)}
            disabled={busy === win.wid}
            onClick={() => {
              void toggle(win, shownNodeId)
            }}
          >
            <DeskWindowIcon window={win} />
          </WindowIconButton>
        )
      })}
    </span>
  )
}

function DeskWindowIcon({ window: win }: { window: TerminalDeskWindow }): JSX.Element {
  const src = deskWindowIconUrl(win)
  const [failed, setFailed] = useState<string | null>(null)
  if (failed === src) {
    // No favicon or program icon: the program's initial.
    return (
      <span className="terminal-node__desk-window-fallback" aria-hidden="true">
        {(win.program || win.title || '?').slice(0, 1).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      className="terminal-node__desk-window-icon"
      src={src}
      alt=""
      draggable={false}
      onError={() => setFailed(src)}
    />
  )
}

type FramedNode = WorkspaceDocument['nodes'][number]

/**
 * What a click into a terminal centres: the terminal, or, when windows of its programs are shown next to it, the
 * rectangle around the terminal and those windows, so typing in the terminal keeps them in view.
 */
export function resolveFocusGroupNode(
  nodes: readonly FramedNode[],
  nodeId: string,
): FramedNode | null {
  const target = nodes.find(node => node.id === nodeId)
  if (!target) {
    return null
  }
  const members = nodes.filter(node => {
    const url = node.data.website?.url
    const parsed = url ? parseDeskWindowNodeUrl(url) : null
    return parsed?.ownerNodeId === nodeId
  })
  if (members.length === 0) {
    return target
  }
  let left = target.position.x
  let top = target.position.y
  let right = target.position.x + target.data.width
  let bottom = target.position.y + target.data.height
  for (const node of members) {
    left = Math.min(left, node.position.x)
    top = Math.min(top, node.position.y)
    right = Math.max(right, node.position.x + node.data.width)
    bottom = Math.max(bottom, node.position.y + node.data.height)
  }
  return {
    ...target,
    position: { x: left, y: top },
    data: { ...target.data, width: right - left, height: bottom - top },
  }
}
