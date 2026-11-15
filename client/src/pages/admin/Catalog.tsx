import { BookOpen, ChevronRight, GraduationCap, Layers, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog, Modal, useToast } from '../../components/overlay'
import { UniBadge, Button, cx, EmptyState, ErrorState, Field, InlineError, Input, ListSkeleton } from '../../components/ui'
import { api, ApiError } from '../../lib/api'
import { invalidateUniversities } from '../../lib/catalog'
import { useAsync } from '../../lib/hooks'
import type { Course, Major, University } from '../../lib/types'
import { t } from '../../lib/i18n'

type Level = 'university' | 'major' | 'course'
type Editing = { level: Level; id?: number; values: Record<string, string> } | null

const FIELDS: Record<Level, Array<{ key: string; label: string; optional?: boolean; placeholder?: string; max: number }>> = {
  university: [
    { key: 'name', label: t("Full name"), placeholder: t("American University of Beirut"), max: 200 },
    { key: 'shortName', label: t("Acronym"), placeholder: t("AUB"), max: 20 },
    { key: 'city', label: t("City"), optional: true, max: 100 },
    { key: 'website', label: t("Website"), optional: true, placeholder: 'https://…', max: 200 },
  ],
  major: [{ key: 'name', label: t("Major / department name"), placeholder: t("Computer Science"), max: 200 }],
  course: [
    { key: 'code', label: t("Course code"), placeholder: t("CMPS 200"), max: 30 },
    { key: 'name', label: t("Course title"), placeholder: t("Introduction to Programming"), max: 250 },
  ],
}

function FormModal({ editing, parent, onClose, onSaved }: { editing: NonNullable<Editing>; parent: { universityId?: number; majorId?: number }; onClose: () => void; onSaved: () => void }) {
  const toast = useToast()
  const [values, setValues] = useState(editing.values)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ApiError>()
  const { level, id } = editing

  const save = async () => {
    setBusy(true)
    setError(undefined)
    const path = level === 'university' ? 'universities' : level === 'major' ? 'majors' : 'courses'
    const body =
      level === 'university' ? { name: values.name, shortName: values.shortName, city: values.city || null, website: values.website || null }
      : level === 'major' ? { universityId: parent.universityId, name: values.name }
      : { majorId: parent.majorId, code: values.code, name: values.name }
    try {
      await api(`/api/admin/${path}${id ? `/${id}` : ''}`, { method: id ? 'PUT' : 'POST', body })
      invalidateUniversities()
      toast.success(id ? t("Saved.") : t("Created."))
      onSaved()
      onClose()
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={id ? t("Edit {item}", { item: t(level) }) : t("New {item}", { item: t(level) })} footer={<><Button variant="secondary" onClick={onClose}>{t("Cancel")}</Button><Button loading={busy} onClick={save}>{t("Save")}</Button></>}>
      <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); void save() }}>
        {FIELDS[level].map((f) => (
          <Field key={f.key} label={f.label} optional={f.optional} error={error?.fieldErrors[f.key]}>
            {(fid, d) => <Input id={fid} aria-describedby={d} invalid={!!error?.fieldErrors[f.key]} value={values[f.key] ?? ''} maxLength={f.max} placeholder={f.placeholder} onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))} />}
          </Field>
        ))}
        {error && !Object.keys(error.fieldErrors).length && <InlineError>{error.message}</InlineError>}
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

function Row({ selected, onSelect, onEdit, onDelete, children, label }: { selected?: boolean; onSelect?: () => void; onEdit: () => void; onDelete: () => void; children: React.ReactNode; label: string }) {
  return (
    <li className={cx('group flex items-center gap-1 pe-2', selected ? "bg-accent-50" : "hover:bg-ink-50")}>
      {onSelect ? (
        <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 items-center justify-between gap-2 px-4 py-3 text-start text-sm">{children}<ChevronRight className="size-4 shrink-0 text-ink-300 rtl:rotate-180" aria-hidden /></button>
      ) : (
        <div className="flex min-w-0 flex-1 items-center justify-between gap-2 px-4 py-3 text-sm">{children}</div>
      )}
      <button aria-label={t("Edit {name}", { name: label })} onClick={onEdit} className="shrink-0 rounded-md p-2 text-ink-500 hover:bg-white hover:text-ink-800"><Pencil className="size-4" aria-hidden /></button>
      <button aria-label={t("Delete {name}", { name: label })} onClick={onDelete} className="shrink-0 rounded-md p-2 text-ink-500 hover:bg-white hover:text-danger-600"><Trash2 className="size-4" aria-hidden /></button>
    </li>
  )
}

function Column({ title, icon: Icon, onAdd, addLabel, disabled, children }: { title: string; icon: typeof Layers; onAdd?: () => void; addLabel: string; disabled?: boolean; children: React.ReactNode }) {
  return (
    <section className="sheet min-w-0 p-4" aria-label={title}>
      <div className="flex min-h-12 items-center justify-between gap-2 border-b border-ink-200 pb-3">
        <h2 className="flex items-center gap-2 text-base font-semibold"><Icon className="size-4 text-accent-600" aria-hidden />{title}</h2>
        {onAdd && <Button size="sm" variant="secondary" icon={Plus} onClick={onAdd} disabled={disabled}>{addLabel}</Button>}
      </div>
      <div className="max-h-[32rem] overflow-y-auto">{children}</div>
    </section>
  )
}

