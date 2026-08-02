import { describe, expect, it } from 'vitest'
import { createDefaultBase } from '../data/defaults'
import type { BasePreferences } from '../types'
import { hasCustomBaseData } from './baseData'

const customFieldCases: Array<{ field: string; patch: Partial<BasePreferences> }> = [
  { field: 'responseLength', patch: { responseLength: 'kort' } },
  { field: 'tone', patch: { tone: 'direkt' } },
  { field: 'structure', patch: { structure: 'översikt' } },
  { field: 'stressResponse', patch: { stressResponse: 'fråga' } },
  { field: 'challenge', patch: { challenge: 'tydligt' } },
  { field: 'dislikes', patch: { dislikes: 'Undvik långa inledningar.' } },
  { field: 'accuracyPriority', patch: { accuracyPriority: 'balans' } },
  { field: 'uncertainty', patch: { uncertainty: 'fråga' } },
  { field: 'neverAssume', patch: { neverAssume: 'Anta inte min ork.' } },
  { field: 'capacity', patch: { capacity: 'Förstå myndighetsbrev.' } },
  { field: 'customDocument', patch: { customDocument: '# Eget grundläge' } },
]

describe('hasCustomBaseData', () => {
  it('betraktar rena standardvärden som oanpassade', () => {
    expect(hasCustomBaseData(createDefaultBase())).toBe(false)
  })

  it.each(customFieldCases)('upptäcker en ändring i $field', ({ patch }) => {
    expect(hasCustomBaseData({ ...createDefaultBase(), ...patch })).toBe(true)
  })

  it('ignorerar updatedAt eftersom det inte är användarinnehåll', () => {
    expect(hasCustomBaseData({ ...createDefaultBase(), updatedAt: '2099-01-01T00:00:00.000Z' })).toBe(false)
  })

  it.each(['dislikes', 'neverAssume', 'capacity', 'customDocument'] as const)('ignorerar enbart blanksteg i %s', (field) => {
    expect(hasCustomBaseData({ ...createDefaultBase(), [field]: ' \n\t ' })).toBe(false)
  })
})
