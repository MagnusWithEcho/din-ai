import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { systemUi } from '../content/systemUi'
import { createDefaultData } from '../data/defaults'
import { createSkill } from './skillFactory'
import { buildSystemZip, serializeBackup } from './systemExport'

describe('system-ZIP', () => {
  it('utesluter avstängd kontext ur hela systempaketet men lämnar den i separat backupdata', async () => {
    const data = createDefaultData()
    data.profile.name = 'Får följa med'
    data.profile.healthAccessibility = 'ENDAST LOKALT HEMLIGT'
    data.profileExportChoices.healthAccessibility = false

    const archive = await JSZip.loadAsync(await buildSystemZip(data))
    const contents = await Promise.all(
      Object.values(archive.files)
        .filter((entry) => !entry.dir)
        .map((entry) => entry.async('string')),
    )

    expect(contents.join('\n')).toContain('Får följa med')
    expect(contents.join('\n')).not.toContain('ENDAST LOKALT HEMLIGT')
    expect(archive.file(systemUi.files.backup)).toBeNull()
    expect(serializeBackup(data)).toContain('ENDAST LOKALT HEMLIGT')
  })

  it('ger kolliderande sanerade skillnamn stabila numrerade filnamn utan överskrivning', async () => {
    const titles = ['Name', 'Name?', 'Name*', '   ', '***']
    const skills = titles.map((title) => ({ ...createSkill('mejl'), title }))
    const archive = await JSZip.loadAsync(await buildSystemZip({ ...createDefaultData(), skills }))
    const skillPrefix = `${systemUi.files.skillsFolder}/`
    const skillFiles = Object.keys(archive.files).filter((filename) => filename.startsWith(skillPrefix) && !archive.files[filename].dir)

    expect(skillFiles).toHaveLength(5)
    expect(skillFiles).toEqual(expect.arrayContaining([
      `${skillPrefix}Name.md`,
      `${skillPrefix}Name (2).md`,
      `${skillPrefix}Name (3).md`,
      `${skillPrefix}Mitt arbetssätt.md`,
      `${skillPrefix}Mitt arbetssätt (2).md`,
    ]))
    await expect(archive.file(`${skillPrefix}Name.md`)?.async('string')).resolves.toContain('# Name')
    await expect(archive.file(`${skillPrefix}Name (2).md`)?.async('string')).resolves.toContain('# Name?')
    await expect(archive.file(`${skillPrefix}Name (3).md`)?.async('string')).resolves.toContain('# Name*')
  })

  it('behåller ett enkelt sanerat filnamn när ingen kollision finns', async () => {
    const skill = { ...createSkill('mejl'), title: 'Svårt mejl' }
    const archive = await JSZip.loadAsync(await buildSystemZip({ ...createDefaultData(), skills: [skill] }))
    const skillPrefix = `${systemUi.files.skillsFolder}/`

    expect(archive.file(`${skillPrefix}Svårt mejl.md`)).not.toBeNull()
    expect(archive.file(`${skillPrefix}Svårt mejl (2).md`)).toBeNull()
  })

  it('reserverar även filnamn som redan innehåller ett genererat suffix', async () => {
    const skills = ['Name', 'Name (2)', 'Name'].map((title) => ({ ...createSkill('mejl'), title }))
    const archive = await JSZip.loadAsync(await buildSystemZip({ ...createDefaultData(), skills }))
    const skillPrefix = `${systemUi.files.skillsFolder}/`
    const skillFiles = Object.keys(archive.files).filter((filename) => filename.startsWith(skillPrefix) && !archive.files[filename].dir)

    expect(skillFiles).toEqual(expect.arrayContaining([
      `${skillPrefix}Name.md`,
      `${skillPrefix}Name (2).md`,
      `${skillPrefix}Name (3).md`,
    ]))
    expect(skillFiles).toHaveLength(3)
    await expect(archive.file(`${skillPrefix}Name (2).md`)?.async('string')).resolves.toContain('# Name (2)')
    await expect(archive.file(`${skillPrefix}Name (3).md`)?.async('string')).resolves.toContain('# Name')
  })

  it('hanterar skiftlägeskollisioner och reserverade filnamn portabelt', async () => {
    const skills = ['Veckoplanering', 'veckoplanering', 'CON'].map((title) => ({ ...createSkill('vecka'), title }))
    const archive = await JSZip.loadAsync(await buildSystemZip({ ...createDefaultData(), skills }))
    const skillPrefix = `${systemUi.files.skillsFolder}/`

    expect(archive.file(`${skillPrefix}Veckoplanering.md`)).not.toBeNull()
    expect(archive.file(`${skillPrefix}veckoplanering (2).md`)).not.toBeNull()
    expect(archive.file(`${skillPrefix}CON_.md`)).not.toBeNull()
  })
})
