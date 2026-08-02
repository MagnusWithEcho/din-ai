import { createDefaultBase } from '../data/defaults'
import type { BaseChoiceField, BasePreferences } from '../types'

type BaseTextField = Exclude<keyof BasePreferences, BaseChoiceField | 'updatedAt'>

const choiceFields = [
  'responseLength',
  'tone',
  'structure',
  'stressResponse',
  'challenge',
  'accuracyPriority',
  'uncertainty',
] as const satisfies readonly BaseChoiceField[]

const textFields = [
  'dislikes',
  'neverAssume',
  'capacity',
  'customDocument',
] as const satisfies readonly BaseTextField[]

const defaultBase = createDefaultBase()

export function hasCustomBaseData(base: BasePreferences): boolean {
  return choiceFields.some((field) => base[field] !== defaultBase[field])
    || textFields.some((field) => base[field].trim() !== defaultBase[field].trim())
}
