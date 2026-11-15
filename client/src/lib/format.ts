import type { ExamType, Semester } from './types'
import { dateLocale, t } from './i18n'

export const EXAM_LABELS: Record<ExamType, string> = {
  Exam1: t('Exam 1'),
  Exam2: t('Exam 2'),
  Exam3: t('Exam 3'),
  Midterm: t('Midterm'),
  Final: t('Final'),
  Quiz: t('Quiz'),
  Notes: t('Class Notes'),
  Syllabus: t('Syllabus'),
  Lab: t('Lab'),
  Other: t('Other'),
}

export const EXAM_TYPES = Object.keys(EXAM_LABELS) as ExamType[]
export const SEMESTERS: Semester[] = ['Fall', 'Spring', 'Summer']

export const REPORT_REASONS = [
  "Copyright or ownership",
  "Wrong course or details",
  "Not an academic document",
  "Spam or duplicate",
  "Inappropriate content",
  "Other",
]

export function examLabel(type: string): string {
  return EXAM_LABELS[type as ExamType] ?? type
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
  if (s < 60) return t("just now")
  const m = Math.round(s / 60)
  if (m < 60) return t("{n} min ago", { n: m })
  const h = Math.round(m / 60)
  if (h < 24) return t("{n} h ago", { n: h })
  const d = Math.round(h / 24)
  if (d < 30) return t("{n} d ago", { n: d })
  return formatDate(iso)
}

export function formatDate(iso: string): string {
  const d = new Date(iso.endsWith('Z') ? iso : iso + 'Z')
  return d.toLocaleDateString(dateLocale, { year: 'numeric', month: 'short', day: 'numeric' })
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?'
}

export function termLabel(semester: string, year: number): string {
  return `${t(semester)} ${year}`
}
