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

export default function CoursePage() {
  const { id = '' } = useParams()
  const courseId = Number(id)
  const course = useAsync((s) => api<Course>(`/api/courses/${courseId}`, { signal: s }), [courseId])
  useTitle(course.data ? `${course.data.code} past exams` : 'Course')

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
          <Breadcrumbs items={[{ label: 'Universities', to: '/universities' }, { label: c.universityShortName, to: `/universities/${c.universityShortName.toLowerCase()}` }, { label: c.majorName }, { label: c.code }]} />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-6 border-b border-ink-200 pb-6">
            <div>
              <h1 className="text-3xl font-semibold sm:text-4xl">{c.code}</h1>
              <p className="mt-2 text-lg text-ink-600">{c.name}</p>
              <p className="mt-1 text-sm text-ink-500">{c.universityShortName} · {c.majorName} · {c.documentCount} {c.documentCount === 1 ? 'upload' : 'uploads'}</p>
            </div>
            <ButtonLink to={`/upload?courseId=${c.id}`} icon={Upload}>Upload material for this course</ButtonLink>
          </div>
        </>
      ) : (
        <div className="space-y-3"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-10 w-1/4" /><Skeleton className="h-5 w-1/2" /></div>
      )}

      <div className="mt-8 flex gap-1 overflow-x-auto border-b border-ink-200" role="tablist" aria-label="Material type">
        {(['', ...EXAM_TYPES] as const).map((t) => (
          <button
            key={t || 'all'}
            role="tab"
            aria-selected={type === t}
            onClick={() => setType(t)}
            className={cx('-mb-px shrink-0 border-b-2 px-4 py-3 text-sm font-medium transition', type === t ? 'border-accent-600 text-accent-700' : 'border-transparent text-ink-500 hover:text-ink-800')}
          >
            {t ? EXAM_LABELS[t] : 'All'}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Select aria-label="Semester" value={semester} onChange={(e) => setSemester(e.target.value)}>
          <option value="">Any semester</option>
          {SEMESTERS.map((s) => <option key={s}>{s}</option>)}
        </Select>
        <Select aria-label="Year" value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Any year</option>
          {options.data?.years.map((y) => <option key={y}>{y}</option>)}
        </Select>
        <Select aria-label="Professor" value={professor} onChange={(e) => setProfessor(e.target.value)}>
          <option value="">Any professor</option>
          {options.data?.professors.map((p) => <option key={p}>{p}</option>)}
        </Select>
        <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="popular">Most downloaded</option>
          <option value="oldest">Oldest first</option>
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
            title={filtered ? 'No uploads match these filters' : 'No uploads for this course yet'}
            action={
              filtered ? (
                <button className="text-sm font-semibold text-accent-600" onClick={() => { setType(''); setSemester(''); setYear(''); setProfessor('') }}>Clear filters</button>
              ) : (
                <ButtonLink to={`/upload?courseId=${courseId}`} icon={Upload}>Be the first to upload</ButtonLink>
              )
            }
          >
            {filtered ? 'Try removing a filter or choosing another material type.' : 'Have an old exam or notes for this course? Share it — it goes live instantly.'}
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
