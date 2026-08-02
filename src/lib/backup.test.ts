import { beforeEach, describe, expect, it } from 'vitest'
import { createDefaultData } from '../data/defaults'
import type { AppData, LegacyAppDataV1, LegacyAppDataV2 } from '../types'
import {
  BACKUP_APP_VERSION,
  BACKUP_FORMAT,
  CURRENT_SCHEMA_VERSION,
  createBackupEnvelope,
  parseBackupJson,
} from './backup'
import { createSkill } from './skillFactory'
import { loadAppData, saveAppData, STORAGE_KEY } from './storage'

const exportedAt = '2026-08-02T08:30:00.000Z'

function createLegacyV2Data(): LegacyAppDataV2 {
  const current = createDefaultData()
  return {
    schemaVersion: 2,
    base: { ...current.base },
    profile: { ...current.profile },
    skills: current.skills.map((skill) => ({
      ...skill,
      blocks: skill.blocks.map((block) => ({ ...block })),
    })),
    continuity: { ...current.continuity },
    onboardingPath: current.onboardingPath,
    updatedAt: current.updatedAt,
  }
}

function createLegacyV1Data(): LegacyAppDataV1 {
  const { schemaVersion: _schemaVersion, ...legacy } = createLegacyV2Data()
  return { ...legacy, schemaVersion: 1 }
}

function createRichV3Data(): AppData {
  const data = createDefaultData()
  const savedSkill = createSkill('mejl')
  const draft = createSkill('research')
  data.profile.name = 'Ada'
  data.profile.contact = 'ada@example.test'
  data.profileExportChoices.contact = false
  data.skills = [savedSkill]
  data.skillDraft = { document: draft, selectedBlockType: 'method' }
  data.continuityHistory = [{
    id: 'snapshot-v1',
    createdAt: '2026-08-01T10:00:00.000Z',
    continuity: {
      ...data.continuity,
      workingOn: 'Första läget',
      version: 1,
      updatedAt: '2026-08-01T09:00:00.000Z',
    },
  }]
  data.continuity = {
    ...data.continuity,
    workingOn: 'Nuvarande läge',
    version: 2,
    updatedAt: '2026-08-02T08:00:00.000Z',
  }
  return data
}

