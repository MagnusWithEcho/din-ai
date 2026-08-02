# BROKE — Egen AI v0.3: granskningsrapport

Datum: 2 augusti 2026
Version: 0.3.0
Status: färdigutvecklad och validerad separat från v0.2

## Sammanfattning

V0.3 gör den tidigare prototypen till ett sammanhängande lokal-först-flöde utan att byta teknik, visuell identitet eller grundfilosofi. De fem kritiska funktionsfelen är åtgärdade, kontext får fältspecifik exportkontroll, terminologin är konsekvent och en frivillig nybörjarväg binder ihop huvudmomenten.

Appen har ingen backend, inloggning, AI-modell, telemetri eller nätverksöverföring av användardata. System-ZIP och full JSON-backup är avsiktligt separata.

## Ändringar och åtgärdade fel

### Grundläge

- Den globala strängmappningen ersattes med fältspecifika, typade och fullständiga mappningar.
- Samtliga 23 tillåtna enumvärden genererar hela svenska meningar.
- `stressResponse: fråga` och `uncertainty: fråga` hålls isär.
- `uncertainty: tydlig` genererar en fullständig instruktion och aldrig råvärdet ensamt.
- `hasCustomBaseData()` jämför alla sju val och fyra fritextfält mot verkliga standardvärden. Samma funktion används i Kapacitetskartan och backupförhandsvisningen.

### Min kontext

- Synliga begrepp ändrades från Min kunskap/Min profil till `Min kontext` och `Det AI:n behöver veta`.
- Exportfilen heter `MIN_KONTEXT.md` med rubriken `# MIN KONTEXT`.
- Varje av de elva fälten har valet `Ta med i exporter och testpaket`.
- Avstängd text ligger kvar lokalt och i full JSON-backup men utesluts från Markdown, Testkammaren och hela systempaketet.
- `generateProfile()` kräver nu ett komplett `ProfileExportChoices`-objekt, vilket gör ett framtida ofiltrerat produktionsanrop till ett TypeScript-fel.

### Arbetssätt

- Aktivt utkast, titel, mall, block, blockordning, aktiva block och senast valt block lagras i globalt autosparat app-tillstånd.
- Autosparat utkast skiljs i copy och status från ett sammanställt, sparat arbetssätt.
- Ett befintligt utkast ersätts inte tyst av en ny mall.
- Rubrikerna `Hur svaret ska se ut` och `Gränser och sådant AI:n inte får göra` används även i genererad Markdown.
- ZIP-allokeringen reserverar varje faktiskt filnamn skiftlägesokänsligt. Vanliga dubletter, saneringskollisioner, tomma titlar, Windows-reserverade namn och redan suffixerade titlar får separata filer.

### Kontinuitet

- `Skapa ny version` bevarar en oföränderlig snapshot med version, datum och samtliga fält innan aktuell version höjs.
- Tidigare versioner kan visas, kopieras, laddas ner och användas som grund för en ny aktuell version.
- Återanvändning raderar inte senare historik utan skapar nästa monotona version.
- Historiken ingår i full backup och återställs vid import.

### Copy, vägledning och systemöversikt

- `Arbetssätt` är huvudbegrepp; `skill` används sparsamt för AI-kompatibilitet.
- Testkammaren säger sanningsenligt att den sammanställer och kopierar ett promptpaket men inte kör AI.
- ChatGPT-guiden rekommenderar neutralt den billigaste nivå som faktiskt klarar behovet.
- Frivilliga nästa-steg-länkar leder Grundläge → Min kontext → Arbetssätt → Testkammaren → Kontinuitet → Mitt system utan att låsa fri navigation.
- Kapacitetskartan visar både lokalt ifyllda och exportaktiverade kontextfält.

### Renderade QA-fixar

- Arbetssättets upp-/nedknappar ökades från cirka 31×45 px till minst 44×45 px på mobil.
- Grundlägets headerhandlingar får radbrytas vid 1440 px. Det tog bort 42 px dokumentöverspill utan att ändra övriga huvudvyer.

## Dataschema och migrering

Dataschemat höjdes från 2 till 3. Schema 3 lägger till:

