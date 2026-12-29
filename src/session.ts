import { useState, type SetStateAction } from 'react'
import { localFiles } from './routes'

// Content stays in memory on the website. A local multi-file build needs to
// carry it between documents, using only the current tab's session storage.
const memory = new Map<string, unknown>()
export function readItem<T>(name: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  if (memory.has(name)) return memory.get(name) as T
  if (localFiles) {
    try {
      const value = sessionStorage.getItem('valley:' + name)
      if (value !== null) return JSON.parse(value)
    } catch {
      /* A private window may deny storage. */
    }
  }
  return fallback
}
export function writeItem<T>(name: string, value: T) {
  if (typeof window === 'undefined') return
  memory.set(name, value)
  if (localFiles) {
    try {
      sessionStorage.setItem('valley:' + name, JSON.stringify(value))
    } catch {
      /* Memory-only. */
    }
  }
}
export function useItem<T>(name: string, initial: T) {
  const [value, setValue] = useState<T>(() => readItem(name, initial))
  function update(action: SetStateAction<T>) {
    const next = typeof action === 'function' ? (action as (value: T) => T)(value) : action
    writeItem(name, next)
    setValue(next)
  }
  return [value, update] as const
}
