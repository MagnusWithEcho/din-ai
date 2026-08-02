# BROKE — Egen AI v0.3.1

BROKE — Egen AI är en svensk, lokal-först-webbapp för att bygga ett personligt, begripligt och portabelt AI-stöd. Kärnan är: **Bygg en AI som fungerar med dig — inte bara svarar dig.**

Appen använder ingen AI-modell, inget AI-API, ingen backend för användarinnehåll och ingen egen inloggning. Ifyllt användarinnehåll behandlas lokalt i den aktuella webbläsaren och skickas inte till en appserver. Appkoden innehåller ingen egen analys, telemetri, reklam eller spårning.

Hostingplattformen levererar däremot webbplatsens statiska HTML-, CSS- och JavaScript-resurser genom normala nätverksanrop och kan behandla tekniska driftuppgifter som behövs för hosting, säkerhet och felloggar. Det är skilt från innehållet som användaren fyller i i appen.

## Det går att göra

- bygga och exportera `GRUNDLAGE.md`
- lagra frivillig personlig kontext och separat välja vilka fält som får följa med i `MIN_KONTEXT.md`, testpaket och systempaket
- skapa, ordna, redigera, duplicera, autospara och exportera återanvändbara arbetssätt
- återuppta ett aktivt arbetssättsutkast efter navigation eller omladdning
- sammanställa och kopiera ett synligt testpaket utan att köra eller anropa någon AI
- skapa `OVERFORING.md` och `CURRENT_STATUS.md`
- bevara, visa, kopiera, ladda ner och återanvända tidigare kontinuitetsversioner
- se en privat eller integritetssäker kapacitetskarta
- exportera ett exportstyrt systempaket och en separat fullständig JSON-backup
- granska och bekräfta en validerad backupimport
- radera all lokal information med tvåstegsbekräftelse

## Nytt i version 0.3.1

- App- och backupversionen är höjd till `0.3.1`; dataschemat är fortsatt version 3 och bakåtkompatibiliteten är oförändrad.
- ChatGPT-guiden är verifierad den 2 augusti 2026 mot officiella OpenAI-källor och beskriver Free, Go, Plus och Pro utan en universell planrekommendation.
- Work beskrivs som ett arbetsläge, inte ett abonnemang. Sites beskrivs som en separat betafunktion vars tillgänglighet beror på plan, region, konto och arbetsyta.
- V0.3-funktionerna och regressionstesterna är bevarade. Ingen AI-funktion, API-nyckel, chatbot eller Ask Echo-knapp har lagts till.
- Repository- och hostingunderlaget är rensat för en gemensam GitHub- och ChatGPT Sites-release från samma källkod. Vite-bygget skapar nu både statiska klientfiler och en minimal Sites-worker som endast lämnar över till dessa filer.
- Importförhandsvisningen skiljer nu sanningsenligt mellan råa v0.1- och v0.2-backuper innan de migreras till schema 3.

## Nytt i version 0.3

- Grundläge-generatorn har fältspecifika och typade värdemappningar. De två betydelserna av `fråga` och värdet `tydlig` genererar nu rätt fullständiga meningar.
- `hasCustomBaseData()` bedömer alla val och fritextfält mot verkliga standardvärden och används av Kapacitetskartan och importförhandsvisningen.
- Det aktiva arbetssättsutkastet, blockordningen och valt block ligger i det globala lokala tillståndet. Utkaststatus skiljs från ett sammanställt, sparat arbetssätt.
- Kontinuitet har verkliga snapshots. En ny version bevarar den föregående; återanvändning skapar en ny aktuell version utan att radera historik.
- Kolliderande arbetssättstitlar får unika, läsbara filnamn i ZIP: `Name.md`, `Name (2).md`, och så vidare.
- Varje kontextfält har valet `Ta med i exporter och testpaket`. Avstängd text finns kvar lokalt och i JSON-backupen men lämnar inte Markdown, Testkammaren eller systempaketet.
- Synliga huvudbegrepp är nu `Min kontext` och `Arbetssätt`. Testkammaren beskriver uttryckligen att den kopierar ett paket och inte kör AI.
- Frivilliga nästa-steg-länkar binder ihop nybörjarvägen utan att låsa navigationen.
- Dataschemat är version 3 och importerar fortfarande v0.1- och v0.2-data.

Ingen ny runtime-dependency har lagts till.

## Lokal lagring och schema 3

Arbetstillståndet autosparas i webbläsarens `localStorage` under den bakåtkompatibla nyckeln:

```text
broke:egen-ai:v1
```

Det aktuella dataschemat är version 3. `AppData` innehåller:

