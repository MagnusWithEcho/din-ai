export type RouteId =
  | 'start'
  | 'grundlage'
  | 'kunskap'
  | 'skills'
  | 'testkammaren'
  | 'kontinuitet'
  | 'chatgpt'
  | 'system'

export type BaseChoiceField =
  | 'responseLength'
  | 'tone'
  | 'structure'
  | 'stressResponse'
  | 'challenge'
  | 'accuracyPriority'
  | 'uncertainty'

export type ResponseLength = 'kort' | 'balanserat' | 'utförligt'
export type ResponseTone = 'varm' | 'direkt' | 'saklig' | 'lekfull' | 'neutral'
export type ResponseStructure = 'steg' | 'översikt'
export type StressResponse = 'förenkla' | 'pausa' | 'prioritera' | 'fråga'
export type ChallengePreference = 'varsamt' | 'tydligt' | 'inte-utan-fråga'
export type AccuracyPriority = 'noggrannhet' | 'balans' | 'snabbt-utkast'
export type UncertaintyPreference = 'tydlig' | 'graderad' | 'fråga'

export interface BasePreferences {
  responseLength: ResponseLength
  tone: ResponseTone
  structure: ResponseStructure
  stressResponse: StressResponse
  challenge: ChallengePreference
  dislikes: string
  accuracyPriority: AccuracyPriority
  uncertainty: UncertaintyPreference
  neverAssume: string
  capacity: string
  customDocument: string
  updatedAt: string
}

export interface UserProfile {
  name: string
  contact: string
  importantPeople: string
  communicationNeeds: string
  healthAccessibility: string
  workStudiesDaily: string
  publicContacts: string
  activeCasesDeadlines: string
  goals: string
  projects: string
  otherContext: string
  updatedAt: string
}

export const PROFILE_FIELD_KEYS = [
  'name',
  'contact',
  'importantPeople',
  'communicationNeeds',
  'healthAccessibility',
  'workStudiesDaily',
  'publicContacts',
  'activeCasesDeadlines',
  'goals',
  'projects',
  'otherContext',
] as const

export type ProfileFieldKey = typeof PROFILE_FIELD_KEYS[number]
export type ProfileExportChoices = Record<ProfileFieldKey, boolean>

export type SkillBlockType =
  | 'task'
  | 'purpose'
  | 'input'
  | 'method'
  | 'tone'
  | 'checks'
  | 'output'
  | 'boundaries'
  | 'sources'
  | 'quality'

export interface SkillBlock {
  id: string
  type: SkillBlockType
  label: string
  enabled: boolean
  content: string
}

export interface SkillDocument {
  id: string
  title: string
  templateId: string | null
  blocks: SkillBlock[]
  createdAt: string
  updatedAt: string
}

export interface SkillDraftState {
  document: SkillDocument
  selectedBlockType: SkillBlockType | null
}

export interface ContinuityPackage {
  workingOn: string
  happened: string
  decisions: string
  mustKeep: string
  uncertain: string
  nextStep: string
  responseNeeds: string
  version: number
  updatedAt: string
}

export interface ContinuitySnapshot {
  readonly id: string
  readonly createdAt: string
  readonly continuity: Readonly<ContinuityPackage>
}

export interface LegacyAppDataV2 {
  schemaVersion: 2
  base: BasePreferences
  profile: UserProfile
  skills: SkillDocument[]
  continuity: ContinuityPackage
  onboardingPath: 'new' | 'experienced' | null
  updatedAt: string
}

export interface AppData {
  schemaVersion: 3
  base: BasePreferences
  profile: UserProfile
  profileExportChoices: ProfileExportChoices
  skills: SkillDocument[]
  skillDraft: SkillDraftState | null
  continuity: ContinuityPackage
  continuityHistory: ContinuitySnapshot[]
  onboardingPath: 'new' | 'experienced' | null
  updatedAt: string
}

export type LegacyAppDataV1 = Omit<LegacyAppDataV2, 'schemaVersion'> & { schemaVersion: 1 }

export interface AppStateApi {
  data: AppData
  saveState: 'sparad' | 'sparar' | 'fel'
  updateBase: (patch: Partial<BasePreferences>) => void
  resetBase: () => void
  updateProfile: (patch: Partial<UserProfile>) => void
  resetProfile: () => void
  setProfileFieldIncluded: (field: ProfileFieldKey, included: boolean) => void
  saveSkill: (skill: SkillDocument) => void
  removeSkill: (skillId: string) => void
  setSkillDraft: (draft: SkillDraftState | null) => void
  updateSkillDraft: (patch: Partial<SkillDraftState>) => void
  clearSkillDraft: () => void
  updateContinuity: (patch: Partial<ContinuityPackage>) => void
  createContinuityVersion: () => void
  useContinuitySnapshotAsNew: (snapshotId: string) => boolean
  setOnboardingPath: (path: AppData['onboardingPath']) => void
  importData: (data: AppData) => boolean
  deleteAllData: () => boolean
}
