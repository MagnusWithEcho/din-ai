# Visuell kvalitetsjournal — v0.3

Den här journalen jämför de fyra accepterade konceptbilderna i `docs/concepts/` med de tio verifierade v0.3-renderingarna i `docs/rendered/`. Jämförelsen gjordes visuellt efter en interaktiv webbläsarkörning vid 1440×900, 430×932 och 390×844. Funktion, migrering och export verifieras separat i `V0_3_REVIEW_REPORT.md`.

## Samlad jämförelse

| Jämförelsepunkt | Bedömning | Beslut i v0.3 |
| --- | --- | --- |
| Visuell hierarki | Stark match | De stora groteska rubrikerna, tydliga arbetsytorna och en enda koboltprimärhandling per moment följer konceptens hierarki. |
| Färg och material | Nära konceptet | Varm pappersbakgrund, kobolt, elektriskt gult, svarta konstruktionslinjer och sparsamma röda markeringar är bevarade. Renderingen är avsiktligt mindre texturtung än bildkoncepten. |
| Typografi | Stark match | Tät, tung systemgrotesk används för rubriker och monospace för exporterad Markdown. Brödtextens storlek och radlängd prioriterar läsbarhet framför exakt bildimitering. |
| Appskal och orientering | Medveten standardisering | Samma vänsterskena används i alla desktopvyer. På mobil ersätts den av en kompakt header och off-canvas-meny, så att orienteringen förblir konsekvent. |
| Startkort | Stark match | De blå och gula ingångarna är hela semantiska knappar med nummer, copy och pil. Kärnrubriken och principbandet är bevarade. |
| Grundläge | Nära konceptet | Progressionsräls, frågekort och levande dokument ligger i samma arbetsordning. Vid 1440 px får åtgärderna brytas till en kompakt andra rad i stället för att skapa sidscroll. |
| Arbetssätt | Stark strukturell match | Mallar, byggblock och Live Markdown behåller verkstadens tre kolumner. Fler mallar och synliga export-/utkaststillstånd gör vyn tätare än konceptet men mer funktionell. |
| Kapacitetskartan | Stark match | Statuslinje, vertikal kapacitetsaxel, vyväxling och funktionslista följer konceptets komposition. Innehållet kommer från verkligt lokalt tillstånd. |
| Dialoger | Inom designsystemet | Backupförhandsvisningen använder pappersyta, hårda linjer, tydliga datarader och en enda primär bekräftelse. Bakgrunden dämpas utan blank modalestetik. |
| Responsivitet | Verifierad | Alla huvudvyer höll sig inom 1440 px. Arbetssätt höll sig inom både 390 och 430 px; flyttknapparna mättes till minst 44×45 px efter korrigering. |
| Tillgänglig interaktion | Förbättring före imitation | Synligt fokus, semantiska kontroller och upp-/nedknappar kompletterar drag-and-drop. Ingen central funktion kräver drag-and-drop. |
| Rörelse | Återhållsam | Kort monteringsrörelse används bara när ett arbetssätt sammanställs och stängs av med `prefers-reduced-motion`. |

## Copy och terminologi

Konceptbilderna visar äldre begrepp. V0.3 följer den godkända produktcopyn utan att ändra den visuella grammatiken.

| I koncepten | I v0.3 | Skäl |
| --- | --- | --- |
| Min kunskap / Min profil | Min kontext / Det AI:n behöver veta | Funktionen lagrar frivilligt sammanhang, inte en generell kunskapsbas. |
| Skills / Bygg en skill | Arbetssätt / Bygg ett arbetssätt | Begripligare för ovana användare; `skill` nämns en gång för AI-kompatibilitet. |
| Utdata | Hur svaret ska se ut | Beskriver blockets faktiska uppgift. |
| Gränser | Gränser och sådant AI:n inte får göra | Gör kontrollen konkret. |
| Testa i min AI | Kopiera testpaketet | Appen kör ingen AI och beskriver nu handlingen exakt. |
| MIN_KUNSKAP.md | MIN_KONTEXT.md | Samma konsekventa begrepp i navigation, preview och export. |

## Dokumenterade avvikelser

- Kapacitetskartan använder det gemensamma vänstersidofältet i stället för konceptets unika toppnavigation.
- Grundlägets råa Markdown visas som den faktiskt exporteras; dekorativa radnummer från konceptet har inte lagts till.
- Arbetssätt visar nio mallar plus `Från grunden`, exporthandlingar, utkaststatus och tillgängliga flyttkontroller. Det är tätare än konceptets exempel med tre mallar.
- Mobilvyer staplar verkstadskolumnerna och använder mobilmeny. Det är en responsiv tolkning, inte en nedskalad desktopbild.
- Dekorativ tejp, linjal och vissa ritmärken har reducerats där de konkurrerar med verkligt innehåll eller tryckytor.
- Grundlägets headerhandlingar får brytas vid 1440×900. En tidigare `nowrap`-regel gav 42 px horisontellt överspill och togs bort efter renderad QA.

## Verifierade v0.3-renderingar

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

## Slutbedömning

V0.3 behåller BROKE:s accepterade visuella identitet och huvudkompositioner. Produktkrav, verkligt tillstånd, integritetskontroll och tillgänglig interaktion har prioriterats när en pixelidentisk kopia skulle vara missvisande eller mindre användbar. De kvarvarande avvikelserna är avsiktliga och dokumenterade ovan.
