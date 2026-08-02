import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { STORAGE_KEY } from '../../lib/storage'
import { AppDataProvider } from '../../state/AppDataContext'
import { ProfileBuilder } from './ProfileBuilder'

describe('Min kontexts exportval', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => cleanup())

  it('behåller text lokalt när fältet stängs av och kan ta med den igen', async () => {
    const user = userEvent.setup()
    const { container } = render(<AppDataProvider><ProfileBuilder /></AppDataProvider>)
    const name = screen.getByRole('textbox', { name: 'Namn och tilltal' })
    const includeName = screen.getAllByRole('checkbox', { name: 'Ta med i exporter och testpaket' })[0]
    const preview = container.querySelector('.document-preview pre')

    await user.type(name, 'Sam lokalt')
    expect(preview).toHaveTextContent('Sam lokalt')
    await user.click(includeName)

    expect(name).toHaveValue('Sam lokalt')
    expect(preview).not.toHaveTextContent('Sam lokalt')
    expect(screen.getByText(/1 av 11 lokalt ifyllda/)).toBeInTheDocument()
    expect(screen.getByText(/0 tas med/)).toBeInTheDocument()

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
      expect(stored.profile?.name).toBe('Sam lokalt')
      expect(stored.profileExportChoices?.name).toBe(false)
    })

    await user.click(includeName)
    expect(preview).toHaveTextContent('Sam lokalt')
  }, 30_000)
})
