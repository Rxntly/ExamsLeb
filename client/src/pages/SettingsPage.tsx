import { EyeOff } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { useAuth } from '../auth/AuthContext'
import { useToast } from '../components/overlay'
import { Button, Field, InlineError, Input, Select, Switch, Textarea } from '../components/ui'
import { api, ApiError } from '../lib/api'
import { useUniversities } from '../lib/catalog'
import { useAsync, useTitle } from '../lib/hooks'
import type { Major, User } from '../lib/types'
import { t } from '../lib/i18n'

function ProfileForm({ user }: { user: User }) {
  const { setUser } = useAuth()
  const toast = useToast()
  const unis = useUniversities()
  const [f, setF] = useState({
    fullName: user.fullName, username: user.username, bio: user.bio ?? '',
    universityId: user.universityId ? String(user.universityId) : '', majorId: user.majorId ? String(user.majorId) : '',
    graduationYear: user.graduationYear ? String(user.graduationYear) : '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError>()
  const majors = useAsync((s) => (f.universityId ? api<Major[]>(`/api/universities/${f.universityId}/majors`, { signal: s }) : Promise.resolve([])), [f.universityId])
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((v) => ({ ...v, [k]: e.target.value, ...(k === 'universityId' ? { majorId: '' } : {}) }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      const updated = await api<User>('/api/profile/me', {
        method: 'PUT',
        body: {
          fullName: f.fullName.trim(), username: f.username.trim(), bio: f.bio.trim() || null,
          universityId: f.universityId ? Number(f.universityId) : null, majorId: f.majorId ? Number(f.majorId) : null,
          graduationYear: f.graduationYear ? Number(f.graduationYear) : null,
        },
      })
      setUser(updated)
      toast.success(t("Profile updated."))
    } catch (err) {
      setError(err as ApiError)
    } finally {
      setBusy(false)
    }
  }
  const fe = error?.fieldErrors ?? {}

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={t("Full name")} error={fe.fullName}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.fullName} required value={f.fullName} onChange={set('fullName')} />}</Field>
        <Field label={t("Username")} error={fe.username}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.username} required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]+" value={f.username} onChange={set('username')} />}</Field>
      </div>
      <Field label={t("University")} optional>
        {(id) => (
          <Select id={id} value={f.universityId} onChange={set('universityId')}>
            <option value="">{t("Not specified")}</option>
            {unis.data?.map((u) => <option key={u.id} value={u.id}>{u.shortName} — {u.name}</option>)}
          </Select>
        )}
      </Field>
      <div className="grid gap-6 sm:grid-cols-[1fr_10rem]">
        <Field label={t("Major")} optional>
          {(id) => (
            <Select id={id} value={f.majorId} disabled={!f.universityId} onChange={set('majorId')}>
              <option value="">{f.universityId ? t("Not specified") : t("Pick a university first")}</option>
              {majors.data?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label={t("Graduation year")} optional error={fe.graduationYear}>{(id) => <Input id={id} type="number" min={1990} max={2045} value={f.graduationYear} onChange={set('graduationYear')} invalid={!!fe.graduationYear} />}</Field>
      </div>
      <Field label={t("Bio")} optional error={fe.bio} hint={`${f.bio.length}/500`}>{(id) => <Textarea id={id} rows={3} maxLength={500} value={f.bio} onChange={set('bio')} />}</Field>
      {error && !Object.keys(fe).length && <InlineError>{error.message}</InlineError>}
      <Button type="submit" loading={busy}>{t("Save profile")}</Button>
    </form>
  )
}

function PrivacySection({ user }: { user: User }) {
  const { setUser } = useAuth()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const toggle = async (v: boolean) => {
    setBusy(true)
    try {
      setUser(await api<User>('/api/profile/me/privacy', { method: 'PUT', body: { isProfilePrivate: v } }))
      toast.success(v ? t("Privacy Mode is on. You now appear as Anonymous.") : t("Privacy Mode is off. Your name is visible again."))
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : t("Could not change privacy mode."))
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="flex items-start justify-between gap-6">
      <div>
        <p className="flex items-center gap-2 font-semibold text-ink-900"><EyeOff className="size-4 text-accent-600" aria-hidden />{t("Privacy Mode")}</p>
        <p className="mt-2 max-w-xl text-sm text-ink-600">
          {t("When on, your name, university, bio and profile are hidden across the site, you're removed from the community directory, and")}
          <strong> {t("every past and future upload shows “Anonymous”")}</strong> {t("as the uploader. Switch it off any time to be credited again.")}
        </p>
      </div>
      <Switch checked={user.isProfilePrivate} onChange={toggle} disabled={busy} label={t("Privacy Mode")} />
    </div>
  )
}

function PasswordForm() {
  const toast = useToast()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError>()
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      await api('/api/profile/me/password', { method: 'PUT', body: { currentPassword: current, newPassword: next } })
      toast.success(t("Password changed."))
      setCurrent('')
      setNext('')
    } catch (err) {
      setError(err as ApiError)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={t("Current password")}>{(id) => <Input id={id} type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />}</Field>
        <Field label={t("New password")} error={error?.fieldErrors.newPassword} hint={t("At least 8 characters, with a letter and a digit")}>
          {(id, d) => <Input id={id} aria-describedby={d} type="password" autoComplete="new-password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} invalid={!!error?.fieldErrors.newPassword} />}
        </Field>
      </div>
      {error && !error.fieldErrors.newPassword && <InlineError>{error.message}</InlineError>}
      <Button type="submit" variant="secondary" loading={busy}>{t("Change password")}</Button>
    </form>
  )
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 border-t border-ink-200 py-10 lg:grid-cols-[14rem_1fr]">
      <h2 id={id} className="text-lg font-semibold">{title}</h2>
      <div>{children}</div>
    </section>
  )
}

export default function SettingsPage() {
  useTitle(t("Settings"))
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="container-page max-w-4xl py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">{t("Settings")}</h1>
      <p className="mt-2 text-ink-500">{t("Signed in as {email}", { email: user.email })}</p>
      <div className="mt-8">
        <Section id="h-profile" title={t("Profile")}><ProfileForm user={user} /></Section>
        <Section id="h-privacy" title={t("Privacy")}><PrivacySection user={user} /></Section>
        <Section id="h-password" title={t("Password")}><PasswordForm /></Section>
      </div>
    </div>
  )
}
