export const deVoiceShortcuts = {
  group: {
    title: 'Sprache',
    help: 'Taste halten, um mit deinem Boss-Agent zu sprechen. Loslassen sendet.',
  },
  command: {
    title: 'Push-to-Talk',
    help: 'Halten, um einen Sprachbefehl für den Boss-Agent aufzunehmen.',
  },
}

export const deVoice = {
  voice: {
    settings: {
      groupTitle: 'Sprachsteuerung',
      groupHelp:
        'Halte die Push-to-Talk-Taste oder -Schaltfläche, sprich einen Befehl, und der Boss-Agent führt ihn aus. Sprache wird auf diesem Server verarbeitet und geht nirgendwo sonst hin.',
      enabledLabel: 'Sprachsteuerung aktivieren',
      enabledHelp:
        'Die Spracheinstellungen gelten für alle, die diesen Server nutzen. Der erste Druck nach einer Pause dauert ein paar Sekunden, während die Modelle laden.',
      notInstalled:
        'Sprache ist auf diesem Server nicht installiert: Es fehlen die Sprachmodelle. Bitte die Person, die ihn betreibt, sie zu installieren.',
      engineLabel: 'Engine',
      engineHelp: 'Lokal führt Whisper und Pocket TTS auf diesem Server aus.',
      engineLocal: 'Lokal (Whisper + Pocket TTS)',
      engineRealtime: 'OpenAI Realtime',
      comingSoon: 'Demnächst',
      languageLabel: 'Antwortsprache',
      languageHelp:
        'Automatisch antwortet in der Sprache, in der du gesprochen hast. Die Stimme ist die auf diesem Server installierte.',
      voiceMissing:
        'Auf diesem Server ist keine Stimme für {{languages}} installiert, daher können Antworten darin nicht vorgelesen werden.',
      languages: {
        auto: 'Automatisch',
        de: 'Deutsch',
        en: 'Englisch',
      },
      bossLabel: 'Boss-Agent',
      bossHelp: 'Der Agent, der deine Sprachbefehle bekommt.',
      bossNone: 'Keiner',
      bossMissing: 'Wähle einen Agent. Der zuvor gewählte wurde geschlossen.',
      bossNoAgents: 'Öffne zuerst einen Agent auf dem Canvas.',
      speakRepliesLabel: 'Antworten vorlesen',
      speakRepliesHelp:
        'Wenn der Boss fertig ist, eine kurze Zusammenfassung der Antwort vorlesen.',
      shortcutHelp:
        'Push-to-Talk-Taste: {{shortcut}}. Ändern unter Einstellungen > Schnellaktionen.',
    },
    target: {
      choose: 'Agent wählen',
      chooseLabel: 'Agent wählen, an den Sprache geht',
      buttonLabel: 'Sprache geht an {{boss}}. Anderen Agent wählen',
      menuLabel: 'Sprechen mit',
    },
    holdButton: {
      label: 'Halten, um mit {{boss}} zu sprechen',
    },
    indicator: {
      loadingModels: 'Lade Sprachmodelle…',
      loadingModelsProgress: 'Lade Sprachmodelle: {{percent}} %',
      notInstalled: 'Sprache ist auf diesem Server nicht installiert.',
      listening: 'Höre zu…',
      transcribing: 'Transkribiere…',
      sending: 'Sende an {{boss}}',
      waiting: '{{boss}} arbeitet',
      speaking: 'Spreche',
      cancelled: 'Abgebrochen',
      engineError: 'Sprachmodelle konnten nicht geladen werden: {{message}}',
      errors: {
        'no-speech':
          'Keine Sprache gehört. Halte die Taste oder Schaltfläche und versuche es erneut.',
        'no-boss': 'Wähle einen Boss-Agent unter Einstellungen > Agent > Sprache.',
        'mic-failed': 'Das Mikrofon ist nicht verfügbar.',
        'transcribe-failed': 'Die Sprache konnte nicht in Text umgewandelt werden.',
        'send-failed': 'Der Befehl konnte nicht an den Boss-Agent gesendet werden.',
        'speak-failed': 'Die Antwort konnte nicht vorgelesen werden.',
      },
    },
  },
}
