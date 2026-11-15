import { api } from './api'
import { useAsync } from './hooks'
import type { University } from './types'

let cache: Promise<University[]> | null = null

/** Universities change rarely; share one request across the app. Call `invalidateUniversities` after admin edits. */
export function getUniversities(): Promise<University[]> {
  if (!cache) {
    cache = api<University[]>('/api/universities').catch((e) => {
      cache = null
      throw e
    })
  }
  return cache
}

export function invalidateUniversities() {
  cache = null
}

export function useUniversities() {
  return useAsync(() => getUniversities(), [])
}
