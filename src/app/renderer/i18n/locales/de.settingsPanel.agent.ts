export const deSettingsPanelAgent = {
  residentContextLabel: 'Agents über OpenCove informieren',
  residentContextSuggest: 'Vorschlagen',
  residentContextOff: 'Aus',
  residentContextHelp:
    'Unterstützten lokalen Agents eine kurze Anleitung zum Canvas mitgeben. Änderungen gelten, wenn eine Session startet oder ihr Kontext zurückgesetzt wird. Ausschalten entfernt bereits gesendete Hinweise nicht.',
  title: 'Agent',
  defaultAgentLabel: 'Standard-Agent',
  defaultAgentHelp: 'Der Standard-KI-Anbieter für neue Aufgaben und Terminals.',
  agentListLabel: 'Agents',
  agentProviderOrderLabel: 'Reihenfolge im Agent-Menü',
  agentProviderOrderHelp: 'Der erste Agent ist der Standard für neue Aufgaben und Terminals.',
  reorderLabel: '{{provider}} verschieben',
  reorderInstructions:
    'Leertaste nimmt einen Agent auf, Pfeiltasten verschieben, Leertaste legt ab, Escape bricht ab.',
  reorderStarted: '{{provider}} an Position {{position}} aufgenommen.',
  reorderMoved: '{{provider}} an Position {{position}} verschoben.',
  reorderDropped: '{{provider}} an Position {{position}} abgelegt.',
  reorderCancelled: 'Verschieben von {{provider}} abgebrochen.',
  defaultBadge: 'Standard',
  configure: 'Konfigurieren',
  done: 'Fertig',
  envSummary_one: '{{count}} Umgebungsvariable',
  envSummary_other: '{{count}} Umgebungsvariablen',
  envSummaryNone: 'Keine Umgebungsvariablen',
  moveUp: 'Nach oben',
  moveDown: 'Nach unten',
  codexReuseRunningAppServerLabel: 'Laufenden Codex-App-Server wiederverwenden',
  codexReuseRunningAppServerHelp:
    'Wird ein laufender Codex-App-Server wiederverwendet, kann OpenCove dem Agent keine Prompts senden und sieht nur einen eingeschränkten Status. Gilt für neu gestartete Agents.',
  fullAccessLabel: 'Vollzugriff',
  fullAccessHelp:
    'Agents dürfen ihre Sandbox verlassen und ohne Rückfrage handeln. Standardmäßig aus. Der Server kann das mit OPENCOVE_AGENT_FULL_ACCESS=deny sperren.',
  fullAccessOffHelp:
    'Aus: Agents bleiben in ihrer Sandbox und fragen, bevor sie Befehle ausführen oder Dateien ändern. Claude Code läuft im Auto-Modus: Ein Klassifikator prüft jede Aktion, statt dich zu fragen.',
  fullAccessOnHelp:
    'Ein: Agents führen Befehle aus und ändern Dateien ohne Rückfrage. Nur für Projekte einschalten, denen du vertraust.',
} as const
