import { CheckCircle2, ChevronDown, MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button, ButtonLink, cx, Field, InlineError, Input, PageHeader, Select, Textarea } from '../components/ui'
import { api, ApiError } from '../lib/api'
import { useTitle } from '../lib/hooks'
import { t } from '../lib/i18n'

const FAQ: Array<{ q: string; a: React.ReactNode }> = [
  { q: t("How does uploading work?"), a: <>{t("Create a free account (instant — no email verification), open")} <Link to="/upload" className="font-semibold text-accent-600">{t("Upload")}</Link>{t(", pick your university, major and course, add a title, material type and term, then drop your file. It goes live immediately; there is no approval queue.")}</> },
  { q: t("Which file formats are supported?"), a: t("PDF, Word (.doc, .docx), PowerPoint (.ppt, .pptx), images (.png, .jpg, .webp) and .zip archives up to 25 MB. PDFs and images can be previewed in the browser; other formats can be downloaded.") },
  { q: t("Can I upload anonymously?"), a: t("Yes. Choose “Upload anonymously” on any single upload, or turn on Privacy Mode in Settings to hide your name across the whole site — including every past upload — and show “Anonymous” as the uploader.") },
  { q: t("Who can see my identity if I am anonymous?"), a: t("Other students cannot. Site administrators can see which account uploaded a file so they can moderate abuse, but this is never shown publicly.") },
  { q: t("What counts as academic integrity here?"), a: t("Share past exams, quizzes, notes and syllabi to help others study — not live or in-progress assessments. Never upload an exam before it has been taken, or material your instructor has asked to keep private. Use the Report button to flag anything that crosses the line.") },
  { q: t("My university or course is missing. What do I do?"), a: <>{t("All 20 universities are listed, but course lists are still growing. While uploading, choose your major and use “Can't find your course? Add it”. If your university needs a new major,")} <Link to="/contact" className="font-semibold text-accent-600">{t("contact us")}</Link> {t("and we will add it.")}</> },
  { q: t("How do I remove something I uploaded?"), a: t("Open the document while signed in and choose Delete. Removing it deletes the file permanently. If you can’t reach it, contact us and we will help.") },
]

function Item({ q, a, open, onToggle, id }: { q: string; a: React.ReactNode; open: boolean; onToggle: () => void; id: string }) {
  return (
    <div className="border-b border-ink-200">
      <h2 className="text-base">
        <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} className="flex w-full items-center justify-between gap-4 py-5 text-start font-sans text-base font-semibold text-ink-900 hover:text-accent-600">
          {q}
          <ChevronDown className={cx('size-5 shrink-0 text-ink-400 transition-transform duration-300', open && 'rotate-180 text-accent-600')} aria-hidden />
        </button>
      </h2>
      <div id={id} role="region" className={cx('grid transition-[grid-template-rows] duration-300 ease-out', open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
        <div className="overflow-hidden">
          <p className={cx('pb-5 text-ink-600 transition-opacity duration-300', open ? "opacity-100" : "opacity-0")}>{a}</p>
        </div>
      </div>
    </div>
  )
}

export function FaqPage() {
  useTitle(t("Help & FAQ"))
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="container-page max-w-3xl py-12">
      <PageHeader title={t("Help & FAQ")} subtitle={t("Quick answers about uploading, privacy and finding your courses.")} />
      <div className="mt-4">
        {FAQ.map((f, i) => <Item key={i} id={`faq-${i}`} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />)}
      </div>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-ink-50 p-6">
        <div><p className="font-semibold text-ink-900">{t("Still stuck?")}</p><p className="text-sm text-ink-500">{t("Send us a message and we'll get back to you.")}</p></div>
        <ButtonLink to="/contact">{t("Contact us")}</ButtonLink>
      </div>
    </div>
  )
}

const CATEGORIES = [t("General question"), t("Missing university or major"), t("Report a problem"), t("Copyright or takedown"), t("Feedback or idea")]

export function ContactPage() {
  useTitle(t("Contact"))
  const [f, setF] = useState({ name: '', email: '', category: CATEGORIES[0], subject: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<ApiError>()
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((v) => ({ ...v, [k]: e.target.value }))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      await api('/api/contact', { method: 'POST', body: { name: f.name, email: f.email, subject: `[${f.category}] ${f.subject}`.slice(0, 150), message: f.message } })
      setSent(true)
    } catch (err) {
      setError(err as ApiError)
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <div className="container-page flex min-h-[60vh] max-w-lg flex-col items-start justify-center">
        <MailCheck className="size-7 text-accent-600" aria-hidden />
        <h1 className="mt-6 text-3xl font-semibold">{t("Message sent")}</h1>
        <p className="mt-2 text-ink-500">{t("Thanks, {name}. We'll reply to {email} as soon as we can.", { name: f.name.split(' ')[0], email: f.email })}</p>
        <ButtonLink to="/" className="mt-8" variant="secondary">{t("Back to home")}</ButtonLink>
      </div>
    )
  }

  const fe = error?.fieldErrors ?? {}
  return (
    <div className="container-page max-w-2xl py-12">
      <PageHeader title={t("Contact us")} subtitle={t("Questions, a missing university, or something broken — we read everything.")} />
      <form onSubmit={submit} className="mt-8 space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label={t("Your name")} error={fe.name}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.name} required minLength={2} maxLength={100} value={f.name} onChange={set('name')} autoComplete="name" />}</Field>
          <Field label={t("Email")} error={fe.email}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.email} type="email" required value={f.email} onChange={set('email')} autoComplete="email" />}</Field>
        </div>
        <div className="grid gap-6 sm:grid-cols-[14rem_1fr]">
          <Field label={t("Category")}>{(id) => <Select id={id} value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>}</Field>
          <Field label={t("Subject")} error={fe.subject}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.subject} required minLength={3} maxLength={120} value={f.subject} onChange={set('subject')} />}</Field>
        </div>
        <Field label={t("Message")} error={fe.message} hint={t("At least 10 characters")}>{(id, d) => <Textarea id={id} aria-describedby={d} invalid={!!fe.message} required minLength={10} maxLength={4000} rows={7} value={f.message} onChange={set('message')} />}</Field>
        {error && !Object.keys(fe).length && <InlineError>{error.message}</InlineError>}
        <Button type="submit" size="lg" loading={busy} icon={CheckCircle2}>{t("Send message")}</Button>
      </form>
    </div>
  )
}
