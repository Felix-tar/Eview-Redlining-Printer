# eVIEW Redlining Print Assistant – Testversion 0.7.1

Diese Chrome-/Edge-Erweiterung ist der erste Testbau für das Ziel:

1. alle Seiten eines eVIEW-Projekts mit mindestens einem Redlining finden,
2. doppelte Seiten entfernen,
3. die betroffenen Seiten in **einem einzigen Druckauftrag** ausgeben.

## Fix in 0.7.1: keine deckend roten Flächen mehr im Druck

Beim automatischen Lauf klickt die Erweiterung jedes Redlining an. eVIEW
markiert den geänderten Bereich dann mit **großen, deckend rot gefüllten
Flächen** (Review-Hervorhebung). Dieser Zustand wurde mit erfasst und verdeckte
im Druck die eigentliche Zeichnung (große rote Blöcke).

0.7.1 blendet beim Serialisieren genau diese großen, **rot gefüllten** Flächen
aus (ab ca. 1 % der Blattfläche). Die normale Zeichnung liegt darunter und wird
dadurch wieder sichtbar. Erhalten bleiben: rote Texte/Beschriftungen, die dünne
rote Redlining-Umrandung (`fill=none`) und kleine rote Marker/Pfeilspitzen – nur
die flächige rote Hervorhebung verschwindet. Verifiziert an einer echten
SCANNER-Seite: Ergebnis entspricht der normalen eVIEW-Darstellung.

## Neu in 0.7.0: Bedienleiste direkt in der eVIEW-Seite (für das App-Fenster)

Die eVIEW-„App" ist technisch dieselbe Web-App wie im Browser – eine als PWA
installierte Seite von `https://eview.eplan.com/`. Das Add-on läuft dort also
genauso (gleicher Origin, gleicher SVG-Viewer). Im eigenständigen PWA-Fenster
ist je nach Edge-Version aber das Erweiterungs-Popup nicht erreichbar.

Deshalb blendet 0.7.0 eine **kleine Bedienleiste direkt in die eVIEW-Seite** ein
(unten rechts, aus-/einklappbar). Sie liegt in einem eigenen Shadow-DOM, damit
eVIEW-Styles und Leisten-Styles sich nicht gegenseitig stören, und bietet alle
Kernaktionen auch ohne Popup:

- **Scan starten** – startet den gefilterten Suchlauf (nutzt den Klick als
  vertraute Geste, damit das eVIEW-Vollbild erlaubt bleibt; identisch zu
  `Strg + Shift + 8`).
- **Aktuelle Seite** – erfasst die gerade sichtbare Zeichnung.
- **Drucken (N)** – öffnet die gemeinsame Druckansicht; zeigt die Anzahl erfasster Seiten.
- **Druckliste leeren**.

Der Launcher zeigt als Badge die Anzahl erfasster Seiten und aktualisiert sich
automatisch. Status- und Auftragsfilter werden weiterhin im Popup gesetzt (oder
einmal in einem normalen Tab). Während einer Aufnahme wird die Leiste kurz
ausgeblendet, damit sie nie auf dem Druckbild erscheint.

## Neu in 0.6.0: kompakteres Popup und automatische Ladezeit

## Neu in 0.6.0: kompakteres Popup und automatische Ladezeit

- **Statusauswahl als Auswahlfenster oben.** Entwurf / Überprüfung / Bestätigt /
  Erledigt / Abgelehnt liegen jetzt in einem aufklappbaren Popover ganz oben; die
  Kopfzeile zeigt die aktuelle Auswahl. Das spart viel vertikalen Platz.
- **Ladezeit-Einstellung entfernt – jetzt automatisch.** Die manuelle Auswahl
  „Schnell / Automatisch / Langsam" entfällt. Das Add-on wählt das Startprofil
  anhand der gemeldeten Verbindungsqualität (`navigator.connection`) und schaltet
  bei nicht rechtzeitig geladenen Seiten selbsttätig auf längeres Warten mit
  Wiederholung hoch. Bei schlechter Verbindung lädt es also von allein länger,
  ohne bei guter Verbindung zu bremsen.
- **„Aktuelle Seite" oben links.** Der Knopf zum Erfassen der gerade sichtbaren
  Seite sitzt jetzt in der oberen Schnellzugriffsleiste – kein Herunterscrollen mehr.
- **Druck-Knopf abgesetzt.** Der Druck-Knopf ist grün eingefärbt und trägt ein
  kleines Drucker-Piktogramm, damit er klar von den übrigen Aktionen abhebt.
