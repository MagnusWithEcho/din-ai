# BROKE — Egen AI: designsystem

Designen bygger på fyra accepterade koncept i `docs/concepts/`: Start, Grundläge, Skill Forge och Min kapacitetskarta.

## Visuell idé

En modern verkstad och samhällslokal översatt till ett seriöst digitalt arbetsredskap. Gränssnittet ska kännas tryckt och byggbart: synliga linjer, måttmarkeringar, ark, räls och arbetsytor. Ingen typisk "AI-estetik".

## Tokens

- Bakgrund: varm benvit `#F4F0E7`
- Yta: ljus pappersvit `#FBF9F3`
- Text: nästan svart `#171714`
- Dämpad text: `#5C5A53`
- Kobolt: `#1747D1`
- Kobolt mörk: `#0E2F92`
- Elektriskt gult: `#F2E84A`
- Varning: `#C72B2B`
- Positivt: `#237A43`
- Kantlinjer: 1–2 px nästan svart eller dämpat bläck
- Radier: 0, 6 eller 10 px; aldrig stora mjuka kapslar
- Skugga: liten offset, som ett upplyft pappersark

## Typografi och layout

- Rubriker: tung grotesk, systemfont med tät sättning
- Brödtext: neutral grotesk, 17–19 px på desktop och minst 16 px mobilt
- Dokument: monospaced för Markdown-förhandsvisning
- Desktop: 248–278 px vänsterskena, öppna arbetsytor och vertikala räls
- Mobil: toppfält + off-canvas-navigation; alla handlingar minst 44 px

## Komponentfamiljer

- `AppShell` och `GlobalNav`
- `PageHeader` och `SectionIntro`
- `Button` i varianterna primary, secondary, yellow och danger
- `ChoiceCard`, `Field`, `ProgressRail`
- `DocumentPreview`
- `WorkshopPanel`, `StatusRow`, `Notice`
- `TemplateRail`, `BlockList`, `SortableBlock`

## Rörelse

- 160–220 ms för fokus, panelbyten och sparstatus
- Skill-skapande använder en kort sekventiell "montering"
- All animation stängs av eller förenklas vid `prefers-reduced-motion`

## V0.3-komponenter inom befintligt system

- `NextStep` är en öppen, frivillig fortsättningsyta med en tunn koboltlinje och vanlig navigationslänk. Den är inte ett låst wizardsteg och använder inga poäng, märken eller prestationssignaler.
- Kontextfältets exportval ligger direkt under sitt textfält med minst 44 px klickyta. Valet visar skillnaden mellan lokalt bevarad text och delbar export utan att gömma textfältet.
- Kontinuitetshistorik använder enkla list-rader, versionsnummer, datum och verbbaserade handlingar. Ingen Git-liknande terminologi eller förgreningsgrafik används.
- Arbetssätt visar två samtidiga men skilda tillstånd: autosparat utkast och sammanställt/sparat arbetssätt. Sparindikatorn ska aldrig ge intryck av att ett osparat komponentutkast är säkrat.
- Systemexport och full JSON-backup presenteras som skilda handlingar. Förklarande copy gör integritetsskillnaden synlig.

## Responsiva kontrollpunkter

- 1440×900: hela verkstadsrytmen och sidofältet ska behålla sina tydliga kolumner.
- 430×932 och 390×844: navigationen ligger i mobilheader/off-canvas; verkstadskolumner staplas; upp-/nedknappar är fortsatt tillgängliga utan drag-and-drop; dokumentförhandsvisningar får inte skapa horisontell scroll.

## Copy-lås ovanför vikningen

Startsidan får endast visa varumärket, de åtta navigationsetiketterna, sparstatus, den givna rubriken, stödtexten, de två startvägarna och BROKE-principen före nästa sektions förhandsvisning.
