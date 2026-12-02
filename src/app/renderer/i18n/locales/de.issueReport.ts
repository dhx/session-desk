export const deIssueReport = {
  open: 'Problem melden',
  title: 'Problem melden',
  summaryLabel: 'Zusammenfassung',
  summaryPlaceholder: 'Agent starten funktioniert nach dem Update nicht mehr',
  descriptionLabel: 'Details',
  descriptionPlaceholder: 'Was hast du versucht, und was ist passiert?',
  typeLabel: 'Art des Problems',
  types: {
    runAgentFailed: 'Agent starten',
    appError: 'App',
    other: 'Sonstiges',
  },
  defaultSummary: {
    runAgentFailed: 'Agent starten fehlgeschlagen',
    appError: 'Problem mit der OpenCove-App',
    other: 'OpenCove-Problem',
  },
  includedDetails: 'Enthaltene Details',
  includedDetailsSummary:
    'Version, Betriebssystem, Worker, Agent-Setup, Prozess-Schnappschuss, geschwärzte Logs',
  includeLocalPaths: 'Lokale Pfade einschließen',
  localPathsHint:
    'Standardmäßig aus. Tokens und Geheimnisse werden immer geschwärzt; schalte das nur ein, wenn Pfade wichtig sind.',
  generated: 'Bericht bereit',
  generatedMeta: 'Gespeichert unter {{fileName}}',
  githubSubsetHint:
    'Das GitHub-Formular ist mit einem gekürzten Auszug vorausgefüllt. Hänge den gespeicherten Bericht zusätzlich an oder füge ihn ein, damit die vollständigen Logs und Ereignisse mitkommen.',
  generate: 'Bericht erstellen',
  regenerating: 'Wird erstellt...',
  copyReport: 'Bericht kopieren',
  copied: 'Kopiert',
  openGitHub: 'GitHub-Issue öffnen',
  showFile: 'Datei anzeigen',
  generateFailed: 'Der Bericht konnte nicht erstellt werden.',
  copyFailed: 'Der Bericht konnte nicht kopiert werden.',
  openFailed: 'GitHub konnte nicht geöffnet werden.',
  showFileFailed: 'Die Berichtsdatei konnte nicht angezeigt werden.',
} as const
