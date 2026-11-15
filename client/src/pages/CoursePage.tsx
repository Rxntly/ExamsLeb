import { FileSearch, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { DocumentRow } from '../components/DocumentRow'
import { Breadcrumbs, ButtonLink, cx, EmptyState, ErrorState, ListSkeleton, Pagination, Select, Skeleton } from '../components/ui'
import { api } from '../lib/api'
import { EXAM_LABELS, EXAM_TYPES, SEMESTERS } from '../lib/format'
import { useAsync, useTitle } from '../lib/hooks'
import type { Course, DocumentFilterOptions, DocumentSummary, ExamType, Paged } from '../lib/types'
import NotFound from './NotFound'
import { t } from '../lib/i18n'

export default function CoursePage() {
  const { id = '' } = useParams()
  const courseId = Number(id)
  const course = useAsync((s) => api<Course>(`/api/courses/${courseId}`, { signal: s }), [courseId])
  useTitle(course.data ? t("{code} past exams", { code: course.data.code }) : t("Course"))

  const [type, setType] = useState<ExamType | ''>('')
  const [semester, setSemester] = useState('')
  const [year, setYear] = useState('')
  const [professor, setProfessor] = useState('')
  const [sort, setSort] = useState('newest')
  const [page, setPage] = useState(1)
  useEffect(() => { setPage(1) }, [type, semester, year, professor, sort, courseId])

  const options = useAsync((s) => api<DocumentFilterOptions>('/api/documents/filters', { query: { courseId }, signal: s }), [courseId])
  const docs = useAsync(
    (s) => api<Paged<DocumentSummary>>('/api/documents', { query: { courseId, examType: type, semester, year, professor, sort, page, pageSize: 15 }, signal: s }),
    [courseId, type, semester, year, professor, sort, page],
  )

  if (course.error) return course.error.status === 404 ? <NotFound what="course" /> : <ErrorState error={course.error} onRetry={course.reload} className="container-page" />
  const c = course.data
  const filtered = !!(type || semester || year || professor)

  return (
    <div className="container-page py-12">
      {c ? (
        <>
          <Breadcrumbs items={[{ label: t("Universities"), to: '/universities' }, { label: c.universityShortName, to: `/universities/${c.universityShortName.toLowerCase()}` }, { label: c.majorName }, { label: c.code }]} />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6 border-b border-ink-200 pb-6">
            <div>
              <h1 className="text-3xl font-semibold sm:text-4xl">{c.code}</h1>
              <p className="mt-2 text-lg text-ink-600">{c.name}</p>
              <p className="mt-1 text-sm text-ink-500">{c.universityShortName} · {c.majorName} · {c.documentCount} {c.documentCount === 1 ? t("upload") : t("uploads")}</p>
            </div>
            <ButtonLink to={`/upload?courseId=${c.id}`} icon={Upload}>{t("Upload material for this course")}</ButtonLink>
          </div>
        </>
      ) : (
        <div className="space-y-3"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-10 w-1/4" /><Skeleton className="h-5 w-1/2" /></div>
      )}

      <div className="mt-8 flex gap-1 overflow-x-auto border-b border-ink-200" role="tablist" aria-label={t("Material type")}>
        {(['', ...EXAM_TYPES] as const).map((ty) => (
          <button
            key={ty || 'all'}
            role="tab"
            aria-selected={type === ty}
            onClick={() => setType(ty)}
            className={cx('-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition', type === ty ? "border-accent-600 text-accent-700" : "border-transparent text-ink-500 hover:text-ink-800")}
          >
            {ty ? EXAM_LABELS[ty] : t("All")}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select aria-label={t("Semester")} value={semester} onChange={(e) => setSemester(e.target.value)}>
          <option value="">{t("Any semester")}</option>
          {SEMESTERS.map((s) => <option key={s} value={s}>{t(s)}</option>)}
        </Select>
        <Select aria-label={t("Year")} value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">{t("Any year")}</option>
          {options.data?.years.map((y) => <option key={y}>{y}</option>)}
        </Select>
        <Select aria-label={t("Professor")} value={professor} onChange={(e) => setProfessor(e.target.value)}>
          <option value="">{t("Any professor")}</option>
          {options.data?.professors.map((p) => <option key={p}>{p}</option>)}
        </Select>
        <Select aria-label={t("Sort")} value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">{t("Newest first")}</option>
          <option value="popular">{t("Most downloaded")}</option>
          <option value="oldest">{t("Oldest first")}</option>
        </Select>
      </div>

      <div className="mt-4">
        {docs.error ? (
          <ErrorState error={docs.error} onRetry={docs.reload} />
        ) : docs.loading && !docs.data ? (
          <ListSkeleton rows={6} />
        ) : docs.data && docs.data.items.length === 0 ? (
          <EmptyState
            icon={FileSearch}
            title={filtered ? t("No uploads match these filters") : t("No uploads for this course yet")}
            action={
              filtered ? (
                <button className="text-sm font-semibold text-accent-600" onClick={() => { setType(''); setSemester(''); setYear(''); setProfessor('') }}>{t("Clear filters")}</button>
              ) : (
                <ButtonLink to={`/upload?courseId=${courseId}`} icon={Upload}>{t("Be the first to upload")}</ButtonLink>
              )
            }
          >
            {filtered ? t("Try removing a filter or choosing another material type.") : t("Have an old exam or notes for this course? Share it — it goes live instantly.")}
          </EmptyState>
        ) : (
          <div className={cx('divide-y divide-ink-200 transition-opacity', docs.loading && 'opacity-60')}>
            {docs.data?.items.map((d) => <DocumentRow key={d.id} doc={d} showCourse={false} />)}
          </div>
        )}
        {docs.data && <Pagination page={docs.data.page} totalPages={docs.data.totalPages} onChange={setPage} />}
      </div>
    </div>
  )
}
