export const deSettingsPanelAgent = {
  residentContextLabel: 'Agents über OpenCove informieren',
  residentContextSuggest: 'Vorschlagen',
  residentContextOff: 'Aus',
  residentContextHelp:
    'Unterstützten lokalen Agents eine kurze Anleitung zum Canvas mitgeben. Änderungen gelten, wenn eine Session startet oder ihr Kontext zurückgesetzt wird. Ausschalten entfernt bereits gesendete Hinweise nicht.',
  controlLevelLabel: 'Agent-Kontrolle',
  controlLevelOperator: 'Operator',
  controlLevelCollaborator: 'Collaborator',
  controlLevelHelp: 'Lege fest, was Agents auf dem Canvas in OpenCove ändern dürfen.',
  controlLevelOperatorHelp:
    'Operator: Agents auf dem Canvas können alles, was du in OpenCove kannst, auch Einstellungen ändern, Plugins aktivieren, Projekte und Verbindungen hinzufügen und diese Stufe ändern.',
  controlLevelCollaboratorHelp:
    'Collaborator: Agents arbeiten mit Canvas, Dateien, Terminals und anderen Agents, können aber keine Plugins oder Einstellungen ändern, keine Projekte oder Verbindungen hinzufügen und diese Stufe nicht ändern.',
  workerAccessLabel: 'Agents verwalten den Worker',
  workerAccessHelp: 'Erlaube Operator-Agents, den Worker selbst zu verwalten.',
  workerAccessOnHelp:
    'An: Operator-Agents können auch die Worker-Konfiguration ändern, den Worker herunterfahren, den Browser-Zugang ändern und eine angemeldete Web-Sitzung öffnen. Eine Web-Sitzung, die ein Agent öffnet, ist durch die Stufe nicht begrenzt.',
  workerAccessOffHelp:
    'Aus: Nur du verwaltest den Worker, unter Einstellungen → Worker. Ein Agent kann das ausschalten, aber nur du kannst es einschalten.',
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
