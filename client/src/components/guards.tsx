import { Lock, ShieldAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ButtonLink, EmptyState, Spinner } from './ui'

function Centered({ children }: { children: ReactNode }) {
  return <div className="container-page flex min-h-[50vh] items-center justify-center">{children}</div>
}

export function RequireAuth({ children, reason }: { children: ReactNode; reason?: string }) {
  const { user, initializing } = useAuth()
  const location = useLocation()
  if (initializing) return <Centered><Spinner label="Checking your session" /></Centered>
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return (
      <div className="container-page"><EmptyState
        icon={Lock}
        title="Sign in to continue"
        className="min-h-[50vh] justify-center"
        action={
          <div className="flex gap-3">
            <ButtonLink to={`/login?next=${next}`}>Log in</ButtonLink>
            <ButtonLink to={`/register?next=${next}`} variant="secondary">Create account</ButtonLink>
          </div>
        }
      >
        {reason ?? 'You need an account to view this page. Sign-up is instant — no email verification.'}
      </EmptyState></div>
    )
  }
  return <>{children}</>
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, isAdmin, initializing } = useAuth()
  if (initializing) return <Centered><Spinner label="Checking your session" /></Centered>
  if (!user) return <RequireAuth reason="Sign in with an administrator account to open the admin panel.">{null}</RequireAuth>
  if (!isAdmin) {
    return (
      <div className="container-page"><EmptyState icon={ShieldAlert} title="Administrators only" className="min-h-[50vh] justify-center" action={<ButtonLink to="/" variant="secondary">Back to home</ButtonLink>}>
        Your account doesn&apos;t have permission to open the admin panel.
      </EmptyState></div>
    )
  }
  return <>{children}</>
}
