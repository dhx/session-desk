import type { SyncEventPayload } from '@shared/contracts/dto'
import { createAppErrorDescriptor } from '@shared/errors/appError'
import type { BrowserWorkerProbe } from './browserWorkerProbe'

const FIRST_RETRY_MS = 1_000
const MAX_RETRY_MS = 15_000

/**
 * The canvas event stream of a Web tab, kept open across Worker restarts.
 *
 * EventSource retries a dropped connection by itself, but gives up for good on any answer that is
 * not an event stream: a proxy's 502 while the Worker restarts, a 401 or a login redirect. The tab
 * would then show an old canvas without a sign, so a stream that gave up is opened again here.
 * Every opened stream asks for a resync, which covers what happened while it was closed.
 */
export function openBrowserSyncEvents(options: {
  url: string
  listener: (event: SyncEventPayload) => void
  /** Called for each opened stream; the Worker behind it may be another version. */
  onConnected: () => void
  probeWorker: () => Promise<BrowserWorkerProbe>
}): () => void {
  let source: EventSource | null = null
  let retryTimer: number | null = null
  let failures = 0
  let signedOutReported = false
  let disposed = false

  const clearRetry = (): void => {
    if (retryTimer !== null) {
      window.clearTimeout(retryTimer)
      retryTimer = null
    }
  }

  const reportSignedOut = async (): Promise<void> => {
    const probe = await options.probeWorker()
    // A stream opened meanwhile has already answered the question.
    if (disposed || source !== null || signedOutReported || probe.kind !== 'signed_out') {
      return
    }
    signedOutReported = true
    options.listener({
      type: 'connection_refused',
      revision: 0,
      error: createAppErrorDescriptor('control_surface.unauthorized'),
    })
  }

  const connect = (): void => {
    clearRetry()
    const current = new EventSource(options.url, { withCredentials: true })
    source = current

    current.addEventListener('open', () => {
      if (source !== current) {
        return
      }
      failures = 0
      signedOutReported = false
      options.listener({ type: 'resync_required', revision: 0 })
      options.onConnected()
    })
    current.addEventListener('opencove.sync', event => {
      if (source !== current) {
        return
      }
      try {
        options.listener(JSON.parse((event as MessageEvent<string>).data) as SyncEventPayload)
      } catch {
        // ignore invalid payloads
      }
    })
    current.addEventListener('error', () => {
      // While it is still connecting, the browser retries by itself.
      if (source !== current || current.readyState !== EventSource.CLOSED) {
        return
      }
      source = null
      retryTimer = window.setTimeout(
        connect,
        Math.min(FIRST_RETRY_MS * 2 ** failures, MAX_RETRY_MS),
      )
      failures += 1
      void reportSignedOut()
    })
  }

  // Timers are throttled in a hidden tab: catch up as soon as someone looks at it again.
  const reconnectNow = (): void => {
    if (source === null && document.visibilityState === 'visible') {
      connect()
    }
  }

  window.addEventListener('online', reconnectNow)
  document.addEventListener('visibilitychange', reconnectNow)
  connect()

  return () => {
    disposed = true
    clearRetry()
    window.removeEventListener('online', reconnectNow)
    document.removeEventListener('visibilitychange', reconnectNow)
    source?.close()
    source = null
  }
}
