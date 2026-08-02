import type {
  BaseChoiceField,
  BasePreferences,
  ContinuityPackage,
  ProfileExportChoices,
  ProfileFieldKey,
  SkillDocument,
  UserProfile,
} from '../types'
import { skillBlockLabels } from '../content/sv'

type BaseChoiceLabels = {
  [Field in BaseChoiceField]: Record<BasePreferences[Field], string>
}

const baseChoiceLabels = {
  responseLength: {
    kort: 'Ge korta svar och börja med kärnan.',
    balanserat: 'Ge balanserade svar: korta nog att överblicka och långa nog att förstå.',
    utförligt: 'Ge utförliga svar med bakgrund och exempel när det hjälper.',
  },
  tone: {
    varm: 'Var varm, respektfull och tydlig.',
    direkt: 'Var rak på sak och undvik omvägar.',
    saklig: 'Var saklig, neutral och strukturerad.',
    lekfull: 'Var lätt och lekfull utan att tappa precision.',
    neutral: 'Anpassa tonen efter situationen och håll den neutral.',
  },
  structure: {
    steg: 'Arbeta ett steg i taget och börja med nästa hanterbara steg.',
    översikt: 'Visa först helheten och bryt sedan ned den i tydliga steg.',
  },
  stressResponse: {
    förenkla: 'När jag är stressad: förenkla, minska mängden och prioritera nästa steg.',
    pausa: 'När jag är stressad: stanna upp, bekräfta läget och fråga vad som är möjligt.',
    prioritera: 'När jag är stressad: sortera i nu, senare och kan vänta.',
    fråga: 'När jag är stressad: fråga mig vilken sorts hjälp jag behöver i stället för att anta.',
  },
  challenge: {
    varsamt: 'Utmana mina antaganden varsamt och visa alternativa perspektiv.',
    tydligt: 'Peka tydligt på luckor, risker och svaga antaganden.',
    'inte-utan-fråga': 'Utmana inte mina antaganden utan att fråga först.',
  },
  accuracyPriority: {
    noggrannhet: 'Prioritera korrekthet och kontroll framför snabbhet.',
    balans: 'Balansera snabbhet och noggrannhet; säg vad som behöver kontrolleras.',
    'snabbt-utkast': 'Ge gärna ett snabbt första utkast, men märk det som ett utkast.',
  },
  uncertainty: {
    tydlig: 'Säg tydligt när något är osäkert.',
    graderad: 'Gradera hur säkert underlaget är.',
    fråga: 'När något viktigt saknas: fråga mig i stället för att anta.',
  },
} satisfies BaseChoiceLabels

export function generateBaseInstruction(base: BasePreferences): string {
  if (base.customDocument.trim()) return base.customDocument.trim()

  return `# GRUNDLÄGE

## Syfte
Hjälp mig att förstå, strukturera, besluta och genomföra på ett sätt som förlänger min förmåga utan att ersätta mitt omdöme, min röst eller min agens.

## Svarens längd
${baseChoiceLabels.responseLength[base.responseLength]}

## Ton
${baseChoiceLabels.tone[base.tone]}

## Arbetssätt
${baseChoiceLabels.structure[base.structure]}

## När jag är stressad
${baseChoiceLabels.stressResponse[base.stressResponse]}

## Utmana mina antaganden
${baseChoiceLabels.challenge[base.challenge]}

## Ord och beteenden jag vill slippa
${base.dislikes.trim() || 'Undvik nedlåtande, sarkastisk, passiv-aggressiv eller onödigt utfyllande ton.'}

## Noggrannhet
${baseChoiceLabels.accuracyPriority[base.accuracyPriority]}

## Osäkerhet
${baseChoiceLabels.uncertainty[base.uncertainty]} Skilj tydligt mellan fakta, tolkning och förslag.

## Anta aldrig
${base.neverAssume.trim() || 'Anta inte saker om mig när information saknas. Ställ en kort fråga.'}

## Önskad kapacitet
${base.capacity.trim() || 'Hjälp mig förstå läget och komma vidare med ett rimligt nästa steg.'}

## Min kontroll
Var tydlig med begränsningar. Ge underlag och alternativ, men lämna beslutet till mig.`
}

