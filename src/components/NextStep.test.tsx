import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { nextSteps } from '../content/nextSteps'
import { NextStep } from './NextStep'

describe('NextStep', () => {
  it('renderar en frivillig, semantisk navigationslänk', () => {
    render(<NextStep {...nextSteps.base} />)

    expect(screen.getByRole('complementary', { name: nextSteps.base.title })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: nextSteps.base.action })).toHaveAttribute('href', '#kunskap')
  })
})
