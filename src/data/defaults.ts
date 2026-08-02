import {
  PROFILE_FIELD_KEYS,
  type AppData,
  type BasePreferences,
  type ContinuityPackage,
  type ProfileExportChoices,
  type UserProfile,
} from '../types'

const now = () => new Date().toISOString()

export const createDefaultBase = (): BasePreferences => ({
  responseLength: 'balanserat',
  tone: 'varm',
  structure: 'steg',
  stressResponse: 'förenkla',
  challenge: 'varsamt',
  dislikes: '',
  accuracyPriority: 'noggrannhet',
  uncertainty: 'tydlig',
  neverAssume: '',
  capacity: '',
  customDocument: '',
  updatedAt: now(),
})

export const createDefaultProfile = (): UserProfile => ({
  name: '',
  contact: '',
  importantPeople: '',
  communicationNeeds: '',
  healthAccessibility: '',
  workStudiesDaily: '',
  publicContacts: '',
  activeCasesDeadlines: '',
  goals: '',
  projects: '',
  otherContext: '',
  updatedAt: now(),
})

export const createDefaultProfileExportChoices = (): ProfileExportChoices => Object.fromEntries(
  PROFILE_FIELD_KEYS.map((field) => [field, true]),
) as ProfileExportChoices

export const createDefaultContinuity = (): ContinuityPackage => ({
  workingOn: '',
  happened: '',
  decisions: '',
  mustKeep: '',
  uncertain: '',
  nextStep: '',
  responseNeeds: '',
  version: 1,
  updatedAt: now(),
})

export const createDefaultData = (): AppData => ({
  schemaVersion: 3,
  base: createDefaultBase(),
  profile: createDefaultProfile(),
  profileExportChoices: createDefaultProfileExportChoices(),
  skills: [],
  skillDraft: null,
  continuity: createDefaultContinuity(),
  continuityHistory: [],
  onboardingPath: null,
  updatedAt: now(),
})
