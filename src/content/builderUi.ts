import { appCopy, baseCopy, profileCopy } from './sv'

type BaseProgressStepState = 'current' | 'passed' | 'upcoming'

export const baseBuilderUi = {
  page: {
    heading: baseCopy.heading,
    intro: baseCopy.intro,
  },
  feedback: {
    idle: '',
    copied: 'Grundläget har kopierats.',
    'copy-error': 'Det gick inte att kopiera. Markera texten i förhandsvisningen i stället.',
    downloaded: 'GRUNDLAGE.md har laddats ner.',
    complete: 'Ditt grundläge är klart att kopiera, ladda ner eller använda i Testkammaren.',
    reset: 'Grundläget har återställts till startvärdena.',
  },
  buttons: {
    copy: 'Kopiera',
    download: 'Ladda ner GRUNDLAGE.md',
    edit: 'Redigera',
    reset: 'Återställ',
    previous: 'Föregående',
    next: 'Nästa',
    complete: 'Grundläget är klart',
  },
  resetConfirmation: {
    title: 'Återställa hela grundläget?',
    description: 'Dina val och eventuell egen redigering ersätts med startvärdena. Det går inte att ångra.',
    confirm: 'Ja, återställ',
    cancel: 'Avbryt',
  },
  progress: {
    ariaLabel: 'Steg i grundläget',
    summary: (currentStep: number, totalSteps: number) => `Steg ${currentStep} av ${totalSteps}`,
    completion: (percentage: number) => `${percentage} procent genomgånget`,
    itemAriaLabel: (
      currentStep: number,
      totalSteps: number,
      shortLabel: string,
      state: BaseProgressStepState,
    ) => `Steg ${currentStep} av ${totalSteps}: ${shortLabel}${state === 'current' ? ', pågår' : state === 'passed' ? ', genomgånget' : ''}`,
    passedMarker: '✓',
    questionSummary: (currentStep: number, totalSteps: number) => `Fråga ${currentStep} av ${totalSteps}`,
  },
  freeText: {
    label: 'Ditt svar (frivilligt)',
    hint: 'Skriv med dina egna ord. Du kan lämna fältet tomt.',
  },
  footer: {
    autosaveHelp: 'Du kan ändra allt senare. Dina val sparas automatiskt lokalt.',
  },
  document: {
    fileName: 'GRUNDLAGE.md',
    previewTitle: 'Förhandsvisning: ditt GRUNDLAGE.md',
    editTitle: 'Redigera ditt GRUNDLAGE.md',
    liveBadge: 'Uppdateras i realtid',
    customBadge: 'Egen version',
    editingBadge: 'Egen text',
    editorLabel: 'Dokumentets innehåll',
    editorHelp: 'Din egen text sparas automatiskt i den här webbläsaren.',
    useGeneratedAgain: 'Använd formulärets text igen',
  },
} as const

export type BaseBuilderFeedback = keyof typeof baseBuilderUi.feedback

export const profileBuilderUi = {
  page: {
    heading: profileCopy.heading,
    intro: profileCopy.intro,
  },
  feedback: {
    idle: '',
    copied: 'MIN_KONTEXT.md är kopierad.',
    'copy-error': 'Det gick inte att kopiera. Prova att ladda ner filen i stället.',
    downloaded: 'MIN_KONTEXT.md har laddats ner.',
    'download-error': 'Det gick inte att ladda ner filen.',
    reset: 'Kontexten är nollställd.',
  },
  buttons: {
    copy: 'Kopiera',
    download: 'Ladda ner MIN_KONTEXT.md',
    reset: 'Nollställ',
  },
  safety: {
    title: 'Säkerhetsvarning',
    description: profileCopy.warning,
  },
  autosave: {
    labels: {
      sparad: appCopy.saved,
      sparar: appCopy.saving,
      fel: appCopy.saveError,
    },
    help: 'Ändringar sparas automatiskt i den här webbläsaren.',
  },
  resetConfirmation: {
    title: 'Nollställ hela kontexten?',
    description: 'Alla ifyllda kontextfält töms. Det går inte att ångra efter att ändringen har sparats.',
    cancel: 'Behåll kontexten',
    confirm: 'Ja, nollställ',
  },
  form: {
    sectionLabel: 'Frivilliga uppgifter',
    title: 'Din kontext, på dina villkor',
    description: 'Alla fält är frivilliga. Skriv bara sådant som gör stödet mer användbart för dig.',
    fieldCountAriaLabel: (filledCount: number, includedCount: number, fieldCount: number) => `${filledCount} av ${fieldCount} fält lokalt ifyllda, ${includedCount} tas med i exporter och testpaket`,
    localCount: (filledCount: number, fieldCount: number) => `${filledCount} av ${fieldCount} lokalt ifyllda`,
    exportCount: (includedCount: number) => `${includedCount} tas med`,
    includeInExports: 'Ta med i exporter och testpaket',
  },
  document: {
    fileName: 'MIN_KONTEXT.md',
    previewColumnAriaLabel: 'Förhandsvisning av kontextdokumentet',
    previewTitle: 'Förhandsvisning: MIN_KONTEXT.md',
    liveBadge: 'Uppdateras direkt',
    previewHelp: 'Endast ifyllda fält som du har valt att ta med visas i filen. Du kan ändra eller ta bort uppgifter när du vill.',
  },
} as const

export type ProfileBuilderFeedback = keyof typeof profileBuilderUi.feedback