- **Höheres, scrollfreies Fenster.** Das Popup nutzt die maximal zulässige
  Popup-Höhe (Browser-Grenze 600 px); durch das kompaktere Layout ist im Normalfall
  kein Scrollen mehr nötig. Zusatzfelder (Schreibweisen, Diagnose) sind einklappbar.

## Neu in 0.5.0: scharfer Vektor-Druck statt Screenshot

## Neu in 0.5.0: scharfer Vektor-Druck statt Screenshot

Bis 0.4.7 wurde jede Seite als **Bildschirm-Screenshot** (`captureVisibleTab`) aufgenommen.
Das hatte zwei bauartbedingte Nachteile: Das Rasterbild hatte nur Bildschirmauflösung
(und wurde beim A4-Druck hochskaliert → **unscharf**), und alles, was nicht exakt in den
sichtbaren Viewer-Ausschnitt passte, fehlte (→ **abgeschnittene Ränder**).

eVIEW rendert jede Zeichnung in Wahrheit als echtes **Inline-SVG** (`#svgRoot` →
`#svgElement` mit `viewBox="0 0 Breite Höhe"`). Ab 0.5.0 **serialisiert** die Erweiterung
dieses SVG direkt aus dem DOM, statt es abzufotografieren:

- **Vektor = beliebig scharf.** Beim Druck rendert der Browser die Linien/Texte in
  Geräteauflösung – kein Hochskalieren, keine Unschärfe, egal bei welcher DPI.
- **Nichts wird abgeschnitten.** Die `viewBox` beschreibt das **komplette Blatt**,
  unabhängig von Zoom/Pan. Die Zoom-/Pan-Kamera (`#svgGroup`) wird für die Erfassung auf
  Identität gesetzt, sodass immer die ganze Seite im korrekten Seitenverhältnis erfasst wird.
- **Redlinings inklusive.** Die roten Redlining-Markierungen liegen im selben SVG und
  reisen automatisch mit – pixelgenau an ihrer Position.
- **Stile eingebettet.** Strichstärken/Farben stehen in einem `<style>` innerhalb des SVG
  und bleiben beim Serialisieren erhalten; es ist kein externes CSS nötig.
- **Logos im Schriftfeld.** `<image>`-Verweise (z. B. `blob:`-Firmenlogos) werden beim
  Erfassen als Data-URL fest eingebettet, damit sie auch später im Druck erscheinen.
- **Vollständig lokal.** Das SVG wird im Browser serialisiert und lokal gespeichert; es
  werden weiterhin keine Dokumentseiten an fremde Server gesendet.
- **Robuster Rückfall.** Findet die Erweiterung ausnahmsweise kein brauchbares SVG, nutzt
  sie automatisch weiterhin den bisherigen Screenshot-Pfad – kein Funktionsverlust.
- Die Druckansicht zeigt oben an, ob die Seiten als **„Vektor – druckscharf"** oder als
  Screenshot vorliegen; die Diagnose-Datei enthält pro Seite das Feld `method`.

## Was Version 0.4.7 kann

- Neu in 0.4.7: Der Suchlauf wartet nicht mehr mit festen langen Pausen nach jedem Redlining. Er prüft dynamisch, ob der eVIEW-Viewer und die SVG-Zeichnung wirklich geladen sind. Dadurch werden bereits geladene bzw. gleiche Seiten deutlich schneller verarbeitet.
- Neu in 0.4.7: Im Popup gibt es unter **Ladezeit / Internetverbindung** drei Profile: **Schnell**, **Automatisch (empfohlen)** und **Langsam / instabil**.
- Neu in 0.4.7: Im Modus **Langsam / instabil** wartet das Add-on bis zu 18 Sekunden auf eine Zeichnung und versucht ein nicht geladenes Redlining bis zu zwei weitere Male zu öffnen. Erst danach wird der Eintrag übersprungen, statt versehentlich die vorherige Seite zu fotografieren.
- Neu in 0.4.7: Die Vollbild-/100-%-Stabilisierung wird pro Seite nur noch einmal ausgeführt. Direkt vor dem Screenshot wird ein bereits vorbereiteter Viewer nicht unnötig erneut dreimal angepasst.
- Weiterhin enthalten: echtes eVIEW-Vollbild, dauerhafter Layout-Guard gegen den weißen linken Reservestreifen und hochqualitative A4-Querformat-Aufnahme.

- Neu: Die Redlining-Liste bleibt während des gesamten automatischen Suchlaufs unsichtbar im DOM und wird nicht mehr pro Screenshot geöffnet/geschlossen.
- Neu: Die ganz linke eVIEW-Navigation (Projekte / Seiten / 3D / Geräte / Redlinings) wird während des Suchlaufs ausgeblendet, damit die Zeichenfläche mehr Breite bekommt.


