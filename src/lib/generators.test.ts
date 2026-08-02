import { describe, expect, it } from 'vitest'
import { createDefaultBase, createDefaultContinuity, createDefaultProfile, createDefaultProfileExportChoices } from '../data/defaults'
import type { BaseChoiceField, BasePreferences } from '../types'
import { createSkill } from './skillFactory'
import { generateBaseInstruction, generateCurrentStatus, generateProfile, generateSkill, generateTransfer } from './generators'

type BaseChoiceCase = {
  [Field in BaseChoiceField]: {
    field: Field
    heading: string
    value: BasePreferences[Field]
    expected: string
  }
}[BaseChoiceField]

const baseChoiceCases: BaseChoiceCase[] = [
  { field: 'responseLength', heading: 'Svarens längd', value: 'kort', expected: 'Ge korta svar och börja med kärnan.' },
  { field: 'responseLength', heading: 'Svarens längd', value: 'balanserat', expected: 'Ge balanserade svar: korta nog att överblicka och långa nog att förstå.' },
  { field: 'responseLength', heading: 'Svarens längd', value: 'utförligt', expected: 'Ge utförliga svar med bakgrund och exempel när det hjälper.' },
  { field: 'tone', heading: 'Ton', value: 'varm', expected: 'Var varm, respektfull och tydlig.' },
  { field: 'tone', heading: 'Ton', value: 'direkt', expected: 'Var rak på sak och undvik omvägar.' },
  { field: 'tone', heading: 'Ton', value: 'saklig', expected: 'Var saklig, neutral och strukturerad.' },
  { field: 'tone', heading: 'Ton', value: 'lekfull', expected: 'Var lätt och lekfull utan att tappa precision.' },
  { field: 'tone', heading: 'Ton', value: 'neutral', expected: 'Anpassa tonen efter situationen och håll den neutral.' },
  { field: 'structure', heading: 'Arbetssätt', value: 'steg', expected: 'Arbeta ett steg i taget och börja med nästa hanterbara steg.' },
  { field: 'structure', heading: 'Arbetssätt', value: 'översikt', expected: 'Visa först helheten och bryt sedan ned den i tydliga steg.' },
  { field: 'stressResponse', heading: 'När jag är stressad', value: 'förenkla', expected: 'När jag är stressad: förenkla, minska mängden och prioritera nästa steg.' },
  { field: 'stressResponse', heading: 'När jag är stressad', value: 'pausa', expected: 'När jag är stressad: stanna upp, bekräfta läget och fråga vad som är möjligt.' },
  { field: 'stressResponse', heading: 'När jag är stressad', value: 'prioritera', expected: 'När jag är stressad: sortera i nu, senare och kan vänta.' },
  { field: 'stressResponse', heading: 'När jag är stressad', value: 'fråga', expected: 'När jag är stressad: fråga mig vilken sorts hjälp jag behöver i stället för att anta.' },
  { field: 'challenge', heading: 'Utmana mina antaganden', value: 'varsamt', expected: 'Utmana mina antaganden varsamt och visa alternativa perspektiv.' },
  { field: 'challenge', heading: 'Utmana mina antaganden', value: 'tydligt', expected: 'Peka tydligt på luckor, risker och svaga antaganden.' },
  { field: 'challenge', heading: 'Utmana mina antaganden', value: 'inte-utan-fråga', expected: 'Utmana inte mina antaganden utan att fråga först.' },
  { field: 'accuracyPriority', heading: 'Noggrannhet', value: 'noggrannhet', expected: 'Prioritera korrekthet och kontroll framför snabbhet.' },
  { field: 'accuracyPriority', heading: 'Noggrannhet', value: 'balans', expected: 'Balansera snabbhet och noggrannhet; säg vad som behöver kontrolleras.' },
  { field: 'accuracyPriority', heading: 'Noggrannhet', value: 'snabbt-utkast', expected: 'Ge gärna ett snabbt första utkast, men märk det som ett utkast.' },
  { field: 'uncertainty', heading: 'Osäkerhet', value: 'tydlig', expected: 'Säg tydligt när något är osäkert.' },
  { field: 'uncertainty', heading: 'Osäkerhet', value: 'graderad', expected: 'Gradera hur säkert underlaget är.' },
  { field: 'uncertainty', heading: 'Osäkerhet', value: 'fråga', expected: 'När något viktigt saknas: fråga mig i stället för att anta.' },
]

function section(document: string, heading: string): string {
  return document.split(`## ${heading}\n`)[1]?.split('\n\n## ')[0] ?? ''
}

describe('dokumentgeneratorer', () => {
  it('skapar ett komplett svenskt grundläge', () => {
    const document = generateBaseInstruction({ ...createDefaultBase(), capacity: 'förstå myndighetsbrev' })
    expect(document).toContain('# GRUNDLÄGE')
    expect(document).toContain('förstå myndighetsbrev')
    expect(document).toContain('lämna beslutet till mig')
  })

  it('tar bara med ifyllda profilfält', () => {
    const document = generateProfile(
      { ...createDefaultProfile(), name: 'Sam, tilltalas Sam', goals: 'Få ordning på veckan' },
      createDefaultProfileExportChoices(),
    )
    expect(document).toContain('# MIN KONTEXT')
    expect(document).not.toContain('# MIN PROFIL')
    expect(document).toContain('Sam, tilltalas Sam')
    expect(document).toContain('Få ordning på veckan')
    expect(document).not.toContain('## Kontaktuppgifter')
    expect(document).toContain('BankID-koder')
  })

  it('behåller kontext lokalt men utesluter avstängda fält från Markdown', () => {
    const profile = { ...createDefaultProfile(), name: 'Sam', goals: 'Få ordning på veckan' }
    const choices = { ...createDefaultProfileExportChoices(), name: false }
    const document = generateProfile(profile, choices)

    expect(profile.name).toBe('Sam')
    expect(document).not.toContain('Sam')
    expect(document).toContain('Få ordning på veckan')
  })

  it('respekterar avstängda skill-block', () => {
    const skill = createSkill('mejl')
    skill.blocks[0].enabled = false
    const document = generateSkill(skill)
    expect(document).not.toContain('## Uppgift')
    expect(document).toContain('## Syfte')
  })

  it('versionsmärker båda kontinuitetsdokumenten', () => {
    const continuity = { ...createDefaultContinuity(), version: 3, workingOn: 'Ett viktigt ärende' }
    expect(generateTransfer(continuity)).toContain('Version 3')
    expect(generateCurrentStatus(continuity)).toContain('Ett viktigt ärende')
  })

  it.each(baseChoiceCases)('översätter $field=$value med rätt fältspecifik betydelse', ({ field, heading, value, expected }) => {
    const base = { ...createDefaultBase(), [field]: value } as BasePreferences
    expect(section(generateBaseInstruction(base), heading)).toContain(expected)
  })

  it('håller isär de två betydelserna av fråga', () => {
    const document = generateBaseInstruction({
      ...createDefaultBase(),
      stressResponse: 'fråga',
      uncertainty: 'fråga',
    })

    expect(section(document, 'När jag är stressad')).toContain('fråga mig vilken sorts hjälp jag behöver')
    expect(section(document, 'Osäkerhet')).toContain('När något viktigt saknas: fråga mig')
  })

  it('översätter tydlig till en fullständig osäkerhetsinstruktion', () => {
    const uncertainty = section(generateBaseInstruction({ ...createDefaultBase(), uncertainty: 'tydlig' }), 'Osäkerhet')
    expect(uncertainty).toContain('Säg tydligt när något är osäkert.')
    expect(uncertainty).not.toMatch(/^tydlig\b/)
  })
})
