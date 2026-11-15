import { BookOpen, FileText, GraduationCap, Loader2, Search } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { getUniversities } from '../lib/catalog'
import { examLabel } from '../lib/format'
import { useDebounced } from '../lib/hooks'
import type { Course, DocumentSummary, Paged, University } from '../lib/types'
import { cx } from './ui'
import { t } from '../lib/i18n'

interface Hit {
  key: string
  to: string
  icon: typeof Search
  title: string
  meta: string
}

/** Instant global search: courses, exams (title/professor/course/university) and universities as you type. */
export function SearchBox({ variant = 'hero', initial = '' }: { variant?: 'hero' | 'compact'; initial?: string }) {
  const navigate = useNavigate()
  const [q, setQ] = useState(initial)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [loading, setLoading] = useState(false)
  const [hits, setHits] = useState<Hit[]>([])
  const debounced = useDebounced(q.trim(), 250)
  const wrapRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  useEffect(() => {
    if (debounced.length < 2) {
      setHits([])
      return
    }
    const ctrl = new AbortController()
    setLoading(true)
    Promise.all([
      api<Course[]>('/api/courses', { query: { search: debounced, take: 4, sort: 'popular' }, signal: ctrl.signal }),
      api<Paged<DocumentSummary>>('/api/documents', { query: { search: debounced, pageSize: 4 }, signal: ctrl.signal }),
      getUniversities(),
    ])
      .then(([courses, docs, unis]) => {
        const needle = debounced.toLowerCase()
        const uniHits = unis
          .filter((u: University) => u.name.toLowerCase().includes(needle) || u.shortName.toLowerCase().includes(needle))
          .slice(0, 2)
        setHits([
          ...uniHits.map((u) => ({ key: `u${u.id}`, to: `/universities/${u.slug}`, icon: GraduationCap, title: u.name, meta: `${u.shortName} · ${u.documentCount} documents` })),
          ...courses.map((c) => ({ key: `c${c.id}`, to: `/courses/${c.id}`, icon: BookOpen, title: `${c.code} · ${c.name}`, meta: `${c.universityShortName} · ${c.documentCount} documents` })),
          ...docs.items.map((d) => ({ key: `d${d.id}`, to: `/documents/${d.id}`, icon: FileText, title: d.title, meta: `${examLabel(d.examType)} · ${d.courseCode} · ${d.universityShortName}` })),
        ])
        setActive(-1)
        setLoading(false)
      })
      .catch((e: unknown) => {
        if (!(e instanceof DOMException)) setLoading(false)
      })
    return () => ctrl.abort()
  }, [debounced])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const go = (to: string) => {
    setOpen(false)
    navigate(to)
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (active >= 0 && hits[active]) return go(hits[active].to)
    if (q.trim()) go(`/search?q=${encodeURIComponent(q.trim())}`)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, hits.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, -1)) }
    else if (e.key === 'Escape') setOpen(false)
  }

  const hero = variant === 'hero'
  const showPanel = open && debounced.length >= 2
  const grouped = useMemo(() => hits, [hits])

  return (
    <div ref={wrapRef} className="relative w-full">
      <form onSubmit={submit} role="search">
        <div
          className={cx(
            'flex items-center gap-3 border bg-white transition focus-within:border-accent-600 focus-within:ring-2 focus-within:ring-accent-600/20',
            hero ? "h-14 rounded-lg border-ink-300 px-4" : "h-10 rounded-lg border-ink-300 px-3",
          )}
        >
          {loading ? <Loader2 className="size-5 shrink-0 animate-spin text-ink-400" aria-hidden /> : <Search className="size-5 shrink-0 text-ink-400" aria-hidden />}
          <input
            value={q}
            onChange={(e) => { setQ(e.target.value); setOpen(true) }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKey}
            role="combobox"
            aria-expanded={showPanel}
            aria-controls={listId}
            aria-autocomplete="list"
            placeholder={hero ? t("Course code or title") : t("Search exams and courses")}
            aria-label={t("Search exams and courses")}
            className="min-w-0 flex-1 bg-transparent text-base text-ink-900 outline-none placeholder:text-ink-400"
          />
          {hero && (
            <button type="submit" className="hidden h-10 rounded-lg bg-accent-600 px-5 text-sm font-semibold text-white transition hover:bg-accent-700 active:translate-y-px sm:block">
              {t("Search")}
            </button>
          )}
        </div>
      </form>

      {showPanel && (
        <ul
          id={listId}
          role="listbox"
          className="animate-pop absolute inset-x-0 top-full z-40 mt-2 max-h-96 overflow-y-auto rounded-xl border border-ink-200 bg-white p-2 text-start shadow-pop"
        >
          {grouped.length === 0 && !loading && <li className="px-3 py-6 text-center text-sm text-ink-500">{t("No matches for “{q}”. Press Enter to search everything.", { q: debounced })}</li>}
          {grouped.map((h, i) => (
            <li key={h.key} role="option" aria-selected={i === active}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onClick={() => go(h.to)}
                className={cx('flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start', i === active ? "bg-accent-50" : "hover:bg-ink-50")}
              >
                <h.icon className="size-4 shrink-0 text-ink-400" aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-ink-900">{h.title}</span>
                  <span className="block truncate text-xs text-ink-500">{h.meta}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
