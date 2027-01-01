import { serveCliEventStream } from './http/cliEventStream'
import { tryManagedClaudeTestHook } from './http/managedClaudeTestHook'
import { invokeCallerLifetime } from './http/invokeCallerLifetime'
import type { AgentRunStateRegistry } from '../../../contexts/agent/application/AgentRunStateRegistry'
import { isAgentRuntimeStream, serveAgentRuntimeEvents } from './http/agentRuntimeSse'
import type { SessionGrant, SessionGrantRegistry } from './http/sessionGrantRegistry'
import {
  grantControlMatters,
  grantManagesWorker,
  type GrantControl,
} from './http/sessionGrantControlLevel'
import { requiresPrivateBearer } from './http/operationClasses'
import {
  grantActivityEntry,
  type GrantActivityLog,
  type GrantActivityTitles,
} from './http/grantActivityLog'
import {
  sessionGrantAllowsOperation,
  sessionGrantDeniedError,
  webSessionTicketPasswordError,
} from './http/sessionGrantAuthorization'
import { CONTROL_SURFACE_PROTOCOL_VERSION } from '../../../shared/contracts/controlSurface'
import type { PluginInstallationManager } from '../../../contexts/plugins/application/PluginInstallationManager'
import { tryHandlePluginAssetRoute } from './pluginAssetRoutes'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { canvasUnreachableDetails } from '../../../shared/errors/canvasReachError'
import { createAppErrorDescriptor } from '../../../shared/errors/appError'
import type { PersistenceStore } from '../../../platform/persistence/sqlite/PersistenceStore'
import type { ControlSurface } from './controlSurface'
import type { ControlSurfaceContext } from './types'
import { normalizeInvokeRequest } from './validate'
import { renderWorkerWebShellPage } from './workerWebShellPage'
import { tryResolveWebUiResponse } from './webUiAssets'
import type { WebSessionManager } from './http/webSessionManager'
import {
  HttpBodyTooLargeError,
  isJsonContentType,
  MAX_INVOKE_BODY_BYTES,
  readJsonBody,
  sendJson,
} from './http/httpJson'
import { answerProgress, sendInvokeResult } from './http/invokeAnswer'
import { resolveRequestAuth, type RequestAuth } from './http/requestAuth'
import { responseForCaller } from './http/sessionGrantResultRedaction'
import { type SyncEventPayload } from './http/syncSse'
import { tryHandleWebAuthRoutes } from './http/webAuthRoutes'
import { gateWebUiEntrypoint } from './http/webUiEntryGate'
import { markSyncClientGrantScoped } from './http/publishSyncEvent'
import { serveSyncEvents } from './http/serveSyncEvents'
import { markSyncClientCannotAnswer } from './http/publishSyncEvent'
import { shouldAllowDevWebUiOrigin } from './http/devWebUiOrigin'
import { buildUnauthorizedResult } from './http/unauthorizedResult'
import { tryHandleSessionDeskRoute, type SessionDeskRouteDeps } from './http/sessionDeskRoutes'
import {
  applyWebUiAssetSecurityHeaders,
  applyWebUiHtmlSecurityHeaders,
  isHtmlContentType,
} from './http/webUiSecurityHeaders'
import type {
  ControlSurfaceHttpListenerOptions,
  ControlSurfaceHttpListenerRequestContext,
  ControlSurfaceWebAccessPolicy,
} from './controlSurfaceHttpRuntime.contract'

export interface ControlSurfaceHttpRequestHandlerDeps extends SessionDeskRouteDeps {
  plugins: PluginInstallationManager
  ctx: ControlSurfaceContext
  token: string
  sessionGrants?: SessionGrantRegistry
  /** Current agent control level of a grant caller; must resolve to collaborator on failure. */
  readGrantControl?: (grant: SessionGrant) => Promise<GrantControl>
  /** Records grant refusals and admitted mutations; never fails a request. */
  grantActivity?: Pick<GrantActivityLog, 'record'> & Partial<Pick<GrantActivityLog, 'titlesBefore'>>
  webSessions: WebSessionManager
  controlSurface: ControlSurface
  getPersistenceStore: () => Promise<PersistenceStore>
  agentRuns?: AgentRunStateRegistry
  agentClients?: Set<ServerResponse>
  syncClients: Set<ServerResponse>
  syncEventBuffer: SyncEventPayload[]
  desktopSyncEventSink?: (payload: SyncEventPayload) => number
  getWebAccessPolicy: () => ControlSurfaceWebAccessPolicy
  isRuntimeClosed: () => boolean
  /** Accept `?token=` on /events (browsers cannot set headers on EventSource). Off by default. */
  allowQueryToken?: boolean
  /** Serve the `/debug/shell` page. Off by default. */
  enableDebugRoutes?: boolean
  maxInvokeBodyBytes?: number
}

