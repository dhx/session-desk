// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { openBrowserSyncEvents } from '../../../src/app/renderer/browser/browserSyncEvents'
import type { BrowserWorkerProbe } from '../../../src/app/renderer/browser/browserWorkerProbe'

class FakeEventSource extends EventTarget {
  public static readonly CONNECTING = 0
  public static readonly OPEN = 1
  public static readonly CLOSED = 2
  public readyState = FakeEventSource.CONNECTING
  public readonly close = vi.fn(() => {
    this.readyState = FakeEventSource.CLOSED
  })

  public constructor(public readonly url: string) {
    super()
    sources.push(this)
  }

  public open(): void {
    this.readyState = FakeEventSource.OPEN
    this.dispatchEvent(new Event('open'))
  }

  /** A dropped connection: the browser goes on trying. */
  public drop(): void {
    this.readyState = FakeEventSource.CONNECTING
    this.dispatchEvent(new Event('error'))
  }

  /** An answer that is no event stream, such as a 502: the browser gives up. */
  public refuse(): void {
    this.readyState = FakeEventSource.CLOSED
    this.dispatchEvent(new Event('error'))
  }

  public send(data: string): void {
    this.dispatchEvent(new MessageEvent('opencove.sync', { data }))
  }
}

const sources: FakeEventSource[] = []

describe('browser sync events', () => {
  let probe: BrowserWorkerProbe
  const listener = vi.fn()
  const onConnected = vi.fn()
  let dispose: () => void

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('EventSource', FakeEventSource)
    probe = { kind: 'unreachable' }
    dispose = openBrowserSyncEvents({
      url: 'http://desk/events',
      listener,
      onConnected,
      probeWorker: async () => probe,
    })
  })

  afterEach(() => {
    dispose()
    sources.length = 0
    vi.clearAllMocks()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('opens a stream again after the browser gave up, and asks for a resync', async () => {
    sources[0]?.open()
    sources[0]?.refuse()
    await vi.advanceTimersByTimeAsync(1_000)
    expect(sources).toHaveLength(2)

    listener.mockClear()
    sources[1]?.open()
    expect(listener).toHaveBeenCalledWith({ type: 'resync_required', revision: 0 })
    expect(onConnected).toHaveBeenCalledTimes(2)

    sources[1]?.send('{"type":"app_state.updated","revision":7,"operationId":"x"}')
    expect(listener).toHaveBeenLastCalledWith({
      type: 'app_state.updated',
      revision: 7,
      operationId: 'x',
    })
  })

  it('leaves a dropped connection to the browser', async () => {
    sources[0]?.open()
    sources[0]?.drop()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(sources).toHaveLength(1)
  })

  it('waits longer after each refusal, up to 15 seconds', async () => {
    for (const delay of [1_000, 2_000, 4_000, 8_000, 15_000, 15_000]) {
      const count = sources.length
      sources.at(-1)?.refuse()
      // eslint-disable-next-line no-await-in-loop -- each refusal follows the previous retry
      await vi.advanceTimersByTimeAsync(delay - 1)
      expect(sources).toHaveLength(count)
      // eslint-disable-next-line no-await-in-loop -- each refusal follows the previous retry
      await vi.advanceTimersByTimeAsync(1)
      expect(sources).toHaveLength(count + 1)
    }
  })

  it('reconnects at once when the tab is looked at, without a second stream later', async () => {
    sources[0]?.refuse()
    document.dispatchEvent(new Event('visibilitychange'))
    expect(sources).toHaveLength(2)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(sources).toHaveLength(2)
  })

  it('reports an ended login once and keeps trying', async () => {
    probe = { kind: 'signed_out' }
    sources[0]?.refuse()
    await vi.advanceTimersByTimeAsync(1_000)
    sources[1]?.refuse()
    await vi.advanceTimersByTimeAsync(2_000)
    expect(sources).toHaveLength(3)
    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'connection_refused',
        error: expect.objectContaining({ code: 'control_surface.unauthorized' }),
      }),
    )
  })

  it('stops for good when disposed', async () => {
    sources[0]?.refuse()
    dispose()
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(60_000)
    expect(sources).toHaveLength(1)
  })
})