- Sie durchsucht standardmäßig nur die Statusgruppe **Überprüfung** und aktiviert den Auftragsfilter **ST → MoE**.
- Im Popup können zusätzlich **Entwurf**, **Bestätigt**, **Erledigt** und **Abgelehnt** in den Suchlauf aufgenommen werden.
- Der Auftragsfilter bietet Quelle und Ziel für **ST**, **MoE**, **MoM**, **MK**, **TPL**, **SSB** und **IB** sowie die Einstellung **Beliebig**.
- Unterstriche und nachgestellte Personen-/Teamkürzel werden für die Abteilungszuordnung ignoriert. Dadurch zählen unter anderem `ST_STM`, `ST_SCH`, `ST_CSR`, `ST_EEI`, `ST_MAME` als ST, `MoE_APE`, `MoE_FFE`, `MoE_BRI`, `MoE_ZTO` als MoE und `MoM MMR` als MoM.
- Zusätze am Ziel wie `ST SW`, `ST S` oder `ST P` werden weiterhin der Grundabteilung ST zugeordnet.
- Schreibweisen wie `ST->MoE`, `ST H --> MoE`, `ST-Rei->MoE`, `ST_KWE->MoE`, `MoE_FFE->ST` und `ST-MoE` werden richtungsabhängig ausgewertet.
- Eigene, kommagetrennte Schreibweisen können als zusätzliche Treffer hinterlegt werden.
- Nicht automatisch passende oder unklare Redlinings werden nach dem Suchlauf in einer kleinen Auswahlliste angezeigt und können einzeln zum Druckauftrag hinzugefügt werden.
- Die Ermittlung und Betätigung des tatsächlichen Redlining-Klickziels entspricht wieder exakt Version 0.2.1. Status- und Auftragsfilter verändern dieses Klickziel nicht.
- Für die Bildaufnahme wird der vollständige äußere Redlining-Seitenleistencontainer kurz aus dem Layout genommen und anschließend unverändert wiederhergestellt. Damit bleibt auch kein dunkler Rahmen im Druckbild zurück. Gedruckt wird bevorzugt nur das große Zeichen-Canvas beziehungsweise die große SVG-Zeichenfläche.
- Der eVIEW-Knopf zum Einpassen der Gesamtansicht wird über seine Kennzeichnung oder ersatzweise über seine feste Position zwischen »Zoom -« und »Zoom +« erkannt. Er wird erst betätigt, nachdem die Seitenleiste entfernt und die volle Viewerbreite verfügbar ist. Dadurch bleibt die komplette Seite sichtbar und wird links nicht abgeschnitten.
- Unmittelbar vor jedem neuen Seitenscreenshot wird der Einpassen-/100-%-Knopf dreimal kurz ausgelöst. Damit kann ein verspätetes automatisches Verschieben zu einem außerhalb des Blatts liegenden Redlining die zurückgesetzte Ansicht nicht wieder überschreiben.
- Die mittig eingeblendete graue eVIEW-Anzeige »100 %« wird vor der Aufnahme erkannt und unsichtbar geschaltet, damit sie nicht auf dem Druckbild erscheint.
- Vor dem 100-%-Reset wechselt die Erweiterung über den rechten Doppelpfeil in die eVIEW-Vollbildansicht. Bei nicht eindeutig beschrifteten Bedienelementen dient der eVIEW-Shortcut **F** als Rückfalllösung.
- Der Screenshot wird erst in der Kombination **Vollbild + eingepasste 100-%-Ansicht** in den Druck-Cache übernommen. Anschließend wird der vorherige Ansichtsmodus wiederhergestellt, damit der Suchlauf in der Redlining-Liste fortfahren kann.
- Bereits bekannte Seiten werden nicht erneut als Screenshot verarbeitet; zusätzlich wartet der Suchlauf nur noch so lange auf einen tatsächlichen Seitenwechsel wie nötig.
- Vor der Ermittlung des Klickziels werden ausschließlich Zeilen aus dem ausdrücklich ausgewählten Statuscontainer zugelassen. Geöffnete, aber nicht markierte Gruppen wie **Bestätigt** oder **Erledigt** werden weder angeklickt noch als geprüft gezählt.
- Varianten mit angehängtem Kürzel wie `MoES` werden als MoE erkannt.
- Der sichtbare Knopf **Druckliste leeren** entfernt erfasste und vorgemerkte Seiten vollständig, behält aber die gewählten Filter bei.
- Das Popup ist breiter und höher ausgelegt, nutzt kompaktere Abstände und zeigt **Diagnose und Test** direkt unter dem Suchknopf.
- Sie öffnet beziehungsweise erkennt den Redlining-Bereich und prüft nur die ausgewählten Statusgruppen.
- Sie wählt die sichtbaren Redlining-Einträge an und navigiert dadurch zu deren Projektseiten.
- Sie verwendet die eindeutige eVIEW-Seiten-ID aus `/projects/.../pages/...` als Druckschlüssel.
- Mehrere Redlinings auf derselben Seite erzeugen deshalb nur eine einzige Druckseite.
- Die automatische Erfassung ersetzt den zuvor gespeicherten Seitensatz.
- Sie kann die aktuell sichtbare Schaltplanseite erfassen.
- Mehrere erfasste Seiten werden in einer gemeinsamen Druckansicht zusammengestellt; der Browser-Druckdialog wird nur einmal geöffnet.
- Die Druckausgabe ist fest auf DIN A4 im Querformat (297 × 210 mm) eingestellt.
- Jede eVIEW-Seite wird vollständig auf genau ein Blatt eingepasst und darf nicht über zwei Blätter umbrechen.
- Die Druckansicht enthält keine zusätzliche Seiten-/URL-Fußzeile mehr und nutzt die A4-Querformatfläche mit nur 4 mm Sicherheitsrand.
- Sie erstellt eine datensparsame Diagnose-Datei für die genaue Anpassung an die echte eVIEW-Oberfläche.
- Sie sendet keine Daten an einen externen Server und speichert keine Zugangsdaten.