describe('backupformat v0.3', () => {
  it('bevarar samtliga schema-3-fält i en envelope-rundresa', () => {
    const data = createRichV3Data()
    const envelope = createBackupEnvelope(data, exportedAt)

    expect(envelope).toMatchObject({
      format: BACKUP_FORMAT,
      appVersion: BACKUP_APP_VERSION,
      schemaVersion: CURRENT_SCHEMA_VERSION,
      exportedAt,
    })

    const result = parseBackupJson(JSON.stringify(envelope))
    expect(result).toEqual({
      ok: true,
      data,
      metadata: {
        source: 'envelope',
        format: BACKUP_FORMAT,
        appVersion: BACKUP_APP_VERSION,
        schemaVersion: 3,
        exportedAt,
        isLegacy: false,
      },
    })
  })

  it('importerar en v0.3.0-envelope efter versionshöjningen till v0.3.1', () => {
    const data = createRichV3Data()
    const envelope = {
      ...createBackupEnvelope(data, exportedAt),
      appVersion: '0.3.0',
    }

    const result = parseBackupJson(JSON.stringify(envelope))

    expect(result).toMatchObject({
      ok: true,
      data,
      metadata: {
        source: 'envelope',
        appVersion: '0.3.0',
        schemaVersion: 3,
        isLegacy: false,
      },
    })
  })

  it('migrerar rå v0.1-data utan textförlust och inkluderar befintliga fält', () => {
    const legacy = createLegacyV1Data()
    legacy.profile.name = 'Sam'
    legacy.profile.goals = 'Behåll mitt mål'
    legacy.skills = [createSkill('mejl')]
    legacy.continuity.workingOn = 'Ett äldre ärende'

    const result = parseBackupJson(JSON.stringify(legacy))
    expect(result.ok).toBe(true)
    if (!result.ok) return

    expect(result.data).toMatchObject({
      schemaVersion: 3,
      profile: { name: 'Sam', goals: 'Behåll mitt mål' },
      profileExportChoices: { name: true, goals: true, contact: true },
      skillDraft: null,
      continuity: { workingOn: 'Ett äldre ärende' },
      continuityHistory: [],
    })
    expect(result.data.skills).toHaveLength(1)
    expect(result.metadata).toEqual({
      source: 'legacy-v0.1',
      format: null,
      appVersion: null,
      schemaVersion: 1,
      exportedAt: null,
      isLegacy: true,
    })
  })

  it('migrerar rå v0.2-data till schema 3', () => {
    const legacy = createLegacyV2Data()
    legacy.profile.communicationNeeds = 'Ett steg i taget'

    const result = parseBackupJson(JSON.stringify(legacy))
    expect(result.ok).toBe(true)
    if (!result.ok) return

    expect(result.data.schemaVersion).toBe(3)
    expect(result.data.profile.communicationNeeds).toBe('Ett steg i taget')
    expect(result.data.profileExportChoices.communicationNeeds).toBe(true)
    expect(result.data.skillDraft).toBeNull()
    expect(result.data.continuityHistory).toEqual([])
    expect(result.metadata).toMatchObject({
      source: 'bare-v0.2',
      schemaVersion: 2,
      isLegacy: true,
    })
  })

  it('migrerar ett giltigt v0.2-envelope och behåller importmetadata', () => {
    const legacy = createLegacyV2Data()
    legacy.profile.name = 'Envelope v0.2'
    const envelope = {
      format: BACKUP_FORMAT,
      appVersion: '0.2.0',
      schemaVersion: 2,
      exportedAt: '2026-07-31T18:30:00.000Z',
      data: legacy,
    }

    const result = parseBackupJson(JSON.stringify(envelope))
    expect(result.ok).toBe(true)
    if (!result.ok) return

    expect(result.data.profile.name).toBe('Envelope v0.2')
    expect(result.data.schemaVersion).toBe(3)
    expect(result.metadata).toEqual({
      source: 'envelope',
      format: BACKUP_FORMAT,
      appVersion: '0.2.0',
      schemaVersion: 2,
      exportedAt: '2026-07-31T18:30:00.000Z',
      isLegacy: true,
    })
  })

  it('läser rå schema-3-data för säker lokal lagring', () => {
    const data = createRichV3Data()
    const result = parseBackupJson(JSON.stringify(data))

    expect(result).toMatchObject({
      ok: true,
      data,
      metadata: {
        source: 'bare-v0.3',
        schemaVersion: 3,
        isLegacy: false,
      },
    })
  })

  it('avvisar trasig JSON med ett lugnt typat resultat', () => {
    const result = parseBackupJson('{"schemaVersion": 1')

    expect(result).toMatchObject({ ok: false, code: 'malformed-json' })
    if (result.ok) return
    expect(result.message).toContain('kunde inte läsas som JSON')
    expect(result).not.toHaveProperty('stack')
  })

  it('avvisar fel primitivtyp i exportval', () => {
    const envelope = createBackupEnvelope(createDefaultData(), exportedAt)
    const invalid = {
      ...envelope,
      data: {
        ...envelope.data,
        profileExportChoices: {
          ...envelope.data.profileExportChoices,
          goals: 'ja',
        },
      },
    }

    expect(parseBackupJson(JSON.stringify(invalid))).toMatchObject({
      ok: false,
      code: 'invalid-data',
    })
  })

  it('avvisar ofullständiga skill-block i sparade skills och utkast', () => {
    const data = createRichV3Data()
    const envelope = createBackupEnvelope(data, exportedAt)
    const savedSkill = envelope.data.skills[0]
    const invalidSaved = {
      ...envelope,
      data: {
        ...envelope.data,
        skills: [{ ...savedSkill, blocks: savedSkill.blocks.slice(0, -1) }],
      },
    }
    const draft = envelope.data.skillDraft
    const invalidDraft = {
      ...envelope,
      data: {
        ...envelope.data,
        skillDraft: draft && {
          ...draft,
          document: { ...draft.document, blocks: draft.document.blocks.slice(0, -1) },
        },
      },
    }

    for (const invalid of [invalidSaved, invalidDraft]) {
      expect(parseBackupJson(JSON.stringify(invalid))).toMatchObject({
        ok: false,
        code: 'invalid-data',
      })
    }
  })

  it('avvisar inkonsekvent utkastval och kontinuitetshistorik', () => {
    const data = createRichV3Data()
    const envelope = createBackupEnvelope(data, exportedAt)
    const invalidDraft = {
      ...envelope,
      data: {
        ...envelope.data,
        skillDraft: { ...envelope.data.skillDraft, selectedBlockType: 'okänd' },
      },
    }
    const invalidHistory = {
      ...envelope,
      data: {
        ...envelope.data,
        continuityHistory: envelope.data.continuityHistory.map((snapshot) => ({
          ...snapshot,
          continuity: { ...snapshot.continuity, version: envelope.data.continuity.version },
        })),
      },
    }

    for (const invalid of [invalidDraft, invalidHistory]) {
      expect(parseBackupJson(JSON.stringify(invalid))).toMatchObject({
        ok: false,
        code: 'invalid-data',
      })
    }
  })

  it('avvisar en backup från ett framtida schema', () => {
    const envelope = createBackupEnvelope(createDefaultData(), exportedAt)
    const future = {
      ...envelope,
      schemaVersion: 4,
      data: { ...envelope.data, schemaVersion: 4 },
    }

    const result = parseBackupJson(JSON.stringify(future))
    expect(result).toMatchObject({ ok: false, code: 'unsupported-schema' })
    if (result.ok) return
    expect(result.message).toContain('nyare dataversion')
  })

  it('avvisar ogiltiga enumvärden, tider och okända fält', () => {
    const envelope = createBackupEnvelope(createDefaultData(), exportedAt)
    const invalidEnum = {
      ...envelope,
      data: { ...envelope.data, base: { ...envelope.data.base, tone: 'hemlig-ton' } },
    }
    const invalidTimestamp = {
      ...envelope,
      data: { ...envelope.data, updatedAt: '2026-02-31T10:00:00.000Z' },
    }
    const extraField = {
      ...envelope,
      data: { ...envelope.data, unexpected: true },
    }

    for (const invalid of [invalidEnum, invalidTimestamp, extraField]) {
      expect(parseBackupJson(JSON.stringify(invalid))).toMatchObject({
        ok: false,
        code: 'invalid-data',
      })
    }
  })

  it('vägrar skapa ett envelope från ogiltig schema-3-data', () => {
    const invalid = {
      ...createDefaultData(),
      profileExportChoices: { ...createDefaultData().profileExportChoices, goals: 1 },
    } as unknown as AppData

    expect(() => createBackupEnvelope(invalid, exportedAt)).toThrow('datan inte är giltig')
  })
})

