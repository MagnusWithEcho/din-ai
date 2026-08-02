import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ChatGPTGuide } from './ChatGPTGuide'

describe('ChatGPT-guiden v0.3.1', () => {
  afterEach(() => cleanup())

  it('visar fyra planalternativ utan universell rekommendation', () => {
    render(<ChatGPTGuide />)

    for (const plan of ['FREE', 'GO', 'PLUS', 'PRO']) {
      expect(screen.getByText(plan)).toBeInTheDocument()
    }
    expect(screen.getByText(/billigaste planen som faktiskt klarar behovet/i)).toBeInTheDocument()
  })

  it('skiljer Work och Sites från planerna och visar verifieringsdatum', () => {
    render(<ChatGPTGuide />)

    expect(screen.getByText('Verifierad 2 augusti 2026')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Work är ett arbetsläge, inte en plan' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Sites är en separat betafunktion' })).toBeInTheDocument()
  })

  it('länkar till de officiella OpenAI-källorna', () => {
    render(<ChatGPTGuide />)

    const links = screen.getAllByRole('link')
    expect(links).toHaveLength(6)
    expect(links.every((link) => link.getAttribute('href')?.startsWith('https://help.openai.com/'))).toBe(true)
  })
})
