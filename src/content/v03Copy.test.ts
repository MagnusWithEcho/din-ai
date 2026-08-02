import { describe, expect, it } from 'vitest'
import { chatgptGuide } from './chatgptGuide'
import { nextSteps } from './nextSteps'
import { appCopy, profileCopy, skillBlockLabels } from './sv'
import { systemUi } from './systemUi'
import { skillForgeUi, testChamberUi } from './workshopUi'

describe('v0.3 synlig terminologi', () => {
  it('använder Min kontext och Arbetssätt konsekvent i huvudflödet', () => {
    expect(appCopy.nav.find(({ id }) => id === 'kunskap')?.label).toBe('Min kontext')
    expect(appCopy.nav.find(({ id }) => id === 'skills')?.label).toBe('Arbetssätt')
    expect(profileCopy.heading).toBe('Det AI:n behöver veta')
    expect(profileCopy.intro).toBe('Du bestämmer vilket sammanhang som kan hjälpa AI:n att stödja dig bättre. Alla uppgifter är frivilliga, och du väljer separat vad som får följa med i exporter och testpaket.')
    expect(skillForgeUi.pageTitle).toBe('Bygg ett arbetssätt')
    expect(skillForgeUi.pageIntro).toBe('Ett arbetssätt, eller en skill, är en återanvändbar instruktion för en viss typ av uppgift.')
    expect(skillForgeUi.blocks.skillName).toBe('Arbetssättets namn')
    expect(skillForgeUi.output.createButton).toBe('Skapa mitt arbetssätt')
    expect(skillBlockLabels.output).toBe('Hur svaret ska se ut')
    expect(skillBlockLabels.boundaries).toBe('Gränser och sådant AI:n inte får göra')
  })

  it('beskriver Testkammaren och ChatGPT-planerna neutralt och sanningsenligt', () => {
    expect(testChamberUi.page.intro).toBe('Sätt ihop ett verkligt promptpaket och se exakt vad AI:n får. Appen skickar inte promptpaketets innehåll från webbläsaren.')
    expect(testChamberUi.page.noticeTitle).toBe('Testkammaren kör ingen AI')
    expect(testChamberUi.page.action).toBe('Kopiera testpaketet')
    expect(testChamberUi.inclusion.profileLabel).toBe('MIN_KONTEXT.md')
    expect(chatgptGuide.principle).toBe('Börja med Free. Uppgradera först när en konkret funktion eller gräns kräver det, och välj då den billigaste planen som faktiskt klarar behovet i ditt konto och din region.')
    expect(chatgptGuide.plans.find(({ name }) => name === 'PLUS')?.text).not.toMatch(/rekommendation/i)
    expect('recommendedLabel' in chatgptGuide.page).toBe(false)
  })

  it('beskriver aktuella planer och Work med daterade officiella källor', () => {
    expect(chatgptGuide.updated).toBe('Verifierad 2 augusti 2026')
    expect(chatgptGuide.plans.map(({ name }) => name)).toEqual(['FREE', 'GO', 'PLUS', 'PRO'])
    expect(chatgptGuide.work.title).toContain('inte en plan')
    expect(chatgptGuide.sources).toHaveLength(6)
    expect(chatgptGuide.sources.every(({ href }) => href.startsWith('https://help.openai.com/'))).toBe(true)
  })

  it('har fem frivilliga nästa steg i rekommenderad ordning', () => {
    expect(Object.values(nextSteps).map(({ to }) => to)).toEqual([
      'kunskap',
      'skills',
      'testkammaren',
      'kontinuitet',
      'system',
    ])
    expect(nextSteps.base.action).toBe('Fortsätt till Min kontext')
    expect(nextSteps.profile.action).toBe('Fortsätt till Arbetssätt')
    expect(nextSteps.skills.action).toBe('Fortsätt till Testkammaren')
    expect(nextSteps.test.action).toBe('Bygg kontinuitet')
    expect(nextSteps.continuity.action).toBe('Se mitt system')
  })

  it('visar kapacitetskartan med en omedelbar förklaring', () => {
    expect(systemUi.heading).toBe('Min kapacitetskarta')
    expect(systemUi.intro).toBe('Se vad du har byggt, vad som återstår och vilka delar du kan ta med dig.')
    expect(systemUi.files.profile).toBe('MIN_KONTEXT.md')
  })
})