function listenerAllowsAuth(
  role: ControlSurfaceHttpListenerOptions['role'],
  auth: RequestAuth,
): boolean {
  if (role === 'private') {
    return auth.kind === 'bearer' || auth.kind === 'query_token' || auth.kind === 'session-grant'
  }

  return true
}

function listenerServesWeb(role: ControlSurfaceHttpListenerOptions['role']): boolean {
  return role === 'combined' || role === 'web'
}

function recordGrantActivity(
  deps: ControlSurfaceHttpRequestHandlerDeps,
  auth: RequestAuth,
  request: { id: string; payload?: unknown },
  result: { ok: boolean; value?: unknown; error?: { code?: string; details?: unknown } },
  titles?: GrantActivityTitles,
): void {
  if (auth.kind !== 'session-grant' || !deps.grantActivity) {
    return
  }
  const entry = grantActivityEntry({
    auth,
    operationId: request.id,
    payload: request.payload,
    result,
    now: deps.ctx.now(),
    titles,
  })
  if (entry) {
    void deps.grantActivity.record(entry)
  }
}

function sendInvalidInvokeRequest(res: ServerResponse, status: number, debugMessage: string): void {
  sendJson(res, status, {
    __opencoveControlEnvelope: true,
    ok: false,
    error: createAppErrorDescriptor('common.invalid_input', { debugMessage }),
  })
}

function sendForbidden(res: ServerResponse): void {
  sendJson(res, 403, {
    __opencoveControlEnvelope: true,
    ok: false,
    error: createAppErrorDescriptor('control_surface.unauthorized'),
  })
}

/**
 * Auth for the raw file routes: the same as /invoke (no `?token=`). Requests that store or remove
 * something must also carry `x-opencove-drop: 1`, which plain cross-site form posts cannot set.
 */
function isAuthorizedFileRequest(options: {
  deps: ControlSurfaceHttpRequestHandlerDeps
  req: IncomingMessage
  url: URL
  listener: ControlSurfaceHttpListenerRequestContext
  requireCustomHeader: boolean
}): boolean {
  const { deps, req } = options
  const auth = resolveRequestAuth({
    req,
    url: options.url,
    token: deps.token,
    webSessions: deps.webSessions,
    allowQueryToken: false,
    now: deps.ctx.now(),
  })
  return (
    auth !== null &&
    listenerAllowsAuth(options.listener.role, auth) &&
    (!options.requireCustomHeader || req.headers['x-opencove-drop'] === '1')
  )
}

