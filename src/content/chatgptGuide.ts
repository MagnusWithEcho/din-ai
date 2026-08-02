export const chatgptGuide = {
  page: {
    heading: 'Använd ditt system i ChatGPT',
    intro: 'Välj det sätt du arbetar på. Ta med bara de dokument som behövs för uppgiften framför dig.',
    configNote: 'Guiden ligger i en separat konfigurationsfil för att kunna uppdateras snabbt.',
    navigationLabel: 'Guidens avsnitt',
    navigationHeading: 'Välj arbetssätt',
    stepLabel: 'Steg för steg',
    screenshotPlaceholder: 'Plats för uppdaterad skärmbild',
    plansHeading: 'Välj plan efter verkligt behov',
    sourcesHeading: 'Officiella källor',
  },
  updated: 'Verifierad 2 augusti 2026',
  disclaimer: 'Planer, funktioner, gränser, priser och tillgänglighet kan ändras och variera mellan konton, regioner och arbetsytor. Kontrollera alltid aktuellt läge i ChatGPT.',
  principle: 'Börja med Free. Uppgradera först när en konkret funktion eller gräns kräver det, och välj då den billigaste planen som faktiskt klarar behovet i ditt konto och din region.',
  sections: [
    {
      id: 'ordinary-chat',
      title: 'Vanlig chatt',
      steps: [
        'Öppna en ny chatt.',
        'Klistra in ditt grundläge först.',
        'Lägg till din kontext eller bara de delar som behövs för uppgiften.',
        'Klistra in ett arbetssätt och avsluta med din konkreta fråga.',
      ],
    },
    {
      id: 'projects',
      title: 'Projects',
      steps: [
        'Skapa eller öppna ett projekt för ett återkommande område.',
        'Lägg grundläge, relevant kontext och återanvändbara arbetssätt i projektets instruktioner eller filer.',
        'Kontrollera alltid vilka instruktioner och filer som faktiskt är aktiva innan viktigt arbete.',
      ],
    },
    {
      id: 'files',
      title: 'Filuppladdning och Library',
      steps: [
        'Ladda ned dina dokument från BROKE — Egen AI.',
        'Bifoga bara de filer som behövs för uppgiften.',
        'Be AI:n bekräfta vilka filer den kan läsa och vad den använder.',
      ],
    },
    {
      id: 'custom-instructions',
      title: 'Custom Instructions',
      steps: [
        'Använd grundläget som utgångspunkt för stabila preferenser.',
        'Kort ned texten om fältet har begränsat utrymme.',
        'Lägg föränderliga ärenden och känslig kontext i separata dokument i stället.',
      ],
    },
    {
      id: 'new-chat',
      title: 'Starta en ny chatt',
      steps: [
        'Välj vilka delar av ditt system som behövs just nu.',
        'Ge en kort nulägesbeskrivning eller bifoga CURRENT_STATUS.md.',
        'Skriv vad ett bra första resultat ska hjälpa dig att göra.',
      ],
    },
    {
      id: 'attach-skill',
      title: 'Bifoga ett arbetssätt',
      steps: [
        'Välj det arbetssätt som matchar uppgiften.',
        'Klistra in det efter grundläge och relevant kontext.',
        'Lägg ditt faktiska underlag sist så att uppgiften är tydlig.',
      ],
    },
    {
      id: 'transfer',
      title: 'Flytta till en ny konversation',
      steps: [
        'Skapa OVERFORING.md och CURRENT_STATUS.md i Kontinuitet.',
        'Bifoga eller klistra in dokumenten i den nya chatten.',
        'Be den nya chatten sammanfatta läget innan ni fortsätter.',
      ],
    },
  ],
  plans: [
    { name: 'FREE', text: 'Börja här för vanlig chatt, webbsökning och mindre filarbete. Verktyg finns, men användningsgränserna är lägre och kan ändras.' },
    { name: 'GO', text: 'Ett lågprisalternativ med mer användning än Free, längre minne och fler kärnfunktioner. Vissa avancerade funktioner kräver fortfarande en högre plan.' },
    { name: 'PLUS', text: 'För högre gränser och bredare tillgång till avancerade modeller, verktyg, djup research och agentläge där de finns. Det är inte ett automatiskt förstahandsval.' },
    { name: 'PRO', text: 'För dokumenterat tungt eller komplext arbete som behöver Pro-funktioner och betydligt större användningsutrymme. Välj först när Plus konkret inte räcker.' },
  ],
  work: {
    title: 'Work är ett arbetsläge, inte en plan',
    text: 'ChatGPT Work är gjort för längre flerstegsarbete och färdiga leveranser. Det finns på kvalificerade betalplaner, men tillgången kan bero på konto, arbetsyta och utrullning.',
  },
  sites: {
    title: 'Sites är en separat betafunktion',
    text: 'ChatGPT Sites kan skapa och hosta webbplatser på kvalificerade Plus-, Pro- och arbetsytekonton. Tillgängligheten beror även på region och arbetsyteinställningar, så kontrollera funktionen i kontot före ett köp.',
  },
  sources: [
    { label: 'ChatGPT Free Tier FAQ', href: 'https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq' },
    { label: 'What is ChatGPT Go?', href: 'https://help.openai.com/en/articles/11989085-what-is-chatgpt-go' },
    { label: 'What is ChatGPT Plus?', href: 'https://help.openai.com/en/articles/6950777-what-is-chatgpt-plus' },
    { label: 'About ChatGPT Pro tiers', href: 'https://help.openai.com/en/articles/9793128-what-is-chatgpt-pro' },
    { label: 'ChatGPT Work and Codex', href: 'https://help.openai.com/en/articles/20001275-chatgpt-work-and-codex' },
    { label: 'Creating and managing ChatGPT Sites', href: 'https://help.openai.com/en/articles/20001339-creating-and-managing-chatgpt-sites' },
  ],
}
