import type { BaseChoiceField, RouteId, SkillBlockType } from '../types'

export const appCopy = {
  brand: 'BROKE',
  product: 'Egen AI',
  loading: 'Öppnar arbetsytan…',
  saved: 'Sparat lokalt',
  saving: 'Sparar lokalt',
  saveError: 'Kunde inte spara lokalt',
  localNote: 'Ditt ifyllda innehåll stannar i den här webbläsaren tills du själv kopierar eller exporterar det.',
  shell: {
    skipToContent: 'Hoppa till innehållet',
    mobileProductName: 'BROKE — Egen AI',
    menu: 'Meny',
    closeMenu: 'Stäng meny',
    goHome: 'Gå till start',
    navigationLabel: 'Huvudnavigation',
  },
  nav: [
    { id: 'start', label: 'Start' },
    { id: 'grundlage', label: 'Grundläge' },
    { id: 'kunskap', label: 'Min kontext' },
    { id: 'skills', label: 'Arbetssätt' },
    { id: 'testkammaren', label: 'Testkammaren' },
    { id: 'kontinuitet', label: 'Kontinuitet' },
    { id: 'chatgpt', label: 'Använd i ChatGPT' },
    { id: 'system', label: 'Mitt system' },
  ] satisfies { id: RouteId; label: string }[],
  landing: {
    heading: 'Bygg en AI som fungerar med dig — inte bara svarar dig.',
    supporting: 'Samla hur du vill bli bemött, vad din AI behöver veta och vad den ska hjälpa dig med — i ett system du själv styr.',
    pathwayLabel: 'Välj hur du vill börja',
    newTitle: 'Jag är ny',
    newText: 'Få guidad hjälp att bygga ditt personliga AI-system från grunden.',
    experiencedTitle: 'Jag använder redan AI',
    experiencedText: 'Förbättra det du har, bygg arbetssätt eller laga något som inte fungerar.',
    storageNotice: 'Allt du bygger sparas lokalt i den här webbläsaren. Du kan exportera en backup när du vill.',
    principle: 'Tekniken ska förlänga människans förmåga — inte bara systemets räckvidd.',
    processHeading: 'Så bygger du ditt system',
    processAction: 'Börja här',
    process: [
      { number: '1', title: 'Grundläge', description: 'Definiera riktning och arbetssätt.' },
      { number: '2', title: 'Min kontext', description: 'Lägg till sammanhang som kan hjälpa AI:n.' },
      { number: '3', title: 'Arbetssätt', description: 'Bygg återanvändbara instruktioner för dina uppgifter.' },
      { number: '4', title: 'Testkammaren', description: 'Se exakt vad som används.' },
      { number: '5', title: 'Kontinuitet', description: 'Ta med sammanhanget vidare.' },
    ],
  },
}

