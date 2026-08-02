import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createDefaultData } from '../../data/defaults'
import { createBackupEnvelope } from '../../lib/backup'
import { STORAGE_KEY } from '../../lib/storage'
import { AppDataProvider, useAppData } from '../../state/AppDataContext'
import { SystemOverview } from './SystemOverview'

function StateProbe() {
  const { data } = useAppData()
  return <output data-testid="profile-name">{data.profile.name || 'Tom profil'}</output>
}

function renderSystem() {
  return render(
    <AppDataProvider>
      <SystemOverview />
      <StateProbe />
    </AppDataProvider>,
  )
}

function backupFile(profileName: string) {
  const incoming = createDefaultData()
  incoming.profile.name = profileName
  incoming.continuity.workingOn = 'Fortsätt med releasegranskningen'
  incoming.continuity.version = 3
  const json = JSON.stringify(createBackupEnvelope(incoming, '2026-07-31T18:30:00.000Z'))
  const file = new File([json], 'broke-backup.json', { type: 'application/json' })
  Object.defineProperty(file, 'text', { value: () => Promise.resolve(json) })
  return file
}

function rawLegacyBackupFile(schemaVersion: 1 | 2) {
  const current = createDefaultData()
  const legacy = {
    schemaVersion,
    base: current.base,
    profile: current.profile,
    skills: current.skills,
    continuity: current.continuity,
    onboardingPath: current.onboardingPath,
    updatedAt: current.updatedAt,
  }
  const json = JSON.stringify(legacy)
  const file = new File([json], `broke-v0.${schemaVersion}-backup.json`, { type: 'application/json' })
  Object.defineProperty(file, 'text', { value: () => Promise.resolve(json) })
  return file
}

describe('SystemOverview data controls', () => {
  beforeEach(() => {
    localStorage.clear()
    const current = createDefaultData()
    current.profile.name = 'Nuvarande profil'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current))
  })

  afterEach(() => cleanup())

  it('räknar en enda ändrad grundinställning som anpassad och visar lokala respektive exporterade kontextfält', () => {
    const current = createDefaultData()
    current.base.tone = 'direkt'
    current.profile.name = 'Lokalt namn'
    current.profile.goals = 'Ett exporterat mål'
    current.profileExportChoices.name = false
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current))

    renderSystem()

    expect(screen.getByText('Anpassat')).toBeInTheDocument()
    expect(screen.getByText('2 lokalt ifyllda · 1 tas med')).toBeInTheDocument()
  })

  it('låter användaren granska och avbryta en import utan att ändra nuvarande data', async () => {
    const user = userEvent.setup()
    const { container } = renderSystem()
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')
    expect(input).not.toBeNull()

    await user.upload(input!, backupFile('Importerad profil'))

    expect(await screen.findByRole('dialog', { name: 'Granska backupen före import' })).toBeInTheDocument()
    expect(screen.getByText('0.3.1')).toBeInTheDocument()
    expect(screen.getByText('Aktiv · version 3')).toBeInTheDocument()
    const cancel = screen.getByRole('button', { name: 'Avbryt' })
    const confirm = screen.getByRole('button', { name: 'Importera och ersätt' })
    await waitFor(() => expect(cancel).toHaveFocus())
    await user.tab()
    expect(confirm).toHaveFocus()
    await user.tab()
    expect(cancel).toHaveFocus()
    await user.click(cancel)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('profile-name')).toHaveTextContent('Nuvarande profil')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').profile?.name).toBe('Nuvarande profil')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Importera backup' })).toHaveFocus())
  })

  it.each([
    [1, 'Äldre v0.1-format'],
    [2, 'Äldre v0.2-format'],
  ] as const)('visar rätt versionsetikett för en rå schema-%i-backup', async (schemaVersion, expectedLabel) => {
    const user = userEvent.setup()
    const { container } = renderSystem()
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')

    await user.upload(input!, rawLegacyBackupFile(schemaVersion))

    const dialog = await screen.findByRole('dialog', { name: 'Granska backupen före import' })
    expect(within(dialog).getByText(expectedLabel)).toBeInTheDocument()
  })

  it('ersätter granskad data först när importen bekräftas', async () => {
    const user = userEvent.setup()
    const { container } = renderSystem()
    const input = container.querySelector<HTMLInputElement>('input[type="file"]')

    await user.upload(input!, backupFile('Importerad profil'))
    await screen.findByRole('dialog', { name: 'Granska backupen före import' })
    await user.click(screen.getByRole('button', { name: 'Importera och ersätt' }))

    expect(screen.getByTestId('profile-name')).toHaveTextContent('Importerad profil')
    expect(screen.getByText(/Backupen har importerats/)).toBeInTheDocument()
    await waitFor(() => {
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}').profile?.name).toBe('Importerad profil')
    })
  })

  it('kräver två steg innan all lokal information raderas', async () => {
    const user = userEvent.setup()
    renderSystem()

    await user.click(screen.getByRole('button', { name: 'Radera all lokal information' }))
    const firstDialog = screen.getByRole('dialog', { name: 'Radera information från den här webbläsaren?' })
    expect(within(firstDialog).getByText('Grundläge')).toBeInTheDocument()
    expect(within(firstDialog).getByText('Kontinuitetsinformation')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Fortsätt' }))
    expect(screen.getByRole('dialog', { name: 'Bekräfta radering' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ja, radera all lokal information' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByTestId('profile-name')).toHaveTextContent('Tom profil')
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    expect(screen.getByText(/All lokal information har raderats/)).toBeInTheDocument()
  })
})
