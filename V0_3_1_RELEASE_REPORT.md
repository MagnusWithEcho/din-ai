# BROKE — Egen AI v0.3.1 — releaserapport

Datum: 2–3 augusti 2026
Status: verifierad ägarbegränsad release; inte offentlig

## Releaseidentitet

- GitHub: <https://github.com/MagnusWithEcho/din-ai>
- Branch: `main`
- Verifierad app- och Site-commit: `265955da3c45f25151b6818fa0fd78334f1bc8f5`
- Release-tag: `v0.3.1`
- ChatGPT Site: <https://din-ai.magnuswithecho.chatgpt.site>
- Sites-projekt: `appgprj_6a6fbf0d41dc8191b6d5dd5efd46c7d9`
- Site-version: 3, `appgprj_6a6fbf0d41dc8191b6d5dd5efd46c7d9~appgver_d0c8825522288191b603bc3511a1f1d4`
- Privat deployment: `appgdep_6a6fcf9f9ae881919085ed2a642d6bca`
- Deploymentstatus: `succeeded`
- Åtkomst: `custom`, en tillåten ägare, inga editors, grupper eller externa besökare

Committen ovan är den exakt byggda, paketerade och driftsatta funktionscommitten. Releaserapporten och taggen ligger i en efterföljande dokumentationscommit; inga runtimefiler ändrades efter den verifierade appcommitten.

## Ändrat från v0.3

- Versionen är höjd till `0.3.1`; dataschemat är fortsatt 3.
- ChatGPT-guiden är verifierad den 2 augusti 2026 mot officiella OpenAI-källor och beskriver Free, Go, Plus, Pro och Work utan en universell planrekommendation.
- Repositoryt och byggkedjan är anpassade för ChatGPT Sites utan separat appgren.
- Vite skapar `dist/client` och en minimal statisk Worker i `dist/server/index.js`; Workern delegerar endast till Sites statiska `ASSETS`-binding.
- Importförhandsvisningen skiljer nu rå v0.1 från rå v0.2 med korrekta versionsetiketter.
- README beskriver lokal lagring, backupansvar, hostingens normala resursanrop och den privata Sites-statusen.

Ask Echo, AI-API, chatbot, backend för användarinnehåll, databas, telemetri, reklam och tracking ingår inte.

## Tidigare fel som verifierats lösta

- Fältspecifika Grundläge-formuleringar, båda betydelserna av `fråga` och formuleringen för `tydlig`.
- Autosparat arbetssättsutkast, inklusive titel, innehåll, blockordning, aktiva block och valt block efter navigation och reload.
- Kapacitetskartan räknar verkligt anpassat innehåll.
- Kontinuitet bevarar historiska snapshots och återanvänder en äldre version utan att radera senare historia.
- Identiska arbetssättstitlar ger unika ZIP-filer.
- Varje kontextfält kan undantas från delbar export utan att raderas lokalt eller ur full JSON-backup.
- Testkammaren sammanställer och kopierar ett synligt paket men kör ingen AI.
- Rå v0.1, rå v0.2 och v0.2-envelope migreras till schema 3 utan textförlust i validator- och UI-tester.
- Den första Sites-artefakten saknade `dist/server/index.js`. Den ersattes av den validerade Worker-/klientartefakten; Site-version 1 distribuerades aldrig framgångsrikt och är supersederad.

## Automatiska kontroller

| Kontroll | Resultat |
|---|---|
| `pnpm install --frozen-lockfile` | Godkänd |
| `pnpm exec tsc -b` | Godkänd |
| `pnpm test` | 15 av 15 filer, 107 av 107 tester |
| `pnpm build` | Godkänd; 4 servermoduler och 65 klientmoduler |
| Sites-artifactvalidator | Godkänd |
| `git diff --check` | Godkänd |
| Maskerad hemlighetsskanning | 100 spårade filer bedömda, 85 textfiler skannade, 0 fynd, ingen spårad `.env` |

Slutartifacten har 31 filer under endast `dist/.openai`, `dist/client` och `dist/server`. Det lokala Site-arkivet var 141 385 byte med SHA-256 `9C4D3B586079967D86CA4287E83C648A82750A5F319AC4CA636090709F949ECB`. En riktig Worker-preview gav HTTP 200 för `/`, en hash-route, en djup SPA-route och den hashade JavaScript-resursen.

## QA på den faktiska privata Siten

QA:n kördes med syntetiska värden. Ingen verklig privat användardata användes.

Den kompletta syntetiska resan verifierade:

1. Start till Grundläge och korrekt fokus på huvudinnehållet.
2. Slutfört Grundläge med korta svar och ett syntetiskt kapacitetsmål.
3. Min kontext med två lokalt sparade fält, där namnet undantogs från export och valet överlevde reload.
4. Ett anpassat `Veckoplanering QA`-utkast som överlevde navigation och reload, med ett avstängt block och fungerande ordningskontroller.
5. Testkammaren med eget scenario och justeringen `Kortare`. Målet och arbetssättet fanns i paketet; det exportavstängda namnet gjorde det inte. Av/på för Min kontext uppdaterade paketet direkt. Urklippskopian matchade förhandsvisningen.
6. Kontinuitet till version 3 med två bevarade historiska versioner och återanvändning av version 1.
7. Kapacitetskarta på 100 procent, privat vy och delningsvy utan personligt innehåll.
8. System-ZIP och JSON-backup från den verkliga Siten.
9. Två sparade arbetssätt med exakt samma titel exporterades som `ARBETSSATT/Veckoplanering QA.md` och `ARBETSSATT/Veckoplanering QA (2).md`.
10. JSON-backupen hade schema 3, full lokalt sparad men exportavstängd kontext, aktivt utkast, sparat arbetssätt, kontinuitet version 3 och två historikposter.
11. Tvåstegsradering av all syntetisk lokal information och verifierad tom efterstatus.