describe('schema-3 localStorage', () => {
  beforeEach(() => localStorage.clear())

  it('behåller lagringsnyckeln och migrerar lagrad v0.1-data', () => {
    const legacy = createLegacyV1Data()
    legacy.profile.name = 'Sam'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy))

    expect(STORAGE_KEY).toBe('broke:egen-ai:v1')
    expect(loadAppData()).toMatchObject({
      schemaVersion: 3,
      profile: { name: 'Sam' },
      profileExportChoices: { name: true },
      skillDraft: null,
      continuityHistory: [],
    })
  })

  it('migrerar lagrad v0.2-data och bevarar dess text', () => {
    const legacy = createLegacyV2Data()
    legacy.profile.goals = 'Mitt lokala mål'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(legacy))

    const loaded = loadAppData()
    expect(loaded.schemaVersion).toBe(3)
    expect(loaded.profile.goals).toBe('Mitt lokala mål')
    expect(loaded.profileExportChoices.goals).toBe(true)
  })

  it('läser både v0.2- och v0.3-envelope säkert från lagringsnyckeln', () => {
    const legacy = createLegacyV2Data()
    legacy.profile.name = 'Lagrad v0.2-envelope'
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      format: BACKUP_FORMAT,
      appVersion: '0.2.0',
      schemaVersion: 2,
      exportedAt,
      data: legacy,
    }))
    expect(loadAppData().profile.name).toBe('Lagrad v0.2-envelope')

    const current = createRichV3Data()
    current.profile.name = 'Lagrad v0.3-envelope'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(createBackupEnvelope(current, exportedAt)))
    expect(loadAppData()).toMatchObject({
      schemaVersion: 3,
      profile: { name: 'Lagrad v0.3-envelope' },
      profileExportChoices: { contact: false },
      skillDraft: { selectedBlockType: 'method' },
      continuityHistory: [{ id: 'snapshot-v1' }],
    })
  })

  it('återgår säkert till schema-3-standardvärden vid ogiltig lagrad data', () => {
    const invalid = {
      ...createLegacyV2Data(),
      profile: { ...createLegacyV2Data().profile, goals: false },
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(invalid))

    const loaded = loadAppData()
    expect(loaded.schemaVersion).toBe(3)
    expect(loaded.profile.goals).toBe('')
    expect(loaded.skillDraft).toBeNull()
    expect(loaded.continuityHistory).toEqual([])
  })

  it('sparar endast fullständigt validerad schema-3-data och bevarar befintligt värde vid fel', () => {
    const current = createRichV3Data()
    expect(saveAppData(current)).toBe(true)
    const storedBefore = localStorage.getItem(STORAGE_KEY)

    const invalid = {
      ...createDefaultData(),
      continuityHistory: [{ id: '', createdAt: exportedAt, continuity: createDefaultData().continuity }],
    } as AppData

    expect(saveAppData(invalid)).toBe(false)
    expect(localStorage.getItem(STORAGE_KEY)).toBe(storedBefore)
  })
})