- `profileExportChoices` med exakt ett booleskt val för vart och ett av elva kontextfält
- `skillDraft` med dokument och senast valt block, eller `null`
- `continuityHistory` med validerade, ordnade och unika snapshots

Stödda importer:

- rå v0.1-data, schema 1
- rå v0.2-data, schema 2
- v0.2-envelope, schema 2
- rå v0.3-data, schema 3
- v0.3-envelope, schema 3

V0.1 hade inget envelopeformat; ett schema-1-envelope accepteras därför inte.

Legacy-migrering bevarar Grundläge, all kontexttext, sparade arbetssätt, aktuell kontinuitet, onboardingval och tidsstämplar. Samtliga äldre kontextfält blir exportaktiverade för att bevara tidigare beteende, `skillDraft` blir `null` och historiken blir tom.

Parsern skiljer mellan trasig JSON, okänt format, framtida schema och övrig ogiltig data. Framtida scheman och felaktiga strukturer avvisas innan det aktuella app-tillståndet ersätts.

## Automatiserad verifiering

Slutkörning:

| Kontroll | Resultat |
| --- | --- |
| TypeScript-projektbygge, `tsc -b` | Godkänd |
| Vitest + Testing Library | 14 testfiler, 100/100 tester godkända |
| Vite-produktionsbuild | Godkänd, 65 moduler transformerade |
| Runtime-dependencies | Inga nya jämfört med v0.2 |

Testerna täcker bland annat:

- alla Grundläge-val och krockvärdena `fråga`/`tydlig`
- samtliga vägar genom `hasCustomBaseData()`
- lokal men exportavstängd kontext
- Testkammarens filtrering
- utkast över navigation och omladdning
- sparande, öppning och duplicering av arbetssätt
- kollisionssäkra filnamn, inklusive `Name`, `Name (2)`, `Name`
- snapshots, historikvisning, export och användning som ny version
- rå v0.1, rå/envelope v0.2 och rå/envelope v0.3
- trasiga, felaktiga och framtida backupformat
- backup-rundresa för exportval, utkast och kontinuitetshistorik

## Renderad webbläsar-QA

Metod: produktionsbygget kördes med `pnpm preview` på `http://127.0.0.1:4173` och styrdes interaktivt i Codex inbyggda Chromium-baserade webbläsare. DOM-tillgänglighetsträdet, synliga kontroller, urklipp, filväljare, OS-nedladdningar, viewportmått, skärmbilder och konsolloggar kontrollerades.

Renderingshälsa:

- titel: `BROKE — Egen AI`
- rätt lokal URL och hash-baserad navigation
- synligt och innehållsrikt `main`
- ingen Vite- eller framework-overlay
- inga relevanta console errors eller warnings
- inga av de åtta huvudvyerna hade horisontellt överspill vid 1440×900 efter korrigering
- Arbetssätt hade inget horisontellt överspill vid 390×844 eller 430×932
- synliga mobilkontroller var minst 44 px höga; flyttknapparna mättes till minst 44×45 px

### Fullständig användarvandring

| Steg | Verifierat resultat |
| --- | --- |
| 1. Rensa lokal lagring | Tvåstegsradering gav 0 procent, tom kontext, inga arbetssätt och ingen kontinuitet. |
| 2–3. Start och nybörjarväg | Första meningsfulla skärmen visades och `Jag är ny` öppnade Grundläge. |
| 4. Anpassa Grundläge | Kort svar och egen kapacitet genererade rätt text; Kapacitetskartan visade `Anpassat`. |
| 5–6. Två kontextfält, ett exkluderat | `Magnus QA` låg kvar lokalt men preview visade bara målet. Räknaren visade `2 lokalt ifyllda · 1 tas med`. |
| 7–9. Arbetssätt, navigation, reload och sparande | Titel och blocktext överlevde både bort-/tillbakanavigation och omladdning; sammanställt arbetssätt sparades separat. |
| 10–11. Testpaket och integritet | Paketet kopierades till urklipp, innehöll valt mål och arbetssätt men inte `Magnus QA`. |
| 12–14. Kontinuitet och historik | Version 1 fylldes, version 2 skapades och version 1 visades med sitt tidigare innehåll. |
| 15–16. System-ZIP | OS-filen öppnades och innehöll sju poster: fyra grunddokument, `ARBETSSATT/Veckoplanering QA.md`, mapp och läsfil. Målet fanns med, `Magnus QA` saknades och ingen JSON-backup låg i ZIP-filen. |
| 17. JSON-backup | Envelope hade appversion 0.3.0 och schema 3 samt innehöll lokal text, exportval, aktivt utkast och en historiksnapshot. |
| 18–20. Radera, importera, återställ | Importförhandsvisningen visade schema, lokala/exporterade fält, utkast och historik. Efter bekräftelse återkom Grundläge, 2/1-kontext, sparat arbetssätt, utkast, kontinuitet v2 och historik v1. |

