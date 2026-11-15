import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api, AUTH_EXPIRED_EVENT, tokenStore } from '../lib/api'
import type { AuthResponse, User } from '../lib/types'

export interface RegisterInput {
  fullName: string
  username: string
  email: string
  password: string
  universityId?: number
  majorId?: number
  graduationYear?: number
}

interface AuthContextValue {
  user: User | null
  /** True until the stored token (if any) has been checked. */
  initializing: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<User>
  register: (input: RegisterInput) => Promise<User>
  logout: () => Promise<void>
  setUser: (u: User) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(() => tokenStore.get() !== null)

  useEffect(() => {
    if (!tokenStore.get()) return
    api<User>('/api/profile/me')
      .then(setUser)
      .catch(() => tokenStore.clear())
      .finally(() => setInitializing(false))
  }, [])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired)
  }, [])

  const accept = useCallback((res: AuthResponse) => {
    tokenStore.set(res.token)
    setUser(res.user)
    return res.user
  }, [])

  const login = useCallback(
    async (email: string, password: string) => accept(await api<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } })),
    [accept],
  )
  const register = useCallback(
    async (input: RegisterInput) => accept(await api<AuthResponse>('/api/auth/register', { method: 'POST', body: input })),
    [accept],
  )
  const logout = useCallback(async () => {
    try { await api('/api/auth/logout', { method: 'POST' }) } catch { /* token may already be invalid */ }
    tokenStore.clear()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, initializing, isAdmin: user?.role === 'Admin', login, register, logout, setUser }),
    [user, initializing, login, register, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
