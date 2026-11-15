import { CheckCircle2 } from 'lucide-react'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Logo } from '../components/Layout'
import { useToast } from '../components/overlay'
import { Button, Field, InlineError, Input, Select } from '../components/ui'
import { api, ApiError } from '../lib/api'
import { useUniversities } from '../lib/catalog'
import { useAsync, useTitle } from '../lib/hooks'
import type { Major } from '../lib/types'

function safeNext(raw: string | null): string {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/'
}

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer: ReactNode }) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-[5fr_6fr]">
      <aside className="hidden flex-col justify-between bg-ink-900 p-12 text-white lg:flex">
        <Logo light />
        <div>
          <h2 className="max-w-sm text-4xl leading-tight font-semibold text-white">Every past exam you need, from the students who sat it.</h2>
          <ul className="mt-8 space-y-4 text-ink-300">
            {['Instant sign-up, no email verification', 'Upload in under a minute, live immediately', 'Hide your name any time with Privacy Mode'].map((t) => (
              <li key={t} className="flex items-center gap-3"><CheckCircle2 className="size-5 shrink-0 text-accent-200" aria-hidden />{t}</li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-ink-400">AUB · LAU · USJ · LU · AUST and 15 more</p>
      </aside>
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-2 text-ink-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <p className="mt-8 text-center text-sm text-ink-500">{footer}</p>
        </div>
      </div>
    </div>
  )
}

export function LoginPage() {
  useTitle('Log in')
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (user) return <Navigate to={next} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not log in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to upload and manage your materials." footer={<>New here? <Link to={`/register${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-accent-600 hover:text-accent-700">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-6">
        <Field label="Email">{(id) => <Input id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}</Field>
        <Field label="Password">{(id) => <Input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}</Field>
        {error && <InlineError>{error}</InlineError>}
        <Button type="submit" size="lg" className="w-full" loading={busy}>Log in</Button>
      </form>
    </AuthShell>
  )
}

export function RegisterPage() {
  useTitle('Create account')
  const { user, register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = safeNext(params.get('next'))
  const unis = useUniversities()
  const [f, setF] = useState({ fullName: '', username: '', email: '', password: '', universityId: '', majorId: '', graduationYear: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError>()
  const majors = useAsync((s) => (f.universityId ? api<Major[]>(`/api/universities/${f.universityId}/majors`, { signal: s }) : Promise.resolve([])), [f.universityId])
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((v) => ({ ...v, [k]: e.target.value, ...(k === 'universityId' ? { majorId: '' } : {}) }))

  if (user) return <Navigate to={next} replace />

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      const u = await register({
        fullName: f.fullName.trim(),
        username: f.username.trim(),
        email: f.email.trim(),
        password: f.password,
        universityId: f.universityId ? Number(f.universityId) : undefined,
        majorId: f.majorId ? Number(f.majorId) : undefined,
        graduationYear: f.graduationYear ? Number(f.graduationYear) : undefined,
      })
      toast.success(`Welcome, ${u.fullName.split(' ')[0]}! Your account is ready.`)
      navigate(next, { replace: true })
    } catch (err) {
      setError(err as ApiError)
    } finally {
      setBusy(false)
    }
  }
  const fe = error?.fieldErrors ?? {}
  const year = new Date().getFullYear()

  return (
    <AuthShell title="Create your account" subtitle="Free and instant — you can start uploading right away." footer={<>Already registered? <Link to={`/login${next !== '/' ? `?next=${encodeURIComponent(next)}` : ''}`} className="font-semibold text-accent-600 hover:text-accent-700">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-6">
        <Field label="Full name" error={fe.fullName}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.fullName} autoComplete="name" required value={f.fullName} onChange={set('fullName')} />}</Field>
        <Field label="Username" error={fe.username} hint="Letters, numbers, “_” and “.” · 3–30 characters">
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.username} autoComplete="username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]+" value={f.username} onChange={set('username')} />}
        </Field>
        <Field label="Email" error={fe.email}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.email} type="email" autoComplete="email" required value={f.email} onChange={set('email')} />}</Field>
        <Field label="Password" error={fe.password} hint="At least 8 characters, with a letter and a digit">
          {(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.password} type="password" autoComplete="new-password" required minLength={8} value={f.password} onChange={set('password')} />}
        </Field>
        <div className="space-y-6 border-t border-ink-200 pt-6">
          <p className="text-sm text-ink-500">Optional — helps us show you relevant courses.</p>
          <Field label="University" optional>
            {(id) => (
              <Select id={id} value={f.universityId} onChange={set('universityId')}>
                <option value="">Not specified</option>
                {unis.data?.map((u) => <option key={u.id} value={u.id}>{u.shortName} — {u.name}</option>)}
              </Select>
            )}
          </Field>
          <div className="grid gap-4 sm:grid-cols-[1fr_9rem]">
            <Field label="Major" optional>
              {(id) => (
                <Select id={id} value={f.majorId} disabled={!f.universityId} onChange={set('majorId')}>
                  <option value="">{f.universityId ? 'Not specified' : 'Pick a university first'}</option>
                  {majors.data?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Graduation year" optional error={fe.graduationYear}>
              {(id) => <Input id={id} type="number" min={1990} max={2045} placeholder={String(year + 1)} value={f.graduationYear} onChange={set('graduationYear')} invalid={!!fe.graduationYear} />}
            </Field>
          </div>
        </div>
        {error && !Object.keys(fe).length && <InlineError>{error.message}</InlineError>}
        <Button type="submit" size="lg" className="w-full" loading={busy}>Create account</Button>
      </form>
    </AuthShell>
  )
}
