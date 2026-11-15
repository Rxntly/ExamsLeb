import { ArrowUpRight, GraduationCap, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, EmptyState, ErrorState, Input, ListSkeleton, PageHeader, Select } from '../components/ui'
import { useUniversities } from '../lib/catalog'
import { formatNumber } from '../lib/format'
import { useTitle } from '../lib/hooks'

export default function Universities() {
  useTitle('Universities')
  const { data, error, loading, reload } = useUniversities()
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<'name' | 'docs'>('name')
  const [city, setCity] = useState('')

  const cities = useMemo(() => [...new Set((data ?? []).map((u) => u.city).filter((c): c is string => !!c))].sort(), [data])
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return (data ?? [])
      .filter((u) => !needle || u.name.toLowerCase().includes(needle) || u.shortName.toLowerCase().includes(needle))
      .filter((u) => !city || u.city === city)
      .sort((a, b) => (sort === 'docs' ? b.documentCount - a.documentCount || a.name.localeCompare(b.name) : a.name.localeCompare(b.name)))
  }, [data, q, sort, city])

  return (
    <div className="container-page py-12">
      <PageHeader title="Universities" subtitle="Every Lebanese university on Prexams. Pick yours to browse majors, courses and past exams." />

      <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 left-3 size-4 text-ink-400" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or acronym" aria-label="Search universities" className="pl-9" />
        </div>
        <Select value={city} onChange={(e) => setCity(e.target.value)} aria-label="Filter by city">
          <option value="">All cities</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as 'name' | 'docs')} aria-label="Sort">
          <option value="name">A–Z</option>
          <option value="docs">Most uploads</option>
        </Select>
      </div>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <ListSkeleton rows={8} />
      ) : list.length === 0 ? (
        <EmptyState icon={GraduationCap} title="No universities match" action={<button className="text-sm font-semibold text-accent-600" onClick={() => { setQ(''); setCity('') }}>Clear filters</button>}>
          Try a different name or acronym.
        </EmptyState>
      ) : (
        <ul className="mt-6 divide-y divide-ink-100">
          {list.map((u) => (
            <li key={u.id}>
              <Link to={`/universities/${u.slug}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-4 transition sm:grid-cols-[5rem_1fr_auto_auto_auto]">
                <Badge tone="dark" className="justify-center">{u.shortName}</Badge>
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink-900 group-hover:text-accent-600">{u.name}</span>
                  <span className="block text-sm text-ink-500">{u.city ?? 'Lebanon'}</span>
                </span>
                <span className="hidden text-right text-sm text-ink-500 sm:block"><strong className="block text-ink-900">{u.majorCount}</strong>majors</span>
                <span className="hidden text-right text-sm text-ink-500 sm:block"><strong className="block text-ink-900">{formatNumber(u.courseCount)}</strong>courses</span>
                <span className="flex items-center gap-2 text-right text-sm text-ink-500">
                  <span><strong className="block text-ink-900">{formatNumber(u.documentCount)}</strong>uploads</span>
                  <ArrowUpRight className="size-4 text-ink-300 transition group-hover:text-accent-600" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
