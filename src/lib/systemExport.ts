import { systemUi } from '../content/systemUi'
import type { AppData } from '../types'
import { createBackupEnvelope } from './backup'
import { generateBaseInstruction, generateCurrentStatus, generateProfile, generateSkill, generateTransfer } from './generators'

const windowsReservedStem = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\..*)?$/i

function safeSkillFilenameStem(value: string): string {
  const sanitized = value
    .normalize('NFC')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/-+/g, '-')
    .replace(/^[ .-]+|[ .-]+$/g, '')
  const limited = Array.from(sanitized).slice(0, 100).join('').replace(/[ .]+$/g, '')
  const stem = limited || 'Mitt arbetssätt'
  return windowsReservedStem.test(stem) ? `${stem}_` : stem
}

export function serializeBackup(data: AppData, exportedAt?: string): string {
  return JSON.stringify(createBackupEnvelope(data, exportedAt), null, 2)
}

export async function buildSystemZip(data: AppData): Promise<ArrayBuffer> {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()

  zip.file(systemUi.files.base, generateBaseInstruction(data.base))
  zip.file(systemUi.files.profile, generateProfile(data.profile, data.profileExportChoices))
  zip.file(systemUi.files.transfer, generateTransfer(data.continuity))
  zip.file(systemUi.files.status, generateCurrentStatus(data.continuity))
  const skillsFolder = zip.folder(systemUi.files.skillsFolder)
  const usedSkillFilenames = new Set<string>()
  data.skills.forEach((skill) => {
    const stem = safeSkillFilenameStem(skill.title)
    let candidate = stem
    let occurrence = 1
    while (usedSkillFilenames.has(candidate.toLocaleLowerCase('sv-SE'))) {
      occurrence += 1
      candidate = `${stem} (${occurrence})`
    }
    usedSkillFilenames.add(candidate.toLocaleLowerCase('sv-SE'))
    skillsFolder?.file(`${candidate}.md`, generateSkill(skill))
  })
  zip.file(systemUi.files.readme, systemUi.files.readmeContent)

  return zip.generateAsync({ type: 'arraybuffer' })
}
