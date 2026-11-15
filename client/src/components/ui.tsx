import { AlertTriangle, ChevronLeft, ChevronRight, Loader2, RotateCw, type LucideIcon } from 'lucide-react'
import { forwardRef, useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import type { ApiError } from '../lib/api'
import { examLabel, initials } from '../lib/format'
import { t } from '../lib/i18n'

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/* ---------- Buttons ---------- */

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra?: string): string {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap transition duration-150 active:scale-[0.97] active:duration-75 disabled:pointer-events-none disabled:opacity-50'
  const sizes: Record<Size, string> = {
    sm: 'h-8 px-3 text-sm',
    md: 'h-10 px-4 text-sm',
    lg: 'h-12 px-6 text-base',
  }
  const variants: Record<Variant, string> = {
    primary: 'bg-accent-600 text-white shadow-[0_1px_0_rgb(255_255_255/0.18)_inset,0_1px_2px_rgb(31_44_102/0.4)] hover:bg-accent-700',
    secondary: 'border border-ink-300 bg-white text-ink-900 hover:border-ink-400 hover:bg-ink-50',
    ghost: 'text-accent-700 hover:bg-accent-50',
    danger: 'bg-danger-600 text-white hover:bg-red-800',
  }
  return cx(base, sizes[size], variants[variant], extra)
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  icon?: LucideIcon
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, loading, icon: Icon, children, className, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} disabled={disabled || loading} className={buttonClass(variant, size, className)} {...rest}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : Icon ? <Icon className="size-4" aria-hidden /> : null}
      {children}
    </button>
  )
})

export function ButtonLink({
  variant,
  size,
  icon: Icon,
  className,
  children,
  ...rest
}: LinkProps & { variant?: Variant; size?: Size; icon?: LucideIcon }) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {Icon && <Icon className="size-4" aria-hidden />}
      {children}
    </Link>
  )
}

/* ---------- Form controls ---------- */

export const controlClass =
  'block w-full rounded-lg border border-ink-300 bg-white px-3 text-sm text-ink-900 placeholder:text-ink-400 transition focus:border-accent-600 focus:outline-none focus:ring-2 focus:ring-accent-600/20 disabled:bg-ink-50 disabled:text-ink-400 aria-[invalid=true]:border-danger-600 aria-[invalid=true]:ring-danger-50'

export function Field({
  label,
  error,
  hint,
  optional,
  children,
  className,
}: {
  label: string
  error?: string
  hint?: string
  optional?: boolean
  children: (id: string, describedBy: string | undefined) => ReactNode
  className?: string
}) {
  const id = useId()
  const descId = error || hint ? `${id}-desc` : undefined
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-sm font-semibold text-ink-900">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-ink-400">{t("Optional")}</span>}
      </label>
      {children(id, descId)}
      {(error || hint) && (
        <p id={descId} role={error ? 'alert' : undefined} className={cx('mt-2 text-xs', error ? "text-danger-600" : "text-ink-500")}>
          {error ?? hint}
        </p>
      )}
    </div>
  )
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function Input(
  { className, invalid, ...rest },
  ref,
) {
  return <input ref={ref} aria-invalid={invalid || undefined} className={cx(controlClass, 'h-11', className)} {...rest} />
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(function Textarea(
  { className, invalid, ...rest },
  ref,
) {
  return <textarea ref={ref} aria-invalid={invalid || undefined} className={cx(controlClass, 'py-2', className)} {...rest} />
})

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(function Select(
  { className, invalid, children, ...rest },
  ref,
) {
  return (
    <select ref={ref} aria-invalid={invalid || undefined} className={cx(controlClass, 'h-11 pe-8', className)} {...rest}>
      {children}
    </select>
  )
})

export function Switch({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean
  onChange: (v: boolean) => void
  label: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 disabled:opacity-50',
        checked ? "bg-accent-600" : "bg-ink-300",
      )}
    >
      <span className={cx('inline-block size-5 rounded-full bg-white shadow transition-transform duration-200', checked ? "translate-x-5.5 rtl:-translate-x-5.5" : "translate-x-0.5 rtl:-translate-x-0.5")} />
    </button>
  )
}

/* ---------- Display ---------- */

export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'accent' | 'dark' | 'danger' | 'sky' | 'mist' | 'slate'; className?: string }) {
  const tones = {
    neutral: 'border border-ink-200 bg-ink-50 text-ink-600',
    accent: 'bg-accent-50 text-accent-700',
    dark: 'bg-ink-900 text-white',
    danger: 'bg-danger-50 text-danger-600',
    sky: 'bg-sky-50 text-sky-700',
    mist: 'bg-mist-100 text-mist-700',
    slate: 'bg-slate-50 text-slate-700',
  }
  return <span className={cx('inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold', tones[tone], className)}>{children}</span>
}

