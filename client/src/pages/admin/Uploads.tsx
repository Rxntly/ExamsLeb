import { Download, EyeOff, Flag, Pencil, Search, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { EditDocumentModal } from '../../components/DocumentModals'
import { ConfirmDialog, Modal, useToast } from '../../components/overlay'
import { Badge, Button, cx, EmptyState, ErrorState, ExamBadge, Input, ListSkeleton, Pagination, Select } from '../../components/ui'
import { api, ApiError, fileUrl } from '../../lib/api'
import { useUniversities } from '../../lib/catalog'
import { EXAM_LABELS, EXAM_TYPES, formatBytes, formatDate, termLabel } from '../../lib/format'
import { useAsync, useDebounced } from '../../lib/hooks'
import type { AdminDocument, Course, DocumentReport, Paged } from '../../lib/types'
import { Table } from './AdminLayout'
import { t } from '../../lib/i18n'

function ReportsModal({ doc, onClose, onChanged }: { doc: AdminDocument; onClose: () => void; onChanged: () => void }) {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync((s) => api<DocumentReport[]>(`/api/admin/documents/${doc.id}/reports`, { signal: s }), [doc.id])
  const toggle = async (r: DocumentReport) => {
    try {
      await api(`/api/admin/reports/${r.id}/resolved`, { method: 'PUT', body: { isResolved: !r.isResolved } })
      reload()
      onChanged()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : t("Could not update the report."))
    }
  }
  return (
    <Modal open onClose={onClose} title={t("Reports for “{title}”", { title: doc.title })} size="lg">
      {error ? <ErrorState error={error} onRetry={reload} className="py-8" /> : loading && !data ? <ListSkeleton rows={2} /> : data && data.length === 0 ? (
        <EmptyState icon={Flag} title={t("No reports")} className="py-8">{t("Nobody has flagged this document.")}</EmptyState>
      ) : (
        <ul className="divide-y divide-ink-200">
          {data?.map((r) => (
            <li key={r.id} className="flex items-start justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-semibold text-ink-900">{r.reason} {r.isResolved && <Badge>{t("Resolved")}</Badge>}</p>
                {r.details && <p className="mt-1 text-sm text-ink-600">{r.details}</p>}
                <p className="mt-1 text-xs text-ink-500">{formatDate(r.createdAtUtc)} · {r.reporterEmail ?? t("Guest")}</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => toggle(r)}>{r.isResolved ? t("Reopen") : t("Resolve")}</Button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

export default function Uploads() {
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const uploaderId = params.get('uploaderId') ?? ''
  const unis = useUniversities()

  const [q, setQ] = useState('')
  const [uni, setUni] = useState('')
  const [courseId, setCourseId] = useState('')
  const [type, setType] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [reported, setReported] = useState(false)
  const [page, setPage] = useState(1)
  const dq = useDebounced(q, 300)
  useEffect(() => { setPage(1) }, [dq, uni, courseId, type, from, to, reported, uploaderId])
  useEffect(() => { setCourseId('') }, [uni])

  const courses = useAsync((s) => (uni ? api<Course[]>('/api/courses', { query: { universityId: uni }, signal: s }) : Promise.resolve([])), [uni])
  const list = useAsync(
    (s) =>
      api<Paged<AdminDocument>>('/api/admin/documents', {
        query: { search: dq, universityId: uni, courseId, examType: type, uploaderId, createdFrom: from, createdTo: to, isReported: reported ? true : undefined, page, pageSize: 20 },
        signal: s,
      }),
    [dq, uni, courseId, type, uploaderId, from, to, reported, page],
  )

  const [editing, setEditing] = useState<AdminDocument | null>(null)
  const [deleting, setDeleting] = useState<AdminDocument | null>(null)
  const [reports, setReports] = useState<AdminDocument | null>(null)

  const remove = async () => {
    if (!deleting) return
    try {
      await api(`/api/admin/documents/${deleting.id}`, { method: 'DELETE' })
      toast.success(t("Deleted the record and its file."))
      setDeleting(null)
      list.reload()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : t("Could not delete."))
    }
  }

  return (
    <div>
      <div className="grid items-end gap-3 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search title, course, professor, file name, uploader name or email")} aria-label={t("Search uploads")} className="ps-9" />
        </div>
        <Select aria-label={t("University")} value={uni} onChange={(e) => setUni(e.target.value)}>
          <option value="">{t("All universities")}</option>
          {unis.data?.map((u) => <option key={u.id} value={u.id}>{u.shortName}</option>)}
        </Select>
        <Select aria-label={t("Course")} value={courseId} disabled={!uni} onChange={(e) => setCourseId(e.target.value)}>
          <option value="">{uni ? t("All courses") : t("Pick a university for courses")}</option>
          {courses.data?.map((c) => <option key={c.id} value={c.id}>{c.code}</option>)}
        </Select>
        <Select aria-label={t("Material type")} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">{t("All types")}</option>
          {EXAM_TYPES.map((x) => <option key={x} value={x}>{EXAM_LABELS[x]}</option>)}
        </Select>
        <label className="flex flex-col gap-1 text-xs font-semibold text-ink-600">{t("From")} <Input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label={t("Uploaded from")} /></label>
        <label className="flex flex-col gap-1 text-xs font-semibold text-ink-600">{t("To")} <Input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label={t("Uploaded to")} /></label>
        <label className="flex h-11 items-center gap-2 self-end text-sm text-ink-700"><input type="checkbox" checked={reported} onChange={(e) => setReported(e.target.checked)} className="size-4 accent-accent-600" />{t("Reported only")}</label>
      </div>
      {uploaderId && (
        <p className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent-50 px-3 py-1 text-sm text-accent-700">
          {t("Showing uploads from user #{id}", { id: uploaderId })}
          <button type="button" aria-label={t("Clear uploader filter")} onClick={() => setParams({})}><X className="size-4" aria-hidden /></button>
        </p>
      )}

      <div className="mt-6">
        {list.error ? <ErrorState error={list.error} onRetry={list.reload} /> : list.loading && !list.data ? <ListSkeleton rows={8} /> : list.data && list.data.items.length === 0 ? (
          <EmptyState icon={Search} title={t("No uploads match")}>{t("Adjust the filters or search term.")}</EmptyState>
        ) : (
          <div className={cx('transition-opacity', list.loading && 'opacity-60')}>
            <Table caption="Uploads" head={[t("Document"), t("Type"), t("Uploader"), t("Downloads"), t("Reports"), t("Date"), t("Actions")]}>
              {list.data?.items.map((d) => (
                <tr key={d.id} className="align-top">
                  <td className="w-72 max-w-72 min-w-56 px-4 py-3">
                    <Link to={`/documents/${d.id}`} className="block truncate font-semibold text-ink-900 hover:text-accent-600">{d.title}</Link>
                    <span className="text-xs text-ink-500">{d.universityShortName} · {d.courseCode} · {termLabel(d.semester, d.year)} · {formatBytes(d.fileSizeBytes)}</span>
                  </td>
                  <td className="px-4 py-3"><ExamBadge type={d.examType} /></td>
                  <td className="px-4 py-3">
                    {d.uploaderId ? (
                      <>
                        <span className="block font-medium text-ink-900">{d.uploaderName}</span>
                        <span className="block text-xs text-ink-500">{d.uploaderEmail}</span>
                      </>
                    ) : <span className="text-ink-500">{t("Guest")}</span>}
                    {d.displayedAsAnonymous && <Badge className="mt-1"><EyeOff className="size-3" aria-hidden />{t("Shown as Anonymous")}</Badge>}
                  </td>
                  <td className="px-4 py-3 text-ink-700">{d.downloadCount}</td>
                  <td className="px-4 py-3">{d.openReportCount > 0 ? <button onClick={() => setReports(d)} className="font-semibold text-danger-600 hover:underline">{t("{n} open", { n: d.openReportCount })}</button> : <button onClick={() => setReports(d)} className="text-ink-400 hover:text-ink-700">{t("None")}</button>}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-ink-600">{formatDate(d.createdAtUtc)}</td>
                  <td className="px-4 py-3">
                    <div className="flex shrink-0 gap-1">
                      <a href={fileUrl.download(d.id)} aria-label={t("Download {title}", { title: d.title })} className="rounded-md p-2 text-ink-500 hover:bg-ink-100"><Download className="size-4" aria-hidden /></a>
                      <button aria-label={t("Edit {name}", { name: d.title })} onClick={() => setEditing(d)} className="rounded-md p-2 text-ink-500 hover:bg-ink-100"><Pencil className="size-4" aria-hidden /></button>
                      <button aria-label={t("Delete {name}", { name: d.title })} onClick={() => setDeleting(d)} className="rounded-md p-2 text-danger-600 hover:bg-danger-50"><Trash2 className="size-4" aria-hidden /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>
          </div>
        )}
        {list.data && <Pagination page={list.data.page} totalPages={list.data.totalPages} onChange={setPage} />}
      </div>

      {editing && <EditDocumentModal key={editing.id + (editing.updatedAtUtc ?? '')} doc={editing} endpoint={`/api/admin/documents/${editing.id}`} open onClose={() => setEditing(null)} onSaved={list.reload} />}
      {reports && <ReportsModal doc={reports} onClose={() => setReports(null)} onChanged={list.reload} />}
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} onConfirm={remove} title={t("Delete this upload?")} message={t("“{title}” and its file will be permanently removed from storage.", { title: deleting?.title ?? "" })} />
    </div>
  )
}
