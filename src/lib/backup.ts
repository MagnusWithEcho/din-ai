import { createDefaultProfileExportChoices } from '../data/defaults'
import {
  PROFILE_FIELD_KEYS,
  type AppData,
  type BasePreferences,
  type ContinuityPackage,
  type ContinuitySnapshot,
  type LegacyAppDataV1,
  type LegacyAppDataV2,
  type ProfileExportChoices,
  type SkillBlock,
  type SkillBlockType,
  type SkillDocument,
  type SkillDraftState,
  type UserProfile,
} from '../types'

export const BACKUP_FORMAT = 'broke-egen-ai-backup' as const
export const BACKUP_APP_VERSION = '0.3.1' as const
export const CURRENT_SCHEMA_VERSION = 3 as const
export const PREVIOUS_SCHEMA_VERSION = 2 as const
export const LEGACY_SCHEMA_VERSION = 1 as const

export interface BackupEnvelope {
  format: typeof BACKUP_FORMAT
  appVersion: typeof BACKUP_APP_VERSION
  schemaVersion: typeof CURRENT_SCHEMA_VERSION
  exportedAt: string
  data: AppData
}

export type BackupSource = 'envelope' | 'legacy-v0.1' | 'bare-v0.2' | 'bare-v0.3'

export interface BackupMetadata {
  source: BackupSource
  format: typeof BACKUP_FORMAT | null
  appVersion: string | null
  schemaVersion: 1 | 2 | 3
  exportedAt: string | null
  isLegacy: boolean
}

export type BackupParseErrorCode =
  | 'malformed-json'
  | 'invalid-format'
  | 'invalid-data'
  | 'unsupported-schema'

export type BackupParseResult =
  | { ok: true; data: AppData; metadata: BackupMetadata }
  | { ok: false; code: BackupParseErrorCode; message: string }

const messages: Record<BackupParseErrorCode, string> = {
  'malformed-json': 'Filen kunde inte läsas som JSON. Kontrollera att du har valt en giltig backupfil.',
  'invalid-format': 'Filen har inte ett backupformat som BROKE — Egen AI känner igen. Ingen information har ändrats.',
  'invalid-data': 'Backupen är ofullständig eller innehåller ogiltiga uppgifter. Ingen information har ändrats.',
  'unsupported-schema': 'Backupen är skapad med en nyare dataversion och kan inte importeras i den här versionen av BROKE — Egen AI.',
}

const baseKeys = [
  'responseLength',
  'tone',
  'structure',
  'stressResponse',
  'challenge',
  'dislikes',
  'accuracyPriority',
  'uncertainty',
  'neverAssume',
  'capacity',
  'customDocument',
  'updatedAt',
] as const

const profileKeys = [...PROFILE_FIELD_KEYS, 'updatedAt'] as const
const skillBlockKeys = ['id', 'type', 'label', 'enabled', 'content'] as const
const skillKeys = ['id', 'title', 'templateId', 'blocks', 'createdAt', 'updatedAt'] as const
const skillDraftKeys = ['document', 'selectedBlockType'] as const

const continuityKeys = [
  'workingOn',
  'happened',
  'decisions',
  'mustKeep',
  'uncertain',
  'nextStep',
  'responseNeeds',
  'version',
  'updatedAt',
] as const

const continuitySnapshotKeys = ['id', 'createdAt', 'continuity'] as const

const legacyAppDataKeys = [
  'schemaVersion',
  'base',
  'profile',
  'skills',
  'continuity',
  'onboardingPath',
  'updatedAt',
] as const

const appDataKeys = [
  'schemaVersion',
  'base',
  'profile',
  'profileExportChoices',
  'skills',
  'skillDraft',
  'continuity',
  'continuityHistory',
  'onboardingPath',
  'updatedAt',
] as const

const envelopeKeys = ['format', 'appVersion', 'schemaVersion', 'exportedAt', 'data'] as const

const responseLengths = ['kort', 'balanserat', 'utförligt'] as const
const responseTones = ['varm', 'direkt', 'saklig', 'lekfull', 'neutral'] as const
const responseStructures = ['steg', 'översikt'] as const
const stressResponses = ['förenkla', 'pausa', 'prioritera', 'fråga'] as const
const challengePreferences = ['varsamt', 'tydligt', 'inte-utan-fråga'] as const
const accuracyPriorities = ['noggrannhet', 'balans', 'snabbt-utkast'] as const
const uncertaintyPreferences = ['tydlig', 'graderad', 'fråga'] as const
const onboardingPaths = ['new', 'experienced'] as const

