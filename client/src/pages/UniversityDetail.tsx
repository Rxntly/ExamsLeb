import { BookOpen, Flame, Search, Upload } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { UniBadge, Breadcrumbs, ButtonLink, cx, EmptyState, ErrorState, Input, ListSkeleton, Skeleton } from '../components/ui'
import { api } from '../lib/api'
import { useUniversities } from '../lib/catalog'
import { formatNumber } from '../lib/format'
import { useAsync, useDebounced, useTitle } from '../lib/hooks'
import type { Course, Major } from '../lib/types'
import NotFound from './NotFound'
import { t } from '../lib/i18n'

function CourseList({ courses, empty }: { courses: Course[]; empty: string }) {
  if (courses.length === 0) {
    return (
      <EmptyState icon={BookOpen} title={t("No courses found")} className="py-12">
        {empty}
      </EmptyState>
    )
  }
  return (
    <ul className="divide-y divide-ink-200">
      {courses.map((c) => (
        <li key={c.id}>
          <Link to={`/courses/${c.id}`} className="group flex items-center gap-4 py-3">
            <span className="w-24 shrink-0 text-sm font-semibold text-ink-900 group-hover:text-accent-600">{c.code}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm text-ink-800">{c.name}</span>
              <span className="block truncate text-xs text-ink-500">{c.majorName}</span>
            </span>
            <span className={cx('text-sm', c.documentCount > 0 ? "font-semibold text-ink-800" : "text-ink-400")}>
              {c.documentCount} {c.documentCount === 1 ? 'exam' : 'exams'}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function UniversityDetail() {
  const { slug = '' } = useParams()
  const unis = useUniversities()
  const uni = unis.data?.find((u) => u.slug === slug.toLowerCase())
  useTitle(uni?.name ?? t("University"))

  const [majorId, setMajorId] = useState<number | null>(null)
  const [q, setQ] = useState('')
  const dq = useDebounced(q, 250)

  const majors = useAsync((signal) => (uni ? api<Major[]>(`/api/universities/${uni.id}/majors`, { signal }) : Promise.resolve([])), [uni?.id])
  const popular = useAsync(
    (signal) => (uni ? api<Course[]>('/api/courses', { query: { universityId: uni.id, sort: 'popular', take: 5 }, signal }) : Promise.resolve([])),
    [uni?.id],
  )
  const courses = useAsync(
    (signal) => (uni ? api<Course[]>('/api/courses', { query: { universityId: uni.id, majorId, search: dq }, signal }) : Promise.resolve([])),
    [uni?.id, majorId, dq],
  )

  if (unis.error) return <ErrorState error={unis.error} onRetry={unis.reload} className="container-page" />
  if (unis.loading && !unis.data) {
    return (
      <div className="container-page py-12">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="mt-4 h-4 w-1/3" />
        <ListSkeleton rows={6} />
      </div>
    )
  }
  if (!uni) return <NotFound what="university" />

  const trending = (popular.data ?? []).filter((c) => c.documentCount > 0)

  return (
    <div className="container-page py-12">
      <Breadcrumbs items={[{ label: t("Universities"), to: '/universities' }, { label: uni.shortName }]} />
      <div className="mt-6 flex flex-wrap items-end justify-between gap-6 border-b border-ink-200 pb-6">
        <div>
          <UniBadge code={uni.shortName} className="text-sm" />
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{uni.name}</h1>
          <p className="mt-2 text-ink-500">
            {uni.city ?? t("Lebanon")} · {t("{n} majors", { n: uni.majorCount })} · {t("{n} courses", { n: formatNumber(uni.courseCount) })} · {t("{n} uploads", { n: formatNumber(uni.documentCount) })}
          </p>
        </div>
        <ButtonLink to="/upload" icon={Upload}>{t("Upload for {name}", { name: uni.shortName })}</ButtonLink>
      </div>

      {trending.length > 0 && (
        <section className="mt-10" aria-labelledby="hot-h">
          <h2 id="hot-h" className="flex items-center gap-2 text-lg font-semibold"><Flame className="size-5 text-accent-600" aria-hidden />{t("Most active courses")}</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {trending.map((c) => (
              <Link key={c.id} to={`/courses/${c.id}`} className="rounded-lg border border-ink-200 px-4 py-2 text-sm transition hover:border-accent-600 hover:bg-accent-50">
                <strong className="text-ink-900">{c.code}</strong> <span className="text-ink-500">· {t("{n} exams", { n: c.documentCount })}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-12 grid gap-10 lg:grid-cols-[16rem_1fr]">
        <aside aria-label={t("Majors")}>
          <h2 className="text-sm font-semibold tracking-wide text-ink-500 uppercase">{t("Majors & departments")}</h2>
          {majors.error ? (
            <ErrorState error={majors.error} onRetry={majors.reload} className="py-8" />
          ) : majors.loading && !majors.data ? (
            <div className="mt-4 space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-8" />)}</div>
          ) : (
            <ul className="mt-4 space-y-1">
              <li>
                <button type="button" onClick={() => setMajorId(null)} className={cx('flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm', majorId === null ? "bg-accent-50 font-semibold text-accent-700" : "text-ink-700 hover:bg-ink-50")}>
                  {t("All majors")} <span className="text-xs">{uni.courseCount}</span>
                </button>
              </li>
              {majors.data?.map((m) => (
                <li key={m.id}>
                  <button type="button" onClick={() => setMajorId(m.id)} className={cx('flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-start text-sm', majorId === m.id ? "bg-accent-50 font-semibold text-accent-700" : "text-ink-700 hover:bg-ink-50")}>
                    <span className="truncate">{m.name}</span>
                    <span className="text-xs">{m.courseCount}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <section aria-labelledby="courses-h">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 id="courses-h" className="text-lg font-semibold">{t("Courses")}</h2>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute top-3 start-3 size-4 text-ink-400" aria-hidden />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Filter by course code or name")} aria-label={t("Filter courses")} className="ps-9" />
            </div>
          </div>
          <div className="mt-4">
            {courses.error ? (
              <ErrorState error={courses.error} onRetry={courses.reload} />
            ) : courses.loading && !courses.data ? (
              <ListSkeleton rows={6} />
            ) : (
              <CourseList
                courses={courses.data ?? []}
                empty={q ? t("Nothing matches “{q}”. Check the code or try part of the title.", { q }) : majorId ? t("No courses have been added for this major yet. You can add one while uploading.") : t("No courses have been added for this university yet. You can add one while uploading.")}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  )
}
