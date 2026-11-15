import { t } from './i18n'
const BASE = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:5241').replace(/\/$/, '')
const TOKEN_KEY = 'prexams.token'

export const apiBaseUrl = BASE

export const tokenStore = {
  get(): string | null {
    try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
  },
  set(token: string) {
    try { localStorage.setItem(TOKEN_KEY, token) } catch { /* storage unavailable */ }
  },
  clear() {
    try { localStorage.removeItem(TOKEN_KEY) } catch { /* storage unavailable */ }
  },
}

export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string>
  constructor(status: number, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export const AUTH_EXPIRED_EVENT = 'prexams:auth-expired'

type Query = Record<string, string | number | boolean | null | undefined>

function buildUrl(path: string, query?: Query): string {
  const url = new URL(BASE + path)
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v))
    }
  }
  return url.toString()
}

async function toApiError(res: Response): Promise<ApiError> {
  let message = t("Request failed ({status}).", { status: res.status })
  const fieldErrors: Record<string, string> = {}
  try {
    const body = await res.json()
    if (body?.errors && typeof body.errors === 'object') {
      for (const [key, msgs] of Object.entries(body.errors as Record<string, string[]>)) {
        const field = key.charAt(0).toLowerCase() + key.slice(1)
        fieldErrors[field] = Array.isArray(msgs) ? msgs[0] : String(msgs)
      }
      const first = Object.values(fieldErrors)[0]
      if (first) message = first
    } else if (body?.detail) {
      message = body.detail
    } else if (body?.title) {
      message = body.title
    }
  } catch {
    if (res.status === 429) message = t("Too many requests. Please wait a moment and try again.")
    else if (res.status === 413) message = t("That file is too large.")
  }
  if (res.status === 429 && message.startsWith('Request failed')) message = t("Too many requests. Please wait a moment and try again.")
  return new ApiError(res.status, message, fieldErrors)
}

interface RequestOptions {
  method?: string
  body?: unknown
  query?: Query
  signal?: AbortSignal
}

export async function api<T = void>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'

  let res: Response
  try {
    res = await fetch(buildUrl(path, opts.query), {
      method: opts.method ?? 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      signal: opts.signal,
    })
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e
    throw new ApiError(0, t("Can't reach the server at {url}. Check your connection or that the API is running.", { url: BASE }))
  }

  if (!res.ok) {
    const err = await toApiError(res)
    if (res.status === 401 && token) {
      tokenStore.clear()
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
    }
    throw err
  }
  if (res.status === 204 || res.status === 202) return undefined as T
  const text = await res.text()
  return (text ? JSON.parse(text) : undefined) as T
}

/** Multipart upload with progress (fetch cannot report upload progress). */
export function uploadForm<T>(path: string, form: FormData, onProgress?: (pct: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', buildUrl(path))
    const token = tokenStore.get()
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onerror = () => reject(new ApiError(0, t("Can't reach the server at {url}. Check your connection or that the API is running.", { url: BASE })))
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { resolve(JSON.parse(xhr.responseText) as T) } catch { reject(new ApiError(xhr.status, t("Unexpected server response."))) }
        return
      }
      let message = t("Upload failed ({status}).", { status: xhr.status })
      const fieldErrors: Record<string, string> = {}
      try {
        const body = JSON.parse(xhr.responseText)
        if (body?.errors) {
          for (const [key, msgs] of Object.entries(body.errors as Record<string, string[]>)) {
            fieldErrors[key.charAt(0).toLowerCase() + key.slice(1)] = msgs[0]
          }
          message = Object.values(fieldErrors)[0] ?? message
        } else if (body?.detail) message = body.detail
      } catch {
        if (xhr.status === 413) message = t("That file is too large.")
        if (xhr.status === 429) message = t("Too many uploads. Please wait a few minutes and try again.")
      }
      reject(new ApiError(xhr.status, message, fieldErrors))
    }
    xhr.send(form)
  })
}

export const fileUrl = {
  download: (id: number) => `${BASE}/api/documents/${id}/download`,
  preview: (id: number) => `${BASE}/api/documents/${id}/preview`,
}