export const baseCopy = {
  heading: 'Bygg ditt grundläge',
  intro: 'Ett grundläge är dina bestämda ramar och preferenser för din AI. Det ger tydlighet utan att ersätta ditt omdöme eller din egen röst.',
  steps: [
    {
      id: 'length',
      field: 'responseLength',
      short: 'Längd',
      title: 'Hur långa svar vill du oftast ha?',
      help: 'Du kan alltid be om mer eller mindre i ett enskilt samtal.',
      options: [
        { value: 'kort', label: 'Korta svar', description: 'Kärnan först, utan onödiga utvikningar.' },
        { value: 'balanserat', label: 'Balanserade svar', description: 'Kort nog att överblicka, långt nog att förstå.' },
        { value: 'utförligt', label: 'Utförliga svar', description: 'Bakgrund, resonemang och exempel när det hjälper.' },
      ],
    },
    {
      id: 'tone',
      field: 'tone',
      short: 'Ton',
      title: 'Vilken ton vill du att din AI använder?',
      help: 'Välj den ton som bäst passar hur du vill bli bemött.',
      options: [
        { value: 'varm', label: 'Varm och respektfull', description: 'Mänsklig, lugn och tydlig.' },
        { value: 'direkt', label: 'Rak på sak', description: 'Kort, tydligt och utan omvägar.' },
        { value: 'saklig', label: 'Saklig och neutral', description: 'Strukturerad, resonerande och avskalad.' },
        { value: 'lekfull', label: 'Lekfull', description: 'Lätt och kreativ utan att tappa precision.' },
        { value: 'neutral', label: 'Neutral', description: 'Anpassa tonen efter situationen.' },
      ],
    },
    {
      id: 'structure',
      field: 'structure',
      short: 'Arbetssätt',
      title: 'Hur vill du få information?',
      help: 'Välj den struktur som gör det enklast att komma vidare.',
      options: [
        { value: 'steg', label: 'Ett steg i taget', description: 'Börja med nästa hanterbara steg.' },
        { value: 'översikt', label: 'Hela översikten först', description: 'Visa helheten och bryt sedan ned den.' },
      ],
    },
    {
      id: 'stress',
      field: 'stressResponse',
      short: 'Stress',
      title: 'Hur ska din AI svara när du är stressad?',
      help: 'Det här hjälper systemet att sänka belastningen när den är hög.',
      options: [
        { value: 'förenkla', label: 'Förenkla och prioritera', description: 'Minska mängden och peka ut nästa steg.' },
        { value: 'pausa', label: 'Stanna upp först', description: 'Bekräfta läget och fråga vad som är möjligt just nu.' },
        { value: 'prioritera', label: 'Gör en kort prioritering', description: 'Sortera i nu, senare och kan vänta.' },
        { value: 'fråga', label: 'Fråga mig vad jag behöver', description: 'Anta inte vilken sorts hjälp som passar.' },
      ],
    },
    {
      id: 'challenge',
      field: 'challenge',
      short: 'Antaganden',
      title: 'Ska din AI utmana dina antaganden?',
      help: 'Att bli utmanad kan ge bättre beslut, men sätt nivån själv.',
      options: [
        { value: 'varsamt', label: 'Ja, varsamt', description: 'Visa andra perspektiv utan att ta över.' },
        { value: 'tydligt', label: 'Ja, tydligt', description: 'Peka direkt på luckor och svaga antaganden.' },
        { value: 'inte-utan-fråga', label: 'Fråga först', description: 'Utmana bara när jag uttryckligen vill det.' },
      ],
    },
    {
      id: 'dislikes',
      field: 'dislikes',
      short: 'Ord & beteenden',
      title: 'Vad vill du slippa i svaren?',
      help: 'Beskriv ord, tonfall eller beteenden som skaver.',
      placeholder: 'Till exempel: kundtjänstton, överdrivet beröm, fackspråk…',
    },
    {
      id: 'accuracy',
      field: 'accuracyPriority',
      short: 'Noggrannhet',
      title: 'Vad ska prioriteras när tid och säkerhet krockar?',
      help: 'Du kan be om ett snabbt utkast när du själv vill.',
      options: [
        { value: 'noggrannhet', label: 'Noggrannhet före snabbhet', description: 'Kontrollera och markera osäkerhet.' },
        { value: 'balans', label: 'Balansera', description: 'Ge ett användbart svar och säg vad som bör kontrolleras.' },
        { value: 'snabbt-utkast', label: 'Snabbt utkast först', description: 'Leverera ett första förslag som vi kan förbättra.' },
      ],
    },
    {
      id: 'uncertainty',
      field: 'uncertainty',
      short: 'Osäkerhet',
      title: 'Hur ska osäkerhet uttryckas?',
      help: 'Tydlig osäkerhet gör det lättare att behålla omdömet.',
      options: [
        { value: 'tydlig', label: 'Säg tydligt när något är osäkert', description: 'Skilj fakta, tolkning och gissning åt.' },
        { value: 'graderad', label: 'Gradera säkerheten', description: 'Ange hur starkt underlaget är.' },
        { value: 'fråga', label: 'Fråga innan du antar', description: 'Be om underlag när viktiga uppgifter saknas.' },
      ],
    },
    {
      id: 'assume',
      field: 'neverAssume',
      short: 'Aldrig anta',
      title: 'Vad får din AI aldrig anta om dig?',
      help: 'Sätt gränser för sådant som behöver frågas fram.',
      placeholder: 'Till exempel: min ork, ekonomi, avsikt eller vad jag redan vet…',
    },
    {
      id: 'capacity',
      field: 'capacity',
      short: 'Kapacitet',
      title: 'Vad vill du främst få mer kapacitet för?',
      help: 'Skriv vad du vill kunna förstå, göra eller orka bättre.',
      placeholder: 'Till exempel: myndighetskontakter, veckoplanering, kreativt arbete…',
    },
  ] satisfies Array<{
    id: string
    field: BaseChoiceField | 'dislikes' | 'neverAssume' | 'capacity'
    short: string
    title: string
    help: string
    placeholder?: string
    options?: Array<{ value: string; label: string; description: string }>
  }>,
}

