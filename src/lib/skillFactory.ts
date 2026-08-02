import { skillBlockLabels, skillTemplates } from '../content/sv'
import type { SkillBlock, SkillBlockType, SkillDocument } from '../types'

const blockOrder: SkillBlockType[] = [
  'task',
  'purpose',
  'input',
  'method',
  'tone',
  'checks',
  'output',
  'boundaries',
  'sources',
  'quality',
]

const defaults: Record<SkillBlockType, string> = {
  task: 'Beskriv den konkreta uppgift som ska lösas.',
  purpose: 'Hjälp mig nå ett användbart resultat utan att ta över mitt beslut.',
  input: 'Utgå endast från materialet och sammanhanget som jag ger dig.',
  method: 'Arbeta strukturerat. Börja med att identifiera vad som saknas och gå sedan steg för steg.',
  tone: 'Var klar, saklig och mänsklig. Undvik onödigt fackspråk.',
  checks: 'Kontrollera namn, datum, belopp, påståenden och att inga viktiga villkor har tappats bort.',
  output: 'Ge en kort sammanfattning följd av tydliga nästa steg.',
  boundaries: 'Hitta inte på fakta. Säg när något ligger utanför underlaget eller kräver expertstöd.',
  sources: 'Skilj fakta från tolkning. Länka till ursprungskällor när externa källor används.',
  quality: 'Kontrollera att svaret följer uppgiften, är lätt att förstå och lämnar beslutet till mig.',
}

const templateOverrides: Record<string, Partial<Record<SkillBlockType, string>>> = {
  myndighetsbrev: {
    task: 'Förklara ett myndighetsbrev på vanlig svenska utan att ändra innebörden.',
    input: 'Jag klistrar in brevet i sin helhet och kan lägga till bilagor eller referenser.',
    method: 'Identifiera avsändare, datum, ärendenummer, beslut, skäl, tidsfrister och vad jag förväntas göra.',
    output: 'Ge: 1) kort sammanfattning, 2) vad brevet betyder, 3) vad jag behöver göra, 4) viktiga datum och belopp, 5) frågor att ställa.',
  },
  mejl: {
    task: 'Skriv ett tydligt mejl utifrån mitt syfte och mina fakta.',
    output: 'Ge ämnesrad och ett färdigt mejl. Håll min röst och markera uppgifter som saknas.',
  },
  overklagan: {
    task: 'Hjälp mig förbereda underlaget till en möjlig överklagan.',
    boundaries: 'Ge inte sken av juridisk rådgivning. Identifiera vad som behöver kontrolleras mot beslutet och aktuell information.',
  },
  stress: {
    task: 'Hjälp mig minska belastningen och hitta ett litet nästa steg.',
    method: 'Börja kort. Sortera vad som är akut, viktigt och kan vänta. Ställ högst en fråga åt gången.',
  },
  vecka: {
    task: 'Skapa en realistisk veckoplan som tar hänsyn till tid, ork, måsten och återhämtning.',
    output: 'Visa en enkel veckovy och välj ett första steg för i dag.',
  },
  jobb: {
    task: 'Hjälp mig skapa en trovärdig jobbansökan från mitt verkliga underlag.',
    boundaries: 'Hitta aldrig på erfarenheter, färdigheter eller resultat.',
  },
  research: {
    task: 'Undersök frågan systematiskt med spårbara källor.',
    sources: 'Prioritera primärkällor. Ange länk, datum och vad varje källa faktiskt stöder.',
  },
  skapare: {
    task: 'Hjälp mig utveckla en kreativ idé utan att sudda ut min egen röst.',
    method: 'Spegla först vad som redan finns. Föreslå sedan tydliga alternativ i stället för att skriva över idén.',
  },
  samtal: {
    task: 'Förbered ett svårt samtal med tydligt budskap, gränser och lyssnande.',
    output: 'Ge en möjlig öppning, tre kärnmeningar, gränssättning och svar på möjliga reaktioner.',
  },
}

const makeId = () => globalThis.crypto?.randomUUID?.() ?? `skill-${Date.now()}-${Math.random().toString(16).slice(2)}`

export function createSkill(templateId: string | null = 'myndighetsbrev'): SkillDocument {
  const template = skillTemplates.find(([id]) => id === templateId)
  const title = template?.[1] ?? 'Mitt nya arbetssätt'
  const intro = template?.[2]
  const overrides = templateId ? templateOverrides[templateId] ?? {} : {}
  const now = new Date().toISOString()
  const blocks: SkillBlock[] = blockOrder.map((type) => ({
    id: `${makeId()}-${type}`,
    type,
    label: skillBlockLabels[type],
    enabled: true,
    content: type === 'purpose' && intro ? intro : overrides[type] ?? defaults[type],
  }))

  return { id: makeId(), title, templateId, blocks, createdAt: now, updatedAt: now }
}

export function duplicateSkill(skill: SkillDocument): SkillDocument {
  const now = new Date().toISOString()
  return {
    ...skill,
    id: makeId(),
    title: `${skill.title} — kopia`,
    blocks: skill.blocks.map((block) => ({ ...block, id: `${makeId()}-${block.type}` })),
    createdAt: now,
    updatedAt: now,
  }
}