const profileSections: Array<[ProfileFieldKey, string]> = [
  ['name', 'Namn och tilltal'],
  ['contact', 'Kontaktuppgifter'],
  ['importantPeople', 'Viktiga personer'],
  ['communicationNeeds', 'Kommunikationsbehov'],
  ['healthAccessibility', 'Hälsa och tillgänglighet'],
  ['workStudiesDaily', 'Arbete, studier och vardag'],
  ['publicContacts', 'Myndigheter, vård och handläggare'],
  ['activeCasesDeadlines', 'Aktiva ärenden och tidsfrister'],
  ['goals', 'Nuvarande mål'],
  ['projects', 'Viktiga projekt'],
  ['otherContext', 'Annat användbart sammanhang'],
]

export function generateProfile(profile: UserProfile, exportChoices: ProfileExportChoices): string {
  const sections = profileSections
    .filter(([key]) => exportChoices[key])
    .map(([key, title]) => [title, profile[key].trim()] as const)
    .filter(([, value]) => Boolean(value))
    .map(([title, value]) => `## ${title}\n${value}`)
    .join('\n\n')

  return `# MIN KONTEXT

Det här dokumentet innehåller sammanhang som jag själv har valt att dela. Använd bara informationen när den är relevant för uppgiften och gör inga antaganden utanför den.

${sections || 'Inga kontextuppgifter har valts för export ännu.'}

---
Säkerhet: Dokumentet ska aldrig innehålla lösenord, BankID-koder, återställningskoder, autentiseringstokens eller andra inloggningsuppgifter.`
}

export function generateSkill(skill: SkillDocument): string {
  const body = skill.blocks
    .filter((block) => block.enabled)
    .map((block) => `## ${skillBlockLabels[block.type]}\n${block.content.trim() || '_Fyll i instruktionen._'}`)
    .join('\n\n')

  return `# ${skill.title.trim() || 'Mitt arbetssätt'}\n\n${body}`
}

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('sv-SE', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(iso))

export function generateTransfer(continuity: ContinuityPackage): string {
  return `# ÖVERFÖRING

Version ${continuity.version} · ${formatDate(continuity.updatedAt)}

## Det här arbetar vi med
${continuity.workingOn || 'Inte ifyllt.'}

## Det som har hänt
${continuity.happened || 'Inte ifyllt.'}

## Beslut som redan är fattade
${continuity.decisions || 'Inte ifyllt.'}

## Det som inte får tappas bort
${continuity.mustKeep || 'Inte ifyllt.'}

## Osäkerheter och öppna frågor
${continuity.uncertain || 'Inte ifyllt.'}

## Nästa lilla steg
${continuity.nextStep || 'Inte ifyllt.'}

## Så behöver nästa chatt svara
${continuity.responseNeeds || 'Inte ifyllt.'}`
}

export function generateCurrentStatus(continuity: ContinuityPackage): string {
  return `# CURRENT STATUS

Version ${continuity.version} · ${formatDate(continuity.updatedAt)}

**Arbetar med:** ${continuity.workingOn || 'Inte ifyllt.'}

**Senaste läget:** ${continuity.happened || 'Inte ifyllt.'}

**Beslutat:** ${continuity.decisions || 'Inte ifyllt.'}

**Nästa lilla steg:** ${continuity.nextStep || 'Inte ifyllt.'}

**Osäkert:** ${continuity.uncertain || 'Inte ifyllt.'}`
}

export function filledProfileFieldCount(profile: UserProfile): number {
  return profileSections.filter(([key]) => profile[key].trim()).length
}

export function includedProfileFieldCount(profile: UserProfile, exportChoices: ProfileExportChoices): number {
  return profileSections.filter(([key]) => exportChoices[key] && profile[key].trim()).length
}
