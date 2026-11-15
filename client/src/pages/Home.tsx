import { ArrowRight, BookOpen, Check, Clock, Trophy, Upload } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { DocumentRow } from '../components/DocumentRow'
import { SearchBox } from '../components/SearchBox'
import { Avatar, ButtonLink, cx, ErrorState, ListSkeleton, Skeleton } from '../components/ui'
import { api } from '../lib/api'
import { useUniversities } from '../lib/catalog'
import { formatNumber } from '../lib/format'
import { useAsync, useTitle } from '../lib/hooks'
import type { Course, DocumentSummary, Paged, Stats, TopContributor } from '../lib/types'

/* ---------- Hero ---------- */

/** Decorative modular composition: Swiss blocks with one exam sheet on top. */
function HeroArt() {
  const pop = (i: number) => ({ '--i': i, transformBox: 'fill-box' as const, transformOrigin: 'center' })
  return (
    <svg viewBox="0 0 480 440" className="h-auto w-full max-w-md" aria-hidden>
      <defs>
        <filter id="sheet-shadow" x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#052019" floodOpacity="0.35" />
        </filter>
      </defs>
      <g className="settle" style={pop(0)}><rect x="0" y="30" width="210" height="210" rx="6" fill="#3b5bdb" /></g>
      <g className="settle" style={pop(1)}><path d="M210 240V30a210 210 0 0 1 210 210Z" fill="#f5b82e" /></g>
      <g className="settle" style={pop(2)}><rect x="40" y="240" width="170" height="170" rx="6" fill="#7a4de0" /></g>
      <g className="settle" style={pop(3)}><circle cx="325" cy="335" r="95" fill="#1a8068" /></g>
      <g className="settle" style={pop(4)}><rect x="420" y="60" width="60" height="180" rx="6" fill="#f1ebff" /></g>
      <g className="settle" style={{ ...pop(5), transform: 'rotate(-4deg)' }} filter="url(#sheet-shadow)">
        <rect x="120" y="100" width="250" height="310" rx="8" fill="#fff" />
        <rect x="144" y="126" width="74" height="22" rx="3" fill="#eceef0" />
        <text x="152" y="142" fontFamily="Geist Mono Variable, monospace" fontSize="12" fontWeight="500" fill="#3d454d">CSC 201</text>
        <rect x="290" y="126" width="56" height="22" rx="3" fill="#d3dcff" />
        <text x="299" y="141" fontFamily="Hanken Grotesk Variable, sans-serif" fontSize="11" fontWeight="700" fill="#213699">Final</text>
        <rect x="144" y="170" width="190" height="12" rx="2" fill="#101418" />
        <rect x="144" y="192" width="130" height="12" rx="2" fill="#101418" />
        {[228, 246, 264, 282, 300].map((y, i) => <rect key={y} x="144" y={y} width={i === 4 ? 110 : 202} height="6" rx="3" fill="#dfe3e7" />)}
        <rect x="144" y="326" width="202" height="1" fill="#dfe3e7" />
        <rect x="144" y="344" width="56" height="40" rx="3" fill="#e6f2ee" />
        <rect x="208" y="344" width="56" height="40" rx="3" fill="#ffe9a8" />
        <rect x="272" y="344" width="56" height="40" rx="3" fill="#e0d3ff" />
      </g>
    </svg>
  )
}

