import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createDefaultBase, createDefaultData, createDefaultProfile, createDefaultProfileExportChoices } from '../data/defaults'
import { clearAppData, isAppData, loadAppData, saveAppData } from '../lib/storage'
import type {
  AppData,
  AppStateApi,
  BasePreferences,
  ContinuityPackage,
  ContinuitySnapshot,
  SkillDocument,
  SkillDraftState,
  UserProfile,
} from '../types'

const AppDataContext = createContext<AppStateApi | null>(null)

const withUpdatedAt = <T extends object>(value: T) => ({ ...value, updatedAt: new Date().toISOString() })
const makeContinuitySnapshotId = () => globalThis.crypto?.randomUUID?.() ?? `continuity-${Date.now()}-${Math.random().toString(16).slice(2)}`

const cloneSkillDocument = (skill: SkillDocument): SkillDocument => ({
  ...skill,
  blocks: skill.blocks.map((block) => ({ ...block })),
})

const normalizeSkillDraft = (draft: SkillDraftState): SkillDraftState => {
  const document = cloneSkillDocument(draft.document)
  const selectedBlockType = draft.selectedBlockType === null
    ? null
    : document.blocks.some((block) => block.type === draft.selectedBlockType)
      ? draft.selectedBlockType
      : document.blocks[0]?.type ?? null
  return { document, selectedBlockType }
}

const maxContinuityVersion = (data: AppData) => Math.max(
  data.continuity.version,
  ...data.continuityHistory.map((snapshot) => snapshot.continuity.version),
)

const createContinuitySnapshot = (
  continuity: ContinuityPackage,
  id: string,
  createdAt: string,
): ContinuitySnapshot => ({
  id,
  createdAt,
  continuity: { ...continuity },
})

const createNextContinuityVersion = (
  current: AppData,
  nextSource: ContinuityPackage,
  snapshotId: string,
  timestamp: string,
): AppData => ({
  ...current,
  continuity: {
    ...nextSource,
    version: maxContinuityVersion(current) + 1,
    updatedAt: timestamp,
  },
  continuityHistory: [
    ...current.continuityHistory,
    createContinuitySnapshot(current.continuity, snapshotId, timestamp),
  ],
  updatedAt: timestamp,
})

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadAppData)
  const [saveState, setSaveState] = useState<AppStateApi['saveState']>('sparad')
  const skipNextSaveRef = useRef(false)

  useEffect(() => {
    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false
      return
    }
    setSaveState('sparar')
    const timeout = window.setTimeout(() => {
      setSaveState(saveAppData(data) ? 'sparad' : 'fel')
    }, 180)
    return () => window.clearTimeout(timeout)
  }, [data])

  const api = useMemo<AppStateApi>(() => ({
    data,
    saveState,
    updateBase: (patch: Partial<BasePreferences>) => setData((current) => withUpdatedAt({
      ...current,
      base: withUpdatedAt({ ...current.base, ...patch }),
    })),
    resetBase: () => setData((current) => withUpdatedAt({ ...current, base: createDefaultBase() })),
    updateProfile: (patch: Partial<UserProfile>) => setData((current) => withUpdatedAt({
      ...current,
      profile: withUpdatedAt({ ...current.profile, ...patch }),
    })),
    resetProfile: () => setData((current) => withUpdatedAt({
      ...current,
      profile: createDefaultProfile(),
      profileExportChoices: createDefaultProfileExportChoices(),
    })),
    setProfileFieldIncluded: (field, included) => setData((current) => withUpdatedAt({
      ...current,
      profileExportChoices: { ...current.profileExportChoices, [field]: included },
    })),
    saveSkill: (skill: SkillDocument) => setData((current) => {
      const exists = current.skills.some((item) => item.id === skill.id)
      const skills = exists
        ? current.skills.map((item) => item.id === skill.id ? withUpdatedAt(skill) : item)
        : [...current.skills, withUpdatedAt(skill)]
      return withUpdatedAt({ ...current, skills })
    }),
    removeSkill: (skillId: string) => setData((current) => withUpdatedAt({
      ...current,
      skills: current.skills.filter((skill) => skill.id !== skillId),
    })),
    setSkillDraft: (draft) => setData((current) => withUpdatedAt({
      ...current,
      skillDraft: draft ? normalizeSkillDraft(draft) : null,
    })),
    updateSkillDraft: (patch) => setData((current) => {
      if (!current.skillDraft && !patch.document) return current
      const existing = current.skillDraft ?? {
        document: patch.document as SkillDocument,
        selectedBlockType: null,
      }
      const nextDraft: SkillDraftState = normalizeSkillDraft({
        document: patch.document ?? existing.document,
        selectedBlockType: Object.prototype.hasOwnProperty.call(patch, 'selectedBlockType')
          ? patch.selectedBlockType ?? null
          : existing.selectedBlockType,
      })
      return withUpdatedAt({ ...current, skillDraft: nextDraft })
    }),
    clearSkillDraft: () => setData((current) => current.skillDraft === null
      ? current
      : withUpdatedAt({ ...current, skillDraft: null })),
    updateContinuity: (patch: Partial<ContinuityPackage>) => {
      const timestamp = new Date().toISOString()
      const snapshotId = makeContinuitySnapshotId()
      setData((current) => {
        const { version: requestedVersion, updatedAt: _ignoredUpdatedAt, ...contentPatch } = patch
        const nextSource = { ...current.continuity, ...contentPatch }
        if (requestedVersion !== undefined && requestedVersion > current.continuity.version) {
          return createNextContinuityVersion(current, nextSource, snapshotId, timestamp)
        }
        return {
          ...current,
          continuity: { ...nextSource, updatedAt: timestamp },
          updatedAt: timestamp,
        }
      })
    },
    createContinuityVersion: () => {
      const timestamp = new Date().toISOString()
      const snapshotId = makeContinuitySnapshotId()
      setData((current) => createNextContinuityVersion(
        current,
        current.continuity,
        snapshotId,
        timestamp,
      ))
    },
    useContinuitySnapshotAsNew: (snapshotId) => {
      if (!data.continuityHistory.some((snapshot) => snapshot.id === snapshotId)) return false
      const timestamp = new Date().toISOString()
      const currentSnapshotId = makeContinuitySnapshotId()
      setData((current) => {
        const selected = current.continuityHistory.find((snapshot) => snapshot.id === snapshotId)
        if (!selected) return current
        return createNextContinuityVersion(
          current,
          { ...selected.continuity },
          currentSnapshotId,
          timestamp,
        )
      })
      return true
    },
    setOnboardingPath: (onboardingPath: AppData['onboardingPath']) => setData((current) => withUpdatedAt({ ...current, onboardingPath })),
    importData: (incoming: AppData) => {
      if (!isAppData(incoming)) return false
      setData(withUpdatedAt(incoming))
      return true
    },
    deleteAllData: () => {
      if (!clearAppData()) {
        setSaveState('fel')
        return false
      }
      skipNextSaveRef.current = true
      setData(createDefaultData())
      setSaveState('sparad')
      return true
    },
  }), [data, saveState])

  return <AppDataContext.Provider value={api}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) throw new Error('useAppData måste användas inom AppDataProvider')
  return context
}