export default function Catalog() {
  const toast = useToast()
  const [uniId, setUniId] = useState<number | null>(null)
  const [majorId, setMajorId] = useState<number | null>(null)
  const [editing, setEditing] = useState<Editing>(null)
  const [deleting, setDeleting] = useState<{ level: Level; id: number; label: string } | null>(null)

  const unis = useAsync((s) => api<University[]>('/api/universities', { signal: s }), [])
  const majors = useAsync((s) => (uniId ? api<Major[]>(`/api/universities/${uniId}/majors`, { signal: s }) : Promise.resolve([])), [uniId])
  const courses = useAsync((s) => (majorId ? api<Course[]>('/api/courses', { query: { majorId }, signal: s }) : Promise.resolve([])), [majorId])

  const refreshAll = () => { unis.reload(); majors.reload(); courses.reload() }
  const remove = async () => {
    if (!deleting) return
    const path = deleting.level === 'university' ? 'universities' : deleting.level === 'major' ? 'majors' : 'courses'
    try {
      await api(`/api/admin/${path}/${deleting.id}`, { method: 'DELETE' })
      invalidateUniversities()
      toast.success(t("Deleted {name}.", { name: deleting.label }))
      if (deleting.level === 'university' && uniId === deleting.id) { setUniId(null); setMajorId(null) }
      if (deleting.level === 'major' && majorId === deleting.id) setMajorId(null)
      setDeleting(null)
      refreshAll()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : t("Could not delete."))
      setDeleting(null)
    }
  }

  const list = <T,>(state: { error?: ApiError; loading: boolean; data?: T[]; reload: () => void }, empty: string, render: (items: T[]) => React.ReactNode) =>
    state.error ? <ErrorState error={state.error} onRetry={state.reload} className="py-8" />
    : state.loading && !state.data ? <ListSkeleton rows={4} />
    : state.data && state.data.length === 0 ? <EmptyState icon={BookOpen} title={empty} className="py-10" />
    : <ul className="divide-y divide-ink-200">{render(state.data ?? [])}</ul>

  return (
    <div>
      <p className="mb-6 text-sm text-ink-500">{t("Select a university to manage its majors, then a major to manage its courses. Items with uploaded documents can't be deleted until those documents are removed or moved.")}</p>
      <div className="grid gap-6 lg:grid-cols-3">
        <Column title={t("Universities")} icon={GraduationCap} addLabel={t("Add")} onAdd={() => setEditing({ level: 'university', values: {} })}>
          {list(unis, t("No universities"), (items) => items.map((u) => (
            <Row key={u.id} label={u.shortName} selected={uniId === u.id} onSelect={() => { setUniId(u.id); setMajorId(null) }}
              onEdit={() => setEditing({ level: 'university', id: u.id, values: { name: u.name, shortName: u.shortName, city: u.city ?? '', website: u.website ?? '' } })}
              onDelete={() => setDeleting({ level: 'university', id: u.id, label: u.shortName })}>
              <span className="flex min-w-0 items-center gap-2"><UniBadge code={u.shortName} className="shrink-0" /><span className="line-clamp-2 min-w-0 break-words text-ink-700" title={u.name}>{u.name}</span></span>
            </Row>
          )))}
        </Column>
        <Column title={t("Majors")} icon={Layers} addLabel={t("Add")} disabled={!uniId} onAdd={() => setEditing({ level: 'major', values: {} })}>
          {!uniId ? <p className="py-10 text-center text-sm text-ink-500">{t("Select a university")}</p> : list(majors, t("No majors yet"), (items) => items.map((m) => (
            <Row key={m.id} label={m.name} selected={majorId === m.id} onSelect={() => setMajorId(m.id)}
              onEdit={() => setEditing({ level: 'major', id: m.id, values: { name: m.name } })}
              onDelete={() => setDeleting({ level: 'major', id: m.id, label: m.name })}>
              <span className="line-clamp-2 min-w-0 break-words text-ink-800">{m.name} <span className="text-xs text-ink-500">· {m.courseCount}</span></span>
            </Row>
          )))}
        </Column>
        <Column title={t("Courses")} icon={BookOpen} addLabel={t("Add")} disabled={!majorId} onAdd={() => setEditing({ level: 'course', values: {} })}>
          {!majorId ? <p className="py-10 text-center text-sm text-ink-500">{t("Select a major")}</p> : list(courses, t("No courses yet"), (items) => items.map((c) => (
            <Row key={c.id} label={c.code}
              onEdit={() => setEditing({ level: 'course', id: c.id, values: { code: c.code, name: c.name } })}
              onDelete={() => setDeleting({ level: 'course', id: c.id, label: c.code })}>
              <span className="min-w-0 break-words"><strong className="font-mono text-[0.8125rem] text-ink-900">{c.code}</strong> <span className="text-ink-600">{c.name}</span> <span className="whitespace-nowrap text-xs text-ink-500">· {c.documentCount} {t("docs")}</span></span>
            </Row>
          )))}
        </Column>
      </div>

      {editing && <FormModal key={`${editing.level}-${editing.id ?? 'new'}`} editing={editing} parent={{ universityId: uniId ?? undefined, majorId: majorId ?? undefined }} onClose={() => setEditing(null)} onSaved={refreshAll} />}
      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} onConfirm={remove} title={t("Delete {name}?", { name: deleting?.label ?? "" })} message={deleting?.level === 'course' ? t("This course will be removed.") : t("This also removes everything beneath {name} (majors and courses).", { name: deleting?.label ?? "" })} />
    </div>
  )
}