Den slutliga Site-version 3 röktestades efter deployment: rätt titel och System-vy laddades, den raderade tomma statusen låg kvar, inga konsolfel eller varningar fanns och alla observerade resurser kom från samma Site-origin.

## Viewports och tillgänglighet

| Viewport | Resultat |
|---|---|
| 1440 × 900 | Godkänd; fast sidonavigation och ingen body-level horisontell scroll |
| 390 × 844 | Godkänd; mobilmeny, staplade paneler, dialog och alla åtta rutter utan clipping eller body-level horisontell scroll |
| 430 × 932 | Godkänd; alla åtta rutter utan clipping, överlapp eller body-level horisontell scroll |

Testade rutter: `#start`, `#grundlage`, `#kunskap`, `#skills`, `#testkammaren`, `#kontinuitet`, `#chatgpt` och `#system`.

- Mobilmenyn växlade `aria-expanded` från `false` till `true` och stängdes vid ruttval.
- Ruttbyte flyttade fokus till `#main-content`.
- Raderingsdialogen fokuserade `Avbryt`, höll Tab och Shift+Tab inom dialogen, stängdes med Escape och återförde fokus till utlösaren.
- På 390 × 844 låg dialogen inom viewporten; dess knappar var 48 px höga.
- `prefers-reduced-motion` finns i CSS och den reducerade funktionsvägen täcks av automatiska tester. Den anslutna produktionswebbläsaren erbjöd endast viewport-emulering och kunde därför inte tvinga `reduce` på den faktiska Siten; operativsystemets aktuella värde var `no-preference`.

## Nätverk och integritet

Metoden var en kombination av faktisk Site-resursinventering, konsollogg, anonym åtkomstkontroll och statisk källkodsgranskning. Webbläsarkopplingen exponerade inte packet-level CDP.

- Efter att alla lazy-rutter öppnats observerades 25 appresurser: 16 script och 9 stylesheets. Samtliga kom från `https://din-ai.magnuswithecho.chatgpt.site/`.
- Slutversionens röktest observerade endast samma-origin resurser och inga konsolfel eller varningar.
- Källkodsskanning fann ingen `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, analys-, telemetri- eller trackingkod. Den enda `fetch`-implementationen är Workerns `env.ASSETS.fetch(request)` för statiska resurser.
- Appen innehåller inget AI-anrop, ingen API-nyckel och ingen app-backend för ifyllt innehåll.
- Ett anonymt HTTP-anrop till live-URL:en gav 401 och inloggningsgrinden utan BROKE-appinnehåll.
- Sites åtkomstpolicy verifierades efter slutdeployment: en intern ägare, inga editors, grupper, workspace-/tenant-grupper eller externa besökare.

Slutsats: inget observerat eller implementerat appflöde skickar ifyllt användarinnehåll. Hostingplattformen levererar de statiska resurserna och kan behandla normala drift- och säkerhetsuppgifter på plattformsnivå.

## Kvarvarande begränsningar

- Chrome-kopplingen öppnade den riktiga Sitens filväljare men blockerade programmatisk tilldelning av en lokal JSON-fil. Ett fullständigt import-/restore-roundtrip kunde därför inte automatiseras i den driftsatta origin-miljön. Samma upload-, förhandsvisnings-, bekräftelse-, avbryt-, ersättnings- och migrationsflöden passerade Testing Library med `user.upload`; tre fristående v0.1/v0.2-fixtures accepterades också av appens verkliga `parseBackupJson` och migrerades till schema 3. Detta är en QA-verktygsbegränsning, inte ett observerat Site-fel.
- Packet-level CDP och tvingad `prefers-reduced-motion: reduce` saknades i den anslutna produktionswebbläsaren. Kontrollerna kompletterades med resursinventering, källkodsskanning, CSS-inspektion och automatiska tester.
- Fysisk iOS-/Android-tangentbordsgeometri ingick inte; de två angivna mobilviewports testades i Chromium.
- Lokal information och exporterade filer är inte krypterade eller molnsynkade. Rensad webbläsardata kan radera dem.
- ChatGPT Sites är beta. Planstöd, gränser och tillgänglighet kan ändras.

## GitHub och publiceringsstatus

- Repositoryt är det befintliga `MagnusWithEcho/din-ai` och behöll sin tidigare synlighet: public.
- Default branch är `main`.
- GitHub Pages är inte aktiverat och ingen Pages-workflow finns.
- Ingen licens har lagts till.
- ChatGPT Siten är fortfarande ägarbegränsad och har inte gjorts offentlig.

## Exakt senare steg för offentlig publicering

Magnus behöver senare öppna projektet `BROKE — Egen AI` i ChatGPT Sites, öppna åtkomst-/delningsinställningen, välja **Alla på internet** och bekräfta ändringen. Därefter bör live-URL:en kontrolleras i en utloggad webbläsarsession. Gör inte detta förrän Magnus uttryckligen har godkänt offentlig publicering.
