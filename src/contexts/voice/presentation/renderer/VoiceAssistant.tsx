import type React from 'react'
import type { AgentSettings } from '@contexts/settings/domain'
import type { VoiceBossAgent } from './bossChannel'
import { useVoiceAssistant } from './useVoiceAssistant'
import { VoiceHoldButton } from './VoiceHoldButton'
import { VoiceIndicator } from './VoiceIndicator'
import { VoiceTargetPicker } from './VoiceTargetPicker'

export function VoiceAssistant({
  settings,
  agents,
  showWorkspace,
  onPickBoss,
}: {
  settings: Pick<AgentSettings, 'voice' | 'keybindings'>
  /** The agents that can receive voice prompts. */
  agents: readonly VoiceBossAgent[]
  /** Name each agent's workspace in the picker. */
  showWorkspace: boolean
  onPickBoss: (nodeId: string) => void
}): React.JSX.Element | null {
  const { enabled, turn, engine, hold } = useVoiceAssistant(settings, agents)
  const bossNodeId = settings.voice.bossNodeId
  const bossTitle = agents.find(agent => agent.nodeId === bossNodeId)?.title ?? ''

  if (!enabled) {
    return null
  }
  return (
    <>
      <VoiceIndicator turn={turn} engine={engine} bossTitle={bossTitle} />
      {hold && bossTitle ? <VoiceHoldButton hold={hold} turn={turn} bossTitle={bossTitle} /> : null}
      {hold ? (
        <VoiceTargetPicker
          agents={agents}
          bossNodeId={bossTitle ? bossNodeId : null}
          showWorkspace={showWorkspace}
          onPick={onPickBoss}
        />
      ) : null}
    </>
  )
}
