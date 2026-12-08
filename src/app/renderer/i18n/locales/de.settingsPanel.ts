import { deSettingsPanelNotifications } from './de.settingsPanel.notifications'
import { deSettingsPanelAgent } from './de.settingsPanel.agent'
import { deSettingsPanelPlugins } from './de.settingsPanel.plugins'
import { deSettingsPanelAppearanceNext } from './de.settingsPanel.appearanceNext'
import { deSettingsPanelAgentDetail } from './de.settingsPanel.agentDetail'
import { deTerminalDisplayCalibration } from './de.terminalDisplayCalibration'
import { deSettingsPanelEndpoints } from './de.settingsPanel.endpoints'
import { deSettingsPanelAgentExecutable } from './de.settingsPanel.agentExecutable'
import { deSettingsPanelDiagnostics } from './de.settingsPanel.diagnostics'
import { deSettingsPanelLayout } from './de.settingsPanel.layout'
import { deSettingsPanelWorkspace } from './de.settingsPanel.workspace'
import { deWorkspaceCanvasNavigationShortcutCommands } from './de.settingsPanel.shortcuts.workspaceCanvasNavigation'
import { deVoiceShortcuts } from './de.voice'

export const deSettingsPanel = {
  plugins: deSettingsPanelPlugins,
  agentDetail: deSettingsPanelAgentDetail,
  appearanceNext: deSettingsPanelAppearanceNext,
  title: 'Einstellungen',
  search: {
    label: 'Einstellungen durchsuchen',
    placeholder: 'Suchen',
    noResults: 'Keine passenden Einstellungen',
  },
  nav: deSettingsPanelLayout.nav,
  navigation: deSettingsPanelLayout.navigation,
  navGroups: deSettingsPanelLayout.navGroups,
  pageDescriptions: deSettingsPanelLayout.pageDescriptions,
  groups: deSettingsPanelLayout.groups,
  general: {
    title: 'Allgemein',
    languageLabel: 'Anzeigesprache',
    languageHelp: 'Sprache der OpenCove-Oberfläche.',
    uiThemeLabel: 'Darstellung',
    uiThemeHelp: 'Wähle, wie OpenCove aussieht.',
    uiTheme: {
      dark: 'Cove',
      light: 'Cove Hell',
      system: 'Cove (System)',
    },
    interfaceFontSize: 'Schriftgröße der Oberfläche',
    terminalFontSize: 'Schriftgröße im Terminal',
    terminalFontFamily: 'Terminalschrift',
    terminalFontFamilyDefault: 'Standard',
    terminalFontFamilyLoading: 'Lade Schriften…',
    terminalFontFamilySearch: 'Schriften suchen…',
    terminalFontFamilyShowAll: 'Alle Schriften zeigen',
    terminalFontFamilyNoResults: 'Keine Schriften gefunden',
    terminalDisplayCalibration: deTerminalDisplayCalibration,
    updates: {
      title: 'Updates',
      help: 'GitHub-Releases folgen und wählen, wie OpenCove App-Updates anwendet.',
      currentVersionLabel: 'Aktuelle Version',
      policyLabel: 'Update-Verhalten',
      policyHelp: 'Updates ignorieren, vor dem Herunterladen fragen oder automatisch installieren.',
      channelLabel: 'Release-Kanal',
      channelHelp: 'Wähle, welchem Release-Strom OpenCove folgt.',
      statusLabel: 'Status',
      actionsLabel: 'Aktionen',
      checkNow: 'Nach Updates suchen',
      downloadNow: 'Update herunterladen',
      restartToUpdate: 'Zum Aktualisieren neu starten',
      policy: {
        off: 'Nicht aktualisieren',
        prompt: 'Nachfragen',
        auto: 'Automatisch aktualisieren',
      },
      channel: {
        stable: 'Stabil',
        nightly: 'Nightly',
      },
      status: {
        disabled: 'Die Update-Prüfung ist ausgeschaltet.',
        unsupported: 'In diesem Build gibt es keine Update-Prüfung.',
        unsupportedWithMessage: 'In diesem Build gibt es keine Update-Prüfung: {{message}}',
        idle: 'Warte auf die nächste Prüfung im Hintergrund.',
        checking: 'Prüfe GitHub-Releases…',
        available: 'Version {{version}} ist verfügbar.',
        downloading: 'Lade Version {{version}} herunter ({{percent}}).',
        downloaded: 'Version {{version}} ist bereit zur Installation.',
        upToDate: 'Du bist auf dem neuesten Stand.',
        error: 'Update fehlgeschlagen: {{message}}',
      },
    },
  },
  appearance: deSettingsPanelLayout.appearance,
  terminal: deSettingsPanelLayout.terminal,
  agent: deSettingsPanelAgent,
  agentEnv: {
    title: 'Umgebungsvariablen für Agents',
    help: 'Beim Start eines Agents Umgebungsvariablen hinzufügen oder überschreiben.',
    add: 'Variable hinzufügen',
    enabled: 'Aktiviert',
    keyLabel: 'Name der Variable',
    valueLabel: 'Wert der Variable',
    keyPlaceholder: 'KEY',
    valuePlaceholder: 'Wert',
  },
  agentExecutable: deSettingsPanelAgentExecutable,
  quickMenu: {
    title: 'Schnellbefehle und -phrasen',
    customize: 'Anpassen…',
    edit: 'Bearbeiten',
    invalidForm: 'Bitte fülle alle Pflichtfelder aus.',
    commands: {
      title: 'Schnellbefehle',
      help: 'Eigene Terminalbefehle oder URLs zum Kontextmenü des Workspace hinzufügen. Angeheftete Befehle erscheinen direkt im Hauptmenü.',
      add: 'Schnellbefehl hinzufügen',
      createTitle: 'Schnellbefehl anlegen',
      editTitle: 'Schnellbefehl bearbeiten',
      editorHelp:
        'Befehle laufen in einem neuen Terminalfenster. URLs öffnen sich in einem neuen Website-Fenster.',
      titleLabel: 'Titel',
      titlePlaceholder: 'Benenne deinen Befehl…',
      kindLabel: 'Typ',
      kind: {
        terminal: 'Terminalbefehl',
        url: 'URL öffnen',
      },
      commandLabel: 'Befehl',
      commandPlaceholder: 'z. B. pnpm test',
      urlLabel: 'URL',
      urlPlaceholder: 'https://example.com',
      enabled: 'Aktiviert',
      enabledHelp: 'Legt fest, ob dieser Befehl im Kontextmenü des Workspace erscheint.',
      pinned: 'Angeheftet',
      pinnedHelp:
        'Angeheftete Befehle erscheinen direkt im Haupt-Kontextmenü (über dem Untermenü Schnellbefehle).',
    },
    phrases: {
      title: 'Schnellphrasen',
      help: 'Häufige Phrasen über Kontextmenüs in das gerade fokussierte Eingabefeld einfügen.',
      add: 'Schnellphrase hinzufügen',
      createTitle: 'Schnellphrase anlegen',
      editTitle: 'Schnellphrase bearbeiten',
      editorHelp:
        'Phrasen werden an der Cursorposition eingefügt und ersetzen die aktuelle Auswahl.',
      titleLabel: 'Titel',
      titlePlaceholder: 'Benenne deine Phrase…',
      contentLabel: 'Inhalt',
      contentPlaceholder: 'Gib deine Phrase ein…',
      enabled: 'Aktiviert',
    },
  },
  notifications: deSettingsPanelNotifications,
  openIn: {
    title: 'Eigene Ziele',
    help: 'Programme, die im Space-Menü unter „Öffnen in“ nach den erkannten Apps stehen. Sie bleiben nur auf diesem Computer gespeichert.',
    unavailable: 'Eigene Ziele lassen sich in der Desktop-App hinzufügen.',
    recovered:
      'Die gespeicherte Liste konnte nicht gelesen werden und wurde beiseitegelegt. Die Liste beginnt leer.',
    add: 'Ziel hinzufügen',
    createTitle: 'Ziel hinzufügen',
    editTitle: 'Ziel bearbeiten',
    editorHelp: 'Starte aus dem Menü „Öffnen in“ ein Programm für den Space-Ordner.',
    nameLabel: 'Name',
    namePlaceholder: 'z. B. Rider',
    programLabel: 'Programm',
    programPlaceholder: 'Ein Pfad, ein Befehl oder eine .app',
    programHelp:
      'Ein vollständiger Pfad, ein Befehl im PATH oder eine macOS-.app. Unter Windows die .exe des Programms. Aus der App gestartete Programme sehen eventuell nicht jeden PATH-Eintrag deines Terminals.',
    argsLabel: 'Argumente',
    argsPlaceholder: '{path}',
    argsHelp:
      'Eines pro Zeile. {path} ist der Space-Ordner, {projectRoot} das Projekt, {match:*.sln} die erste passende Datei im Ordner (bei mehreren die erste nach Namen); ein Ziel mit {match:…} erscheint nur in Ordnern, die eine solche Datei haben. Leer bedeutet {path}.',
    enabled: 'Aktiviert',
    enabledHelp: 'Legt fest, ob dieses Ziel unter „Öffnen in“ erscheint.',
    errors: {
      nameRequired: 'Gib einen Namen ein.',
      programRequired: 'Gib ein Programm ein.',
      argsInvalid:
        'Zeile {{line}} enthält einen unbekannten oder nicht geschlossenen {…}-Platzhalter.',
      tooLong: 'Zu lang.',
      tooMany: 'Zu viele.',
      invalidCharacters: 'Enthält nicht erlaubte Zeichen.',
      relativeProgram: 'Verwende einen vollständigen Pfad oder einen Befehlsnamen.',
      readFailed: 'Die Liste konnte nicht gelesen werden.',
      saveFailed: 'Die Liste konnte nicht gespeichert werden.',
    },
  },
  canvas: {
    title: 'Canvas',
    inputModeLabel: 'Eingabemodus',
    inputModeHelp: 'Wie Eingaben auf dem Canvas behandelt werden.',
    wheelBehaviorLabel: 'Mausrad',
    wheelBehaviorHelp: 'Wähle, was Scrollen auf dem Canvas bewirkt.',
    wheelBehavior: {
      zoom: 'Zoomen (Standard)',
      pan: 'Verschieben (Scrollen)',
    },
    wheelZoomModifierLabel: 'Zoom-Modifikator',
    wheelZoomModifierHelp: '{{modifier}} halten und scrollen zum Zoomen.',
    wheelZoomModifier: {
      primary: '{{primaryKey}} (Standard)',
      ctrl: 'Strg',
      alt: 'Alt',
    },
    terminalProfileLabel: 'Terminal-Umgebung',
    terminalProfileHelp:
      'Das Shell-Profil für neue Windows-Terminals wählen. Automatisch fällt auf {{defaultProfile}} zurück.',
    terminalProfileAuto: 'Automatisch',
    terminalProfileAutoWithDefault: 'Automatisch ({{defaultProfile}})',
    inputMode: {
      auto: 'Automatisch (smart)',
      trackpad: 'Trackpad',
      mouse: 'Maus',
    },
    standardWindowSizeLabel: 'Standard-Fenstergröße',
    standardWindowSizeHelp:
      'Standardgröße für neue Fenster und beim Anordnen. Sie bleibt fest, bis du sie hier änderst.',
    standardWindowSize: {
      compact: 'Kompakt',
      regular: 'Normal',
      large: 'Groß',
    },
    viewportTransitionLabel: 'Ansichtswechsel',
    nodeExpandBehaviorLabel: 'Fenster ausklappen',
    nodeExpandBehaviorHelp:
      'Wähle, wie Platz geschaffen wird, wenn du ein eingeklapptes Fenster wieder öffnest.',
    nodeExpandBehavior: {
      'push-away': 'An Ort und Stelle ausklappen, andere Fenster beiseiteschieben',
      'find-space': 'In freiem Platz in der Nähe ausklappen',
    },
    viewportTransitionHelp:
      'Wähle, wie sich der Canvas zwischen Fenstern und Spaces bewegt. Respektiert reduzierte Bewegung in den Systemeinstellungen.',
    viewportTransition: { fly: 'Zoomflug', slide: 'Sanftes Gleiten' },
    focusOnClickLabel: 'Bei Klick automatisch fokussieren',
    focusOnClickHelp: 'Den Canvas beim Anklicken auf ein Fenster zentrieren.',
    focusVisibleCenterLabel: 'Im sichtbaren Canvas zentrieren',
    focusVisibleCenterHelp:
      'Beim Fokussieren die Mitte des sichtbaren Canvas verwenden. Ist die linke Seitenleiste offen, im verbleibenden Platz fokussieren.',
    focusTargetZoomLabel: 'Ziel-Zoom',
    focusTargetZoomHelp:
      'Zoomstufe nach dem automatischen Fokussieren. Ziehe den Regler, um beim Einstellen eine Vorschau zu sehen.',
    archiveSpaceDefaultsTitle: 'Standards beim Archivieren von Spaces',
    archiveSpaceDefaultsHelp:
      'Wähle, welche Optionen im Dialog „Space archivieren“ vorausgewählt sind.',
    archiveSpaceDeleteWorktreeDefaultLabel: 'Worktree standardmäßig löschen',
    archiveSpaceDeleteBranchDefaultLabel: 'Branch standardmäßig löschen',
  },
  experimental: {
    title: 'Experimentell',
    help: 'Selten genutzte und noch wachsende Funktionen. Behalte die Standards, solange du diese Abläufe nicht brauchst.',
    remoteWorkersTitle: 'Entfernte Rechner und Orte',
    remoteWorkersHelp:
      'Optionale Unterstützung für entfernte Rechner und entfernte Projektorte. Lass das aus, bis der Ablauf stabil ist.',
    remoteWorkersEnabledLabel: 'Entfernte Rechner aktivieren',
    remoteWorkersEnabledHelp:
      'Zeigt die Oberfläche für entfernte Rechner und Orte. Ausgeschaltet bleibt OpenCove standardmäßig rein lokal.',
    workerWebUi: {
      title: 'Worker-Web-Oberfläche',
      securityTitle: 'Zugriffsschutz',
      help: 'Die Browser-Oberfläche öffnen, die der lokale Worker bereitstellt.',
      enabledLabel: 'Web-Oberfläche aktivieren',
      enabledHelp:
        'Schaltet die vom Worker bereitgestellte Web-Oberfläche und die Debug-Shell ein oder aus, ohne Terminals neu zu starten.',
      portLabel: 'Port',
      portHelp:
        'Leer lassen (oder 0) für einen zufälligen Port. Ein neuer Listener wird geprüft, bevor sich der aktive Port ändert.',
      portPlaceholder: 'Zufällig',
      portSave: 'Übernehmen',
      statusLabel: 'Status',
      statusHelp: 'Starte zuerst den lokalen Worker in den Worker-Einstellungen.',
      status: {
        requiresLocal: 'Braucht den lokalen Worker',
        disabled: 'Deaktiviert',
        stopped: 'Gestoppt',
        running: 'Bereit',
        degraded: 'Stelle Listener wieder her',
      },
      actionsLabel: 'Aktionen',
      refresh: 'Aktualisieren',
      open: 'Web-Oberfläche öffnen',
      lanLabel: 'Zugriff im LAN',
      lanHelp:
        'Die Worker-Web-Oberfläche im lokalen Netzwerk freigeben. Braucht ein Passwort. Nur in vertrauenswürdigen Netzwerken verwenden.',
      passwordLabel: 'Passwort',
      passwordHelpUnset: 'Lege ein Passwort fest, bevor du den Zugriff im LAN aktivierst.',
      passwordHelpSet:
        'Das Passwort ist gesetzt. Eine Änderung meldet bestehende Web-Sessions sicher ab.',
      passwordPlaceholder: 'Passwort eingeben…',
      passwordShow: 'Zeigen',
      passwordHide: 'Verbergen',
      passwordSave: 'Passwort festlegen',
      errors: {
        noUrl: 'Der lokale Worker hat keine URL für die Web-Oberfläche geliefert.',
        invalidPort: 'Der Port muss leer (zufällig) oder eine ganze Zahl von 1 bis 65535 sein.',
        passwordRequired: 'Für den Zugriff auf die Web-Oberfläche im LAN braucht es ein Passwort.',
        applyFailed:
          'Der Webzugriff konnte nicht aktualisiert werden. Der bisherige Listener bleibt aktiv.',
        degraded:
          'Neue Web-Anmeldungen sind nicht möglich, solange der bisherige Listener wiederhergestellt wird. Bestehende Sessions bleiben verbunden.',
        invalidConfig: 'Die Konfiguration des Webzugriffs ist ungültig.',
      },
    },
    websiteWindowsTitle: 'Website-Fenster',
    websiteWindowsHelp:
      'Bettet Webseiten als eigene Canvas-Fenster ein. Das bleibt optional, solange sich Lebenszyklus- und Leistungsregeln weiterentwickeln.',
    websiteWindowEnabledLabel: 'Website-Fenster aktivieren',
    websiteWindowEnabledHelp:
      'Schaltet die Funktion ein und lässt Website-Fenster echte Webinhalte darstellen.',
    websiteWindowDefaultModeLabel: 'Standard-Öffnungsmodus',
    websiteWindowDefaultModeHelp:
      'Wähle den vollen Desktop-Browser oder den einfacheren webtauglichen Viewer.',
    websiteWindowModeNative: 'Voller Browser',
    websiteWindowModeIframe: 'Webtauglicher Viewer',
    browserSearchEngineLabel: 'Standard-Suchmaschine',
    browserSearchEngineHelp: 'Für Suchtext in Adressleisten und auf der Startseite.',
    browserSearchEngine: {
      google: 'Google',
      duckduckgo: 'DuckDuckGo',
      bing: 'Bing',
      brave: 'Brave Search',
    },
    websiteWindowPasteLabel: 'Beim Einfügen automatisch anlegen',
    websiteWindowPasteHelp:
      'Ist das aktiv, legt das Einfügen einer gültigen Website-URL auf dem Canvas automatisch ein Website-Fenster an.',
    websiteWindowMaxActiveLabel: 'Max. aktiv',
    websiteWindowMaxActiveHelp:
      'Begrenzt, wie viele Website-Fenster gleichzeitig interaktiv bleiben.',
    websiteWindowDiscardAfterLabel: 'Verwerfen nach',
    websiteWindowDiscardAfterHelp:
      'Leerlaufzeit (in Minuten), bevor ein Website-Fenster im Hintergrund verworfen wird.',
    websiteWindowKeepAliveHostsLabel: 'Immer aktive Hosts',
    websiteWindowKeepAliveHostsHelp:
      'Host-Muster, die nicht verworfen werden sollen (z. B. slack.com, *.figma.com).',
    websiteWindowKeepAliveHostsPlaceholder: 'Host-Muster hinzufügen (z. B. *.figma.com)',
  },
  workerConnections: deSettingsPanelLayout.workerConnections,
  shortcuts: {
    title: 'Tastenkürzel',
    disableWhenTerminalFocusedLabel: 'Tastenkürzel bei fokussiertem Terminal deaktivieren',
    disableWhenTerminalFocusedHelp:
      'Ist das aktiv, fängt OpenCove keine App-Tastenkürzel ab, solange das {{terminal}} fokussiert ist.',
    bindings: 'Tastenbelegung',
    bindingsHelp:
      'Tastenkürzel für häufige Aktionen festlegen. Bei Konflikten wird die andere Aktion freigegeben.',
    unassigned: 'Nicht belegt',
    record: 'Aufnehmen',
    recording: 'Tasten drücken…',
    clear: 'Leeren',
    spatialNavigation: {
      title: 'Räumliche Navigation',
      help: 'Navigation über Fenster und Spaces, zuerst in Blickrichtung.',
      customize: 'Anpassen…',
      hide: 'Ausblenden',
      node: {
        title: 'Fenster',
      },
      space: {
        title: 'Spaces',
      },
    },
    groups: {
      app: {
        title: 'App',
        help: 'Globale Tastenkürzel für Aktionen der App.',
      },
      workspaceCanvas: {
        title: 'Workspace-Canvas',
        help: 'Canvas-Tastenkürzel zum Anlegen von Fenstern und Wechseln von Spaces.',
      },
      voice: deVoiceShortcuts.group,
    },
    commands: {
      commandCenterToggle: {
        title: 'Befehlszentrale',
        help: 'Die Befehlszentrale öffnen oder schließen.',
      },
      openSettings: {
        title: 'Einstellungen',
        help: 'Einstellungen öffnen.',
      },
      togglePrimarySidebar: {
        title: 'Seitenleiste umschalten',
        help: 'Die primäre Seitenleiste ein- oder ausblenden.',
      },
      addProject: {
        title: 'Projekt hinzufügen',
        help: 'Einen Projektordner hinzufügen.',
      },
      workspaceSearch: {
        title: 'Workspace-Suche',
        help: 'Im aktuellen Projekt suchen.',
      },
      workspaceCanvasCreateSpace: {
        title: 'Space anlegen',
        help: 'Einen Space aus der aktuellen Auswahl anlegen.',
      },
      workspaceCanvasCreateNote: {
        title: 'Notiz anlegen',
        help: 'Eine Notiz in der sichtbaren Mitte des Haupt-Canvas anlegen.',
      },
      workspaceCanvasCreateTerminal: {
        title: 'Terminal anlegen',
        help: 'Ein Terminal in der sichtbaren Mitte des Haupt-Canvas anlegen.',
      },
      workspaceCanvasCreateAgent: {
        title: 'Agent starten',
        help: 'Den Standard-Agent in der Canvas-Mitte starten. In Eingabefeldern, Terminals und Editoren bleibt „Alles auswählen“.',
      },
      workspaceCanvasCycleSpacesForward: {
        title: 'Nächster Space',
        help: 'Zum nächsten Space in der Reihenfolge der Pillen oben links wechseln. Die Pille „Alle“ zählt nicht.',
      },
      workspaceCanvasCycleSpacesBackward: {
        title: 'Vorheriger Space',
        help: 'Zum vorherigen Space in der Reihenfolge der Pillen oben links wechseln. Die Pille „Alle“ zählt nicht.',
      },
      workspaceCanvasCycleIdleSpacesForward: {
        title: 'Nächster ruhender Space',
        help: 'Zum nächsten Space ohne arbeitenden Agent wechseln.',
      },
      workspaceCanvasCycleIdleSpacesBackward: {
        title: 'Vorheriger ruhender Space',
        help: 'Zum vorherigen Space ohne arbeitenden Agent wechseln.',
      },
      ...deWorkspaceCanvasNavigationShortcutCommands,
      voicePushToTalk: deVoiceShortcuts.command,
    },
  },
  tasks: {
    title: 'Aufgaben-Konfiguration',
    titleProviderLabel: 'Anbieter für Titel',
    titleProviderHelp: 'Anbieter, mit dem OpenCove den Titel einer neuen Aufgabe erzeugt.',
    followDefaultAgent: 'Dem Standard-Agent folgen ({{provider}})',
    titleModelLabel: 'Modell für Titel',
    titleModelHelp: 'Optionale Abweichung für das Erzeugen von Aufgabentiteln.',
    effectiveProviderLabel: 'Wirksamer Anbieter',
    effectiveProviderHelp: 'Aufgelöster Anbieter nach Anwendung des Standard-Fallbacks.',
    tagsLabel: 'Aufgaben-Tags',
    tagsHelp: 'Häufige Tags zum Einordnen und Filtern von Aufgaben.',
    addTagPlaceholder: 'Tag hinzufügen',
  },
  models: {
    title: 'Modell-Abweichungen',
    useCustomModel: 'Eigenes Modell verwenden',
    addModelPlaceholder: 'Modell hinzufügen...',
    modelError: 'Fehler: {{message}}',
  },
  integrations: {
    title: 'Integrationen',
    githubPullRequestsLabel: 'Links zu GitHub-PRs',
    githubPullRequestsHelp:
      'Links zu Pull Requests auf dem Canvas zeigen und auf GitHub öffnen (braucht `gh`).',
  },
  diagnostics: deSettingsPanelDiagnostics,
  worker: {
    title: 'Worker',
    errors: {
      remoteRequired: 'Hostname, Port und Zugriffstoken des entfernten Rechners fehlen.',
      remoteExperimentalDisabled:
        'Entfernte Rechner sind experimentell. Aktiviere sie unter Verbindungen, um fortzufahren.',
      stopLocalWorkerFirst: 'Stoppe den lokalen Worker, bevor du zu Eigenständig wechselst.',
      enableLocalRequiresRestart: 'Diese Session nutzt keinen lokalen Worker.',
    },
    home: {
      title: 'Worker-Modus',
      help: 'Wähle, ob OpenCove ohne Worker läuft, den lokalen Worker nutzt oder sich mit einem entfernten Rechner verbindet.',
      packagedHelp:
        'OpenCove nutzt den lokalen Worker auf diesem Gerät. Meist musst du ihn unten nur starten oder neu starten.',
      packagedModeLabel: 'Aktueller Modus',
      packagedModeValue: 'Lokaler Worker',
      modeLabel: 'Aktueller Modus',
      mode: {
        standalone: 'Eigenständig (ohne Worker)',
        local: 'Lokaler Worker',
        remote: 'Entfernter Rechner',
      },
      applyLabel: 'Modus ändern',
      applyHelp: 'Änderungen werden erst nach einem Neustart wirksam.',
      applyRestart: 'Übernehmen und neu starten',
    },
    remote: {
      hostnameLabel: 'Hostname',
      portLabel: 'Port',
      tokenLabel: 'Token',
      revealToken: 'Zeigen',
      hideToken: 'Verbergen',
    },
    cli: {
      title: 'CLI',
      help: 'Den Befehl `opencove` in deinem PATH installieren.',
      statusLabel: 'CLI-Status',
      status: {
        installed: 'Installiert ({{path}})',
        needsRepair: 'Installiert, aber der Starter muss repariert werden ({{path}})',
        notInstalled: 'Nicht installiert',
      },
      actionsLabel: 'CLI-Aktionen',
      install: 'CLI installieren',
      uninstall: 'CLI deinstallieren',
    },
    local: {
      title: 'Lokaler Worker',
      help: 'Nur Loopback (127.0.0.1) plus Token. Für Fernzugriff SSH-Tunnel verwenden. Die Worker-Web-Oberfläche liegt unter Verbindungen.',
      statusLabel: 'Worker-Status',
      status: {
        running: 'Läuft',
        stopped: 'Gestoppt',
      },
      versionSkewLabel: 'Version',
      versionSkew:
        'Von der CLI gestartet · Worker {{workerVersion}} · diese App {{desktopVersion}}. Starte den Worker in dem Terminal neu, in dem er läuft, um {{desktopVersion}} zu verwenden.',
      versionUnknown: 'unbekannt',
      actionsLabel: 'Worker-Steuerung',
      start: 'Starten',
      stop: 'Stoppen',
      baseUrlLabel: 'Basis-URL',
      copyBaseUrl: 'Kopieren',
      tokenLabel: 'Token',
      revealToken: 'Zeigen',
      hideToken: 'Verbergen',
      copyToken: 'Kopieren',
    },
  },
  endpoints: deSettingsPanelEndpoints,
  workspace: deSettingsPanelWorkspace,
}
