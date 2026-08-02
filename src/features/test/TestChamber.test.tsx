import { describe, expect, it } from 'vitest'
import { createDefaultBase, createDefaultProfile, createDefaultProfileExportChoices } from '../../data/defaults'
import { buildTestPackage } from './TestChamber'

describe('Testkammarens paket', () => {
  it('tar bara med kontextfält som användaren har aktiverat för export', () => {
    const profile = {
      ...createDefaultProfile(),
      name: 'Sam får följa med',
      healthAccessibility: 'ENDAST LOKALT HEMLIGT',
    }
    const profileExportChoices = {
      ...createDefaultProfileExportChoices(),
      healthAccessibility: false,
    }

    const prompt = buildTestPackage({
      includeBase: false,
      includeProfile: true,
      base: createDefaultBase(),
      profile,
      profileExportChoices,
      skill: null,
      scenario: 'Hjälp mig planera veckan.',
      activeAdjustments: [],
    })

    expect(prompt).toContain('Sam får följa med')
    expect(prompt).not.toContain('ENDAST LOKALT HEMLIGT')
    expect(prompt).toContain('# MIN KONTEXT')
  })
})