export function createControlSurfaceHttpRequestHandler(
  deps: ControlSurfaceHttpRequestHandlerDeps,
): (input: {
  req: IncomingMessage
  res: ServerResponse
  listener: ControlSurfaceHttpListenerRequestContext
  listenerSyncClients: Set<ServerResponse>
}) => Promise<void> {
  return async ({ req, res, listener, listenerSyncClients }) => {
    if (deps.isRuntimeClosed()) {
      res.statusCode = 503
      res.end()
      return
    }

    if (!req.url) {
      res.statusCode = 400
      res.end()
      return
    }

    const url = new URL(req.url, 'http://localhost')
    const servesWeb = listenerServesWeb(listener.role)
    if (await tryHandlePluginAssetRoute({ req, res, url, plugins: deps.plugins })) {
      return
    }

    if (
      servesWeb &&
      (await tryHandleWebAuthRoutes({
        req,
        res,
        url,
        now: deps.ctx.now,
        webSessions: deps.webSessions,
        webUiPasswordHash: listener.webUiPasswordHash,
        isWebUiAuthRevisionCurrent: listener.isWebUiAuthRevisionCurrent,
      }))
    ) {
      return
    }

    if (
      await tryHandleSessionDeskRoute({
        deps,
        req,
        res,
        url,
        now: deps.ctx.now,
        isAuthorized: requireCustomHeader =>
          isAuthorizedFileRequest({ deps, req, url, listener, requireCustomHeader }),
      })
    ) {
      return
    }

    if (req.method === 'GET') {
      if (
        servesWeb &&
        gateWebUiEntrypoint({
          req,
          res,
          url,
          token: deps.token,
          webSessions: deps.webSessions,
          enableWebShell: listener.enableWebShell,
          webUiPasswordHash: listener.webUiPasswordHash,
          now: deps.ctx.now(),
        })
      ) {
        return
      }

      if (
        servesWeb &&
        listener.enableWebShell &&
        deps.enableDebugRoutes === true &&
        url.pathname === '/debug/shell'
      ) {
        const host = typeof req.headers.host === 'string' ? req.headers.host : ''
        res.statusCode = 200
        res.setHeader('content-type', 'text/html; charset=utf-8')
        applyWebUiHtmlSecurityHeaders(res)
        res.end(renderWorkerWebShellPage({ host }))
        return
      }

      const webUiResponse =
        servesWeb &&
        listener.enableWebShell &&
        url.pathname !== '/events' &&
        !url.pathname.startsWith('/auth/')
          ? tryResolveWebUiResponse(url.pathname, {
              allowDevOrigin: shouldAllowDevWebUiOrigin(
                typeof req.headers.host === 'string' ? req.headers.host : null,
              ),
            })
          : null

      if (webUiResponse) {
        res.statusCode = webUiResponse.statusCode
        res.setHeader('content-type', webUiResponse.contentType)
        if (isHtmlContentType(webUiResponse.contentType)) {
          applyWebUiHtmlSecurityHeaders(res)
        } else {
          applyWebUiAssetSecurityHeaders(res)
        }
        res.end(webUiResponse.body)
        return
      }

      if (url.pathname === '/events') {
        const auth = resolveRequestAuth({
          req,
          url,
          token: deps.token,
          sessionGrants: deps.sessionGrants,
          webSessions: deps.webSessions,
          allowQueryToken: deps.allowQueryToken === true,
          now: deps.ctx.now(),
        })
        if (!auth || !listenerAllowsAuth(listener.role, auth)) {
          sendJson(res, 401, buildUnauthorizedResult())
          return
        }
        // Canvas and agent streams describe the canvas owner's state; a delegated session has none here.
        if (auth.kind === 'session-grant' && auth.grant.delegated) {
          sendJson(res, 403, {
            __opencoveControlEnvelope: true,
            ok: false,
            error: createAppErrorDescriptor('common.forbidden', {
              details: canvasUnreachableDetails('events'),
            }),
          })
          return
        }

        let disposeStream: (() => void) | undefined
        let streamRevoked = false
        const unsubscribeGrant =
          auth.kind === 'session-grant'
            ? deps.sessionGrants?.onRevoke(auth.grant.grantId, () => {
                streamRevoked = true
                disposeStream?.()
                deps.syncClients.delete(res)
                deps.agentClients?.delete(res)
                listenerSyncClients.delete(res)
                res.end()
              })
            : undefined
        res.once('close', () => unsubscribeGrant?.())
        if (streamRevoked) {
          return
        }

        // A revoked session grant ends the agent runtime stream too (subscription above).
        if (isAgentRuntimeStream(url)) {
          if (!deps.agentRuns || !deps.agentClients) {
            res.statusCode = 503
            res.end()
            return
          }
          if (url.searchParams.get('format') === 'cli-v1') {
            if (auth.kind === 'query_token') {
              sendForbidden(res)
              return
            }
            if (
              auth.kind === 'session-grant' &&
              !['agent.list', 'agent.get', 'node.get'].every(id =>
                sessionGrantAllowsOperation(id, auth.grant),
              )
            ) {
              sendForbidden(res)
              return
            }
            disposeStream = serveCliEventStream({
              req,
              res,
              url,
              registry: deps.agentRuns,
              clients: deps.agentClients,
              listenerClients: listenerSyncClients,
              isActive: () =>
                !streamRevoked &&
                !deps.isRuntimeClosed() &&
                (auth.kind !== 'session-grant' ||
                  Boolean(deps.sessionGrants?.isActive(auth.grant.grantId))),
              readLineage: async () => (await deps.getPersistenceStore()).nodeLineage,
              ...(auth.kind === 'session-grant' ? { scopeProjectId: auth.grant.projectId } : {}),
            })
            if (streamRevoked) {
              disposeStream()
            }
            return
          }
          serveAgentRuntimeEvents({
            req,
            res,
            url,
            registry: deps.agentRuns,
            clients: deps.agentClients,
            listenerClients: listenerSyncClients,
            ...(auth.kind === 'session-grant' ? { scopeProjectId: auth.grant.projectId } : {}),
          })
          return
        }
        const afterRevisionRaw =
          url.searchParams.get('afterRevision') ??
          (req.headers['last-event-id'] as string | undefined)
        const afterRevisionParsed =
          typeof afterRevisionRaw === 'string' ? Number.parseInt(afterRevisionRaw, 10) : NaN
        const afterRevision =
          Number.isFinite(afterRevisionParsed) && afterRevisionParsed >= 0
            ? afterRevisionParsed
            : null

        if (auth.kind === 'session-grant') {
          markSyncClientCannotAnswer(res)
        }
        res.statusCode = 200
        res.setHeader('content-type', 'text/event-stream; charset=utf-8')
        res.setHeader('cache-control', 'no-cache, no-transform')
        res.setHeader('connection', 'keep-alive')
        res.setHeader('x-accel-buffering', 'no')
        res.write(':\n\n')

        if (auth.kind === 'session-grant') {
          markSyncClientGrantScoped(res)
        }
        await serveSyncEvents({
          req,
          res,
          clients: deps.syncClients,
          listenerClients: listenerSyncClients,
          buffer: deps.syncEventBuffer,
          afterRevision,
          isRevoked: () => streamRevoked || deps.isRuntimeClosed(),
          readSnapshot: async () => {
            const store = await deps.getPersistenceStore()
            if (!store.readAppStateSnapshot) {
              throw new Error('Canonical snapshot unavailable')
            }
            return store.readAppStateSnapshot()
          },
        })
        return
      }
    }

    if (req.method !== 'POST' || !['/invoke', '/_test/managed-claude-rebind'].includes(req.url)) {
      res.statusCode = 404
      res.end()
      return
    }

    const auth = resolveRequestAuth({
      req,
      url,
      token: deps.token,
      sessionGrants: deps.sessionGrants,
      webSessions: deps.webSessions,
      allowQueryToken: false,
      now: deps.ctx.now(),
    })
    if (!auth || !listenerAllowsAuth(listener.role, auth)) {
      sendJson(res, 401, buildUnauthorizedResult())
      return
    }

    if (
      await tryManagedClaudeTestHook({
        req,
        res,
        privateBearer: listener.role !== 'web' && auth.kind === 'bearer',
        getStore: deps.getPersistenceStore,
      })
    ) {
      return
    }
    if (req.url !== '/invoke') {
      res.statusCode = 404
      res.end()
      return
    }

    const clientProtocol = req.headers['x-opencove-protocol']
    if (
      clientProtocol !== undefined &&
      clientProtocol !== String(CONTROL_SURFACE_PROTOCOL_VERSION)
    ) {
      sendJson(res, 200, {
        __opencoveControlEnvelope: true,
        ok: false,
        error: createAppErrorDescriptor('common.protocol_incompatible', {
          params: {
            client: Array.isArray(clientProtocol) ? clientProtocol.join(', ') : clientProtocol,
            server: CONTROL_SURFACE_PROTOCOL_VERSION,
          },
        }),
      })
      return
    }

    if (!isJsonContentType(req.headers['content-type'])) {
      sendInvalidInvokeRequest(res, 415, 'POST /invoke requires Content-Type: application/json.')
      return
    }

    let body: unknown
    try {
      body = await readJsonBody(req, {
        maxBytes: deps.maxInvokeBodyBytes ?? MAX_INVOKE_BODY_BYTES,
      })
    } catch (error) {
      if (error instanceof HttpBodyTooLargeError) {
        res.setHeader('connection', 'close')
        sendInvalidInvokeRequest(res, 413, error.message)
        return
      }
      sendInvalidInvokeRequest(
        res,
        400,
        error instanceof Error ? error.message : 'Invalid request payload.',
      )
      return
    }

    try {
      const request = normalizeInvokeRequest(body)
      if (auth.kind === 'session-grant' && !deps.sessionGrants?.isActive(auth.grant.grantId)) {
        sendJson(res, 401, buildUnauthorizedResult())
        return
      }
      const requestAuth: RequestAuth =
        auth.kind === 'session-grant' && deps.readGrantControl && grantControlMatters(request.id)
          ? { ...auth, control: await deps.readGrantControl(auth.grant) }
          : auth
      if (
        requestAuth.kind === 'session-grant' &&
        !sessionGrantAllowsOperation(request.id, requestAuth.grant, requestAuth.control)
      ) {
        const error = sessionGrantDeniedError(request.id, requestAuth.grant, requestAuth.control)
        recordGrantActivity(
          deps,
          requestAuth,
          request,
          { ok: false, error },
          await deps.grantActivity?.titlesBefore?.(request.id, request.payload),
        )
        sendJson(res, 403, { __opencoveControlEnvelope: true, ok: false, error })
        return
      }
      // Asked here as well as in the grant policy above: besides the app's own bearer, only an
      // agent at the Operator level with the person's Worker setting on.
      const appOrAdmittedGrant =
        auth.kind === 'bearer' ||
        (requestAuth.kind === 'session-grant' && grantManagesWorker(requestAuth.control))
      if (requiresPrivateBearer(request.id) && (listener.role === 'web' || !appOrAdmittedGrant)) {
        sendForbidden(res)
        return
      }

      if (request.id === 'auth.issueWebSessionTicket') {
        const passwordRequired = deps.getWebAccessPolicy().passwordRequired
        if (passwordRequired && requestAuth.kind === 'session-grant') {
          // A ticket opens a Web session without the password, so nobody is issued one.
          const error = webSessionTicketPasswordError(request.id)
          recordGrantActivity(deps, requestAuth, request, { ok: false, error })
          sendJson(res, 403, { __opencoveControlEnvelope: true, ok: false, error })
          return
        }
        if (passwordRequired || !appOrAdmittedGrant) {
          sendForbidden(res)
          return
        }
      }

      if (auth.kind === 'session-grant' && !deps.sessionGrants?.isActive(auth.grant.grantId)) {
        sendJson(res, 401, buildUnauthorizedResult())
        return
      }
      // Node titles as they are before the call: a deleted node is still named in the record.
      const titles =
        requestAuth.kind === 'session-grant'
          ? await deps.grantActivity?.titlesBefore?.(request.id, request.payload)
          : undefined
      const caller = invokeCallerLifetime(deps.ctx, res, auth, deps.sessionGrants, deps.webSessions)
      let result
      try {
        result = await deps.controlSurface.invoke(
          {
            ...deps.ctx,
            requestAuth,
            signal: caller.signal,
            assertActive: caller.assertActive,
            reportProgress: answerProgress(res, request),
          },
          request,
        )
      } finally {
        caller.dispose()
      }
      // The one place a result leaves to its caller: a grant never reads a provider resume id.
      const sent = responseForCaller(requestAuth, request.id, result)
      recordGrantActivity(deps, requestAuth, request, sent, titles)
      await sendInvokeResult(res, request, sent)
    } catch (error) {
      sendJson(res, 400, {
        __opencoveControlEnvelope: true,
        ok: false,
        error: createAppErrorDescriptor('common.invalid_input', {
          debugMessage: error instanceof Error ? error.message : 'Invalid request payload.',
        }),
      })
    }
  }
}
