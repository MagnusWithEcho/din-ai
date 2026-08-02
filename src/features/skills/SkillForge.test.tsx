import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useState } from 'react'
import { STORAGE_KEY } from '../../lib/storage'
import { AppDataProvider } from '../../state/AppDataContext'
import { SkillForge } from './SkillForge'

function renderForge() {
  return render(<AppDataProvider><SkillForge /></AppDataProvider>)
}

function purposeBlockButton() {
  return screen.getAllByRole('button', { name: /Syfte/ })
    .find((button) => button.classList.contains('block-select')) as HTMLButtonElement
}

function NavigationHarness() {
  const [showForge, setShowForge] = useState(true)
  return (
    <>
      <button type="button" onClick={() => setShowForge((current) => !current)}>
        {showForge ? 'Lämna Arbetssätt' : 'Öppna Arbetssätt'}
      </button>
      {showForge ? <SkillForge /> : <p>Annan vy</p>}
    </>
  )
}

describe('Arbetssättets aktiva utkast', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('överlever att vyn lämnas, öppnas igen och laddas om', async () => {
    render(<AppDataProvider><NavigationHarness /></AppDataProvider>)
    const title = screen.getByRole('textbox', { name: 'Arbetssättets namn' })

    fireEvent.change(title, { target: { value: 'Mitt beständiga utkast' } })
    fireEvent.click(purposeBlockButton())

    fireEvent.click(screen.getByRole('button', { name: 'Lämna Arbetssätt' }))
    fireEvent.click(screen.getByRole('button', { name: 'Öppna Arbetssätt' }))
    expect(screen.getByRole('textbox', { name: 'Arbetssättets namn' })).toHaveValue('Mitt beständiga utkast')
    expect(purposeBlockButton()).toHaveAttribute('aria-pressed', 'true')

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
      expect(stored.skillDraft?.document?.title).toBe('Mitt beständiga utkast')
      expect(stored.skillDraft?.selectedBlockType).toBe('purpose')
    })

    cleanup()
    renderForge()
    expect(screen.getByRole('textbox', { name: 'Arbetssättets namn' })).toHaveValue('Mitt beständiga utkast')
    expect(screen.getByText(/Utkastet autosparas lokalt/)).toBeInTheDocument()
  }, 30_000)

  it('sparar och duplicerar ett arbetssätt utan att tappa det aktiva utkastet', async () => {
    renderForge()
    const title = screen.getByRole('textbox', { name: 'Arbetssättets namn' })
    fireEvent.change(title, { target: { value: 'Veckoplanering' } })
    fireEvent.click(screen.getByRole('button', { name: 'Spara arbetssätt' }))

    expect(await screen.findByText(/sammanställda, sparade arbetssättet är samma version/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Duplicera' }))

    expect(screen.getByRole('textbox', { name: 'Arbetssättets namn' })).toHaveValue('Veckoplanering — kopia')
    const savedPicker = screen.getByRole('combobox', { name: 'Öppna sparat arbetssätt' })
    expect(savedPicker.querySelectorAll('option')).toHaveLength(3)
  }, 15_000)
})
