import { Download, FileText, GraduationCap, Lock } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { DocumentRow } from '../components/DocumentRow'
import { Avatar, Badge, ButtonLink, cx, EmptyState, ErrorState, ListSkeleton, Pagination, Select, Skeleton } from '../components/ui'
import { api } from '../lib/api'
import { EXAM_LABELS, EXAM_TYPES, formatDate, formatNumber } from '../lib/format'
import { useAsync, useTitle } from '../lib/hooks'
import type { DocumentSummary, Paged, PublicProfile } from '../lib/types'
import NotFound from './NotFound'
import { t } from '../lib/i18n'

export default function UserProfile() {
  const { username = '' } = useParams()
  const { user } = useAuth()
  const profile = useAsync((s) => api<PublicProfile>(`/api/users/${encodeURIComponent(username)}`, { signal: s }), [username, user?.id])
  useTitle(profile.data?.fullName ?? (profile.data?.isPrivate ? t("Private profile") : t("Profile")))

  const [type, setType] = useState('')
  const [courseId, setCourseId] = useState('')
  const [page, setPage] = useState(1)
  useEffect(() => { setPage(1); setType(''); setCourseId('') }, [username])
  useEffect(() => { setPage(1) }, [type, courseId])

  const visible = !!profile.data && !profile.data.isPrivate
  const mine = !!user && user.username === profile.data?.username
  const showDocs = visible || (mine && !!profile.data)

  // Unfiltered list is only used to build the course dropdown.
  const all = useAsync((s) => (showDocs ? api<Paged<DocumentSummary>>(`/api/users/${encodeURIComponent(username)}/documents`, { query: { pageSize: 100 }, signal: s }) : Promise.resolve(undefined)), [username, showDocs])
  const courses = useMemo(() => {
    const m = new Map<number, string>()
    all.data?.items.forEach((d) => m.set(d.courseId, d.courseCode))
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]))
  }, [all.data])

  const docs = useAsync(
    (s) => (showDocs ? api<Paged<DocumentSummary>>(`/api/users/${encodeURIComponent(username)}/documents`, { query: { examType: type, courseId, page, pageSize: 15 }, signal: s }) : Promise.resolve(undefined)),
    [username, showDocs, type, courseId, page],
  )

  if (profile.error) return profile.error.status === 404 ? <NotFound what="profile" /> : <ErrorState error={profile.error} onRetry={profile.reload} className="container-page" />
  const p = profile.data
  if (!p) {
    return <div className="container-page py-12"><div className="flex gap-6"><Skeleton className="size-16 rounded-full" /><div className="flex-1 space-y-3"><Skeleton className="h-8 w-1/3" /><Skeleton className="h-4 w-1/4" /></div></div><ListSkeleton rows={4} /></div>
  }

  if (p.isPrivate && !mine) {
    return (
      <div className="container-page">
        <EmptyState icon={Lock} title={t("This user's profile is private")} className="min-h-[50vh] justify-center" action={<ButtonLink to="/users" variant="secondary">{t("Browse the community")}</ButtonLink>}>
          {t("They've chosen to keep their details and uploads hidden.")}
        </EmptyState>
      </div>
    )
  }

  return (
    <div className="container-page py-12">
      <header className="flex flex-wrap items-start gap-6 border-b border-ink-200 pb-8">
        <Avatar name={p.fullName ?? p.username} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold">{p.fullName}</h1>
            {p.isPrivate && <Badge tone="dark"><Lock className="size-3" aria-hidden />{t("Private — only you can see this")}</Badge>}
          </div>
          <p className="mt-1 text-ink-500">@{p.username}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-600">
            {p.universityShortName && <span className="inline-flex items-center gap-1"><GraduationCap className="size-4" aria-hidden />{p.universityShortName}{p.majorName ? ` · ${p.majorName}` : ''}</span>}
            {p.graduationYear && <span>{t("Class of {year}", { year: p.graduationYear })}</span>}
            {p.joinedAtUtc && <span>{t("Joined {date}", { date: formatDate(p.joinedAtUtc) })}</span>}
          </p>
          {p.bio && <p className="mt-4 max-w-2xl whitespace-pre-line text-ink-600">{p.bio}</p>}
        </div>
        <dl className="flex gap-8">
          <div><dd className="font-display text-3xl font-semibold text-ink-900">{formatNumber(p.uploadCount)}</dd><dt className="flex items-center gap-1 text-sm text-ink-500"><FileText className="size-3.5" aria-hidden />{t("Uploads")}</dt></div>
          <div><dd className="font-display text-3xl font-semibold text-ink-900">{formatNumber(p.totalDownloads)}</dd><dt className="flex items-center gap-1 text-sm text-ink-500"><Download className="size-3.5" aria-hidden />{t("Downloads")}</dt></div>
        </dl>
      </header>

      <section className="mt-8" aria-labelledby="uploads-h">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="uploads-h" className="text-xl font-semibold">{t("Uploads")}</h2>
          <div className="flex flex-wrap gap-3">
            <Select aria-label={t("Filter by course")} value={courseId} onChange={(e) => setCourseId(e.target.value)} className="w-44">
              <option value="">{t("All courses")}</option>
              {courses.map(([id, code]) => <option key={id} value={id}>{code}</option>)}
            </Select>
            <Select aria-label={t("Filter by material type")} value={type} onChange={(e) => setType(e.target.value)} className="w-44">
              <option value="">{t("All types")}</option>
              {EXAM_TYPES.map((x) => <option key={x} value={x}>{EXAM_LABELS[x]}</option>)}
            </Select>
          </div>
        </div>
        <div className="mt-2">
          {docs.error ? (
            <ErrorState error={docs.error} onRetry={docs.reload} />
          ) : docs.loading && !docs.data ? (
            <ListSkeleton rows={4} />
          ) : docs.data && docs.data.items.length === 0 ? (
            <EmptyState icon={FileText} title={type || courseId ? t("No uploads match these filters") : t("No public uploads yet")}>
              {type || courseId ? t("Try clearing a filter.") : mine ? t("Uploads marked anonymous never appear on your public profile.") : t("{name} hasn't shared anything publicly yet.", { name: p.fullName ?? t("This member") })}
            </EmptyState>
          ) : (
            <div className={cx('divide-y divide-ink-200 transition-opacity', docs.loading && 'opacity-60')}>
              {docs.data?.items.map((d) => <DocumentRow key={d.id} doc={d} />)}
            </div>
          )}
          {docs.data && <Pagination page={docs.data.page} totalPages={docs.data.totalPages} onChange={setPage} />}
        </div>
      </section>
    </div>
  )
}
