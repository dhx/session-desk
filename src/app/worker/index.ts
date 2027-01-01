import { createWorkerParentShutdown } from '../../shared/runtime/workerParentShutdown'
import { createPiHookChannel } from '../main/controlSurface/agentHook/piHookChannel'
import { createAntigravityHookChannel } from '../main/controlSurface/agentHook/antigravityHookChannel'
import { join, resolve } from 'node:path'
import { homedir } from 'node:os'
import { registerControlSurfaceHttpServer } from '../main/controlSurface/controlSurfaceHttpServer'
import {
  createDesktopManagedControlSurface,
  type DesktopManagedControlSurface,
} from './desktopManagedControlSurface'
import { resolveControlSurfaceConnectionInfoFromUserData } from '../main/controlSurface/remote/resolveControlSurfaceConnectionInfo'
import { createApprovedWorkspaceStoreForPath } from '../../contexts/workspace/infrastructure/approval/ApprovedWorkspaceStoreCore'
import { createHeadlessPtyRuntime } from './headlessPtyRuntime'
import { createAgentSessionObservation } from '../../contexts/agent/infrastructure'
import { createWorkerTerminalProcessEngine } from '../main/controlSurface/terminal/workerTerminalProcessEngineFactory'
import { resolveWorkerUserDataDir } from './userData'
import { acquireWorkerSingleInstanceLock } from './singleInstanceLock'
import { settleStartContention, startContentionWaitMs } from './startContention'
import { WORKER_CONTROL_SURFACE_CONNECTION_FILE } from '../../shared/constants/controlSurface'
import { hydrateCliEnvironmentForAppLaunch } from '../../platform/os/CliEnvironment'
import { hashWebUiPassword } from '../../contexts/settings/infrastructure/homeWorker/webUiPassword'
import { isWorkerConnectionAlive } from '../main/worker/workerConnectionHealth'
import { resolveLocalWorkerReusePolicy } from '../../shared/runtime/localWorkerReusePolicy'
import { readHomeWorkerConfigFile } from '../../contexts/settings/infrastructure/homeWorker/homeWorkerConfig'
import { createClaudeHookChannel } from '../main/controlSurface/agentHook/claudeHookChannel'
import { createCodexHookChannel } from '../main/controlSurface/agentHook/codexHookChannel'
import { AgentProviderRegistry } from '../../contexts/agent/application/services/AgentProviderRegistry'
import {
  createAgentLaunchArtifactRoot,
  createBuiltinAgentProviderContributions,
  createCodexSessionDiscovery,
} from '../../contexts/agent/infrastructure/providers/catalog/BuiltinAgentProviderCatalog'
import {
  cleanupLegacyManagedHooksAtStartup,
  reportLegacyManagedHookCleanupFailures,
} from '../../contexts/agent/infrastructure/cleanupLegacyManagedHooksAtStartup'
import {
  readRepeatedWorkerFlagValues,
  readWorkerFlagValue,
  resolveStartedBy,
  selectWorkerComposition,
} from './workerCliArguments'
import { createWorkerShutdown } from './workerShutdown'
import { getRuntimeBuildIdentity } from '../../shared/runtime/runtimeBuildIdentity'
import { formatWorkerReadyLine, resolveWorkerSecrets, scrubWorkerSecretEnv } from './workerSecrets'
import { resolveWorkerBindRefusal } from './workerBindPolicy'
import { configureWorkerEnvironment } from './environment'
import { surviveLostOutputReader } from '../../shared/runtime/lostOutputReader'

surviveLostOutputReader()
configureWorkerEnvironment()

const parentShutdown = createWorkerParentShutdown()

function resolvePort(argv: string[]): number | null {
  const raw = readWorkerFlagValue(argv, '--port')
  if (!raw) {
    return null
  }

  const value = Number(raw)
  if (!Number.isFinite(value) || value < 0 || value > 65_535) {
    throw new Error(`[worker] invalid --port: ${raw}`)
  }

  return value
}

function resolveParentPid(argv: string[]): number | null {
  const raw = readWorkerFlagValue(argv, '--parent-pid')
  if (!raw) {
    return null
  }

  const value = Number(raw)
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`[worker] invalid --parent-pid: ${raw}`)
  }

  return Math.floor(value)
}

function hasFlag(argv: string[], flag: string): boolean {
  return argv.includes(flag)
}