const skillBlockTypes: readonly SkillBlockType[] = [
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

const isoTimestampPattern = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-](\d{2}):(\d{2}))$/
const semanticVersionPattern = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/

const hasOwn = (value: object, key: PropertyKey) => Object.prototype.hasOwnProperty.call(value, key)

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasExactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const actual = Object.keys(value)
  return actual.length === expected.length && expected.every((key) => hasOwn(value, key))
}

function isAllowedString<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && allowed.some((item) => item === value)
}

function isIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const match = isoTimestampPattern.exec(value)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])
  const second = Number(match[6])
  const offsetHour = match[8] === undefined ? 0 : Number(match[8])
  const offsetMinute = match[9] === undefined ? 0 : Number(match[9])
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

  return month >= 1
    && month <= 12
    && day >= 1
    && day <= daysInMonth[month - 1]
    && hour <= 23
    && minute <= 59
    && second <= 59
    && offsetHour <= 23
    && offsetMinute <= 59
    && Number.isFinite(Date.parse(value))
}

function isSemanticVersion(value: unknown): value is string {
  return typeof value === 'string' && semanticVersionPattern.test(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isBasePreferences(value: unknown): value is BasePreferences {
  if (!isRecord(value) || !hasExactKeys(value, baseKeys)) return false

  return isAllowedString(value.responseLength, responseLengths)
    && isAllowedString(value.tone, responseTones)
    && isAllowedString(value.structure, responseStructures)
    && isAllowedString(value.stressResponse, stressResponses)
    && isAllowedString(value.challenge, challengePreferences)
    && typeof value.dislikes === 'string'
    && isAllowedString(value.accuracyPriority, accuracyPriorities)
    && isAllowedString(value.uncertainty, uncertaintyPreferences)
    && typeof value.neverAssume === 'string'
    && typeof value.capacity === 'string'
    && typeof value.customDocument === 'string'
    && isIsoTimestamp(value.updatedAt)
}

function isUserProfile(value: unknown): value is UserProfile {
  if (!isRecord(value) || !hasExactKeys(value, profileKeys)) return false

  return profileKeys.every((key) => key === 'updatedAt'
    ? isIsoTimestamp(value[key])
    : typeof value[key] === 'string')
}

function isProfileExportChoices(value: unknown): value is ProfileExportChoices {
  if (!isRecord(value) || !hasExactKeys(value, PROFILE_FIELD_KEYS)) return false
  return PROFILE_FIELD_KEYS.every((field) => typeof value[field] === 'boolean')
}

function isSkillBlock(value: unknown): value is SkillBlock {
  if (!isRecord(value) || !hasExactKeys(value, skillBlockKeys)) return false

  return isNonEmptyString(value.id)
    && isAllowedString(value.type, skillBlockTypes)
    && isNonEmptyString(value.label)
    && typeof value.enabled === 'boolean'
    && typeof value.content === 'string'
}

function areCompleteSkillBlocks(value: unknown): value is SkillBlock[] {
  if (!Array.isArray(value) || value.length !== skillBlockTypes.length) return false

  const ids = new Set<string>()
  const types = new Set<SkillBlockType>()
  for (const block of value) {
    if (!isSkillBlock(block) || ids.has(block.id) || types.has(block.type)) return false
    ids.add(block.id)
    types.add(block.type)
  }

  return skillBlockTypes.every((type) => types.has(type))
}

function isSkillDocument(value: unknown): value is SkillDocument {
  if (!isRecord(value) || !hasExactKeys(value, skillKeys)) return false

  return isNonEmptyString(value.id)
    && typeof value.title === 'string'
    && (value.templateId === null || typeof value.templateId === 'string')
    && areCompleteSkillBlocks(value.blocks)
    && isIsoTimestamp(value.createdAt)
    && isIsoTimestamp(value.updatedAt)
}

function isSkillDocumentArray(value: unknown): value is SkillDocument[] {
  if (!Array.isArray(value)) return false

  const ids = new Set<string>()
  for (const skill of value) {
    if (!isSkillDocument(skill) || ids.has(skill.id)) return false
    ids.add(skill.id)
  }
  return true
}

function isSkillDraftState(value: unknown): value is SkillDraftState {
  if (!isRecord(value) || !hasExactKeys(value, skillDraftKeys) || !isSkillDocument(value.document)) return false
  if (value.selectedBlockType === null) return true
  return isAllowedString(value.selectedBlockType, skillBlockTypes)
    && value.document.blocks.some((block) => block.type === value.selectedBlockType)
}

function isContinuityPackage(value: unknown): value is ContinuityPackage {
  if (!isRecord(value) || !hasExactKeys(value, continuityKeys)) return false

  return typeof value.workingOn === 'string'
    && typeof value.happened === 'string'
    && typeof value.decisions === 'string'
    && typeof value.mustKeep === 'string'
    && typeof value.uncertain === 'string'
    && typeof value.nextStep === 'string'
    && typeof value.responseNeeds === 'string'
    && typeof value.version === 'number'
    && Number.isSafeInteger(value.version)
    && value.version >= 1
    && isIsoTimestamp(value.updatedAt)
}

function isContinuitySnapshot(value: unknown): value is ContinuitySnapshot {
  if (!isRecord(value) || !hasExactKeys(value, continuitySnapshotKeys)) return false
  return isNonEmptyString(value.id)
    && isIsoTimestamp(value.createdAt)
    && isContinuityPackage(value.continuity)
}

function isContinuityHistory(value: unknown): value is ContinuitySnapshot[] {
  if (!Array.isArray(value)) return false

  const ids = new Set<string>()
  const versions = new Set<number>()
  let previousVersion = 0
  for (const snapshot of value) {
    if (!isContinuitySnapshot(snapshot)
      || ids.has(snapshot.id)
      || versions.has(snapshot.continuity.version)
      || snapshot.continuity.version <= previousVersion) {
      return false
    }
    ids.add(snapshot.id)
    versions.add(snapshot.continuity.version)
    previousVersion = snapshot.continuity.version
  }
  return true
}

function hasValidSharedData(value: Record<string, unknown>): boolean {
  return isBasePreferences(value.base)
    && isUserProfile(value.profile)
    && isSkillDocumentArray(value.skills)
    && isContinuityPackage(value.continuity)
    && (value.onboardingPath === null || isAllowedString(value.onboardingPath, onboardingPaths))
    && isIsoTimestamp(value.updatedAt)
}

function isLegacyAppDataWithSchema(value: unknown, schemaVersion: 1 | 2): value is LegacyAppDataV1 | LegacyAppDataV2 {
  return isRecord(value)
    && hasExactKeys(value, legacyAppDataKeys)
    && value.schemaVersion === schemaVersion
    && hasValidSharedData(value)
}

function isLegacyAppDataV1(value: unknown): value is LegacyAppDataV1 {
  return isLegacyAppDataWithSchema(value, LEGACY_SCHEMA_VERSION)
}

function isLegacyAppDataV2(value: unknown): value is LegacyAppDataV2 {
  return isLegacyAppDataWithSchema(value, PREVIOUS_SCHEMA_VERSION)
}

function cloneSkillDocument(value: SkillDocument): SkillDocument {
  return {
    ...value,
    blocks: value.blocks.map((block) => ({ ...block })),
  }
}

function cloneCurrentData(value: AppData): AppData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    base: { ...value.base },
    profile: { ...value.profile },
    profileExportChoices: { ...value.profileExportChoices },
    skills: value.skills.map(cloneSkillDocument),
    skillDraft: value.skillDraft
      ? {
          document: cloneSkillDocument(value.skillDraft.document),
          selectedBlockType: value.skillDraft.selectedBlockType,
        }
      : null,
    continuity: { ...value.continuity },
    continuityHistory: value.continuityHistory.map((snapshot) => ({
      id: snapshot.id,
      createdAt: snapshot.createdAt,
      continuity: { ...snapshot.continuity },
    })),
    onboardingPath: value.onboardingPath,
    updatedAt: value.updatedAt,
  }
}

