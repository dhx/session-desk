export const deRole = {
  roleTemplates: {
    intro:
      'Eine Rolle ist ein gespeicherter Satz Anweisungen, dem ein Agent bei jedem Lauf folgt. Starte mit einer Vorlage:',
    blank: 'Leer beginnen',
    reviewer: {
      name: 'Code-Reviewer',
      description: 'Prüft eine Änderung auf Fehler und Risiken.',
      prompt:
        'Du bist ein strenger Code-Reviewer. Prüfe die aktuelle Änderung (oder den unten angegebenen Umfang). Liste Fehler, Risiken und fehlende Tests nach Schwere, jeweils mit Datei, Zeile und einem Vorschlag zur Behebung. Ändere keinen Code.',
      inputHint: 'Was geprüft werden soll: ein Branch, Dateien oder ein Commit',
    },
    tester: {
      name: 'Test-Autor',
      description: 'Schreibt Tests für den angegebenen Code und bringt sie zum Laufen.',
      prompt:
        'Du schreibst Tests. Schreibe Tests für den unten angegebenen Code, für den Hauptpfad und Randfälle, mit dem Test-Framework und Stil des Projekts. Führe sie aus und korrigiere sie, bis sie bestehen, und liste dann die Fälle auf, die du hinzugefügt hast.',
      inputHint: 'Die Dateien oder das Feature, das getestet werden soll',
    },
    explainer: {
      name: 'Code-Erklärer',
      description: 'Erklärt, wie ein Stück Code funktioniert.',
      prompt:
        'Du erklärst Code. Lies den unten angegebenen Code und erkläre in einfachen Worten, was er tut, wie, den wichtigsten Datenfluss und die Fallstricke. Nur erklären; ändere keinen Code.',
      inputHint: 'Die Datei, Funktion oder Frage, die erklärt werden soll',
    },
  },
  roleCreator: {
    title: 'Neue Rolle',
    editTitle: 'Rolle bearbeiten',
    name: 'Name der Rolle',
    namePlaceholder: 'z. B. Product Manager',
    description: 'Beschreibung',
    descriptionPlaceholder: 'Kurz beschreiben, wann diese Rolle passt...',
    promptTemplate: 'Prompt-Vorlage',
    promptTemplatePlaceholder: 'Rolle, Verantwortung und Arbeitsweise beschreiben...',
    inputHint: 'Eingabehinweis der Rolle',
    inputHintPlaceholder: 'Optionaler Hinweis im Eingabefeld der Rolle...',
    outputFormat: 'Ausgabeformat',
    outputFormatPlaceholder: 'Optionales Ausgabeformat, z. B. PRD, Checkliste, Patch...',
    nameRequired: 'Der Name der Rolle fehlt.',
    promptRequired: 'Die Prompt-Vorlage fehlt.',
    duplicateName: 'In diesem Projekt gibt es bereits eine Rolle mit diesem Namen.',
  },
  roleActions: {
    more: 'Aktionen der Rolle',
    confirmDelete: 'Rolle löschen',
    deleteConfirmTitle: '„{{name}}“ löschen?',
    deleteConfirmUsage_one:
      '{{count}} Fenster auf dem Canvas verwendet sie. Es behält seine Einstellungen und kann die Rolle neu anlegen.',
    deleteConfirmUsage_other:
      '{{count}} Fenster auf dem Canvas verwenden sie. Sie behalten ihre Einstellungen und können die Rolle neu anlegen.',
    deleteConfirmUnused: 'Kein Fenster verwendet sie. Das lässt sich nicht rückgängig machen.',
  },
  roleNode: {
    agent: 'Agent',
    deleteRoleNode: 'Rollenfenster löschen',
    input: 'Eingabe',
    inputHint: 'Eingabe für diese Rolle...',
    run: 'Ausführen',
    lastRun: 'Zuletzt ausgeführt {{timestamp}}',
    noRuns: 'Noch nicht ausgeführt',
    missingRoleDefinition: 'Die Definition dieser Rolle fehlt.',
    edgeLabel: 'Rollenlauf: {{role}}',
    launching: 'Agent startet…',
    runAgain: 'Erneut ausführen',
    runCount_one: '{{count}}-mal ausgeführt · {{timestamp}}',
    runCount_other: '{{count}}-mal ausgeführt · {{timestamp}}',
    runHistoryTitle: 'Läufe',
    runHistoryOpen: 'Fenster offen',
    runHistoryClosed: 'Fenster geschlossen',
    runHistoryNoInput: 'Keine Eingabe',
    locateAgent: 'Fenster zeigen',
    previousRunOpen: 'Der Agent des letzten Laufs ist noch offen.',
    deletedBadge: 'Gelöscht',
    deletedMessage:
      'Diese Rolle wurde aus dem Projekt gelöscht. Das Fenster hat ihre Einstellungen noch.',
    restoreDefinition: 'Aus diesen Einstellungen neu anlegen',
  },
} as const