function isEnvFlagEnabled(name: string): boolean {
  const raw = process.env[name]?.trim().toLowerCase()
  return raw === '1' || raw === 'true'
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2)
  if (argv.includes('--help') || argv.includes('-h')) {
    process.stdout.write('OpenCove worker: use opencove worker start --help for CLI usage.\n')
    return
  }
  // Read secrets first and drop them from the environment before anything spawns a child process
  // (login-shell probes, terminals, agents, plugin hosts).
  const secrets = resolveWorkerSecrets(argv, process.env)
  scrubWorkerSecretEnv(process.env)
  // The worker is frequently launched from GUI contexts (Desktop app, system services) where PATH
  // can be incomplete. Hydrate the environment so git/ssh/etc behave consistently across Desktop,
  // Web UI, and remote/headless installs.
  await hydrateCliEnvironmentForAppLaunch(true)

  const userDataPath = readWorkerFlagValue(argv, '--user-data') ?? resolveWorkerUserDataDir()
  const bindHostname = readWorkerFlagValue(argv, '--hostname') ?? '127.0.0.1'
  const hostname = readWorkerFlagValue(argv, '--advertise-hostname') ?? bindHostname
  const port = resolvePort(argv) ?? 0
  const token = secrets.token
  const resolvedWebUiPasswordHash = secrets.webUiPassword
    ? await hashWebUiPassword(secrets.webUiPassword)
    : secrets.webUiPasswordHash
  const bindRefusal = resolveWorkerBindRefusal({
    bindHostname,
    webUiPasswordConfigured: Boolean(resolvedWebUiPasswordHash),
    allowInsecureBind: hasFlag(argv, '--allow-insecure-bind'),
  })
  if (bindRefusal) {
    throw new Error(bindRefusal)
  }
  const parentPid = resolveParentPid(argv)
  const enableWebUi = !hasFlag(argv, '--disable-web-ui')
  const startedBy = resolveStartedBy(argv)
  const enableDebugRoutes = isEnvFlagEnabled('OPENCOVE_ENABLE_DEBUG_ROUTES')
  const allowQueryToken =
    hasFlag(argv, '--allow-query-token') || isEnvFlagEnabled('OPENCOVE_ALLOW_QUERY_TOKEN')
  // Only a Desktop parent reads the token from our stdout (a private pipe). Anywhere else stdout
  // is a terminal or a log, so print where the token lives instead.
  const connectionFilePath = resolve(userDataPath, WORKER_CONTROL_SURFACE_CONNECTION_FILE)
  const formatReadyLine = (info: Record<string, unknown>): string =>
    formatWorkerReadyLine(info, { includeToken: startedBy === 'desktop', connectionFilePath })
  const appVersion =
    getRuntimeBuildIdentity()?.appVersion ?? readWorkerFlagValue(argv, '--app-version')

  const first = await acquireWorkerSingleInstanceLock(userDataPath)
  const settled =
    first.status === 'acquired'
      ? first
      : await settleStartContention({
          tryAcquire: () => acquireWorkerSingleInstanceLock(userDataPath),
          inspectWinner: async () => {
            const connectionInfo = await resolveControlSurfaceConnectionInfoFromUserData({
              userDataPath,
              fileName: WORKER_CONTROL_SURFACE_CONNECTION_FILE,
              requireLivePid: false,
            })
            if (!connectionInfo) {
              return 'unpublished'
            }
            const reusePolicy = resolveLocalWorkerReusePolicy(connectionInfo, {
              launcherStartedBy: startedBy,
              desktopAppVersion: appVersion,
            })
            if (reusePolicy.canReuse !== true) {
              return 'incompatible'
            }
            return (await isWorkerConnectionAlive(connectionInfo, {
              expectedAppVersion: reusePolicy.expectedAppVersion,
            }))
              ? { reuse: connectionInfo }
              : 'unreachable'
          },
          waitMs: startContentionWaitMs(startedBy),
          now: Date.now,
          sleep: ms => new Promise(done => setTimeout(done, ms)),
        })
  if (settled.status === 'reuse') {
    process.stdout.write(formatReadyLine({ ...settled.info }))
    process.stderr.write(
      '[opencove-worker] Local Worker already running for this user data; printed existing connection info.\n',
    )
    process.exit(0)
  }
  if (settled.status === 'refused') {
    process.stderr.write(
      '[opencove-worker] Worker owner is busy but its connection is not reachable; refusing replacement.\n',
    )
    process.exit(1)
  }
  const lock = settled

  // @compat legacy-managed-agent-hooks
  reportLegacyManagedHookCleanupFailures(await cleanupLegacyManagedHooksAtStartup(homedir()))

  const approvedWorkspaces = createApprovedWorkspaceStoreForPath(
    resolve(userDataPath, 'approved-workspaces.json'),
  )
  const approvedRoots = readRepeatedWorkerFlagValues(argv, '--approve-root')
  await Promise.all(approvedRoots.map(rootPath => approvedWorkspaces.registerRoot(rootPath)))

  const forceHookBindFailure =
    process.env.NODE_ENV === 'test' && process.env.OPENCOVE_TEST_CLAUDE_HOOK_BIND_FAILURE === '1'
  const forceHookInstallFailure =
    process.env.NODE_ENV === 'test' && process.env.OPENCOVE_TEST_CLAUDE_HOOK_INSTALL_FAILURE === '1'
  const claudeHookChannel = createClaudeHookChannel({
    ...(forceHookBindFailure ? { port: -1 } : {}),
    ...(forceHookInstallFailure
      ? {
          prepare: async () => ({ state: 'error' as const, detail: 'test_prepare_failure' }),
        }
      : {}),
  })
  const forceCodexHookBindFailure =
    process.env.NODE_ENV === 'test' && process.env.OPENCOVE_TEST_CODEX_HOOK_BIND_FAILURE === '1'
  const forceCodexHookInstallFailure =
    process.env.NODE_ENV === 'test' && process.env.OPENCOVE_TEST_CODEX_HOOK_INSTALL_FAILURE === '1'
  const codexHookChannel = createCodexHookChannel({
    ...(forceCodexHookBindFailure ? { port: -1 } : {}),
    ...(forceCodexHookInstallFailure
      ? {
          prepare: async () => ({ state: 'error' as const, detail: 'test_prepare_failure' }),
        }
      : {}),
  })
  const piHookChannel = createPiHookChannel()
  const antigravityHookChannel = createAntigravityHookChannel()
  const agentHookChannels = {
    pi: piHookChannel,
    antigravity: antigravityHookChannel,
    'claude-code': claudeHookChannel,
    codex: codexHookChannel,
  }
  const codexSessionDiscovery = createCodexSessionDiscovery()
  const agentProviderRegistry = new AgentProviderRegistry(
    // Share the launch identity owner with the file state watcher.
    createBuiltinAgentProviderContributions({
      artifactRoot: createAgentLaunchArtifactRoot(userDataPath),
      appVersion,
      channels: agentHookChannels,
      codexSessionDiscovery,
      runtimeExecutable: process.execPath,
      runtimePlatform: process.platform,
      antigravityGlobalHookDirectory:
        // Tests run with the developer's HOME unless they opt in with an isolated one.
        process.env.NODE_ENV !== 'test' || process.env.OPENCOVE_TEST_ANTIGRAVITY_GLOBAL_HOOK === '1'
          ? join(userDataPath, 'runtime', 'antigravity-hook')
          : undefined,
      // Every hook channel receives the same Worker setting resolver from the activity runtime.
      residentPrimer: async residentContext =>
        (await claudeHookChannel.resolveResidentPrimer?.(residentContext)) ?? null,
    }),
  )
  const processEngine = createWorkerTerminalProcessEngine({ userDataPath })
  const failingSpawnCwd =
    process.env.NODE_ENV === 'test' ? process.env.OPENCOVE_TEST_PTY_SPAWN_FAILURE_CWD : undefined
  if (failingSpawnCwd) {
    // Contract tests: a spawn in this folder fails the way an exhausted host does (nothing starts).
    const spawn = processEngine.spawn.bind(processEngine)
    processEngine.spawn = async input => {
      if (input.cwd === failingSpawnCwd) {
        throw new Error('Test PTY spawn failure.')
      }
      return await spawn(input)
    }
  }
  const ptyRuntime = createHeadlessPtyRuntime({
    sessionDiscovery: codexSessionDiscovery,
    sessionObservation: createAgentSessionObservation(),
    processEngine,
  })

  const serverOptions = {
    userDataPath,
    hostname,
    bindHostname,
    port,
    token: token ?? undefined,
    approvedWorkspaces,
    ptyRuntime,
    ownsPtyRuntime: true,
    dbPath: resolve(userDataPath, 'opencove.db'),
    enableWebShell: enableWebUi,
    enableDebugRoutes,
    allowQueryToken,
    webUiPasswordHash: resolvedWebUiPasswordHash ?? null,
    connectionFileName: WORKER_CONTROL_SURFACE_CONNECTION_FILE,
    connectionStartedBy: startedBy,
    appVersion,
    deploymentId: readWorkerFlagValue(argv, '--deployment-id'),
    strictPersistence: hasFlag(argv, '--managed-runtime'),
    enableAgentTurnArchive: true,
    activationId: readWorkerFlagValue(argv, '--activation-id'),
    requestManagedShutdown: () => {
      void disposeAndExit(0)
    },
    // A managed runtime stops only through its lease-gated `worker.maintenance.stop`.
    requestWorkerShutdown: hasFlag(argv, '--managed-runtime')
      ? undefined
      : () => {
          void disposeAndExit(0)
        },
    agentHookChannels: [claudeHookChannel, codexHookChannel, piHookChannel, antigravityHookChannel],
    agentProviderRegistry,
  }
  const startServer = async () => {
    const candidate =
      selectWorkerComposition(startedBy) === 'desktop-managed'
        ? createDesktopManagedControlSurface({
            server: serverOptions,
            initialConfig: await readHomeWorkerConfigFile(userDataPath),
          })
        : registerControlSurfaceHttpServer(serverOptions)
    await candidate.ready
    return candidate
  }
  const server = await startServer()

  const info = await server.ready
  process.stdout.write(formatReadyLine({ ...info }))
  process.stderr.write(
    `[opencove-worker] ${selectWorkerComposition(startedBy) === 'desktop-managed' ? 'private control' : 'control surface'}: http://${info.hostname}:${info.port}/\n`,
  )
  const desktopWebStatus =
    'getWebAccessStatus' in server
      ? (server as DesktopManagedControlSurface).getWebAccessStatus()
      : null
  const activeWebAddress = desktopWebStatus
    ? desktopWebStatus.state === 'active'
      ? desktopWebStatus.address
      : null
    : enableWebUi
      ? { hostname: info.hostname, bindHostname, port: info.port }
      : null
  if (activeWebAddress) {
    process.stderr.write(
      `[opencove-worker] web ui: http://${activeWebAddress.hostname}:${activeWebAddress.port}/\n`,
    )
    if (enableDebugRoutes) {
      process.stderr.write(
        `[opencove-worker] debug shell: http://${activeWebAddress.hostname}:${activeWebAddress.port}/debug/shell\n`,
      )
    }
  } else if (desktopWebStatus?.state === 'failed' || desktopWebStatus?.state === 'degraded') {
    process.stderr.write(`[opencove-worker] web ui unavailable: ${desktopWebStatus.error}\n`)
  } else {
    process.stderr.write('[opencove-worker] web ui: disabled\n')
  }
  if (activeWebAddress?.bindHostname === '0.0.0.0' || activeWebAddress?.bindHostname === '::') {
    process.stderr.write(
      `[opencove-worker] Web UI listening on all interfaces. Use your machine's LAN IP to connect from other devices.\n`,
    )
  }
  const passwordRequired =
    desktopWebStatus?.state === 'active' || desktopWebStatus?.state === 'degraded'
      ? desktopWebStatus.passwordRequired
      : Boolean(resolvedWebUiPasswordHash)
  process.stderr.write(
    `[opencove-worker] auth required (use Authorization: Bearer <token>${passwordRequired ? ' or /auth/login password' : ' or a Desktop-issued /auth/claim ticket'})\n`,
  )

  const disposeAndExit = createWorkerShutdown(
    () => server.dispose(),
    () => lock.release(),
  )

  parentShutdown.activate(() => {
    void disposeAndExit(0)
  })

  process.once('SIGINT', () => {
    void disposeAndExit(0)
  })
  process.once('SIGTERM', () => {
    void disposeAndExit(0)
  })

  if (typeof parentPid === 'number') {
    const timer = setInterval(() => {
      try {
        process.kill(parentPid, 0)
      } catch {
        process.stderr.write('[opencove-worker] parent process exited; shutting down.\n')
        void disposeAndExit(0)
      }
    }, 1_000)
    timer.unref()
  }
}

void main().catch(error => {
  const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error)
  process.stderr.write(`[opencove-worker] ${detail}\n`)
  process.exit(1)
})
