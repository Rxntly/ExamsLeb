import { Calendar, Download, EyeOff, FileQuestion, Flag, Pencil, Trash2, User } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { EditDocumentModal, ReportModal } from '../components/DocumentModals'
import { ConfirmDialog, useToast } from '../components/overlay'
import { Badge, Breadcrumbs, Button, EmptyState, ErrorState, ExamBadge, Skeleton } from '../components/ui'
import { api, ApiError, fileUrl } from '../lib/api'
import { formatBytes, formatDate, formatNumber, termLabel } from '../lib/format'
import { useAsync, useTitle } from '../lib/hooks'
import type { DocumentDetail } from '../lib/types'
import NotFound from './NotFound'
import { t } from '../lib/i18n'

function Preview({ doc }: { doc: DocumentDetail }) {
  const [failed, setFailed] = useState(false)
  const isPdf = doc.contentType === 'application/pdf'
  const isImage = doc.contentType.startsWith('image/')
  if ((!isPdf && !isImage) || failed) {
    return (
      <EmptyState icon={FileQuestion} title={t("No in-browser preview")} className="rounded-xl bg-ink-50">
        {doc.contentType.includes('word') || doc.contentType.includes('presentation')
          ? t("Word and PowerPoint files can’t be previewed here. Download the file to open it.")
          : t("This file type can’t be previewed. Download it to open it.")}
      </EmptyState>
    )
  }
  return (
    <div className="overflow-hidden rounded-xl border border-ink-200 bg-ink-50">
      {isPdf ? (
        <iframe src={`${fileUrl.preview(doc.id)}#toolbar=1&view=FitH`} title={t("Preview of {title}", { title: doc.title })} className="h-[75vh] w-full bg-white" />
      ) : (
        <img src={fileUrl.preview(doc.id)} alt={t("Preview of {title}", { title: doc.title })} onError={() => setFailed(true)} className="mx-auto max-h-[75vh] w-auto object-contain" />
      )}
    </div>
  )
}

export default function DocumentPage() {
  const { id = '' } = useParams()
  const docId = Number(id)
  const { user, isAdmin } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const { data: doc, error, reload } = useAsync((s) => api<DocumentDetail>(`/api/documents/${docId}`, { signal: s }), [docId])
  useTitle(doc?.title ?? t("Document"))

  const [reporting, setReporting] = useState(false)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [bump, setBump] = useState(0)

  if (error) return error.status === 404 ? <NotFound what="document" /> : <ErrorState error={error} onRetry={reload} className="container-page" />
  if (!doc) {
    return (
      <div className="container-page py-12">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="mt-6 h-10 w-2/3" />
        <Skeleton className="mt-10 h-[60vh] w-full" />
      </div>
    )
  }

  const canManage = isAdmin || (!!user && doc.uploaderUsername === user.username)
  const anonymous = doc.uploaderUsername === null

  const remove = async () => {
    try {
      await api(`/api/documents/${doc.id}`, { method: 'DELETE' })
      toast.success(t("Document deleted."))
      navigate(`/courses/${doc.courseId}`)
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : t("Could not delete the document."))
      setDeleting(false)
    }
  }

  return (
    <div className="container-page py-12">
      <Breadcrumbs
        items={[
          { label: doc.universityShortName, to: `/universities/${doc.universityShortName.toLowerCase()}` },
          { label: doc.courseCode, to: `/courses/${doc.courseId}` },
          { label: doc.title },
        ]}
      />

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <ExamBadge type={doc.examType} />
            <Badge>{termLabel(doc.semester, doc.year)}</Badge>
          </div>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">{doc.title}</h1>
          <p className="mt-2 text-ink-500">
            <Link to={`/courses/${doc.courseId}`} className="font-semibold text-accent-600 hover:text-accent-700">{doc.courseCode}</Link> · {doc.courseName}
          </p>
          {doc.description && <p className="mt-6 max-w-2xl whitespace-pre-line text-ink-600">{doc.description}</p>}
          <div className="mt-8"><Preview doc={doc} /></div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start" aria-label={t("Document details")}>
          <a
            href={fileUrl.download(doc.id)}
            onClick={() => setBump((b) => b + 1)}
            className="flex h-12 items-center justify-center gap-2 rounded-lg bg-accent-600 font-semibold text-white transition hover:bg-accent-700 active:scale-[0.98]"
          >
            <Download className="size-5" aria-hidden />{t("Download")} · {formatBytes(doc.fileSizeBytes)}
          </a>

          <dl className="mt-8 space-y-4 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-ink-500">{t("University")}</dt><dd className="text-end font-medium text-ink-900">{doc.universityName}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-500">{t("Major")}</dt><dd className="text-end font-medium text-ink-900">{doc.majorName}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-500">{t("Professor")}</dt><dd className="text-end font-medium text-ink-900">{doc.professorName ?? t("Not specified")}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-500">{t("Downloads")}</dt><dd className="font-medium text-ink-900">{formatNumber(doc.downloadCount + bump)}</dd></div>
            <div className="flex justify-between gap-4"><dt className="text-ink-500">{t("File")}</dt><dd className="truncate text-end font-medium text-ink-900" title={doc.originalFileName}>{doc.originalFileName}</dd></div>
            <div className="flex justify-between gap-4"><dt className="flex items-center gap-1 text-ink-500"><Calendar className="size-3.5" aria-hidden />{t("Uploaded")}</dt><dd className="font-medium text-ink-900">{formatDate(doc.createdAtUtc)}</dd></div>
            <div className="flex justify-between gap-4">
              <dt className="flex items-center gap-1 text-ink-500">{anonymous ? <EyeOff className="size-3.5" aria-hidden /> : <User className="size-3.5" aria-hidden />}{t("Shared by")}</dt>
              <dd className="font-medium text-ink-900">
                {anonymous ? doc.uploaderName : <Link to={`/users/${doc.uploaderUsername}`} className="text-accent-600 hover:text-accent-700">{doc.uploaderName}</Link>}
              </dd>
            </div>
          </dl>

          <div className="mt-8 flex flex-wrap gap-2 border-t border-ink-200 pt-6">
            <Button variant="ghost" size="sm" icon={Flag} onClick={() => setReporting(true)}>{t("Report")}</Button>
            {canManage && <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setEditing(true)}>{t("Edit")}</Button>}
            {canManage && <Button variant="ghost" size="sm" icon={Trash2} className="text-danger-600 hover:bg-danger-50" onClick={() => setDeleting(true)}>{t("Delete")}</Button>}
          </div>
        </aside>
      </div>

      <ReportModal documentId={doc.id} open={reporting} onClose={() => setReporting(false)} />
      {canManage && (
        <EditDocumentModal
          key={doc.updatedAtUtc ?? 'v0'}
          doc={doc}
          endpoint={isAdmin ? `/api/admin/documents/${doc.id}` : `/api/documents/${doc.id}`}
          open={editing}
          onClose={() => setEditing(false)}
          onSaved={reload}
        />
      )}
      <ConfirmDialog open={deleting} onClose={() => setDeleting(false)} onConfirm={remove} title={t("Delete this document?")} message={t("This permanently removes the document and its file. This can't be undone.")} />
    </div>
  )
}
