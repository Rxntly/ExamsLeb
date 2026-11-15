import { Download, Eye, GraduationCap, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fileUrl } from '../lib/api'
import { formatNumber, termLabel, timeAgo } from '../lib/format'
import type { DocumentSummary } from '../lib/types'
import { Badge, ButtonLink, ExamBadge } from './ui'

/** One document in a feed/list. Rows (not cards) keep long lists scannable. */
export function DocumentRow({ doc, showCourse = true }: { doc: DocumentSummary; showCourse?: boolean }) {
  const anonymous = doc.uploaderUsername === null
  return (
    <article className="group grid gap-3 py-4 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <ExamBadge type={doc.examType} />
          {showCourse && (
            <Link to={`/courses/${doc.courseId}`} className="text-sm font-semibold text-ink-800 hover:text-accent-600">
              {doc.courseCode}
            </Link>
          )}
          <Badge>
            <GraduationCap className="size-3" aria-hidden />
            {doc.universityShortName}
          </Badge>
          <span className="text-sm text-ink-500">{termLabel(doc.semester, doc.year)}</span>
        </div>
        <h3 className="mt-2 truncate font-sans text-base font-semibold tracking-normal text-ink-900">
          <Link to={`/documents/${doc.id}`} className="hover:text-accent-600">
            {doc.title}
          </Link>
        </h3>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-500">
          {doc.professorName && <span>{doc.professorName}</span>}
          <span className="inline-flex items-center gap-1">
            <User className="size-3.5" aria-hidden />
            {anonymous ? (
              <span>{doc.uploaderName}</span>
            ) : (
              <Link to={`/users/${doc.uploaderUsername}`} className="hover:text-accent-600">
                {doc.uploaderName}
              </Link>
            )}
          </span>
          <span>{timeAgo(doc.createdAtUtc)}</span>
        </p>
      </div>
      <div className="flex items-center gap-3 sm:justify-end">
        <span className="inline-flex items-center gap-1 text-sm text-ink-500" title="Downloads">
          <Download className="size-4" aria-hidden />
          {formatNumber(doc.downloadCount)}
        </span>
        <ButtonLink to={`/documents/${doc.id}`} variant="secondary" size="sm" icon={Eye}>
          View
        </ButtonLink>
        <a
          href={fileUrl.download(doc.id)}
          aria-label={`Download ${doc.title}`}
          className="inline-flex size-8 items-center justify-center rounded-lg text-ink-500 transition hover:bg-accent-50 hover:text-accent-600"
        >
          <Download className="size-4" aria-hidden />
        </a>
      </div>
    </article>
  )
}
