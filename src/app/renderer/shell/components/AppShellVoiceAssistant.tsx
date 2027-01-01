import type { JSX } from 'react'
import { VoiceAssistant } from '@contexts/voice/presentation/renderer'
import { useAppStore } from '../store/useAppStore'

/**
 * Session Desk: hands the voice assistant the workspaces it picks the boss agent from. Contexts
 * get no workspace documents through the app state port, and only this component renders again
 * when a workspace changes.
 */
export function AppShellVoiceAssistant(): JSX.Element {
  const workspaces = useAppStore(state => state.workspaces)
  const settings = useAppStore(state => state.agentSettings)
  const setAgentSettings = useAppStore(state => state.setAgentSettings)
  return (
    <VoiceAssistant
      settings={settings}
      workspaces={workspaces}
      onPickBoss={nodeId => {
        setAgentSettings(prev => ({ ...prev, voice: { ...prev.voice, bossNodeId: nodeId } }))
      }}
    />
  )
}
