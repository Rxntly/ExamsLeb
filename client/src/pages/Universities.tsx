import { ArrowUpRight, GraduationCap, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { UniBadge, EmptyState, ErrorState, Input, ListSkeleton, PageHeader, Select } from '../components/ui'
import { useUniversities } from '../lib/catalog'
import { formatNumber } from '../lib/format'
import { useTitle } from '../lib/hooks'
import { t } from '../lib/i18n'

export default function Universities() {
  useTitle(t("Universities"))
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
      <PageHeader title={t("Universities")} subtitle={t("Every Lebanese university on Prexams. Pick yours to browse majors, courses and past exams.")} />

      <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_12rem_12rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 start-3 size-4 text-ink-400" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search by name or acronym")} aria-label={t("Search universities")} className="ps-9" />
        </div>
        <Select value={city} onChange={(e) => setCity(e.target.value)} aria-label={t("Filter by city")}>
          <option value="">{t("All cities")}</option>
          {cities.map((c) => <option key={c}>{c}</option>)}
        </Select>
        <Select value={sort} onChange={(e) => setSort(e.target.value as 'name' | 'docs')} aria-label={t("Sort")}>
          <option value="name">{t("A–Z")}</option>
          <option value="docs">{t("Most uploads")}</option>
        </Select>
      </div>

      {error ? (
        <ErrorState error={error} onRetry={reload} />
      ) : loading && !data ? (
        <ListSkeleton rows={8} />
      ) : list.length === 0 ? (
        <EmptyState icon={GraduationCap} title={t("No universities match")} action={<button className="text-sm font-semibold text-accent-600" onClick={() => { setQ(''); setCity('') }}>{t("Clear filters")}</button>}>
          {t("Try a different name or acronym.")}
        </EmptyState>
      ) : (
        <ul className="mt-6 divide-y divide-ink-200">
          {list.map((u) => (
            <li key={u.id}>
              <Link to={`/universities/${u.slug}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-4 transition sm:grid-cols-[5rem_1fr_auto_auto_auto]">
                <UniBadge code={u.shortName} className="w-full py-1.5" />
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink-900 group-hover:text-accent-600">{u.name}</span>
                  <span className="block text-sm text-ink-500">{u.city ?? t("Lebanon")}</span>
                </span>
                <span className="hidden text-end text-sm text-ink-500 sm:block"><strong className="block text-ink-900">{u.majorCount}</strong>{t("majors")}</span>
                <span className="hidden text-end text-sm text-ink-500 sm:block"><strong className="block text-ink-900">{formatNumber(u.courseCount)}</strong>{t("courses")}</span>
                <span className="flex items-center gap-2 text-end text-sm text-ink-500">
                  <span><strong className="block text-ink-900">{formatNumber(u.documentCount)}</strong>{t("uploads")}</span>
                  <ArrowUpRight className="size-4 text-ink-300 transition group-hover:text-accent-600 rtl:-scale-x-100" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
