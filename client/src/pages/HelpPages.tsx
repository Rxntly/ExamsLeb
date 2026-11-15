import { CheckCircle2, ChevronDown, MailCheck } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Button, ButtonLink, cx, Field, InlineError, Input, PageHeader, Select, Textarea } from '../components/ui'
import { api, ApiError } from '../lib/api'
import { useTitle } from '../lib/hooks'

const FAQ: Array<{ q: string; a: React.ReactNode }> = [
  { q: 'How does uploading work?', a: <>Create a free account (instant — no email verification), open <Link to="/upload" className="font-semibold text-accent-600">Upload</Link>, pick your university, major and course, add a title, material type and term, then drop your file. It goes live immediately; there is no approval queue.</> },
  { q: 'Which file formats are supported?', a: 'PDF, Word (.doc, .docx), PowerPoint (.ppt, .pptx), images (.png, .jpg, .webp) and .zip archives up to 25 MB. PDFs and images can be previewed in the browser; other formats can be downloaded.' },
  { q: 'Can I upload anonymously?', a: 'Yes. Choose “Upload anonymously” on any single upload, or turn on Privacy Mode in Settings to hide your name across the whole site — including every past upload — and show “Anonymous” as the uploader.' },
  { q: 'Who can see my identity if I am anonymous?', a: 'Other students cannot. Site administrators can see which account uploaded a file so they can moderate abuse, but this is never shown publicly.' },
  { q: 'What counts as academic integrity here?', a: 'Share past exams, quizzes, notes and syllabi to help others study — not live or in-progress assessments. Never upload an exam before it has been taken, or material your instructor has asked to keep private. Use the Report button to flag anything that crosses the line.' },
  { q: 'My university or course is missing. What do I do?', a: <>All 20 universities are listed, but course lists are still growing. While uploading, choose your major and use “Can&apos;t find your course? Add it”. If your university needs a new major, <Link to="/contact" className="font-semibold text-accent-600">contact us</Link> and we will add it.</> },
  { q: 'How do I remove something I uploaded?', a: 'Open the document while signed in and choose Delete. Removing it deletes the file permanently. If you can’t reach it, contact us and we will help.' },
]

function Item({ q, a, open, onToggle, id }: { q: string; a: React.ReactNode; open: boolean; onToggle: () => void; id: string }) {
  return (
    <div className="border-b border-ink-100">
      <h2 className="text-base">
        <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} className="flex w-full items-center justify-between gap-4 py-5 text-left font-sans text-base font-semibold text-ink-900 hover:text-accent-600">
          {q}
          <ChevronDown className={cx('size-5 shrink-0 text-ink-400 transition-transform duration-300', open && 'rotate-180 text-accent-600')} aria-hidden />
        </button>
      </h2>
      <div id={id} role="region" className={cx('grid transition-[grid-template-rows] duration-300 ease-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden">
          <p className={cx('pb-5 text-ink-600 transition-opacity duration-300', open ? 'opacity-100' : 'opacity-0')}>{a}</p>
        </div>
      </div>
    </div>
  )
}

export function FaqPage() {
  useTitle('Help & FAQ')
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="container-page max-w-3xl py-12">
      <PageHeader title="Help & FAQ" subtitle="Quick answers about uploading, privacy and finding your courses." />
      <div className="mt-4">
        {FAQ.map((f, i) => <Item key={i} id={`faq-${i}`} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />)}
      </div>
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-xl bg-ink-50 p-6">
        <div><p className="font-semibold text-ink-900">Still stuck?</p><p className="text-sm text-ink-500">Send us a message and we&apos;ll get back to you.</p></div>
        <ButtonLink to="/contact">Contact us</ButtonLink>
      </div>
    </div>
  )
}

const CATEGORIES = ['General question', 'Missing university or major', 'Report a problem', 'Copyright or takedown', 'Feedback or idea']

export function ContactPage() {
  useTitle('Contact')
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
      <div className="container-page flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
        <span className="animate-pop inline-flex size-14 items-center justify-center rounded-full bg-accent-50 text-accent-600"><MailCheck className="size-7" aria-hidden /></span>
        <h1 className="mt-6 text-3xl font-bold">Message sent</h1>
        <p className="mt-2 text-ink-500">Thanks, {f.name.split(' ')[0]}. We&apos;ll reply to {f.email} as soon as we can.</p>
        <ButtonLink to="/" className="mt-8" variant="secondary">Back to home</ButtonLink>
      </div>
    )
  }

  const fe = error?.fieldErrors ?? {}
  return (
    <div className="container-page max-w-2xl py-12">
      <PageHeader title="Contact us" subtitle="Questions, a missing university, or something broken — we read everything." />
      <form onSubmit={submit} className="mt-8 space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Your name" error={fe.name}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.name} required minLength={2} maxLength={100} value={f.name} onChange={set('name')} autoComplete="name" />}</Field>
          <Field label="Email" error={fe.email}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.email} type="email" required value={f.email} onChange={set('email')} autoComplete="email" />}</Field>
        </div>
        <div className="grid gap-6 sm:grid-cols-[14rem_1fr]">
          <Field label="Category">{(id) => <Select id={id} value={f.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select>}</Field>
          <Field label="Subject" error={fe.subject}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!fe.subject} required minLength={3} maxLength={120} value={f.subject} onChange={set('subject')} />}</Field>
        </div>
        <Field label="Message" error={fe.message} hint="At least 10 characters">{(id, d) => <Textarea id={id} aria-describedby={d} invalid={!!fe.message} required minLength={10} maxLength={4000} rows={7} value={f.message} onChange={set('message')} />}</Field>
        {error && !Object.keys(fe).length && <InlineError>{error.message}</InlineError>}
        <Button type="submit" size="lg" loading={busy} icon={CheckCircle2}>Send message</Button>
      </form>
    </div>
  )
}