export const profileCopy = {
  heading: 'Det AI:n behöver veta',
  intro: 'Du bestämmer vilket sammanhang som kan hjälpa AI:n att stödja dig bättre. Alla uppgifter är frivilliga, och du väljer separat vad som får följa med i exporter och testpaket.',
  warning: 'Skriv aldrig in lösenord, BankID-koder, återställningskoder eller andra inloggningsuppgifter.',
  fields: [
    { key: 'name', label: 'Namn och tilltal', placeholder: 'Vad heter du och hur vill du bli tilltalad?' },
    { key: 'contact', label: 'Kontaktuppgifter', placeholder: 'Frivilligt: uppgifter som faktiskt behövs i ditt arbete.' },
    { key: 'importantPeople', label: 'Viktiga personer', placeholder: 'Namn, relation och vad som är viktigt att känna till.' },
    { key: 'communicationNeeds', label: 'Kommunikationsbehov', placeholder: 'Hur information behöver formuleras eller struktureras.' },
    { key: 'healthAccessibility', label: 'Hälsa eller tillgänglighet', placeholder: 'Sådant som påverkar hur stöd bör utformas.' },
    { key: 'workStudiesDaily', label: 'Arbete, studier och vardag', placeholder: 'Roller, ansvar, rutiner och nuvarande situation.' },
    { key: 'publicContacts', label: 'Myndigheter, vård eller handläggare', placeholder: 'Kontakt, roll och relevant sammanhang.' },
    { key: 'activeCasesDeadlines', label: 'Aktiva ärenden och tidsfrister', placeholder: 'Vad pågår och när behöver något hända?' },
    { key: 'goals', label: 'Nuvarande mål', placeholder: 'Vad vill du uppnå den närmaste tiden?' },
    { key: 'projects', label: 'Viktiga projekt', placeholder: 'Projekt, status och vad som är svårt just nu.' },
    { key: 'otherContext', label: 'Annat användbart sammanhang', placeholder: 'Det du själv tycker hjälper AI:n att förstå läget.' },
  ],
}

export const skillBlockLabels: Record<SkillBlockType, string> = {
  task: 'Uppgift',
  purpose: 'Syfte',
  input: 'Underlag',
  method: 'Arbetssätt',
  tone: 'Ton',
  checks: 'Nödvändiga kontroller',
  output: 'Hur svaret ska se ut',
  boundaries: 'Gränser och sådant AI:n inte får göra',
  sources: 'Källor och saklighet',
  quality: 'Slutkontroll',
}

export const skillTemplates = [
  ['myndighetsbrev', 'Förklara ett myndighetsbrev', 'Gör brevet begripligt utan att ändra innebörden.'],
  ['mejl', 'Skriv ett tydligt mejl', 'Skriv ett sakligt och mänskligt mejl med tydlig begäran.'],
  ['overklagan', 'Förbered en överklagan', 'Strukturera fakta, skäl och underlag utan att låtsas ge juridisk rådgivning.'],
  ['stress', 'Hjälp mig när jag är stressad', 'Sänk belastningen och hitta ett litet nästa steg.'],
  ['vecka', 'Veckoplanering', 'Gör en realistisk plan utifrån tid, ork och måsten.'],
  ['jobb', 'Jobbansökan', 'Hjälp mig skriva tydligt utan att hitta på erfarenheter.'],
  ['research', 'Research med källor', 'Samla belägg, skilj fakta från tolkning och länka källor.'],
  ['skapare', 'Skaparläge', 'Skydda min röst och hjälp mig utveckla en ofärdig idé.'],
  ['samtal', 'Svårt samtal', 'Förbered budskap, gränser och möjliga reaktioner.'],
] as const

export const testScenarios = [
  'Jag har fått ett brev jag inte förstår.',
  'Jag vet inte vad jag ska börja med.',
  'Hjälp mig skriva ett mejl till min handläggare.',
  'Jag har en kreativ idé men den är rörig.',
]

export const adjustments = [
  ['warm', 'Varmare', 'Använd ett varmare och mer mänskligt tonfall.'],
  ['direct', 'Rakare', 'Var rak och ta bort onödiga inledningar.'],
  ['short', 'Kortare', 'Håll svaret kortare och börja med kärnan.'],
  ['explain', 'Mer förklaring', 'Förklara resonemanget och svåra begrepp tydligare.'],
  ['steps', 'Ett steg i taget', 'Ge bara ett hanterbart steg åt gången.'],
  ['challenge', 'Utmana mig mer', 'Pröva mina antaganden och visa relevanta motargument.'],
  ['less-service', 'Mindre kundtjänstton', 'Undvik artighetsfraser och formuleringar som låter som kundtjänst.'],
] as const

export const continuityFields = [
  ['workingOn', 'Vad arbetar vi med?', 'Beskriv uppgiften eller situationen.'],
  ['happened', 'Vad har hänt?', 'Kort historik och viktiga händelser.'],
  ['decisions', 'Vad har redan beslutats?', 'Val, avgränsningar och överenskommelser.'],
  ['mustKeep', 'Vad får inte tappas bort?', 'Kritiska fakta, formuleringar, filer eller hänsyn.'],
  ['uncertain', 'Vad är osäkert?', 'Öppna frågor, antaganden och sådant som behöver kontrolleras.'],
  ['nextStep', 'Vad är nästa lilla steg?', 'En konkret och rimlig fortsättning.'],
  ['responseNeeds', 'Hur ska nästa chatt svara?', 'Påminn om ton, tempo, struktur och behov.'],
] as const
