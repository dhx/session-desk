export const deTerminalDisplayCalibration = {
  title: 'Einheitliche Terminaldarstellung',
  help: 'Nutze diese Einstellungen, wenn Terminaltext zwischen Desktop und Web-Oberfläche größer oder kleiner wirkt.',
  autoReferenceLabel: 'Referenz automatisch setzen',
  autoReferenceHelp:
    'Solange es kein Ziel gibt, das zuerst geöffnete Terminal als Darstellungsziel für andere Clients verwenden.',
  compensationLabel: 'Kalibrierung automatisch anwenden',
  compensationHelp:
    'Die gespeicherte Anpassung dieses Geräts verwenden, damit es zur Zieldarstellung passt. Ausgeschaltet gelten die unveränderten Terminalschrift-Einstellungen. Terminals passen sich auch ohne Kalibrierung ihren Fenstern an.',
  referenceLabel: 'Gemeinsames Referenzziel',
  referenceEmpty:
    'Noch kein Ziel gespeichert. Das zuerst geöffnete Terminal wird automatisch zum Ziel, oder du legst dieses Gerät von Hand fest.',
  referenceEmptyAutoOff:
    'Noch kein Ziel gespeichert. Die automatische Einrichtung ist aus, also lege dieses Gerät von Hand fest, wenn du so weit bist.',
  referenceStale:
    'Das gespeicherte Ziel beruht auf einer älteren Messung oder einer anderen Terminalschrift. Lass den Referenz-Client offen, damit es sich automatisch erneuert, oder setze ein neues Ziel.',
  referenceSummary: '{{cols}}×{{rows}} Zellen, Zelle {{cellWidth}}×{{cellHeight}} px.',
  setReference: 'Dieses Gerät als Ziel verwenden',
  clientLabel: 'Dieses Gerät',
  clientDefault:
    'Keine gespeicherte Anpassung für dieses Gerät. Es verwendet die gemeinsame Terminalschrift unverändert.',
  clientCalibrationDisabled:
    'Kalibrierung ist aus, und dieses Gerät hat keine gespeicherte Anpassung. Es verwendet die gemeinsamen Terminalschrift-Einstellungen.',
  clientCalibrationDisabledUnavailable:
    'Kalibrierung ist aus. Es gibt eine gespeicherte Anpassung, die aber nicht sicher zum aktuellen Ziel passt. Lösche sie oder schalte die Kalibrierung ein, um sie zu ersetzen.',
  clientCalibrationUnavailable:
    'Es gibt eine gespeicherte Anpassung, die aber nicht sicher zum aktuellen Ziel passt. Lösche sie oder lass die automatische Kalibrierung sie ersetzen.',
  clientCalibrationWaiting:
    'Kalibrierung ist ein. Die gespeicherte Anpassung wartet auf eine passende Darstellungsumgebung. Terminals passen sich weiterhin automatisch ihren Fenstern an.',
  clientCalibrated:
    'Gespeicherte Anpassung aktiv: Schrift {{fontSize}} px, Zeilenhöhe {{lineHeight}}. Übereinstimmung: {{quality}}.',
  clientCalibrationPaused:
    'Eine gespeicherte Anpassung ist vorhanden, aber pausiert. Schalte „Kalibrierung automatisch anwenden“ ein, um sie zu nutzen. Übereinstimmung: {{quality}}.',
  state: {
    checking: 'Prüfe die aktuelle Terminaldarstellung, bevor die Kalibrierung angewendet wird.',
    referenceUnavailable: 'Lege ein aktuelles gemeinsames Referenzziel fest, bevor du kalibrierst.',
    noTerminal: 'Öffne ein Terminal, um die gespeicherte Anpassung zu prüfen und anzuwenden.',
    mixedRenderers:
      'Die offenen Terminals nutzen unterschiedliche Darstellungsverfahren, daher lässt sich keine gemeinsame Anpassung anwenden. Terminals passen sich weiterhin automatisch ihren Fenstern an.',
    rendererMismatch:
      'Dieses Gerät nutzt ein anderes Darstellungsverfahren als das Referenzziel. Lege ein passendes Ziel fest, um zu kalibrieren.',
    environmentUnstable:
      'Die Terminaldarstellung hat sich noch nicht stabilisiert. Kalibriere erneut, wenn sie fertig geladen ist.',
    suppressed:
      'Die automatische Kalibrierung ist nach dem Löschen der Anpassung pausiert. Kalibriere dieses Gerät von Hand, um fortzufahren.',
    measurementUnavailable:
      'Die Messung der Terminaldarstellung ist fehlgeschlagen. Kalibriere dieses Gerät erneut.',
    candidateRejected:
      'Die aktuelle Darstellung kommt dem Referenzziel nicht nahe genug. Lege ein passendes Ziel fest, um zu kalibrieren.',
    storageUnavailable:
      'Die Anpassung konnte nicht gespeichert werden. Sie wurde nicht angewendet.',
  },
  quality: {
    exact: 'Exakt',
    close: 'Nahe',
    needsAdjustment: 'Braucht Anpassung',
  },
  calibrate: 'Dieses Gerät kalibrieren',
  reset: 'Anpassung des Geräts löschen',
  diagnosticsLabel: 'Diagnose',
  diagnosticsHelp:
    'Kopiere einen Bericht, wenn Desktop und Web-Oberfläche weiter verschieden aussehen.',
  copyDiagnostics: 'Diagnose kopieren',
  referenceSaved:
    'Ziel gespeichert. Öffne einen anderen Client und kalibriere dieses Gerät gegen dieses Ziel.',
  referenceRequired: 'Lege ein gemeinsames Ziel fest, bevor du dieses Gerät kalibrierst.',
  calibrationSaved: 'Anpassung des Geräts gespeichert. Übereinstimmung: {{quality}}.',
  calibrationUnmatchable:
    'Dieser Renderer kann das aktuelle Ziel nicht sicher treffen. Es wurde keine Anpassung angewendet. Übereinstimmung: {{quality}}. Aktualisiere oder ersetze das gemeinsame Ziel.',
  resetDone: 'Die gespeicherte Anpassung dieses Geräts wurde gelöscht.',
  diagnosticsCopied: 'Diagnose der Terminaldarstellung kopiert.',
  measureFailed: 'Die Terminaldarstellung konnte auf diesem Gerät nicht gemessen werden.',
  storageFailed:
    'Die Anpassung der Terminaldarstellung konnte auf diesem Gerät nicht gespeichert werden.',
}
