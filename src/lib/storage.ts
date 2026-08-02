import { createDefaultData } from '../data/defaults'
import type { AppData } from '../types'
import { isValidAppData, parseBackupJson } from './backup'

export const STORAGE_KEY = 'broke:egen-ai:v1'

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultData()
    const parsed = parseBackupJson(raw)
    return parsed.ok ? parsed.data : createDefaultData()
  } catch {
    return createDefaultData()
  }
}

export function saveAppData(data: AppData): boolean {
  if (!isValidAppData(data)) return false

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function clearAppData(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY)
    return localStorage.getItem(STORAGE_KEY) === null
  } catch {
    return false
  }
}

export function isAppData(value: unknown): value is AppData {
  return isValidAppData(value)
}