- `base` — Grundläge och egen dokumenttext
- `profile` — all lokalt sparad kontexttext
- `profileExportChoices` — ett booleskt exportval per kontextfält
- `skills` — sammanställda och sparade arbetssätt
- `skillDraft` — aktivt utkast och senast valt block, eller `null`
- `continuity` — aktuell kontinuitetsversion
- `continuityHistory` — oföränderliga snapshots av tidigare versioner
- `onboardingPath` — vald startväg
- schemaversion och tidsstämplar

Informationen ligger i `localStorage` för den aktuella webbläsarprofilen och den exakta Site-origin som appen öppnats från. På en delad dator kan andra som använder samma profil få tillgång till den. Lösenord, BankID-koder, återställningskoder, autentiseringstokens och andra inloggningsuppgifter ska aldrig sparas här.

Användaren ansvarar själv för att regelbundet skapa och förvara en JSON-backup. Om webbläsardata rensas, profilen tas bort, privat surfning avslutas eller lagringen återställs kan den lokala informationen försvinna.

## Exportval, systempaket och backup

V0.3 skiljer avsiktligt på delbar export och full återställning:

- `BROKE-EGEN-AI-PAKET.zip` innehåller Grundläge, exportaktiverade kontextfält, aktuell kontinuitet och alla sparade arbetssätt. Avstängda kontextfält finns inte någonstans i paketet.
- `BROKE-EGEN-AI-BACKUP.json` innehåller hela det lokala systemet, inklusive lokalt bevarad men exportavstängd kontext, exportval, aktivt utkast och kontinuitetshistorik.

Systempaketet innehåller:

```text
GRUNDLAGE.md
MIN_KONTEXT.md
OVERFORING.md
CURRENT_STATUS.md
ARBETSSATT/
LAS_MIG.md
```

JSON-backupen exporteras separat eftersom den är avsedd för full återställning och kan innehålla mer privat information än systempaketet.

## Backupformat och migrering

Nya backuper använder följande envelope:

```json
{
  "format": "broke-egen-ai-backup",
  "appVersion": "0.3.1",
  "schemaVersion": 3,
  "exportedAt": "2026-08-02T12:00:00.000Z",
  "data": {
    "schemaVersion": 3,
    "base": {},
    "profile": {},
    "profileExportChoices": {},
    "skills": [],
    "skillDraft": null,
    "continuity": {},
    "continuityHistory": [],
    "onboardingPath": null,
    "updatedAt": "2026-08-02T11:59:00.000Z"
  }
}
```

Objekten är förkortade i exemplet. Validatorn kräver den fullständiga strukturen och kontrollerar obligatoriska fält, primitivtyper, tillåtna unionvärden, exakta nycklar, tidsstämplar, unika id:n och kompletta arbetssättsblock.

Stödda importer:

- rå v0.1-data med schema 1
- rå v0.2-data och v0.2-envelope med schema 2
- rå v0.3.x-data och v0.3.x-envelope med schema 3

V0.1 stöds i sitt ursprungliga rådataformat; ett schema-1-envelope är inte ett historiskt backupformat och accepteras därför inte.

Vid migrering från v0.1 eller v0.2:

- bevaras all befintlig text, alla sparade arbetssätt och aktuell kontinuitet
- blir befintliga kontextfält fortsatt aktiverade för export, vilket bevarar tidigare beteende
- skapas `skillDraft: null`
- skapas en tom `continuityHistory`

Framtida schemaversioner och ogiltiga filer avvisas utan att aktuell data ändras. Importförhandsvisningen visar källans app- och schemaversion, Grundläge, lokal/exporterad kontext, sparade arbetssätt, aktivt utkast samt kontinuitet och historik innan användaren bekräftar ersättningen.

## Kontinuitetsversioner

`Skapa ny version` gör en snapshot av samtliga aktuella kontinuitetsfält och skapar därefter en ny aktuell version med samma innehåll. Tidigare versioner kan visas, kopieras och laddas ner. `Använd som ny aktuell version` bevarar även det senare aktuella läget som historik och skapar en ny monoton version; funktionen skriver aldrig över eller raderar senare historia.

`Ladda ner båda som ZIP` skapar `BROKE-KONTINUITET.zip` med:

```text
OVERFORING.md
CURRENT_STATUS.md
```

## Krav och kommandon

