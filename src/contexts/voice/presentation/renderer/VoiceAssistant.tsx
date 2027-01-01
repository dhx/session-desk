import React, { useMemo } from 'react'
import type { AgentSettings } from '@contexts/settings/domain'
import { listVoiceBossAgents, type VoiceWorkspaces } from './bossChannel'
import { useVoiceAssistant } from './useVoiceAssistant'
import { VoiceHoldButton } from './VoiceHoldButton'
import { VoiceIndicator } from './VoiceIndicator'
import { VoiceTargetPicker } from './VoiceTargetPicker'

export function VoiceAssistant({
  settings,
  workspaces,
  onPickBoss,
}: {
  settings: Pick<AgentSettings, 'voice' | 'keybindings'>
  workspaces: VoiceWorkspaces
  onPickBoss: (nodeId: string) => void
}): React.JSX.Element | null {
  const { enabled, turn, engine, hold } = useVoiceAssistant(settings, workspaces)
  const bossNodeId = settings.voice.bossNodeId
  const agents = useMemo(() => listVoiceBossAgents(workspaces), [workspaces])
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
          showWorkspace={workspaces.length > 1}
          onPick={onPickBoss}
        />
      ) : null}
    </>
  )
}
