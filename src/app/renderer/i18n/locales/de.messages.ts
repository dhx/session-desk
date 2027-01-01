export const deMessages = {
  taskAgentAccess:
    'Du kannst Aufgaben nur für deine eigenen Agents oder von dir gestartete Agents übernehmen oder freigeben.',
  taskAgentAccessHint:
    'Wähle einen eigenen oder von dir gestarteten Agent, oder bitte die Person, die Aufgabe zuzuweisen.',
  taskAlreadyClaimed: 'Diese Aufgabe hat bereits {{holder}} übernommen.',
  taskAlreadyClaimedHint:
    'Wähle eine andere Aufgabe oder bitte den Halter oder die Person, diese Aufgabe freizugeben.',
  initialPromptCommandToken:
    'Der Start-Prompt {{token}} ist ein einzelnes Wort; ein Anbieter könnte ihn als Befehl lesen.',
  initialPromptCommandTokenHint:
    'Beschreibe die Aufgabe als Satz mit deinem Ziel, z. B. „Erkläre, wie man {{token}} in diesem Projekt verwendet.“ Dein Text bleibt erhalten.',
  initialPromptCommandPrefix: 'Dieser Prompt beginnt mit der Anbieter-Steuerung {{token}}.',
  initialPromptCommandPrefixHint:
    'Frag in einem Satz nach der Steuerung, z. B. „Erkläre, was {{token}} macht.“',
  initialPromptExitWord: 'Der Prompt {{token}} ist ein Beenden-Befehl des Anbieters.',
  initialPromptExitWordHint:
    'Beschreibe deine Frage zum Beenden, z. B. „Erkläre, wann man {{token}} verwendet.“',
  initialPromptFileReference:
    'Dieser Prompt enthält den Dateiverweis {{token}}, dessen Zugriff nicht geprüft ist.',
  initialPromptFileReferenceHint:
    'Lies eine freigegebene Datei mit opencove fs read --uri file:///workspace/README.md --fields content (ersetze die URI durch die absolute URI der Datei) und füge ihren Inhalt in den Prompt ein, z. B. „Erkläre diese Datei: …“.',
  initialPromptSkillReference: 'Dieser Codex-Prompt enthält den Skill-Verweis {{token}}.',
  initialPromptSkillReferenceHint:
    'Füge die Anweisungen ein, die befolgt werden sollen, z. B. „Prüfe dieses Projekt mit diesen Schritten: …“.',
  initialPromptLeadingDash:
    'Der Start-Prompt beginnt mit {{token}}, was dieser Anbieter als Option lesen kann.',
  initialPromptLeadingDashHint:
    'Frag in einem Satz nach der Option, z. B. „Erkläre, was {{token}} macht.“ Dein Text bleibt erhalten.',
  initialPromptNul: 'Dieser Prompt enthält das Nullzeichen {{token}}.',
  initialPromptNulHint:
    'Entferne das Nullzeichen und behalte den Rest deiner Anfrage, z. B. „Erkläre dieses Projekt.“ Dein Text bleibt erhalten.',
  initialPromptContainsNul:
    'Dieser Prompt enthält ein Nullzeichen. Entferne es und versuche es erneut. Dein Text bleibt erhalten.',
  invalidSpawnArguments:
    'Die Starteinstellungen enthalten ein Nullzeichen. Entferne Nullzeichen und versuche es erneut.',
  wslArgumentsUnsupported:
    'WSL kann diese Starteinstellungen nicht verwenden. Wähle einen Distributionsnamen ohne Leerzeichen oder Anführungszeichen und Pfade ohne Anführungszeichen.',
  spaceOutsideWorkerMount:
    'Der Ordner dieses Space liegt außerhalb des Mounts des Workers, deshalb können Terminals und Agents darin nicht starten. Füge auf dem Worker einen Mount dafür hinzu oder verschiebe den Space in einen gemounteten Ordner.',
  invalidSpawnEnvironment:
    'Die Startumgebung enthält ein Nullzeichen. Entferne Nullzeichen aus Namen und Werten der Umgebungsvariablen und versuche es erneut.',
  initialPromptUnsupported:
    'Dieser Prompt könnte einen Anbieter-Befehl ausführen, statt ein Gespräch zu beginnen. Formuliere die Aufgabe um oder öffne eine leere Session und gib Anbieter-Steuerungen dort ein. Dein Text bleibt erhalten.',
  agentSpawnDepth: 'Diese Laufzeit würde die maximale Agent-Abstammungstiefe von 3 überschreiten.',
  agentSpawnDepthHint: 'Bitte die Person, einen neuen Agent zu starten.',
  agentSpawnConcurrency:
    'Dieser Agent-Baum hat sein Limit von 6 aktiven oder startenden, von Agents erzeugten Laufzeiten erreicht.',
  agentSpawnConcurrencyHint:
    'Warte, bis eine Session in diesem Baum endet, oder stoppe einen seiner Agents oder eines seiner Terminals. Das Ende eines Zugs gibt keinen Platz frei. Du kannst auch die Person bitten, einen neuen Agent zu starten.',
  agentSpawnRoute: 'Agent-Sessions können über diese Operation keine Laufzeiten starten.',
  agentSpawnRouteHint:
    'Verwende „opencove node create agent“ oder „opencove node create terminal“.',
  agentSpawnCaller:
    'Diese Session hat kein Canvas-Fenster und kann keine Agent- oder Terminal-Laufzeiten erzeugen.',
  agentSpawnCallerHint:
    'Bitte die Person, einen Agent auf dem Canvas zu starten, und verwende dann „opencove node create“ von diesem Agent aus.',
  agentSpawnBinding: 'Diese Session ist nicht mehr die aktive Laufzeit ihres Canvas-Fensters.',
  agentSpawnBindingHint:
    'Verwende die aktuelle Session des Fensters oder bitte die Person, einen neuen Agent zu starten.',
  agentSpawnRemote: 'Agents über Worker hinweg zu starten wird nicht unterstützt.',
  agentSpawnRemoteHint: 'Bitte die Person, den Agent auf dem Ziel-Worker zu starten.',
  agentSpawnAccounting: 'OpenCove konnte die laufenden Laufzeiten dieses Agent-Baums nicht prüfen.',
  agentSpawnAccountingHint:
    'Bitte die Person, die betroffenen Laufzeiten zu prüfen und für weitere Delegation einen neuen Agent auf dem Canvas zu starten.',
  agentSpawnCapability: 'Dieser Worker unterstützt kein begrenztes Starten von Agents.',
  agentSpawnCapabilityHint:
    'Aktualisiere den Worker, bevor du Laufzeiten aus einer Agent-Session erzeugst.',
  managedAgentClearSaveUnconfirmed:
    'Das letzte Claude-Gespräch konnte nicht bestätigt werden. Versuche erneut fortzusetzen, bevor du diesen Agent schließt.',
  managedAgentWorkerUpgradeRequired:
    'Aktualisiere und starte den verbundenen Worker neu, bevor du Claude-Agents verwaltest. Nur dieses Fenster zu aktualisieren reicht nicht.',
  managedAgentClientUpgradeRequired:
    'Aktualisiere OpenCove und lade dieses Fenster neu, bevor du diesen Agent steuerst.',
  managedAgentWritesDisabled:
    'Verwaltete Claude-Neustarts und das Speichern neuer Fortsetzungsziele sind pausiert. Bestehende gespeicherte Ziele bleiben geschützt. Bitte die Worker-Administration, Updates zu aktivieren.',
  workerConnectionRetry: 'Verbindung erneut versuchen',
  // @compat managed-claude-worker-support
  managedAgentLegacyWorker:
    'Dieser Worker nutzt alte Claude-Sessions. Dein Workspace bleibt verfügbar. Aktualisiere den Worker und starte ihn neu, um die verwaltete Wiederherstellung zu aktivieren.',
  managedAgentChanged:
    'Dieser Agent hat sich geändert. Aktualisiere den Workspace und versuche es erneut.',
  managedAgentDirectoryConflict:
    'Dieser Agent gehört zu einem anderen Ordner. Behalte seinen aktuellen Ordner oder starte einen neuen Agent.',
  managedAgentLaunchUncertain:
    'Der Start des Agents konnte nicht bestätigt werden. Prüfe die Session, bevor du es erneut versuchst.',
  managedAgentResumeUnavailable:
    'Dieses Gespräch lässt sich noch nicht fortsetzen. Wähle eine gespeicherte Session oder beginne ein neues Gespräch.',
  nodeNoParent: 'Dieses Fenster hat die Person gestartet, es hat daher keinen Eltern-Agent.',
  nodeNoParentHint:
    'Wähle mit „opencove agent list“ einen Empfänger oder berichte deine Ergebnisse der Person.',
  nodeParentDeleted: 'Der Agent, der dieses Fenster erzeugt hat, wurde gelöscht.',
  nodeParentDeletedHint:
    'Wähle mit „opencove agent list“ einen anderen Empfänger oder hinterlege deine Ergebnisse in einer gemeinsamen Notiz.',
  nodeParentIdentityMismatch:
    'Die aktuelle Terminal-Identität passt nicht zu ihrer OpenCove-Session.',
  nodeParentIdentityMismatchHint:
    'Öffne ein neues OpenCove-Terminal und führe „opencove whoami“ aus, bevor du einen Empfänger wählst.',
  nodeParentIdentityRequired: '@parent funktioniert nur in einem OpenCove-Terminal.',
  nodeParentIdentityRequiredHint:
    'Führe diesen Befehl in OpenCove aus oder ersetze @parent durch eine Fenster-ID aus „opencove node list“.',
  nodeParentUnavailable: 'Das Elternfenster konnte nicht aufgelöst werden.',
  nodeParentUnavailableHint:
    'Prüfe deine Abstammung mit „opencove node get --node @self“ und wähle dann mit „opencove node list“ einen Empfänger.',
  agentLaunchFailed: 'Agent-Start fehlgeschlagen: {{message}}',
  agentResumeFailed: 'Fortsetzen des Agents fehlgeschlagen: {{message}}',
  terminalAgentReexecFailed:
    'Der Agent konnte in diesem Terminal nicht neu gestartet werden: {{message}}',
  terminalAgentReexecTimeout:
    'Der Agent ist nicht zur Terminal-Eingabeaufforderung zurückgekehrt, daher wurde kein Befehl eingegeben.',
  terminalLaunchFailed: 'Terminal-Start fehlgeschlagen: {{message}}',
  fallbackTerminalFailed: 'Auch der Ersatz-Terminal-Start ist fehlgeschlagen: {{message}}',
  agentPromptRequired: 'Der Agent-Prompt darf nicht leer sein.',
  taskRequirementRequired: 'Die Aufgabenbeschreibung darf nicht leer sein.',
  taskTitleGenerateFailed: 'Automatisches Erzeugen fehlgeschlagen: {{message}}',
  taskCreateFailed: 'Aufgabe konnte nicht angelegt werden: {{message}}',
  taskUpdateFailed: 'Aufgabe konnte nicht aktualisiert werden: {{message}}',
  taskTitleOrAutoGenerateRequired:
    'Gib einen Aufgabentitel ein oder aktiviere das automatische Erzeugen.',
  taskTitleRequired: 'Gib einen Aufgabentitel ein.',
  taskPromptTemplateNameRequired: 'Der Vorlagenname darf nicht leer sein.',
  taskPromptTemplateContentRequired: 'Der Vorlageninhalt darf nicht leer sein.',
  taskPromptTemplateNameTaken: 'Es gibt bereits eine Vorlage mit diesem Namen.',
  taskPromptTemplateProjectUnavailable: 'Projektvorlagen sind nicht verfügbar.',
  taskLinkedAgentWindowOpen: 'Schließe zuerst das verknüpfte Agent-Fenster.',
  taskResumeSessionMissing:
    'Dieser Agent-Eintrag hat keine geprüfte resumeSessionId und kann daher nicht fortgesetzt werden.',
  resumeSessionMissing: 'Dieser Agent hat noch keine geprüfte resumeSessionId.',
  noTerminalSlotNearby:
    'In der aktuellen Ansicht ist in der Nähe kein Platz. Verschiebe oder schließe zuerst einige Terminalfenster.',
  noWindowSlotOnRight:
    'Rechts vom aktuellen Agent ist kein Platz. Verschiebe oder schließe zuerst einige Fenster.',
  noWindowSlotNearby:
    'In der aktuellen Ansicht ist in der Nähe kein Platz. Verschiebe oder schließe zuerst einige Fenster.',
  arrangeAllSkippedSpaces_one: '{{count}} Space übersprungen: zu wenig Platz zum Anordnen.',
  arrangeAllSkippedSpaces_other: '{{count}} Spaces übersprungen: zu wenig Platz zum Anordnen.',
  arrangeSpaceNoRoom:
    'Zu wenig Platz, um diesen Space anzuordnen. Ändere die Größe des Space und versuche es erneut.',
  noteToTaskRequiresContent: 'Eine leere Notiz kann nicht in eine Aufgabe umgewandelt werden.',
  noteMarkdownSaved: '{{fileName}} gespeichert.',
  noteMarkdownDownloadStarted: 'Download von {{fileName}} gestartet.',
  noteMarkdownDownloadFailed: 'Notiz konnte nicht heruntergeladen werden: {{message}}',
  agentLastMessageUnavailable:
    'Der aktuelle Agent ist nicht verfügbar, daher kann die letzte Nachricht nicht kopiert werden.',
  agentLastMessageStartedAtMissing:
    'Dem aktuellen Agent fehlt die Startzeit der Session, daher kann die letzte Nachricht nicht kopiert werden.',
  agentLastMessageEmpty: 'Der aktuelle Agent hat noch keine letzte Nachricht zum Kopieren.',
  agentLastMessageCopied: 'Die letzte Agent-Nachricht wurde kopiert.',
  agentLastMessageCopyFailed: 'Die letzte Agent-Nachricht konnte nicht kopiert werden: {{message}}',
  agentSpaceDirectoryMismatch:
    'Agent-Fenster können keinen Space mit einem anderen Verzeichnis betreten oder verlassen.',
  terminalSpaceDirectoryMismatch:
    'Terminalfenster können keinen Space mit einem anderen Verzeichnis betreten oder verlassen.',
  taskSpaceMoveBlocked:
    'Aufgaben mit aktiven Agents können nicht zwischen Spaces verschoben werden.',
  spaceRequiresNode: 'Ein Space muss mindestens eine Aufgabe oder einen Agent enthalten.',
  childSpaceCreateFailed: 'Space konnte nicht angelegt werden.',
  childSpaceRequiresSelection: 'Wähle zuerst Fenster innerhalb eines Space aus.',
  childSpaceRequiresParent:
    'Ein Space kann nur aus Fenstern innerhalb eines Eltern-Space angelegt werden.',
  projectHasNoMounts: 'Das Projekt hat noch keine Mounts. Füge zuerst einen Mount hinzu.',
  spaceNodeHasNoDirectory: 'Das gewählte Fenster hat kein nutzbares Verzeichnis.',
  spaceDirectoryOutsideMounts: 'Dieses Verzeichnis liegt in keinem Mount des Projekts.',
  projectNoLocalLocationToOpen: 'Dieses Projekt hat keinen lokalen Ort zum Öffnen.',
  projectOpenInFileManagerFailed:
    'Das Projekt konnte nicht im Dateimanager geöffnet werden: {{message}}',
  openTargetFailed: '{{name}} konnte nicht gestartet werden: {{reason}}',
  openTargetFailure: {
    program_not_found: 'Programm nicht gefunden',
    permission_denied: 'Zugriff verweigert',
    unsupported_program: 'verwende die .exe des Programms',
    relative_program: 'verwende einen vollständigen Pfad oder einen Befehlsnamen',
    no_match: 'keine passende Datei',
    start_failed: 'es konnte nicht starten',
  },
  mountListFailed: 'Mounts konnten nicht geladen werden: {{message}}',
  canvasImageUnsupportedType:
    'Nicht unterstützter Bildtyp. Verwende PNG, JPEG, WebP, GIF oder AVIF.',
  canvasImageTooLarge: 'Das Bild ist zu groß (max. {{maxMb}} MB).',
  canvasImageImportFailed: 'Bild konnte nicht importiert werden: {{message}}',
  workerRequestTimedOut:
    'Der Worker hat nicht rechtzeitig geantwortet. Versuche es erneut oder prüfe die Verbindung zu ihm.',
  workerRequestOutcomeUnknown:
    'Der Worker hat nicht rechtzeitig geantwortet. Die Änderung wurde vielleicht ausgeführt: prüfe das, bevor du sie wiederholst.',
  fileTooLargeToRead: 'Diese Datei ist zu groß, um sie hier zu öffnen.',
  agentSessionSwitchIncomplete: 'Der Agent hat diese Session nicht geöffnet.',
} as const
