import { act, cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StorageRecoveryBanner } from '../components/StorageRecoveryBanner'
import { createDefaultData } from '../data/defaults'
import { createSkill } from '../lib/skillFactory'
import { STORAGE_KEY } from '../lib/storage'
import type { AppData, SkillDraftState } from '../types'
import { AppDataProvider, useAppData } from './AppDataContext'

function Probe() {
  const { data, updateProfile } = useAppData()
  return <button onClick={() => updateProfile({ name: 'Ada' })}>{data.profile.name || 'Tom profil'}</button>
}

function ImportProbe({ incoming }: { incoming: AppData }) {
  const { data, importData } = useAppData()
  return (
    <>
      <button onClick={() => importData(incoming)}>Importera och ersätt</button>
      <output data-testid="imported-state">
        {data.profile.name}|{data.continuity.workingOn}|{data.onboardingPath}
      </output>
    </>
  )
}

function DeleteProbe() {
  const { data, deleteAllData } = useAppData()
  return (
    <>
      <button onClick={deleteAllData}>Radera all lokal information</button>
      <output data-testid="deleted-state">
        {data.profile.name || 'Tom profil'}|{data.continuity.workingOn || 'Tom kontinuitet'}|{data.onboardingPath ?? 'Ingen väg'}
      </output>
    </>
  )
}

function StorageRecoveryProbe() {
  const { updateProfile } = useAppData()

  return (
    <>
      <button onClick={() => updateProfile({ name: 'Ändring som inte sparas' })}>Ändra profil</button>
      <button onClick={() => updateProfile({ name: 'Ändring som sparas' })}>Försök spara igen</button>
      <StorageRecoveryBanner />
    </>
  )
}

function ProfileChoiceProbe() {
  const { data, setProfileFieldIncluded } = useAppData()
  return (
    <>
      <button onClick={() => setProfileFieldIncluded('name', false)}>Ta inte med namn</button>
      <output data-testid="profile-choice-state">
        {data.profile.name}|{String(data.profileExportChoices.name)}
      </output>
    </>
  )
}

function SkillDraftProbe({ draft }: { draft: SkillDraftState }) {
  const { data, setSkillDraft, updateSkillDraft } = useAppData()
  const editFirstBlock = () => {
    if (!data.skillDraft) return
    updateSkillDraft({
      document: {
        ...data.skillDraft.document,
        blocks: data.skillDraft.document.blocks.map((block, index) => index === 0
          ? { ...block, content: 'Lokalt redigerat utkast' }
          : { ...block }),
      },
      selectedBlockType: 'method',
    })
  }

  return (
    <>
      <button onClick={() => setSkillDraft(draft)}>Öppna utkast</button>
      <button onClick={editFirstBlock}>Redigera utkast</button>
      <output data-testid="skill-draft-state">
        {data.skillDraft
          ? `${data.skillDraft.document.title}|${data.skillDraft.selectedBlockType}|${data.skillDraft.document.blocks[0]?.content}`
          : 'Inget utkast'}
      </output>
    </>
  )
}

function ContinuityHistoryProbe() {
  const {
    data,
    createContinuityVersion,
    updateContinuity,
    useContinuitySnapshotAsNew,
  } = useAppData()
  return (
    <>
      <button onClick={createContinuityVersion}>Skapa ny version</button>
      <button onClick={() => updateContinuity({ workingOn: 'Ändrad aktuell version' })}>Ändra aktuell</button>
      <button onClick={() => {
        const first = data.continuityHistory[0]
        if (first) useContinuitySnapshotAsNew(first.id)
      }}>
        Använd första som ny
      </button>
      <output data-testid="continuity-history-state">
        {JSON.stringify({
          current: data.continuity,
          history: data.continuityHistory,
        })}
      </output>
    </>
  )
}