Mobiltestet verifierade även mobilmeny, staplade verkstadspaneler, långt arbetssättsnamn utan sidscroll och fungerande upp-/nedflyttning som återställdes till ursprunglig ordning.

## Exportkontrollens gräns

De selektiva valen gäller kontextfälten. Alla sparade arbetssätt följer med i systempaketet. Om samma känsliga text även skrivs i Grundläge, kontinuitet eller ett arbetssätt påverkas den inte av att ett kontextfält stängs av. Det framgår nu i README och är viktigt vid manuell granskning före delning.

## Renderingsbilder

Följande filer finns i `docs/rendered/`:

- `start-desktop-v0.3.png`
- `start-mobile-v0.3.png`
- `grundlage-v0.3.png`
- `min-kontext-v0.3.png`
- `arbetssatt-desktop-v0.3.png`
- `arbetssatt-mobile-v0.3.png`
- `testkammaren-v0.3.png`
- `kontinuitet-historik-v0.3.png`
- `kapacitetskarta-v0.3.png`
- `backupimport-v0.3.png`

## Kvarvarande begränsningar

- Lokal lagring och exporterade filer är inte krypterade. Full JSON-backup innehåller även lokalt bevarad, exportavstängd kontext.
- Ingen molnsynk eller automatisk synk mellan webbläsarprofiler finns.
- Webbläsarpolicy, privat läge, rensad lagring, lagringskvoter, urklipp och nedladdningsinställningar kan påverka lokal persistens och filhandlingar.
- Appen kör ingen AI och kan inte bedöma sakriktigheten i användarens dokument.
- Responsiva vyer och textfokus testades i en desktopbaserad Chromium-viewport. Den inbyggda testwebbläsaren kan inte öppna ett fysiskt iOS- eller Android-tangentbord, så OS-specifik mjukvarutangentbordsgeometri återstår som en framtida enhetskontroll.
- Det finns inget separat exportval per sparat arbetssätt.

## Leverabler

- `broke-egen-ai-v0.3-review.zip` — full källkod, tester, dokumentation, konfiguration och renderingsbilder; utan `node_modules`, `dist`, cache eller temporära filer
- `broke-egen-ai-v0.3-production.zip` — validerat innehåll från `dist/`
- `V0_3_REVIEW_REPORT.md` — den här rapporten

V0.2 behandlades som skrivskyddad referens och verifieras oförändrad vid slutpaketeringen.

## Slutpaketeringskontroll

- Granskningsarkiv: 106 filer, inga skiftlägesokänsliga dubbletter och inga poster från `node_modules`, `dist`, `.git`, build/cache eller temporära filer. Arkivet innehåller package 0.3.0, lockfil, README, rapport, kvalitetsjournal, 14 testfiler och tio v0.3-renderingar.
- Produktionsarkiv: 26 filer under en enda rot, `index.html`, 25 assets och noll saknade referenser från HTML-filen.
- Produktionsarkivets SHA-256: `420020DF3CC624963480CE6976A981B6260D2FCB1130099C47EAC7D24AF12199`.
- V0.2:s befintliga granskningsarkiv matchar baslinjen: `A86EBA6D98EC41F3CAB99C0057BAA9C0732644C76BA7BCA30E9E98E34EAE013B`.
- V0.2:s 83 källfiler matchar baslinjemanifestet: `4DB94A1124AFCFF3D3F0C281FB657BF2418871AA2508B0F3278C6E7CD9C35D82`.

V0.2 är därmed verifierat oförändrat.
