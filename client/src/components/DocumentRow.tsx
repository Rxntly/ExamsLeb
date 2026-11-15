import { Download } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fileUrl } from '../lib/api'
import { examLabel, formatNumber, termLabel, timeAgo } from '../lib/format'
import { ExamBadge } from './ui'
import type { DocumentSummary } from '../lib/types'
import { t } from '../lib/i18n'

/** One exam as a row on the page grid: code, title and people, then type, term and downloads in aligned columns. */
export function DocumentRow({ doc, showCourse = true }: { doc: DocumentSummary; showCourse?: boolean }) {
  const anonymous = doc.uploaderUsername === null
  return (
    <article className="group relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-accent-50 sm:grid-cols-[5.5rem_1fr_7rem_auto] sm:px-5">
      <div className="hidden min-w-0 sm:block">
        {showCourse ? (
          <Link to={`/courses/${doc.courseId}`} className="inline-block rounded-sm border border-ink-200 bg-ink-50 px-1.5 py-0.5 font-mono text-[0.8125rem] font-medium text-ink-600 hover:border-accent-600 hover:text-accent-700">
            {doc.courseCode}
          </Link>
        ) : (
          <span className="text-xs text-ink-500">{doc.universityShortName}</span>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="truncate font-sans text-[0.9375rem] font-semibold tracking-normal text-ink-900">
          <Link to={`/documents/${doc.id}`} className="after:absolute after:inset-0 hover:text-accent-700 focus-visible:outline-offset-[-2px]">
            {doc.title}
          </Link>
        </h3>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-ink-500">
          {showCourse && <span className="font-mono sm:hidden">{doc.courseCode}</span>}
          <span className="sm:hidden">{examLabel(doc.examType)} · {termLabel(doc.semester, doc.year)} ·</span>
          <span>{doc.universityShortName}</span>
          {doc.professorName && <span>· {doc.professorName}</span>}
          <span className="relative z-10">
            · {anonymous ? doc.uploaderName : <Link to={`/users/${doc.uploaderUsername}`} className="hover:text-accent-700 hover:underline">{doc.uploaderName}</Link>}
          </span>
          <span>· {timeAgo(doc.createdAtUtc)}</span>
        </p>
      </div>
      <div className="hidden text-xs sm:block">
        <ExamBadge type={doc.examType} />
        <p className="mt-1 text-ink-500">{termLabel(doc.semester, doc.year)}</p>
      </div>
      <div className="relative z-10 flex items-center gap-3 justify-self-end">
        <span className="hidden items-center gap-1 text-xs text-ink-500 sm:inline-flex" title={t("Downloads")}>
          {formatNumber(doc.downloadCount)}
        </span>
        <a
          href={fileUrl.download(doc.id)}
          aria-label={t("Download {title}", { title: doc.title })}
          className="inline-flex size-11 items-center justify-center rounded-lg border border-ink-300 bg-white text-ink-700 transition hover:border-accent-600 hover:text-accent-700 sm:size-9"
        >
          <Download className="size-4" aria-hidden />
        </a>
      </div>
    </article>
  )
}