## Installation in Microsoft Edge

1. ZIP-Datei entpacken.
2. `edge://extensions` öffnen.
3. **Entwicklermodus** einschalten.
4. **Entpackte Erweiterung laden** wählen.
5. Den Ordner `eview-redlining-print` auswählen.

## Installation in Google Chrome

1. ZIP-Datei entpacken.
2. `chrome://extensions` öffnen.
3. **Entwicklermodus** einschalten.
4. **Entpackte Erweiterung laden** wählen.
5. Den Ordner `eview-redlining-print` auswählen.

## Erster Test

1. eVIEW öffnen und ein Projekt laden.
2. Nach der Installation den eVIEW-Tab einmal neu laden.
3. Die Redlining-Übersicht öffnen (offizieller eVIEW-Shortcut: Taste `5`).
4. Kurz warten und das Erweiterungssymbol öffnen.
5. Gewünschte Statusgruppen auswählen. Standard ist **Überprüfung**.
6. Optional **Nach Auftragsvergabe filtern** aktivieren und Quelle/Ziel einstellen, zum Beispiel **ST → MoE**.
7. **Gefilterte Redlining-Seiten erfassen** drücken und den Lauf abwarten.
8. Falls unklare Einträge angezeigt werden, die gewünschten Zeilen markieren und **Markierte zum Druck hinzufügen** drücken.
9. **Erfasste Seiten gemeinsam drucken** und danach **Einmal drucken** drücken.
10. Falls ein Eintrag fehlt, unter **Diagnose und Test** eine neue Diagnose-Datei speichern.


### Start direkt im Vollbild

1. Einmal im Popup die gewünschten Status- und Auftragsfilter einstellen.
2. eVIEW in die Vollbildansicht schalten.
3. **Ctrl+Shift+8** drücken.
4. Der Suchlauf startet direkt; eine kleine Statusanzeige oben rechts zeigt den Fortschritt.
5. Nach Abschluss Vollbild verlassen, das Popup öffnen und **Erfasste Seiten gemeinsam drucken** wählen.
6. Falls Edge die Tastenkombination auf dem Rechner nicht übernimmt, kann sie unter `edge://extensions/shortcuts` geprüft oder geändert werden.

## Manueller Drucktest

1. Eine Seite so anzeigen, dass der komplette Schaltplan im sichtbaren Zeichenbereich liegt.
2. **Aktuelle Seite erfassen** drücken.
3. Für jede weitere betroffene Seite wiederholen.
4. **Erfasste Seiten gemeinsam drucken** drücken.
5. In der neuen Druckansicht **Einmal drucken** wählen.

## Hinweis

eVIEW kann ein ungelesenes Redlining beim Öffnen als gelesen markieren. Da Version 0.3.2 die Einträge zur Seitennavigation anwählt, kann sich deren Lesestatus während des automatischen Laufs ändern. Solange Chromes Druckvorschau geöffnet ist, können andere Erweiterungs-Popups vorübergehend blockiert sein; nach dem Schließen der Druckvorschau funktioniert das Popup wieder.
