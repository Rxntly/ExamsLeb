import { Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api, ApiError } from '../lib/api'
import { invalidateUniversities, useUniversities } from '../lib/catalog'
import { useAsync } from '../lib/hooks'
import type { Course, Major } from '../lib/types'
import { useToast } from './overlay'
import { Button, Field, Input, InlineError, Select } from './ui'
import { t } from '../lib/i18n'

/** University → Major → Course cascade, with optional quick "add a missing course". */
export function CoursePicker({
  value,
  onChange,
  allowCreate = false,
  error,
}: {
  value: number | null
  onChange: (courseId: number | null) => void
  allowCreate?: boolean
  error?: string
}) {
  const toast = useToast()
  const unis = useUniversities()
  const [uniId, setUniId] = useState<number | null>(null)
  const [majorId, setMajorId] = useState<number | null>(null)
  const [extra, setExtra] = useState<Course[]>([])
  const [adding, setAdding] = useState(false)
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [addError, setAddError] = useState('')
  const [saving, setSaving] = useState(false)

  // Hydrate the cascade from an existing course id (edit modal, ?courseId= deep links).
  useEffect(() => {
    if (value === null || uniId !== null) return
    api<Course>(`/api/courses/${value}`).then((c) => { setUniId(c.universityId); setMajorId(c.majorId) }).catch(() => undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const majors = useAsync((s) => (uniId ? api<Major[]>(`/api/universities/${uniId}/majors`, { signal: s }) : Promise.resolve([])), [uniId])
  const courses = useAsync((s) => (majorId ? api<Course[]>('/api/courses', { query: { majorId }, signal: s }) : Promise.resolve([])), [majorId])
  const courseList = [...(courses.data ?? []), ...extra.filter((e) => e.majorId === majorId && !(courses.data ?? []).some((c) => c.id === e.id))]

  const addCourse = async () => {
    if (!majorId) return
    setSaving(true)
    setAddError('')
    try {
      const c = await api<Course>('/api/courses', { method: 'POST', body: { majorId, code, name } })
      setExtra((x) => [...x, c])
      onChange(c.id)
      setAdding(false)
      setCode('')
      setName('')
      invalidateUniversities()
      toast.success(t("{code} is ready — it's selected below.", { code: c.code }))
    } catch (e) {
      setAddError(e instanceof ApiError ? e.message : t("Could not add the course."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t("University")}>
          {(id) => (
            <Select id={id} value={uniId ?? ''} onChange={(e) => { setUniId(e.target.value ? +e.target.value : null); setMajorId(null); onChange(null) }}>
              <option value="">{unis.loading ? t("Loading…") : t("Select a university")}</option>
              {unis.data?.map((u) => <option key={u.id} value={u.id}>{u.shortName} — {u.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label={t("Major")}>
          {(id) => (
            <Select id={id} value={majorId ?? ''} disabled={!uniId} onChange={(e) => { setMajorId(e.target.value ? +e.target.value : null); onChange(null) }}>
              <option value="">{!uniId ? t("Choose a university first") : majors.loading ? t("Loading…") : t("Select a major")}</option>
              {majors.data?.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
            </Select>
          )}
        </Field>
      </div>

      <Field label={t("Course")} error={error} hint={majorId && courseList.length === 0 && !courses.loading ? t("No courses yet for this major.") : undefined}>
        {(id, desc) => (
          <Select id={id} aria-describedby={desc} invalid={!!error} value={value ?? ''} disabled={!majorId} onChange={(e) => onChange(e.target.value ? +e.target.value : null)}>
            <option value="">{!majorId ? t("Choose a major first") : courses.loading ? t("Loading…") : t("Select a course")}</option>
            {courseList.map((c) => <option key={c.id} value={c.id}>{c.code} — {c.name}</option>)}
          </Select>
        )}
      </Field>

      {allowCreate && majorId && !adding && (
        <button type="button" onClick={() => setAdding(true)} className="inline-flex items-center gap-1 text-sm font-semibold text-accent-600 hover:text-accent-700">
          <Plus className="size-4" aria-hidden />{t("Can't find your course? Add it")}
        </button>
      )}
      {allowCreate && majorId && adding && (
        <div className="animate-fade-in space-y-4 rounded-xl bg-ink-50 p-4">
          <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
            <Field label={t("Course code")}>{(id) => <Input id={id} value={code} onChange={(e) => setCode(e.target.value)} placeholder={t("CMPS 200")} maxLength={30} />}</Field>
            <Field label={t("Course title")}>{(id) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Introduction to Programming")} maxLength={250} />}</Field>
          </div>
          {addError && <InlineError>{addError}</InlineError>}
          <div className="flex gap-3">
            <Button size="sm" loading={saving} disabled={code.trim().length < 2 || name.trim().length < 3} onClick={addCourse}>{t("Add course")}</Button>
            <Button size="sm" variant="ghost" onClick={() => { setAdding(false); setAddError('') }}>{t("Cancel")}</Button>
          </div>
        </div>
      )}
    </div>
  )
}
