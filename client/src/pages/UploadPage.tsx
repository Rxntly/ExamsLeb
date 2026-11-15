import { FileUp, Info, X } from 'lucide-react'
import { useRef, useState, type DragEvent, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { CoursePicker } from '../components/CoursePicker'
import { useToast } from '../components/overlay'
import { Button, cx, Field, InlineError, Input, Select, Textarea } from '../components/ui'
import { ApiError, uploadForm } from '../lib/api'
import { EXAM_LABELS, EXAM_TYPES, formatBytes, SEMESTERS } from '../lib/format'
import { useTitle } from '../lib/hooks'
import type { DocumentDetail, ExamType, Semester } from '../lib/types'
import { t } from '../lib/i18n'

const ALLOWED = [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".png", ".jpg", ".jpeg", ".webp", ".zip"]
const MAX_BYTES = 25 * 1024 * 1024

function currentSemester(): { semester: Semester; year: number } {
  const d = new Date()
  const m = d.getMonth()
  return { semester: m >= 8 ? 'Fall' : m >= 5 ? 'Summer' : m >= 1 ? 'Spring' : 'Fall', year: d.getFullYear() }
}

export default function UploadPage() {
  useTitle(t("Upload material"))
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const initial = currentSemester()
  const inputRef = useRef<HTMLInputElement>(null)

  const [courseId, setCourseId] = useState<number | null>(params.get('courseId') ? Number(params.get('courseId')) : null)
  const [title, setTitle] = useState('')
  const [examType, setExamType] = useState<ExamType>('Exam1')
  const [semester, setSemester] = useState<Semester>(initial.semester)
  const [year, setYear] = useState(String(initial.year))
  const [professor, setProfessor] = useState('')
  const [description, setDescription] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState<ApiError>()
  const [courseError, setCourseError] = useState('')

  const pick = (f: File | undefined) => {
    if (!f) return
    const ext = '.' + (f.name.split('.').pop() ?? '').toLowerCase()
    if (!ALLOWED.includes(ext)) return setFileError(t("“{ext}” files aren't supported. Use PDF, Word, PowerPoint, an image or a ZIP.", { ext }))
    if (f.size > MAX_BYTES) return setFileError(t("That file is {size}. The limit is 25 MB.", { size: formatBytes(f.size) }))
    if (f.size === 0) return setFileError(t("That file is empty."))
    setFileError('')
    setFile(f)
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 200))
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    pick(e.dataTransfer.files[0])
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(undefined)
    if (!courseId) return setCourseError(t("Choose the course this belongs to."))
    if (!file) return setFileError(t("Add the file you want to share."))
    setCourseError('')
    const form = new FormData()
    form.set('file', file)
    form.set('title', title.trim())
    form.set('courseId', String(courseId))
    form.set('examType', examType)
    form.set('semester', semester)
    form.set('year', year)
    if (professor.trim()) form.set('professorName', professor.trim())
    if (description.trim()) form.set('description', description.trim())
    form.set('isAnonymous', String(anonymous))
    setProgress(0)
    try {
      const doc = await uploadForm<DocumentDetail>('/api/documents', form, setProgress)
      toast.success(t("Your upload is live."))
      navigate(`/documents/${doc.id}`)
    } catch (err) {
      setError(err as ApiError)
      setProgress(null)
    }
  }

  const busy = progress !== null

  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">{t("Upload material")}</h1>
      <p className="mt-2 text-ink-500">{t("Share an exam, quiz or notes. It goes live the moment you submit — there's no approval queue.")}</p>

      <form onSubmit={submit} className="mt-10 space-y-12" noValidate>
        <section aria-labelledby="s-course" className="space-y-6">
          <h2 id="s-course" className="text-lg font-semibold">{t("1. Which course?")}</h2>
          <CoursePicker value={courseId} onChange={(id) => { setCourseId(id); setCourseError('') }} allowCreate error={courseError} />
        </section>

        <section aria-labelledby="s-details" className="space-y-6">
          <h2 id="s-details" className="text-lg font-semibold">{t("2. Details")}</h2>
          <Field label={t("Document title")} error={error?.fieldErrors.title}>
            {(id, d) => <Input id={id} aria-describedby={d} invalid={!!error?.fieldErrors.title} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} placeholder={t("e.g. CMPS 200 Midterm — Fall 2024")} required />}
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t("Material type")}>
              {(id) => (
                <Select id={id} value={examType} onChange={(e) => setExamType(e.target.value as ExamType)}>
                  {EXAM_TYPES.map((x) => <option key={x} value={x}>{EXAM_LABELS[x]}</option>)}
                </Select>
              )}
            </Field>
            <Field label={t("Semester")}>
              {(id) => (
                <Select id={id} value={semester} onChange={(e) => setSemester(e.target.value as Semester)}>
                  {SEMESTERS.map((s) => <option key={s} value={s}>{t(s)}</option>)}
                </Select>
              )}
            </Field>
            <Field label={t("Academic year")} error={error?.fieldErrors.year}>
              {(id) => <Input id={id} type="number" min={1990} max={new Date().getFullYear() + 1} value={year} onChange={(e) => setYear(e.target.value)} invalid={!!error?.fieldErrors.year} />}
            </Field>
          </div>
          <Field label={t("Professor")} optional>{(id) => <Input id={id} value={professor} maxLength={150} onChange={(e) => setProfessor(e.target.value)} placeholder={t("Dr. Jane Doe")} />}</Field>
          <Field label={t("Notes for other students")} optional>{(id) => <Textarea id={id} rows={3} value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} placeholder={t("Anything useful: which chapters it covers, whether it has solutions…")} />}</Field>
        </section>

        <section aria-labelledby="s-file" className="space-y-4">
          <h2 id="s-file" className="text-lg font-semibold">{t("3. File")}</h2>
          {file ? (
            <div className="animate-pop flex items-center gap-4 rounded-xl border border-ink-200 p-4">
              <span className="inline-flex size-10 items-center justify-center rounded-lg bg-accent-50 text-accent-600"><FileUp className="size-5" aria-hidden /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink-900">{file.name}</span>
                <span className="block text-xs text-ink-500">{formatBytes(file.size)}</span>
              </span>
              {!busy && <button type="button" aria-label={t("Remove file")} onClick={() => setFile(null)} className="rounded-md p-2 text-ink-500 hover:bg-ink-100"><X className="size-4" aria-hidden /></button>}
            </div>
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current?.click()}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click() } }}
              role="button"
              tabIndex={0}
              aria-label={t("Choose a file to upload")}
              className={cx('flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition', dragging ? "scale-[1.01] border-accent-600 bg-accent-50" : "border-ink-200 hover:border-accent-500 hover:bg-ink-50", fileError && 'border-danger-600')}
            >
              <FileUp className={cx('size-8 transition', dragging ? "text-accent-600" : "text-ink-400")} aria-hidden />
              <p className="mt-3 text-sm font-semibold text-ink-900">{t("Drag a file here, or click to browse")}</p>
              <p className="mt-1 text-xs text-ink-500">{t("PDF, Word, PowerPoint, images or ZIP · up to 25 MB")}</p>
            </div>
          )}
          <input ref={inputRef} type="file" hidden accept={ALLOWED.join(',')} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = '' }} />
          {fileError && <p role="alert" className="text-xs text-danger-600">{fileError}</p>}
        </section>

        <section aria-labelledby="s-privacy" className="space-y-4">
          <h2 id="s-privacy" className="text-lg font-semibold">{t("4. Who gets credit?")}</h2>
          <fieldset className="space-y-3">
            <legend className="sr-only">{t("Uploader visibility")}</legend>
            {[
              { v: false, t: t("Use my profile setting"), d: user?.isProfilePrivate ? t("Your profile is private, so this will show as Anonymous.") : t("Shown as {name}. You can switch on Privacy Mode in Settings to hide all uploads at once.", { name: user?.fullName ?? t("your name") }) },
              { v: true, t: t("Upload anonymously"), d: t("Only this upload is shown as Anonymous, whatever your profile setting.") },
            ].map((o) => (
              <label key={String(o.v)} className={cx('flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition', anonymous === o.v ? "border-accent-600 bg-accent-50" : "border-ink-200 hover:border-ink-300")}>
                <input type="radio" name="anon" checked={anonymous === o.v} onChange={() => setAnonymous(o.v)} className="mt-1 size-4 accent-accent-600" />
                <span><span className="block text-sm font-semibold text-ink-900">{o.t}</span><span className="block text-sm text-ink-500">{o.d}</span></span>
              </label>
            ))}
          </fieldset>
          <p className="flex items-start gap-2 text-xs text-ink-500"><Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />{t("Only upload material you have the right to share. Admins can see who uploaded what for moderation.")}</p>
        </section>

        {error && !Object.keys(error.fieldErrors).length && <InlineError>{error.message}</InlineError>}

        {busy && (
          <div aria-live="polite">
            <div className="h-2 overflow-hidden rounded-full bg-ink-100"><div className="h-full rounded-full bg-accent-600 transition-all duration-200" style={{ width: `${progress}%` }} /></div>
            <p className="mt-2 text-xs text-ink-500">{progress === 100 ? t("Finishing up…") : `Uploading… ${progress}%`}</p>
          </div>
        )}

        <div className="flex gap-3 border-t border-ink-200 pt-6">
          <Button type="submit" size="lg" loading={busy}>{t("Publish upload")}</Button>
          <Button type="button" size="lg" variant="ghost" onClick={() => navigate(-1)} disabled={busy}>{t("Cancel")}</Button>
        </div>
      </form>
    </div>
  )
}
