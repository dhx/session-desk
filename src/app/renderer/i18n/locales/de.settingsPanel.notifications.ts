export const deSettingsPanelNotifications = {
  title: 'Benachrichtigungen',
  systemNotifications: {
    enabledLabel: 'Systembenachrichtigungen',
    enabledHelp: 'Werden nur gesendet, solange OpenCove im Hintergrund ist.',
  },
  agentStandbyBanner: {
    enabledLabel: 'Benachrichtigungen in der App',
    enabledHelp: 'Oben rechts eine Karte zeigen, wenn ein Agent dich braucht.',
    contextTitle: 'Kontext der Karte',
    contextHelp: 'Wähle, welche Kontext-Chips die Karte zeigt.',
    showTask: 'Aufgabe zeigen',
    showSpace: 'Space zeigen',
    showBranch: 'Branch zeigen',
    showPullRequest: 'PR zeigen',
  },
  sound: {
    enabledLabel: 'Hinweiston',
    enabledHelp: 'Benachrichtigungen in der App und im System teilen sich diesen einen Ton.',
    choiceLabel: 'Ton',
    choices: {
      bit: 'Pixel',
      tide: 'Gezeiten',
      pebble: 'Kiesel',
    },
    preview: 'Probehören',
    volumeLabel: 'Lautstärke',
  },
} as const
