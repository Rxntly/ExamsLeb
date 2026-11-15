import { SearchX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { DocumentRow } from '../components/DocumentRow'
import { SearchBox } from '../components/SearchBox'
import { cx, EmptyState, ErrorState, ListSkeleton, Pagination, Select } from '../components/ui'
import { api } from '../lib/api'
import { useUniversities } from '../lib/catalog'
import { EXAM_LABELS, EXAM_TYPES } from '../lib/format'
import { useAsync, useTitle } from '../lib/hooks'
import type { DocumentSummary, Paged } from '../lib/types'
import { t } from '../lib/i18n'

export default function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  useTitle(q ? `“${q}”` : t("Search"))
  const [type, setType] = useState('')
  const [uni, setUni] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  const unis = useUniversities()
  useEffect(() => { setPage(1) }, [q, type, uni, sort])

  const docs = useAsync(
    (s) => api<Paged<DocumentSummary>>('/api/documents', { query: { search: q, examType: type, universityId: uni, sort, page, pageSize: 15 }, signal: s }),
    [q, type, uni, sort, page],
  )

  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">{q ? t("Results for “{q}”", { q }) : t("All uploads")}</h1>
      <div className="mt-6 max-w-2xl"><SearchBox key={q} variant="compact" initial={q} /></div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Select aria-label={t("University")} value={uni} onChange={(e) => setUni(e.target.value)}>
          <option value="">{t("All universities")}</option>
          {unis.data?.map((u) => <option key={u.id} value={u.id}>{u.shortName}</option>)}
        </Select>
        <Select aria-label={t("Material type")} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">{t("All material types")}</option>
          {EXAM_TYPES.map((x) => <option key={x} value={x}>{EXAM_LABELS[x]}</option>)}
        </Select>
        <Select aria-label={t("Sort")} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">{t("Newest first")}</option>
          <option value="popular">{t("Most downloaded")}</option>
          <option value="oldest">{t("Oldest first")}</option>
        </Select>
      </div>

      <p className="mt-6 text-sm text-ink-500" aria-live="polite">{docs.data ? `${docs.data.totalCount} ${docs.data.totalCount === 1 ? 'result' : 'results'}` : ' '}</p>
      <div className="mt-2">
        {docs.error ? (
          <ErrorState error={docs.error} onRetry={docs.reload} />
        ) : docs.loading && !docs.data ? (
          <ListSkeleton rows={6} />
        ) : docs.data && docs.data.items.length === 0 ? (
          <EmptyState icon={SearchX} title={t("No results")}>
            {q ? t("Nothing matched “{q}”. Check the spelling, try a course code like CMPS 200, or remove a filter.", { q }) : t("Nothing matched. Check the spelling, try a course code like CMPS 200, or remove a filter.")}
          </EmptyState>
        ) : (
          <div className={cx('divide-y divide-ink-200 transition-opacity', docs.loading && 'opacity-60')}>
            {docs.data?.items.map((d) => <DocumentRow key={d.id} doc={d} />)}
          </div>
        )}
        {docs.data && <Pagination page={docs.data.page} totalPages={docs.data.totalPages} onChange={setPage} />}
      </div>
    </div>
  )
}