const EXAM_TONE: Record<string, 'accent' | 'sky' | 'mist' | 'slate' | 'neutral'> = {
  Exam1: 'accent', Exam2: 'accent', Exam3: 'accent',
  Midterm: 'sky', Final: 'sky',
  Quiz: 'mist', Lab: 'mist',
  Notes: 'slate', Syllabus: 'slate',
}

export function ExamBadge({ type }: { type: string }) {
  return <Badge tone={EXAM_TONE[type] ?? 'neutral'}>{examLabel(type)}</Badge>
}

const AVATAR_TONES = [
  "bg-accent-100 text-accent-700",
  "bg-sky-100 text-sky-700",
  "bg-mist-100 text-mist-700",
  "bg-slate-100 text-slate-700",
]

function toneFor(name: string): string {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return AVATAR_TONES[h % AVATAR_TONES.length]
}

export function Avatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'size-8 text-xs', md: 'size-10 text-sm', lg: 'size-16 text-xl' }
  return (
    <span className={cx('inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold', toneFor(name), sizes[size])} aria-hidden>
      {initials(name)}
    </span>
  )
}

const UNI_TONES = ["bg-accent-600 text-white", "bg-sky-500 text-ink-900", "bg-mist-400 text-ink-900", "bg-navy-800 text-white", "bg-slate-500 text-ink-900"]

/** University code chip: a stable colour per university so it is recognisable across pages. */
export function UniBadge({ code, className }: { code: string; className?: string }) {
  let h = 0
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return <span className={cx('inline-flex items-center justify-center rounded-md px-2 py-1 text-xs font-bold tracking-wide', UNI_TONES[h % UNI_TONES.length], className)}>{code}</span>
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx('skeleton', className)} aria-hidden />
}

export function Spinner({ label = t("Loading") }: { label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-sm text-ink-500">
      <Loader2 className="size-4 animate-spin" aria-hidden />
      {label}
    </span>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  children,
  action,
  className,
}: {
  icon: LucideIcon
  title: string
  children?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('animate-fade-in flex flex-col items-start px-0 py-12', className)}>
      <Icon className="mb-4 size-6 text-ink-400" aria-hidden />
      <h3 className="text-lg font-semibold">{title}</h3>
      {children && <p className="mt-2 max-w-md text-sm text-ink-500">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function ErrorState({ error, onRetry, className }: { error: ApiError | Error; onRetry?: () => void; className?: string }) {
  return (
    <div role="alert" className={cx('animate-fade-in flex flex-col items-start px-0 py-12', className)}>
      <AlertTriangle className="mb-4 size-6 text-danger-600" aria-hidden />
      <h3 className="text-lg font-semibold">{t("Something went wrong")}</h3>
      <p className="mt-2 max-w-md text-sm text-ink-500">{error.message}</p>
      {onRetry && (
        <Button variant="secondary" icon={RotateCw} className="mt-6" onClick={onRetry}>
          {t("Try again")}
        </Button>
      )}
    </div>
  )
}

export function InlineError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="flex items-start gap-2 rounded-lg border border-danger-600/30 bg-danger-50 px-3 py-2 text-sm text-danger-600">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  )
}

export function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null
  return (
    <nav aria-label={t("Pagination")} className="mt-8 flex items-center justify-between gap-4 border-t border-ink-200 pt-4">
      <Button variant="ghost" size="sm" icon={ChevronLeft} className="rtl:[&>svg]:rotate-180" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        {t("Previous")}
      </Button>
      <span className="text-sm text-ink-500">
        {t("Page")} <strong className="text-ink-800">{page}</strong> {t("of")} {totalPages}
      </span>
      <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        {t("Next")} <ChevronRight className="size-4 rtl:rotate-180" aria-hidden />
      </Button>
    </nav>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink-200 pb-6">
      <div>
        <h1 className="text-3xl leading-[1.05] font-semibold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 max-w-2xl text-ink-500">{subtitle}</p>}
      </div>
      {actions}
    </div>
  )
}

export function Breadcrumbs({ items }: { items: Array<{ label: string; to?: string }> }) {
  return (
    <nav aria-label={t("Breadcrumb")} className="flex flex-wrap items-center gap-2 text-sm text-ink-500">
      {items.map((it, i) => (
        <span key={i} className="flex items-center gap-2">
          {i > 0 && <ChevronRight className="size-3.5 text-ink-300 rtl:rotate-180" aria-hidden />}
          {it.to ? (
            <Link to={it.to} className="hover:text-accent-600 hover:underline">
              {it.label}
            </Link>
          ) : (
            <span className="text-ink-800">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}

export function ListSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-ink-200" aria-busy="true" aria-label={t("Loading")}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 py-4">
          <Skeleton className="h-6 w-16" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
          <Skeleton className="hidden h-8 w-20 sm:block" />
        </div>
      ))}
    </div>
  )
}