function migrateLegacyData(value: LegacyAppDataV1 | LegacyAppDataV2): AppData {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    base: { ...value.base },
    profile: { ...value.profile },
    profileExportChoices: createDefaultProfileExportChoices(),
    skills: value.skills.map(cloneSkillDocument),
    skillDraft: null,
    continuity: { ...value.continuity },
    continuityHistory: [],
    onboardingPath: value.onboardingPath,
    updatedAt: value.updatedAt,
  }
}

function failure(code: BackupParseErrorCode): BackupParseResult {
  return { ok: false, code, message: messages[code] }
}

function hasFutureSchema(value: unknown): boolean {
  return typeof value === 'number'
    && Number.isSafeInteger(value)
    && value > CURRENT_SCHEMA_VERSION
}

export function isValidAppData(value: unknown): value is AppData {
  if (!isRecord(value)
    || !hasExactKeys(value, appDataKeys)
    || value.schemaVersion !== CURRENT_SCHEMA_VERSION
    || !hasValidSharedData(value)
    || !isProfileExportChoices(value.profileExportChoices)
    || (value.skillDraft !== null && !isSkillDraftState(value.skillDraft))
    || !isContinuityHistory(value.continuityHistory)) {
    return false
  }

  const currentVersion = (value.continuity as ContinuityPackage).version
  return value.continuityHistory.every((snapshot) => snapshot.continuity.version < currentVersion)
}

