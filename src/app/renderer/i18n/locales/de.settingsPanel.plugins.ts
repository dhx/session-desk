export const deSettingsPanelPlugins = {
  emptyTitle: 'Hier gehören deine Werkzeuge hin',
  emptyHelp:
    'Installiere ein Plugin, um ein Canvas-Werkzeug, Befehle oder Skills hinzuzufügen. Die Dokumentationsbibliothek hilft dir beim Einstieg.',
  library: {
    articles: {
      HOST_API: {
        title: 'Übersicht der Host-API',
        description: 'Alle Fähigkeiten, explizite Ziele und Lebensdauer von Ressourcen.',
      },
      FILESYSTEM: {
        title: 'Dateien und Überwachung',
        description: 'Lokale und entfernte Dateioperationen und abgetastete Verzeichnisänderungen.',
      },
      CANVAS_API: {
        title: 'Fenster und Sessions',
        description: 'Canvas-Fenster, Terminals und Agents anlegen, ansprechen und steuern.',
      },
      EVENTS: {
        title: 'Lebenszyklus-Abonnements',
        description: 'Begrenzte Schnappschuss-Änderungen und ausdrückliches Abmelden.',
      },
      SIDEBAR: {
        title: 'Bäume in der Seitenleiste',
        description: 'Deklarative Projektbereiche und Aktionen im Backend.',
      },
      overview: {
        title: 'Plugin-Leitfaden',
        description: 'Die vollständige Einführung und der Index der CLI-Befehle.',
      },
      THEMES: {
        title: 'Theme-Entwicklung',
        description: 'Grundlagen, Materialien, Komponenten-Skins und Bewegung.',
      },
      HOST_EXTENSIONS: {
        title: 'Beiträge zum Host',
        description: 'Plugin-Einstellungen, Themes, Menüs und stabile Host-Grenzen.',
      },
      DISTRIBUTION: {
        title: 'Verteilung über Git',
        description: 'Plugin-Code finden, installieren, aktualisieren und wiederherstellen.',
      },
      TARGETS: {
        title: 'Projekte und Ausführung',
        description: 'Lokale und entfernte Dateien, explizite Ziele und abbrechbare Arbeit.',
      },
      COMPATIBILITY: {
        title: 'Kompatibilität und Releases',
        description: 'Worker-Versionen, unterstützte Plattformen und Migration von Plugin-Daten.',
      },
      ROADMAP: {
        title: 'Plugin-Roadmap',
        description: 'Aktuelle Fähigkeiten und die nächsten Entwicklungsschwerpunkte.',
      },

      start: {
        title: 'Was Plugins können',
        description: 'Canvas-Werkzeuge, Agent-Befehle und ein Platz für deinen Arbeitsablauf.',
      },
      install: {
        build: 'Build-Strategie',
        prebuilt: 'Fertige Dateien',
        script: 'Paket-Skript',
        output: 'Build-Ausgabeverzeichnis',
        buildHelp:
          'npm braucht package-lock.json, pnpm braucht pnpm-lock.yaml. Abhängigkeiten werden ohne Lifecycle-Skripte installiert, dann läuft das gewählte Skript mit normalen Worker-Rechten.',

        title: 'Installieren und verwenden',
        description: 'Ein Paket installieren, seine Tastenkürzel wählen und deine Daten behalten.',
      },
      build: {
        title: 'Dein erstes Plugin bauen',
        description: 'Eine praktische Anleitung mit dem lauffähigen Beispiel Hello Clock.',
      },
      reference: {
        title: 'Die passende Referenz finden',
        description: 'Passende API, Gestaltungsleitfaden und Befehle für deinen Agent finden.',
      },
      authoring: {
        title: 'Entwickeln und prüfen',
        description: 'Laufzeit einrichten, iterieren und Abnahmeprüfungen.',
      },
      api: {
        title: 'Plugin-API',
        description: 'Verträge für Manifest, View-SDK, Backend und Speicher.',
      },
      design: {
        title: 'Visuelles Designsystem',
        description: 'Layout, Themes, Typografie und Grundbestand an Bedienelementen.',
      },
      commands: {
        title: 'Befehle und Skills',
        description: 'Deklarierte Operationen, Fensterziele und Automatisierung durch Agents.',
      },
      example: {
        title: 'Beispiel Hello Clock',
        description: 'Dateien und Verhalten im lauffähigen Startpaket.',
      },
      runtime: {
        title: 'Zuständigkeit der Laufzeit',
        description: 'Referenz für Host-Entwicklung: Installationen, Views und Backends.',
      },
    },
    button: 'Dokumentation',
    title: 'Plugin-Bibliothek',
    description:
      'Erfahre, was Plugins können, folge einer Anleitung oder finde die Referenz für dein nächstes Werkzeug. Mit diesem Build offline verfügbar.',
    back: 'Gesamte Dokumentation',
    start: 'Einstieg',
    tutorial: 'Etwas bauen',
    reference: 'Technische Referenz',
  },
  install: {
    build: 'Build-Strategie',
    prebuilt: 'Fertige Dateien',
    script: 'Paket-Skript',
    output: 'Build-Ausgabeverzeichnis',
    buildHelp:
      'npm braucht package-lock.json, pnpm braucht pnpm-lock.yaml. Abhängigkeiten werden ohne Lifecycle-Skripte installiert, dann läuft das gewählte Skript mit normalen Worker-Rechten.',

    title: 'Plugin installieren',
    close: 'Installation schließen',
    source: 'Plugin-Quelle',
    git: 'Git-Repository',
    local: 'Lokales Verzeichnis',
    discover: 'Entdecken',
    searchLabel: 'Plugins auf GitHub finden',
    discoveryHelp:
      'Öffentliche Repositorys durchsuchen. Prüfe ein Projekt, bevor du es wählst; ein Treffer wird durch Auswählen nicht installiert.',
    repository: 'Repository-URL',
    directory: 'Verzeichnis auf dem Laufzeitrechner',
    options: 'Optionale Repository-Einstellungen',
    ref: 'Branch, Tag oder Commit',
    packageDirectory: 'Plugin-Verzeichnis im Repository',
    gitHelp:
      'Aus einem Repository installieren, dem du vertraust. Nutze die optionalen Einstellungen, wenn seine README ein Paketverzeichnis oder einen Build verlangt.',
    localHelp:
      'Ein absolutes Verzeichnis auf dem verbundenen Laufzeitrechner verwenden. Die Quelldateien bleiben deine.',
    working: 'Arbeite…',
    search: 'GitHub durchsuchen',
    confirm: 'Plugin installieren',
    failed: 'Das Plugin konnte nicht installiert werden.',
    noResults: 'Keine passenden Repositorys. Versuche eine andere Suche.',
    choose: 'Repository wählen',
  },
  repository: {
    back: 'Suchergebnisse',
    loading: 'Lese Repository…',
    details: 'Details ansehen',
    choose: 'Diesen geprüften Commit verwenden',
    hostVersion: 'OpenCove-Version',
    platforms: 'Worker-Systeme',
    allPlatforms: 'Alle Systeme (nicht unabhängig geprüft)',
    notDeclared: 'Nicht angegeben',
    readOnly:
      'Nur Inhalt des Repositorys. Hier wird nichts installiert oder ausgeführt. Die Installation verwendet den oben gezeigten Commit; die Build-Optionen kannst du als Nächstes ändern.',
    noReadme: 'In dieser Revision wurde keine README gefunden.',
  },
  source: {
    installCandidateHelp:
      'Es wurde keine Version installiert. Die Arbeitskopie bleibt erhalten, damit du das gemeldete Problem beheben und sie ausdrücklich anwenden kannst.',
    candidateFailed: 'Build oder Aktivierung fehlgeschlagen',
    updateRef: 'Branch, Tag oder Commit aktualisieren',
    candidates: 'Updates, die Aufmerksamkeit brauchen',
    candidateHelp:
      'Deine aktuelle Version läuft weiter. Prüfe die separate Arbeitskopie, löse und committe Konflikte und wende sie dann ausdrücklich an.',
    conflict: 'Merge-Konflikt',
    prepared: 'Bereit zur Prüfung',
    stale: 'Kandidat ist veraltet',
    staleHelp:
      'Die Installation oder die ursprüngliche Quelle hat sich geändert. Bereite ein frisches Update vor und übernimm eine bereits geprüfte Lösung; dieser Kandidat kann die aktuelle Version nicht ersetzen.',
    inspectCandidate: 'Arbeitskopie ansehen',
    workerDirectory:
      'Dieses Verzeichnis liegt auf dem verbundenen Worker. Es ist von deiner aktiven Quelle getrennt.',
    copyPath: 'Verzeichnis kopieren',
    applyCandidate: 'Gelösten Kandidaten anwenden',
    copyResolution: 'Anleitung zur Lösung kopieren',
    resolvePrompt:
      'Prüfe den OpenCove-Plugin-Kandidaten unter {{directory}} auf dem verbundenen Worker. Lies zuerst opencove plugin guide. Löse Merge-Konflikte oder das gemeldete Build-Problem, prüfe die Änderungen und committe die Lösung. Setze die ursprüngliche Quelle nicht zurück und überschreibe sie nicht. Wende erst an, wenn alles bereit ist, mit: opencove plugin apply {{candidate}}. Ist der Kandidat veraltet, bereite ein frisches Update vor und behalte die geprüften Änderungen.',

    repository: 'Repository',
    dirty:
      'Deine Quelle hat lokale Änderungen. Ein Update wird in einer separaten Arbeitskopie zusammengeführt.',
    check: 'Nach Updates suchen',
    update: 'Update anwenden',
    available:
      'Ein Upstream-Update ist verfügbar. Deine aktuelle Version bleibt aktiv, bis das Update gelingt.',
    current: 'Diese Quelle ist aktuell.',
    failed: 'Das Update wurde nicht abgeschlossen. Deine aktuelle Version ist weiter aktiv.',
    history: 'Frühere Versionen',
    rollbackHelp:
      'Plugin-Code aus einer gespeicherten Version wiederherstellen. Deine Daten bleiben erhalten und werden nicht zurückgesetzt.',
    revision: 'Gespeicherte Version',
    choose: 'Version wählen',
    rollback: 'Version wiederherstellen',
  },
  tools: {
    commands: 'Befehle',
    skills: 'Skills',
    skillsHelp:
      'Gib deinem Agent den Installations-Prompt, damit er sein Skill-Verzeichnis wählt und installiert.',
    copySkill: 'Installations-Prompt kopieren',
    copyCommand: 'Befehl {{name}} kopieren',
    copy: 'Kopieren',
    copied: 'Kopiert',
    withoutWindow: 'Läuft, ohne ein Fenster zu öffnen.',
    selectedWindow:
      'Gib ein Fenster an. Ist es auf mehreren Geräten offen, gib auch eine Ansicht an.',
    singleWindow:
      'Verwendet ein Fenster projektübergreifend auf diesem Worker. Zum Anlegen braucht es ein Projekt.',
  },
  installedTitle: 'Installiert',
  installedHelp:
    'Wähle ein Plugin, um seine Dokumentation zu lesen und seine Einstellungen zu verwalten. Deaktivieren behält seine Fenster und Daten.',
  builtIn: 'Eingebaut',
  local: 'Lokales Plugin',
  refresh: 'Plugins aktualisieren',
  reload: 'Neu laden',
  uninstall: 'Deinstallieren',
  uninstallHelp:
    'Quelldateien, gespeicherte Daten und Canvas-Fenster bleiben für eine Neuinstallation erhalten.',
  logs: 'Laufzeit-Logs',
  runtime: {
    loading: 'Lade Plugin…',
    failed: 'Plugin konnte nicht starten',
    retry: 'Erneut versuchen',
    manage: 'Lokales Plugin verwalten',
  },
  version: 'Version {{version}}',
  enable: '{{name}} aktivieren',
  enabled: 'Aktiviert',
  disabled: 'Deaktiviert',
  back: 'Alle Plugins',
  details: 'Details zu {{name}} ansehen',
  documentation: 'Plugin-Dokumentation',
  preview: {
    start: 'Vorschau starten',
    stop: 'Vorschau schließen',
    localHint: 'Verwendet eigene Vorschaudaten. Schließen beendet die Vorschau.',

    title: 'Live-Vorschau',
    hint: 'Ziehe das Fenster, ändere seine Größe oder klappe es ein, um es auszuprobieren.',
    reset: 'Vorschau zurücksetzen',
    restore: 'Fenster wiederherstellen',
    sample: 'Beispiel-Repository',
    enableToPreview: 'Aktiviere das Plugin, um es in der Vorschau zu sehen.',
    unavailable: 'Vorschau nicht verfügbar',
    closed: 'Vorschaufenster geschlossen',
    updated: 'Vorschau aktualisiert',
  },
  capabilitiesLabel: 'Verfügbar in',
  contributions: {
    sidebar: 'In der Seitenleiste zeigen',
    sidebarDescription: 'Die Bereiche dieses Plugins in der Projekt-Seitenleiste zeigen.',
    nodeHeader: 'In der Fensterkopfzeile zeigen',
    nodeHeaderDescription:
      'Eine Link-Schaltfläche in der Kopfzeile von Terminal- und Agent-Fenstern',
    title: 'Zeigen in',
    help: 'Wähle, wo dieses Plugin erscheint. Bestehende Fenster bleiben unverändert.',
    actionBar: 'In der Aktionsleiste zeigen',
    actionBarDescription: 'Rechts auf dem Canvas',
    contextMenu: 'Im Rechtsklickmenü zeigen',
    contextMenuDescription: 'Im Menü auf einer leeren Canvas-Fläche',
  },
  capabilities: {
    sidebar: 'Seitenleiste',
    nodeHeader: 'Fensterkopfzeile',
    preferences: 'Einstellungen',
    themes: 'Themes',
    canvas: 'Canvas-Fenster',
    actionBar: 'Aktionsleiste',
    contextMenu: 'Rechtsklickmenü',
  },
  guideTitle: 'Ein Plugin bauen',
  guideHelp:
    'Führe diesen Befehl in einem Terminal aus oder gib ihn deinem Agent, um die Plugin-README und die Entwicklungsdateien zu finden.',
  copyGuide: 'Befehl für den Leitfaden kopieren',
  copied: 'Befehl kopiert',
  copyFailed: 'Der Befehl konnte nicht kopiert werden. Markiere und kopiere den Befehl oben.',
} as const
