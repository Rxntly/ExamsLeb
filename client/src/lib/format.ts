import type { ExamType, Semester } from './types'

export const EXAM_LABELS: Record<ExamType, string> = {
  Exam1: 'Exam 1',
  Exam2: 'Exam 2',
  Exam3: 'Exam 3',
  Midterm: 'Midterm',
  Final: 'Final',
  Quiz: 'Quiz',
  Notes: 'Class Notes',
  Syllabus: 'Syllabus',
  Lab: 'Lab',
  Other: 'Other',
}

export const EXAM_TYPES = Object.keys(EXAM_LABELS) as ExamType[]
export const SEMESTERS: Semester[] = ['Fall', 'Spring', 'Summer']

export const REPORT_REASONS = [
  'Copyright or ownership',
  'Wrong course or details',
  'Not an academic document',
  'Spam or duplicate',
  'Inappropriate content',
  'Other',
]

export function examLabel(t: string): string {
  return EXAM_LABELS[t as ExamType] ?? t
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`
  return `${(n / 1024 / 1024).toFixed(1)} MB`
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('en').format(n)
}

export function timeAgo(iso: string): string {
  // The API returns UTC timestamps without a zone suffix.
  const then = new Date(iso.endsWith('Z') ? iso : iso + 'Z').getTime()
  const s = Math.max(0, Math.round((Date.now() - then) / 1000))
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} h ago`
  const d = Math.round(h / 24)
  if (d < 30) return `${d} d ago`
  return formatDate(iso)
}

export function formatDate(iso: string): string {
  const d = new Date(iso.endsWith('Z') ? iso : iso + 'Z')
  return d.toLocaleDateString('en', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?'
}

export function termLabel(semester: string, year: number): string {
  return `${semester} ${year}`
}
