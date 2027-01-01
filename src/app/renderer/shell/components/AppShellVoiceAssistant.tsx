import type { JSX } from 'react'
import {
  isSameVoiceBossAgents,
  listVoiceBossAgents,
  VoiceAssistant,
  type VoiceBossAgent,
} from '@contexts/voice/presentation/renderer'
import { useAppStoreSelection } from '../store/appStoreSelectors'
import { useAppStore } from '../store/useAppStore'

const NO_AGENTS: readonly VoiceBossAgent[] = []

/**
 * Session Desk: hands the voice assistant the agents it can talk to. Contexts get no workspace
 * documents through the app state port, so the shell reads them. It selects the agents, not the
 * workspaces: a canvas write that changes no agent does not render voice, nor does any while voice
 * is off.
 */
export function AppShellVoiceAssistant(): JSX.Element {
  const agents = useAppStoreSelection(
    state =>
      state.agentSettings.voice.enabled ? listVoiceBossAgents(state.workspaces) : NO_AGENTS,
    isSameVoiceBossAgents,
  )
  const showWorkspace = useAppStore(state => state.workspaces.length > 1)
  const settings = useAppStore(state => state.agentSettings)
  const setAgentSettings = useAppStore(state => state.setAgentSettings)
  return (
    <VoiceAssistant
      settings={settings}
      agents={agents}
      showWorkspace={showWorkspace}
      onPickBoss={nodeId => {
        setAgentSettings(prev => ({ ...prev, voice: { ...prev.voice, bossNodeId: nodeId } }))
      }}
    />
  )
}