function Hero() {
  const { data, error } = useAsync((signal) => api<Stats>('/api/stats', { signal }), [])
  const items = [
    { label: 'Universities', value: data?.universities },
    { label: 'Courses', value: data?.courses },
    { label: 'Documents', value: data?.documents },
    { label: 'Contributors', value: data?.contributors },
  ]
  return (
    <section className="relative overflow-hidden bg-forest-800 text-white">
      <div className="container-page grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-8 lg:py-20">
        <div className="lg:col-span-7">
          <h1 className="text-5xl leading-[1] font-semibold !text-white sm:text-6xl lg:text-7xl">
            Find your course&rsquo;s <span className="text-amber-400">exams.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-forest-100">Past exams from Lebanese universities. Browse by campus, preview before you download, and upload your own in under a minute.</p>
          <div className="mt-8 max-w-2xl"><SearchBox /></div>
          <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-6 border-t border-white/15 pt-6 sm:grid-cols-4" aria-label="Platform statistics">
            {items.map((s) => (
              <div key={s.label}>
                <dd className="text-3xl font-semibold text-white">
                  {data ? formatNumber(s.value ?? 0) : error ? '—' : <Skeleton className="h-8 w-14 !bg-white/10" />}
                </dd>
                <dt className="mt-1 text-sm text-forest-100">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex justify-center lg:col-span-5 lg:justify-end">
          <HeroArt />
        </div>
      </div>
    </section>
  )
}

/* ---------- Universities ---------- */

const TILE_TONES = [
  { bg: 'bg-accent-600', text: 'text-white', sub: 'text-white/80', rule: 'border-white/25', glow: 'bg-white/10' },
  { bg: 'bg-cobalt-600', text: 'text-white', sub: 'text-white/80', rule: 'border-white/25', glow: 'bg-white/10' },
  { bg: 'bg-amber-400', text: 'text-ink-900', sub: 'text-ink-900/75', rule: 'border-ink-900/20', glow: 'bg-white/35' },
  { bg: 'bg-violet-600', text: 'text-white', sub: 'text-white/80', rule: 'border-white/25', glow: 'bg-white/10' },
  { bg: 'bg-forest-800', text: 'text-white', sub: 'text-white/80', rule: 'border-white/25', glow: 'bg-white/10' },
]

function TopUniversities() {
  const { data, error, loading, reload } = useUniversities()
  const sorted = data ? [...data].sort((a, b) => b.documentCount - a.documentCount || a.name.localeCompare(b.name)) : []
  const top = sorted.slice(0, 5)
  const rest = Math.max(0, sorted.length - top.length)
  return (
    <section className="container-page py-14 lg:py-20" aria-labelledby="unis-h">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="unis-h" className="text-3xl font-semibold sm:text-4xl">Most contributed universities</h2>
          <p className="mt-2 max-w-xl text-ink-600">The five campuses with the most uploads. Every other university is in the directory.</p>
        </div>
        <ButtonLink to="/universities" variant="secondary" size="lg">Open directory <ArrowRight className="size-4 rtl:rotate-180" aria-hidden /></ButtonLink>
      </div>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-7">
          {loading && !data
            ? Array.from({ length: 6 }, (_, i) => <li key={i} className="sheet h-56 p-5"><Skeleton className="h-8 w-16" /><Skeleton className="mt-4 h-4 w-3/4" /></li>)
            : (
              <>
                {top.map((u, i) => {
                  const t = TILE_TONES[i]
                  return (
                    <li key={u.id} className={cx('settle', i === 0 && 'sm:col-span-2 lg:col-span-2')} style={{ '--i': i } as React.CSSProperties}>
                      <Link to={`/universities/${u.slug}`} className={cx('lift group relative flex h-full min-h-56 flex-col justify-between overflow-hidden rounded-xl p-5', t.bg, t.text)}>
                        <span className={cx('pointer-events-none absolute -end-10 -top-10 size-36 rounded-full', t.glow)} aria-hidden />
                        <span className="relative">
                          <span className={cx('text-xs font-semibold tracking-[0.04em] uppercase', t.sub)}>#{i + 1} by uploads</span>
                          <span className="mt-2 block text-4xl leading-none font-semibold tracking-tight">{u.shortName}</span>
                          <span className={cx('mt-3 line-clamp-2 block text-sm', t.sub)}>{u.name}</span>
                        </span>
                        <span className={cx('relative flex items-end justify-between gap-3 border-t pt-4', t.rule)}>
                          <span>
                            <span className="block text-3xl font-semibold">{formatNumber(u.documentCount)}</span>
                            <span className={cx('block text-xs', t.sub)}>{u.documentCount === 1 ? 'upload' : 'uploads'}</span>
                          </span>
                          <ArrowRight className="size-5 transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" aria-hidden />
                        </span>
                      </Link>
                    </li>
                  )
                })}
                <li className="settle" style={{ '--i': 5 } as React.CSSProperties}>
                  <Link to="/universities" className="lift sheet group flex h-full min-h-56 flex-col justify-between border-dashed !border-ink-300 p-5">
                    <span className="text-sm font-semibold text-accent-700">Directory</span>
                    <span>
                      <span className="block text-4xl leading-none font-semibold">{rest > 0 ? `+${rest}` : 'All'}</span>
                      <span className="mt-2 block text-sm text-ink-600">{rest > 0 ? 'more universities, with their majors and courses.' : 'universities, with their majors and courses.'}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent-700">Open directory <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" aria-hidden /></span>
                  </Link>
                </li>
              </>
            )}
        </ul>
      )}
    </section>
  )
}

/* ---------- How it works ---------- */

function HowItWorks() {
  const steps = [
    { n: '1', t: 'Find the course', d: 'Search a code or walk university, major, course. Filter by exam type, semester, year and professor.', tile: 'bg-accent-600 text-white', wash: 'bg-accent-50' },
    { n: '2', t: 'Preview, then download', d: 'Open PDFs and images in the browser first, so you only download what you need.', tile: 'bg-amber-400 text-ink-900', wash: 'bg-amber-50' },
    { n: '3', t: 'Give one back', d: 'Upload your own in under a minute. Uploads go live at once; stay anonymous if you prefer.', tile: 'bg-cobalt-600 text-white', wash: 'bg-cobalt-50' },
  ]
  return (
    <section className="container-page" aria-label="How it works">
      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((s) => (
          <li key={s.n} className={cx('flex gap-5 rounded-xl p-6', s.wash)}>
            <span className={cx('inline-flex size-12 shrink-0 items-center justify-center rounded-lg font-mono text-xl font-medium', s.tile)}>{s.n}</span>
            <div>
              <h3 className="text-lg font-semibold">{s.t}</h3>
              <p className="mt-1 text-sm text-ink-600">{s.d}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/* ---------- Activity panels ---------- */

function Panel({ icon: Icon, chip, title, action, children, className }: { icon: typeof Clock; chip: string; title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('sheet flex min-w-0 flex-col overflow-hidden', className)} aria-label={title}>
      <header className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-4">
        <h2 className="flex items-center gap-3 text-lg font-semibold">
          <span className={cx('inline-flex size-8 items-center justify-center rounded-lg', chip)}><Icon className="size-4" aria-hidden /></span>
          {title}
        </h2>
        {action}
      </header>
      {children}
    </section>
  )
}

function RecentUploads() {
  const { data, error, loading, reload } = useAsync((signal) => api<Paged<DocumentSummary>>('/api/documents', { query: { pageSize: 8 }, signal }), [])
  const count = data?.items.length ?? 0
  return (
    <Panel icon={Clock} chip="bg-accent-50 text-accent-700" title="Recent uploads" className="lg:col-span-7"
      action={<Link to="/search" className="text-sm font-semibold text-accent-700 hover:underline">Browse all</Link>}>
      {error ? (
        <div className="px-5"><ErrorState error={error} onRetry={reload} /></div>
      ) : loading && !data ? (
        <div className="px-5"><ListSkeleton rows={6} /></div>
      ) : (
        <div className="divide-y divide-ink-200">
          {data?.items.map((d) => <DocumentRow key={d.id} doc={d} />)}
        </div>
      )}
      {!loading && !error && count < 8 && (
        <div className="flex flex-1 flex-col justify-between gap-8 border-t border-ink-200 bg-amber-50 p-6 sm:p-8">
          <div className="flex flex-col items-start gap-5">
            <ul className="w-full space-y-2" aria-hidden>
              {Array.from({ length: Math.min(3, 8 - count) }, (_, i) => (
                <li key={i} className="flex items-center gap-3 rounded-lg border border-dashed border-amber-500/50 bg-white/60 px-4 py-3">
                  <span className="rounded-sm border border-ink-200 bg-white px-1.5 py-0.5 font-mono text-[0.8125rem] text-ink-500">CODE {100 + i}</span>
                  <span className="h-2.5 flex-1 rounded-full bg-ink-200/70" />
                  <span className="rounded-md bg-white px-2 py-0.5 text-xs font-semibold text-ink-500">Your exam</span>
                </li>
              ))}
            </ul>
            <div>
              <h3 className="text-2xl font-semibold">{count === 0 ? 'Be the first to upload an exam.' : 'This list grows with every upload.'}</h3>
              <p className="mt-2 max-w-md text-ink-700">Passed the exam? Share it in under a minute so the next student finds it.</p>
            </div>
            <ButtonLink to="/upload" icon={Upload} size="lg">Upload material</ButtonLink>
          </div>
          <ul className="grid gap-3 border-t border-amber-500/30 pt-6 text-sm text-ink-800 sm:grid-cols-3">
            {['Live instantly, no approval queue', 'Stay anonymous if you prefer', 'PDFs and images up to 25 MB'].map((t) => (
              <li key={t} className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-accent-600 text-white"><Check className="size-3" aria-hidden /></span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Panel>
  )
}

function TopContributors() {
  const { data, error, loading, reload } = useAsync((signal) => api<TopContributor[]>('/api/users/top', { query: { take: 5 }, signal }), [])
  return (
    <Panel icon={Trophy} chip="bg-amber-100 text-amber-700" title="Top contributors" className="flex-1">
      {error ? (
        <div className="px-5"><ErrorState error={error} onRetry={reload} /></div>
      ) : loading && !data ? (
        <div className="px-5"><ListSkeleton rows={4} /></div>
      ) : data && data.length === 0 ? (
        <div className="flex flex-1 flex-col">
          <ol className="divide-y divide-ink-200">
            {[1, 2, 3].map((n) => (
              <li key={n} className="flex items-center gap-3 px-5 py-3">
                <span className={cx('inline-flex size-6 items-center justify-center rounded-sm font-mono text-xs font-medium', n === 1 ? 'bg-amber-400 text-ink-900' : 'bg-ink-100 text-ink-600')}>{n}</span>
                <span className="size-8 rounded-full border border-dashed border-ink-300" aria-hidden />
                <span className="text-sm text-ink-500">{n === 1 ? 'Your name could be here' : 'Open spot'}</span>
              </li>
            ))}
          </ol>
          <p className="mt-auto border-t border-ink-200 bg-amber-50 px-5 py-4 text-sm text-ink-700">The leaderboard fills up as students upload.</p>
        </div>
      ) : (
        <ol className="divide-y divide-ink-200">
          {data?.map((c, i) => {
            const body = (
              <>
                <span className={cx('inline-flex size-6 items-center justify-center rounded-sm font-mono text-xs font-medium', i === 0 ? 'bg-amber-400 text-ink-900' : 'bg-ink-100 text-ink-600')}>{i + 1}</span>
                <Avatar name={c.username ? c.displayName : '?'} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink-900">{c.displayName}</span>
                  <span className="block truncate text-xs text-ink-500">{c.universityShortName ?? (c.username ? 'Student' : 'Profile is private')}</span>
                </span>
                <span className="text-sm font-semibold text-ink-800">{c.uploadCount}</span>
              </>
            )
            return (
              <li key={i}>
                {c.username ? (
                  <Link to={`/users/${c.username}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-accent-50">{body}</Link>
                ) : (
                  <div className="flex items-center gap-3 px-5 py-3">{body}</div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </Panel>
  )
}

function PopularCourses() {
  const { data, error, loading, reload } = useAsync((signal) => api<Course[]>('/api/courses', { query: { take: 6, sort: 'popular' }, signal }), [])
  const max = Math.max(1, ...(data?.map((c) => c.documentCount) ?? [1]))
  return (
    <Panel icon={BookOpen} chip="bg-cobalt-50 text-cobalt-700" title="Popular courses" className="flex-1">
      {error ? (
        <div className="px-5"><ErrorState error={error} onRetry={reload} /></div>
      ) : loading && !data ? (
        <div className="px-5"><ListSkeleton rows={4} /></div>
      ) : (
        <ul className="divide-y divide-ink-200">
          {data?.map((c) => (
            <li key={c.id}>
              <Link to={`/courses/${c.id}`} className="grid grid-cols-[auto_1fr_auto] items-center gap-3 px-5 py-3 transition-colors hover:bg-cobalt-50">
                <span className="rounded-sm border border-ink-200 bg-ink-50 px-1.5 py-0.5 font-mono text-[0.8125rem] font-medium text-ink-700">{c.code}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink-900">{c.name}</span>
                  <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-ink-100">
                    <span className="block h-full rounded-full bg-cobalt-500" style={{ width: `${Math.max(c.documentCount ? 8 : 0, (c.documentCount / max) * 100)}%` }} />
                  </span>
                </span>
                <span className="text-end text-xs text-ink-500">
                  <span className="block font-semibold text-ink-800">{c.documentCount}</span>
                  {c.universityShortName}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

export default function Home() {
  useTitle('')
  return (
    <>
      <Hero />
      <TopUniversities />
      <HowItWorks />
      <div className="container-page grid items-stretch gap-4 py-14 lg:grid-cols-12 lg:py-20">
        <RecentUploads />
        <div className="flex flex-col gap-4 lg:col-span-5">
          <TopContributors />
          <PopularCourses />
        </div>
      </div>
    </>
  )
}
