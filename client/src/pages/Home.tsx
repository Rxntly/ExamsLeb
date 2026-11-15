import { ArrowRight, FileText, Trophy, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'
import { DocumentRow } from '../components/DocumentRow'
import { SearchBox } from '../components/SearchBox'
import { Avatar, Badge, ButtonLink, EmptyState, ErrorState, ListSkeleton, Skeleton } from '../components/ui'
import { api } from '../lib/api'
import { useUniversities } from '../lib/catalog'
import { formatNumber } from '../lib/format'
import { useAsync, useTitle } from '../lib/hooks'
import type { DocumentSummary, Paged, Stats, TopContributor } from '../lib/types'

function StatsBar() {
  const { data, error } = useAsync((signal) => api<Stats>('/api/stats', { signal }), [])
  const items = [
    { label: 'Universities', value: data?.universities },
    { label: 'Courses', value: data?.courses },
    { label: 'Uploaded exams & docs', value: data?.documents },
    { label: 'Active contributors', value: data?.contributors },
  ]
  return (
    <section aria-label="Platform statistics" className="border-y border-ink-100 bg-white">
      <dl className="container-page grid grid-cols-2 gap-y-6 py-8 md:grid-cols-4 md:divide-x md:divide-ink-100">
        {items.map((s) => (
          <div key={s.label} className="md:px-8 md:first:pl-0">
            <dd className="font-display text-3xl font-bold text-ink-900 sm:text-4xl">
              {data ? formatNumber(s.value ?? 0) : error ? '—' : <Skeleton className="h-9 w-16" />}
            </dd>
            <dt className="mt-1 text-sm text-ink-500">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  )
}

function FeaturedUniversities() {
  const { data, error, loading, reload } = useUniversities()
  const featured = data ? [...data].sort((a, b) => b.documentCount - a.documentCount || a.name.localeCompare(b.name)).slice(0, 8) : []
  return (
    <section className="container-page py-16">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">Browse by university</h2>
          <p className="mt-2 text-ink-500">Jump straight to your campus and find your courses.</p>
        </div>
        <Link to="/universities" className="hidden items-center gap-1 text-sm font-semibold text-accent-600 hover:text-accent-700 sm:inline-flex">
          All universities <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : (
        <ul className="mt-8 grid gap-px overflow-hidden rounded-xl border border-ink-100 bg-ink-100 sm:grid-cols-2 lg:grid-cols-4">
          {loading && !data
            ? Array.from({ length: 8 }, (_, i) => (
                <li key={i} className="bg-white p-6">
                  <Skeleton className="h-6 w-14" />
                  <Skeleton className="mt-4 h-4 w-3/4" />
                  <Skeleton className="mt-2 h-3 w-1/3" />
                </li>
              ))
            : featured.map((u) => (
                <li key={u.id} className="bg-white">
                  <Link to={`/universities/${u.slug}`} className="group block h-full p-6 transition hover:bg-accent-50">
                    <Badge tone="dark">{u.shortName}</Badge>
                    <p className="mt-4 line-clamp-2 min-h-12 font-semibold text-ink-900">{u.name}</p>
                    <p className="mt-2 flex items-center justify-between text-sm text-ink-500">
                      <span>{formatNumber(u.documentCount)} uploads</span>
                      <ArrowRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" aria-hidden />
                    </p>
                  </Link>
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}

function RecentUploads() {
  const { data, error, loading, reload } = useAsync((signal) => api<Paged<DocumentSummary>>('/api/documents', { query: { pageSize: 8 }, signal }), [])
  return (
    <section aria-labelledby="recent-h">
      <div className="flex items-end justify-between gap-4 border-b border-ink-100 pb-4">
        <h2 id="recent-h" className="text-2xl font-bold">Recent uploads</h2>
        <ButtonLink to="/search" variant="ghost" size="sm">Browse all</ButtonLink>
      </div>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <ListSkeleton rows={6} />
      ) : data && data.items.length === 0 ? (
        <EmptyState icon={FileText} title="No uploads yet" action={<ButtonLink to="/upload" icon={Upload}>Upload the first exam</ButtonLink>}>
          Be the first to share a past exam. Uploads go live instantly.
        </EmptyState>
      ) : (
        <div className="divide-y divide-ink-100">
          {data?.items.map((d) => <DocumentRow key={d.id} doc={d} />)}
        </div>
      )}
    </section>
  )
}

function TopContributors() {
  const { data, error, loading, reload } = useAsync((signal) => api<TopContributor[]>('/api/users/top', { query: { take: 5 }, signal }), [])
  return (
    <section aria-labelledby="top-h">
      <div className="border-b border-ink-100 pb-4">
        <h2 id="top-h" className="flex items-center gap-2 text-2xl font-bold">
          <Trophy className="size-5 text-accent-600" aria-hidden />
          Top contributors
        </h2>
      </div>
      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <ListSkeleton rows={5} />
      ) : data && data.length === 0 ? (
        <EmptyState icon={Trophy} title="No contributors yet">The leaderboard fills up as students upload.</EmptyState>
      ) : (
        <ol className="divide-y divide-ink-100">
          {data?.map((c, i) => {
            const body = (
              <>
                <span className="w-5 text-sm font-semibold text-ink-400">{i + 1}</span>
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
                  <Link to={`/users/${c.username}`} className="flex items-center gap-3 py-3 hover:text-accent-600">{body}</Link>
                ) : (
                  <div className="flex items-center gap-3 py-3">{body}</div>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}

export default function Home() {
  useTitle('')
  return (
    <>
      <section className="bg-linear-to-b from-accent-50 to-white">
        <div className="container-page py-16 text-center sm:py-24">
          <p className="animate-fade-up text-sm font-semibold tracking-wide text-accent-600 uppercase">Past exams · Lebanese universities</p>
          <h1 className="animate-fade-up mx-auto mt-4 max-w-3xl text-4xl leading-[1.1] font-bold [animation-delay:60ms] sm:text-6xl">
            Study smarter with real exams from your own campus.
          </h1>
          <p className="animate-fade-up mx-auto mt-6 max-w-xl text-lg text-ink-600 [animation-delay:120ms]">
            Search thousands of past exams, quizzes and notes shared by students at AUB, LAU, USJ, LU, AUST and more. No approval queue — uploads go live instantly.
          </p>
          <div className="animate-fade-up mx-auto mt-10 max-w-2xl [animation-delay:180ms]">
            <SearchBox />
          </div>
        </div>
      </section>

      <StatsBar />
      <FeaturedUniversities />

      <div className="container-page grid gap-16 lg:grid-cols-[2fr_1fr]">
        <RecentUploads />
        <TopContributors />
      </div>

      <section className="container-page mt-24">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-ink-900 p-8 text-white sm:flex-row sm:items-center sm:p-12">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Passed the exam? Pass it on.</h2>
            <p className="mt-2 max-w-lg text-ink-300">Share your old exams and notes in under a minute. Stay anonymous if you prefer.</p>
          </div>
          <ButtonLink to="/upload" size="lg" icon={Upload} className="bg-white text-ink-900 hover:bg-accent-50">
            Upload material
          </ButtonLink>
        </div>
      </section>
    </>
  )
}