describe('AppDataProvider', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('uppdaterar lokalt användartillstånd', async () => {
    const user = userEvent.setup()
    render(<AppDataProvider><Probe /></AppDataProvider>)
    await user.click(screen.getByRole('button', { name: 'Tom profil' }))
    expect(screen.getByRole('button', { name: 'Ada' })).toBeInTheDocument()
  })

  it('läser en giltig versionsmärkt backup', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: 1 }))
    render(<AppDataProvider><Probe /></AppDataProvider>)
    expect(screen.getByRole('button', { name: 'Tom profil' })).toBeInTheDocument()
  })

  it('ersätter minnesläget när en giltig import bekräftas genom kontexten', async () => {
    const user = userEvent.setup()
    const incoming = createDefaultData()
    incoming.profile.name = 'Importerad profil'
    incoming.continuity.workingOn = 'Importerad uppgift'
    incoming.onboardingPath = 'experienced'

    render(<AppDataProvider><ImportProbe incoming={incoming} /></AppDataProvider>)
    await user.click(screen.getByRole('button', { name: 'Importera och ersätt' }))

    expect(screen.getByTestId('imported-state')).toHaveTextContent(
      'Importerad profil|Importerad uppgift|experienced',
    )
  })

  it('bevarar lokal profiltext när fältet stängs av för export', async () => {
    const user = userEvent.setup()
    const existing = createDefaultData()
    existing.profile.name = 'Lokalt namn'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing))

    render(<AppDataProvider><ProfileChoiceProbe /></AppDataProvider>)
    expect(screen.getByTestId('profile-choice-state')).toHaveTextContent('Lokalt namn|true')

    await user.click(screen.getByRole('button', { name: 'Ta inte med namn' }))
    expect(screen.getByTestId('profile-choice-state')).toHaveTextContent('Lokalt namn|false')
  })

  it('autosparar skill-utkast och återläser block, ordning och valt block efter reload', async () => {
    const user = userEvent.setup()
    const draftDocument = createSkill('mejl')
    const draft: SkillDraftState = { document: draftDocument, selectedBlockType: 'task' }
    const firstRender = render(<AppDataProvider><SkillDraftProbe draft={draft} /></AppDataProvider>)

    await user.click(screen.getByRole('button', { name: 'Öppna utkast' }))
    await user.click(screen.getByRole('button', { name: 'Redigera utkast' }))
    expect(screen.getByTestId('skill-draft-state')).toHaveTextContent(
      `${draftDocument.title}|method|Lokalt redigerat utkast`,
    )

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as AppData
      expect(stored.skillDraft?.document.blocks[0]?.content).toBe('Lokalt redigerat utkast')
      expect(stored.skillDraft?.selectedBlockType).toBe('method')
    })

    firstRender.unmount()
    render(<AppDataProvider><SkillDraftProbe draft={draft} /></AppDataProvider>)
    expect(screen.getByTestId('skill-draft-state')).toHaveTextContent(
      `${draftDocument.title}|method|Lokalt redigerat utkast`,
    )
  })

  it('skapar oföränderliga snapshots och använder en äldre snapshot som ny monoton version', async () => {
    const user = userEvent.setup()
    const existing = createDefaultData()
    existing.continuityHistory = [
      {
        id: 'history-v1',
        createdAt: '2026-08-01T08:00:00.000Z',
        continuity: {
          ...existing.continuity,
          workingOn: 'Innehåll från version ett',
          version: 1,
          updatedAt: '2026-08-01T07:00:00.000Z',
        },
      },
      {
        id: 'history-v2',
        createdAt: '2026-08-01T10:00:00.000Z',
        continuity: {
          ...existing.continuity,
          workingOn: 'Innehåll från version två',
          version: 2,
          updatedAt: '2026-08-01T09:00:00.000Z',
        },
      },
    ]
    existing.continuity = {
      ...existing.continuity,
      workingOn: 'Innehåll från version tre',
      version: 3,
      updatedAt: '2026-08-01T11:00:00.000Z',
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing))

    render(<AppDataProvider><ContinuityHistoryProbe /></AppDataProvider>)
    await user.click(screen.getByRole('button', { name: 'Skapa ny version' }))
    await user.click(screen.getByRole('button', { name: 'Ändra aktuell' }))

    let state = JSON.parse(screen.getByTestId('continuity-history-state').textContent ?? '{}') as {
      current: AppData['continuity']
      history: AppData['continuityHistory']
    }
    expect(state.current).toMatchObject({ version: 4, workingOn: 'Ändrad aktuell version' })
    expect(state.history.map((snapshot) => snapshot.continuity.version)).toEqual([1, 2, 3])
    expect(state.history[2].continuity.workingOn).toBe('Innehåll från version tre')

    await user.click(screen.getByRole('button', { name: 'Använd första som ny' }))
    state = JSON.parse(screen.getByTestId('continuity-history-state').textContent ?? '{}') as {
      current: AppData['continuity']
      history: AppData['continuityHistory']
    }

    expect(state.current).toMatchObject({ version: 5, workingOn: 'Innehåll från version ett' })
    expect(state.history.map((snapshot) => snapshot.continuity.version)).toEqual([1, 2, 3, 4])
    expect(state.history[0]).toMatchObject({
      id: 'history-v1',
      continuity: { version: 1, workingOn: 'Innehåll från version ett' },
    })
    expect(state.history[3].continuity.workingOn).toBe('Ändrad aktuell version')
    expect(new Set(state.history.map((snapshot) => snapshot.id)).size).toBe(4)
  })

  it('tar bort localStorage-nyckeln när all lokal information raderas', async () => {
    const user = userEvent.setup()
    const existing = createDefaultData()
    existing.profile.name = 'Ska raderas'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing))

    render(<AppDataProvider><DeleteProbe /></AppDataProvider>)
    await user.click(screen.getByRole('button', { name: 'Radera all lokal information' }))

    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('återställer minnesläget utan att omedelbart skriva tillbaka standarddata', async () => {
    const user = userEvent.setup()
    const existing = createDefaultData()
    existing.profile.name = 'Ska nollställas'
    existing.continuity.workingOn = 'Pågående ärende'
    existing.onboardingPath = 'new'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing))

    render(<AppDataProvider><DeleteProbe /></AppDataProvider>)
    expect(screen.getByTestId('deleted-state')).toHaveTextContent(
      'Ska nollställas|Pågående ärende|new',
    )

    await user.click(screen.getByRole('button', { name: 'Radera all lokal information' }))
    expect(screen.getByTestId('deleted-state')).toHaveTextContent(
      'Tom profil|Tom kontinuitet|Ingen väg',
    )

    await act(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 250))
    })
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('visar en beständig återställningsvarning tills en senare sparning lyckas', async () => {
    const user = userEvent.setup()
    render(<AppDataProvider><StorageRecoveryProbe /></AppDataProvider>)

    await waitFor(() => expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull())
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Lagringsutrymmet är inte tillgängligt.', 'QuotaExceededError')
    })

    await user.click(screen.getByRole('button', { name: 'Ändra profil' }))

    const warning = await screen.findByRole('alert')
    expect(warning).toHaveTextContent('Dina senaste ändringar kunde inte sparas i webbläsaren.')
    expect(warning).toHaveTextContent('Exportera en backup nu så att inget arbete går förlorat.')
    expect(screen.getByRole('button', { name: 'Exportera JSON-backup' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Ladda ner exportstyrt systempaket' })).toBeVisible()

    setItem.mockRestore()
    expect(screen.getByRole('alert')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Försök spara igen' }))
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
      expect(saved.profile?.name).toBe('Ändring som sparas')
    })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