export function normalizeAppData(value: unknown): AppData | null {
  if (isValidAppData(value)) return cloneCurrentData(value)
  if (isLegacyAppDataV2(value) || isLegacyAppDataV1(value)) return migrateLegacyData(value)
  return null
}

export function createBackupEnvelope(data: AppData, exportedAt = new Date().toISOString()): BackupEnvelope {
  if (!isValidAppData(data)) {
    throw new Error('En backup kunde inte skapas eftersom datan inte är giltig.')
  }
  if (!isIsoTimestamp(exportedAt)) {
    throw new Error('En backup kunde inte skapas eftersom exporttiden inte är giltig.')
  }

  return {
    format: BACKUP_FORMAT,
    appVersion: BACKUP_APP_VERSION,
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt,
    data: cloneCurrentData(data),
  }
}

function successForEnvelope(
  parsed: Record<string, unknown>,
  data: AppData,
  originalSchemaVersion: 2 | 3,
): BackupParseResult {
  return {
    ok: true,
    data,
    metadata: {
      source: 'envelope',
      format: BACKUP_FORMAT,
      appVersion: parsed.appVersion as string,
      schemaVersion: originalSchemaVersion,
      exportedAt: parsed.exportedAt as string,
      isLegacy: originalSchemaVersion < CURRENT_SCHEMA_VERSION,
    },
  }
}

export function parseBackupJson(json: string): BackupParseResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    return failure('malformed-json')
  }

  if (!isRecord(parsed)) return failure('invalid-data')

  if (hasOwn(parsed, 'format')) {
    if (parsed.format !== BACKUP_FORMAT) return failure('invalid-format')
    if (hasFutureSchema(parsed.schemaVersion)) return failure('unsupported-schema')
    if (isRecord(parsed.data) && hasFutureSchema(parsed.data.schemaVersion)) return failure('unsupported-schema')
    if (!hasExactKeys(parsed, envelopeKeys)
      || !isSemanticVersion(parsed.appVersion)
      || !isIsoTimestamp(parsed.exportedAt)) {
      return failure('invalid-data')
    }

    if (parsed.schemaVersion === CURRENT_SCHEMA_VERSION && isValidAppData(parsed.data)) {
      return successForEnvelope(parsed, cloneCurrentData(parsed.data), CURRENT_SCHEMA_VERSION)
    }
    if (parsed.schemaVersion === PREVIOUS_SCHEMA_VERSION && isLegacyAppDataV2(parsed.data)) {
      return successForEnvelope(parsed, migrateLegacyData(parsed.data), PREVIOUS_SCHEMA_VERSION)
    }
    return failure('invalid-data')
  }

  if (hasFutureSchema(parsed.schemaVersion)) return failure('unsupported-schema')

  if (isLegacyAppDataV1(parsed)) {
    return {
      ok: true,
      data: migrateLegacyData(parsed),
      metadata: {
        source: 'legacy-v0.1',
        format: null,
        appVersion: null,
        schemaVersion: LEGACY_SCHEMA_VERSION,
        exportedAt: null,
        isLegacy: true,
      },
    }
  }

  if (isLegacyAppDataV2(parsed)) {
    return {
      ok: true,
      data: migrateLegacyData(parsed),
      metadata: {
        source: 'bare-v0.2',
        format: null,
        appVersion: null,
        schemaVersion: PREVIOUS_SCHEMA_VERSION,
        exportedAt: null,
        isLegacy: true,
      },
    }
  }

  if (isValidAppData(parsed)) {
    return {
      ok: true,
      data: cloneCurrentData(parsed),
      metadata: {
        source: 'bare-v0.3',
        format: null,
        appVersion: null,
        schemaVersion: CURRENT_SCHEMA_VERSION,
        exportedAt: null,
        isLegacy: false,
      },
    }
  }

  return failure('invalid-data')
}
