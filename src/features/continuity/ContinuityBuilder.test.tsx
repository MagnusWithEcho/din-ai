import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createDefaultData } from '../../data/defaults'
import { STORAGE_KEY } from '../../lib/storage'
import { AppDataProvider, useAppData } from '../../state/AppDataContext'
import { ContinuityBuilder } from './ContinuityBuilder'

function StateProbe() {
  const { data } = useAppData()
  return <output data-testid="continuity-state">{JSON.stringify(data.continuity)}</output>
}

describe('Kontinuitetens versionshistorik', () => {
  beforeEach(() => {
    localStorage.clear()
    const data = createDefaultData()
    data.continuity.workingOn = 'Version ett – viktigt innehåll'
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:test') })
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('skapar, visar, laddar ner och återanvänder en snapshot utan att radera historik', async () => {
    const user = userEvent.setup()
    render(
      <AppDataProvider>
        <ContinuityBuilder />
        <StateProbe />
      </AppDataProvider>,
    )

    await user.click(screen.getByRole('button', { name: 'Skapa ny version' }))
    expect(screen.getByTestId('continuity-state')).toHaveTextContent('"version":2')

    const workingOn = screen.getByRole('textbox', { name: 'Vad arbetar vi med?' })
    await user.clear(workingOn)
    await user.type(workingOn, 'Version två – senare innehåll')

    const history = screen.getByRole('region', { name: 'Tidigare versioner' })
    expect(within(history).getByText('Version 1')).toBeInTheDocument()
    await user.click(within(history).getByRole('button', { name: 'Visa' }))
    expect(screen.getByText(/Du visar tidigare version 1/)).toBeInTheDocument()
    expect(screen.getByText(/Version ett – viktigt innehåll/)).toBeInTheDocument()

    await user.click(within(history).getByRole('button', { name: 'Ladda ner' }))
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled()

    await user.click(within(history).getByRole('button', { name: 'Använd som ny aktuell version' }))
    await waitFor(() => expect(screen.getByTestId('continuity-state')).toHaveTextContent('"version":3'))
    expect(screen.getByTestId('continuity-state')).toHaveTextContent('Version ett – viktigt innehåll')
    expect(screen.getByText('2 versioner bevarade')).toBeInTheDocument()
    expect(within(history).getByText('Version 2')).toBeInTheDocument()
  }, 15_000)
})
