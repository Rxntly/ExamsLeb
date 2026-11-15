import { Lock, ShieldAlert } from 'lucide-react'
import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { ButtonLink, EmptyState, Spinner } from './ui'
import { t } from '../lib/i18n'

function Centered({ children }: { children: ReactNode }) {
  return <div className="container-page flex min-h-[50vh] items-center justify-center">{children}</div>
}

export function RequireAuth({ children, reason }: { children: ReactNode; reason?: string }) {
  const { user, initializing } = useAuth()
  const location = useLocation()
  if (initializing) return <Centered><Spinner label={t("Checking your session")} /></Centered>
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search)
    return (
      <div className="container-page"><EmptyState
        icon={Lock}
        title={t("Sign in to continue")}
        className="min-h-[50vh] justify-center"
        action={
          <div className="flex gap-3">
            <ButtonLink to={`/login?next=${next}`}>{t("Log in")}</ButtonLink>
            <ButtonLink to={`/register?next=${next}`} variant="secondary">{t("Create account")}</ButtonLink>
          </div>
        }
      >
        {reason ?? t("You need an account to view this page. Sign-up is instant — no email verification.")}
      </EmptyState></div>
    )
  }
  return <>{children}</>
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, isAdmin, initializing } = useAuth()
  if (initializing) return <Centered><Spinner label={t("Checking your session")} /></Centered>
  if (!user) return <RequireAuth reason="Sign in with an administrator account to open the admin panel.">{null}</RequireAuth>
  if (!isAdmin) {
    return (
      <div className="container-page"><EmptyState icon={ShieldAlert} title={t("Administrators only")} className="min-h-[50vh] justify-center" action={<ButtonLink to="/" variant="secondary">{t("Back to home")}</ButtonLink>}>
        {t("Your account doesn't have permission to open the admin panel.")}
      </EmptyState></div>
    )
  }
  return <>{children}</>
}
