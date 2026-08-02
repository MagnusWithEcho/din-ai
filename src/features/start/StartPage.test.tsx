import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppShell } from '../../components/AppShell'
import { appCopy } from '../../content/sv'
import { AppDataProvider } from '../../state/AppDataContext'
import type { RouteId } from '../../types'
import { StartPage } from './StartPage'

function renderStart(navigate = vi.fn<(route: RouteId) => void>()) {
  const user = userEvent.setup()
  render(
    <AppDataProvider>
      <StartPage navigate={navigate} />
    </AppDataProvider>,
  )
  return { navigate, user }
}

afterEach(cleanup)

describe('StartPage', () => {
  beforeEach(() => localStorage.clear())

  it.each([
    [appCopy.landing.newTitle, 'grundlage'],
    [appCopy.landing.experiencedTitle, 'skills'],
  ] as const)('aktiverar hela kortet %s med mus', async (title, route) => {
    const { navigate, user } = renderStart()
    await user.click(screen.getByRole('button', { name: new RegExp(title) }))
    expect(navigate).toHaveBeenCalledWith(route)
  })

  it.each([
    [appCopy.landing.newTitle, '[Space]', 'grundlage'],
    [appCopy.landing.experiencedTitle, '[Enter]', 'skills'],
  ] as const)('aktiverar kortet %s med tangentbord', async (title, key, route) => {
    const { navigate, user } = renderStart()
    const card = screen.getByRole('button', { name: new RegExp(title) })
    card.focus()
    expect(card).toHaveFocus()
    await user.keyboard(key)
    expect(navigate).toHaveBeenCalledWith(route)
  })

  it('visar exakt supporting-copy och lokal lagringsinformation', () => {
    renderStart()
    expect(screen.getByText('Samla hur du vill bli bemött, vad din AI behöver veta och vad den ska hjälpa dig med — i ett system du själv styr.')).toBeInTheDocument()
    expect(screen.getByText('Allt du bygger sparas lokalt i den här webbläsaren. Du kan exportera en backup när du vill.')).toBeInTheDocument()
  })
})

describe('AppShells mobilheader', () => {
  beforeEach(() => localStorage.clear())

  it('renderar produktidentitet och en semantisk menyknapp', async () => {
    const user = userEvent.setup()
    render(
      <AppDataProvider>
        <AppShell route="start" navigate={vi.fn()}><div>Startinnehåll</div></AppShell>
      </AppDataProvider>,
    )

    const header = screen.getByRole('banner')
    expect(within(header).getByRole('button', { name: appCopy.shell.mobileProductName })).toBeInTheDocument()
    const menu = within(header).getByRole('button', { name: appCopy.shell.menu })
    expect(menu).toHaveAttribute('aria-expanded', 'false')

    await user.click(menu)
    expect(within(header).getByRole('button', { name: appCopy.shell.closeMenu })).toHaveAttribute('aria-expanded', 'true')
  })
})