- Node.js 22.13 eller senare
- pnpm 10 eller senare

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm build
pnpm preview
```

`test` kör Vitest och Testing Library i jsdom. `build` kör TypeScript-projektbygget, skapar en optimerad Vite-build och validerar den Sites-kompatibla artifacten i `dist/`. Worker-lagret har inga app-API:er; det delegerar endast till de statiska resurserna.

## ChatGPT-guidens källor

Plan- och funktionsinformationen verifierades den 2 augusti 2026. Planer, gränser, priser och utrullningar kan ändras; kontrollera alltid det aktuella läget i ChatGPT.

- [ChatGPT Free Tier FAQ](https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq)
- [What is ChatGPT Go?](https://help.openai.com/en/articles/11989085-what-is-chatgpt-go)
- [What is ChatGPT Plus?](https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus)
- [About ChatGPT Pro tiers](https://help.openai.com/en/articles/9793128-what-is-chatgpt-pro)
- [ChatGPT Work and Codex](https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex)
- [Creating and managing ChatGPT Sites](https://help.openai.com/en/articles/20001339-creating-and-managing-chatgpt-sites)

## ChatGPT Sites-status

V0.3.1 är driftsatt på [din-ai.magnuswithecho.chatgpt.site](https://din-ai.magnuswithecho.chatgpt.site) under ägarbegränsad åtkomst. Plattformen kräver ChatGPT-inloggning för att kontrollera att besökaren är tillåten. Ingen appdatabas, Site-lagring, app-backend, appinloggning, secret eller AI-tjänst används. Exakt Site-version, verifierad åtkomst och QA-resultat finns i `V0_3_1_RELEASE_REPORT.md`. Siten ska inte göras offentlig utan ett nytt uttryckligt beslut från Magnus.

## Mappstruktur

```text
src/
  components/       återanvändbara UI-primitiver, dialoger och nästa-steg-yta
  content/          central svensk copy och ChatGPT-guiden
  data/             standardvärden för schema 3
  features/         en mapp per huvudvy och arbetsflöde
  hooks/            hash-baserad lokal navigation
  lib/              generatorer, validering, migration, ZIP, backup och filfunktioner
  state/            globalt autosparat AppData-tillstånd
  test/             gemensam testkonfiguration
  types.ts          datamodeller och schema-3-kontrakt
docs/
  concepts/         accepterade visuella koncept från grunddesignen
  rendered/         verifierade v0.3-renderingar
  DESIGN_SYSTEM.md  tokens, komponentfamiljer och designregler
  FIDELITY_LEDGER.md visuell jämförelse och dokumenterade avvikelser
.openai/
  hosting.json      ChatGPT Sites-projektets icke-hemliga koppling
build/
  sites-vite-plugin.ts  paketerar Sites-metadata i build-artifacten
scripts/
  clean-dist.mjs     tar bort tidigare build-output före varje releasebuild
  validate-sites-build.mjs  verifierar worker, manifest och klientresurser
worker/
  index.js          minimal statisk Sites-worker utan app-backend
```

## Tillgänglighet och responsivitet

- semantiska knappar, länkar, rubriker, formulärfält och dialoger
- synliga fokusmarkeringar och fokusretur från modaler
- handlingar med minst 44 px tryckyta där det behövs
- tangentbords- och touchvänliga upp-/nedknappar som alternativ till drag-and-drop
- status- och felmeddelanden i relevanta live-regioner
- text och form kompletterar färg
- animationer respekterar `prefers-reduced-motion`
- verifieringsmål: 390×844, 430×932 och 1440×900

## Kända begränsningar

- Lokal information och exporterade filer är inte krypterade.
- Det finns ingen molnsynk, inloggning eller automatisk synk mellan enheter eller webbläsarprofiler.
- Rensad webbläsarlagring, privat surfning, lagringskvoter och webbläsarpolicyer kan göra att data försvinner eller inte går att spara.
- Nedladdningar, urklipp och filval styrs delvis av webbläsarens säkerhetsinställningar.
- Appen kör ingen AI och bedömer inte riktigheten i användarens dokument. Testkammaren sammanställer och kopierar endast ett synligt promptpaket.
- Markdown och backupfiler måste granskas och hanteras som användarens egna potentiellt känsliga dokument.
- Hostingplattformen levererar statiska resurser och kan föra normala drifts-, säkerhets- och trafikuppgifter på plattformsnivå. Appen har ingen egen analytics-kod och skickar inte ifyllt användarinnehåll till en backend.
- ChatGPT Sites är en betafunktion vars tillgänglighet och gränser kan bero på plan, region, konto och arbetsyta.
- OpenAI anger att Sites inte stöder data- eller inferensresidens vid lanseringen. Spara därför inte hemligheter eller särskilt känsliga uppgifter i Site-kod, konfiguration eller publicerat innehåll.
- De selektiva exportvalen gäller kontextfälten. Alla sparade arbetssätt ingår i systempaketet, och text som också skrivits i Grundläge, kontinuitet eller ett arbetssätt påverkas inte av ett avstängt kontextfält.
- Framtida schemaversioner kräver en senare appversion med uttrycklig migrering.
