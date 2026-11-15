import { useState } from 'react'
import { api, ApiError } from '../lib/api'
import { EXAM_LABELS, EXAM_TYPES, REPORT_REASONS, SEMESTERS } from '../lib/format'
import type { ExamType, Semester } from '../lib/types'
import { CoursePicker } from './CoursePicker'
import { Modal } from './overlay'
import { useToast } from './overlay'
import { Button, Field, InlineError, Input, Select, Textarea } from './ui'

export interface EditableDocument {
  id: number
  title: string
  description: string | null
  courseId: number
  examType: ExamType
  semester: Semester
  year: number
  professorName: string | null
  /** Per-upload anonymity flag; unknown (undefined) for views that don't expose it. */
  isAnonymous?: boolean
}

/** Edit metadata. `endpoint` is either /api/documents/{id} (owner) or /api/admin/documents/{id} (admin). */
export function EditDocumentModal({
  doc,
  endpoint,
  open,
  onClose,
  onSaved,
}: {
  doc: EditableDocument
  endpoint: string
  open: boolean
  onClose: () => void
  onSaved: () => void
}) {
  const toast = useToast()
  const [title, setTitle] = useState(doc.title)
  const [description, setDescription] = useState(doc.description ?? '')
  const [courseId, setCourseId] = useState<number | null>(doc.courseId)
  const [examType, setExamType] = useState<ExamType>(doc.examType)
  const [semester, setSemester] = useState<Semester>(doc.semester)
  const [year, setYear] = useState(String(doc.year))
  const [professor, setProfessor] = useState(doc.professorName ?? '')
  const [anonymous, setAnonymous] = useState(doc.isAnonymous ?? false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<ApiError>()

  const save = async () => {
    if (!courseId) return
    setSaving(true)
    setError(undefined)
    try {
      await api(endpoint, {
        method: 'PUT',
        body: { title, description: description || null, courseId, examType, semester, year: Number(year), professorName: professor || null, isAnonymous: anonymous },
      })
      toast.success('Changes saved.')
      onSaved()
      onClose()
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title="Edit details"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={saving} disabled={!courseId || title.trim().length < 3} onClick={save}>Save changes</Button>
        </>
      }
    >
      <div className="space-y-6">
        <Field label="Title" error={error?.fieldErrors.title}>{(id) => <Input id={id} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />}</Field>
        <CoursePicker value={courseId} onChange={setCourseId} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Material type">
            {(id) => (
              <Select id={id} value={examType} onChange={(e) => setExamType(e.target.value as ExamType)}>
                {EXAM_TYPES.map((t) => <option key={t} value={t}>{EXAM_LABELS[t]}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Semester">
            {(id) => (
              <Select id={id} value={semester} onChange={(e) => setSemester(e.target.value as Semester)}>
                {SEMESTERS.map((s) => <option key={s}>{s}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Year" error={error?.fieldErrors.year}>{(id) => <Input id={id} type="number" value={year} onChange={(e) => setYear(e.target.value)} />}</Field>
        </div>
        <Field label="Professor" optional>{(id) => <Input id={id} value={professor} maxLength={150} onChange={(e) => setProfessor(e.target.value)} />}</Field>
        <Field label="Description" optional>{(id) => <Textarea id={id} rows={3} value={description} maxLength={2000} onChange={(e) => setDescription(e.target.value)} />}</Field>
        {doc.isAnonymous !== undefined && (
          <label className="flex items-center gap-3 text-sm text-ink-700">
            <input type="checkbox" checked={anonymous} onChange={(e) => setAnonymous(e.target.checked)} className="size-4 accent-accent-600" />
            Always show this upload as anonymous
          </label>
        )}
        {error && !Object.keys(error.fieldErrors).length && <InlineError>{error.message}</InlineError>}
      </div>
    </Modal>
  )
}

export function ReportModal({ documentId, open, onClose }: { documentId: number; open: boolean; onClose: () => void }) {
  const toast = useToast()
  const [reason, setReason] = useState(REPORT_REASONS[0])
  const [details, setDetails] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const send = async () => {
    setBusy(true)
    setError('')
    try {
      await api(`/api/documents/${documentId}/report`, { method: 'POST', body: { reason, details: details || null } })
      toast.success('Thanks — our moderators will review this document.')
      setDetails('')
      onClose()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not send the report.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Report this document"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={busy} onClick={send}>Send report</Button>
        </>
      }
    >
      <div className="space-y-6">
        <Field label="What's wrong?">
          {(id) => <Select id={id} value={reason} onChange={(e) => setReason(e.target.value)}>{REPORT_REASONS.map((r) => <option key={r}>{r}</option>)}</Select>}
        </Field>
        <Field label="Details" optional hint="Tell us what a moderator should look at.">
          {(id, d) => <Textarea id={id} aria-describedby={d} rows={4} value={details} maxLength={1000} onChange={(e) => setDetails(e.target.value)} />}
        </Field>
        {error && <InlineError>{error}</InlineError>}
      </div>
    </Modal>
  )
}
