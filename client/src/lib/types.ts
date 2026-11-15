export type Role = 'Student' | 'Moderator' | 'Admin'
export type ExamType = 'Exam1' | 'Exam2' | 'Exam3' | 'Midterm' | 'Final' | 'Quiz' | 'Notes' | 'Syllabus' | 'Lab' | 'Other'
export type Semester = 'Fall' | 'Spring' | 'Summer'

export interface Paged<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
}

export interface User {
  id: number
  email: string
  fullName: string
  username: string
  role: Role
  bio: string | null
  isProfilePrivate: boolean
  universityId: number | null
  majorId: number | null
  graduationYear: number | null
  createdAtUtc: string
}

export interface AuthResponse {
  token: string
  expiresAtUtc: string
  user: User
}

export interface University {
  id: number
  name: string
  shortName: string
  slug: string
  city: string | null
  website: string | null
  majorCount: number
  courseCount: number
  documentCount: number
}

export interface Major {
  id: number
  name: string
  universityId: number
  universityShortName: string
  courseCount: number
  documentCount: number
}

export interface Course {
  id: number
  code: string
  name: string
  majorId: number
  majorName: string
  universityId: number
  universityShortName: string
  documentCount: number
}

export interface DocumentSummary {
  id: number
  title: string
  courseId: number
  courseCode: string
  courseName: string
  universityShortName: string
  examType: ExamType
  semester: Semester
  year: number
  professorName: string | null
  uploaderName: string
  uploaderUsername: string | null
  contentType: string
  fileSizeBytes: number
  downloadCount: number
  createdAtUtc: string
}

export interface DocumentDetail {
  id: number
  title: string
  description: string | null
  courseId: number
  courseCode: string
  courseName: string
  majorId: number
  majorName: string
  universityId: number
  universityName: string
  universityShortName: string
  examType: ExamType
  semester: Semester
  year: number
  professorName: string | null
  uploaderName: string
  uploaderUsername: string | null
  originalFileName: string
  contentType: string
  fileSizeBytes: number
  downloadCount: number
  createdAtUtc: string
  updatedAtUtc: string | null
}

export interface DocumentFilterOptions {
  examTypes: string[]
  semesters: string[]
  years: number[]
  professors: string[]
}

export interface Stats {
  universities: number
  courses: number
  documents: number
  contributors: number
  downloads: number
}

export interface TopContributor {
  username: string | null
  displayName: string
  universityShortName: string | null
  uploadCount: number
  totalDownloads: number
}

export interface PublicUserCard {
  username: string
  fullName: string
  universityShortName: string | null
  bio: string | null
  uploadCount: number
  joinedAtUtc: string
}

export interface PublicProfile {
  username: string
  isPrivate: boolean
  fullName: string | null
  bio: string | null
  universityShortName: string | null
  majorName: string | null
  graduationYear: number | null
  uploadCount: number
  totalDownloads: number
  joinedAtUtc: string | null
}

export interface AdminDocument {
  id: number
  title: string
  description: string | null
  courseId: number
  courseCode: string
  universityShortName: string
  examType: ExamType
  semester: Semester
  year: number
  professorName: string | null
  isAnonymous: boolean
  displayedAsAnonymous: boolean
  uploaderId: number | null
  uploaderEmail: string | null
  uploaderName: string | null
  uploaderUsername: string | null
  originalFileName: string
  contentType: string
  fileSizeBytes: number
  downloadCount: number
  openReportCount: number
  createdAtUtc: string
  updatedAtUtc: string | null
}

export interface DocumentReport {
  id: number
  documentId: number
  reason: string
  details: string | null
  reporterEmail: string | null
  isResolved: boolean
  createdAtUtc: string
}

export interface AdminUser {
  id: number
  email: string
  fullName: string
  username: string
  role: Role
  isActive: boolean
  isProfilePrivate: boolean
  documentCount: number
  createdAtUtc: string
  lastLoginAtUtc: string | null
}

export interface ContactMessage {
  id: number
  name: string
  email: string
  subject: string
  message: string
  isRead: boolean
  createdAtUtc: string
}

export interface LabelCount {
  label: string
  count: number
}
export interface DailyCount {
  date: string
  count: number
}

export interface Analytics {
  totalUsers: number
  newUsersLast30Days: number
  totalDocuments: number
  guestDocuments: number
  anonymousDocuments: number
  totalDownloads: number
  unreadContactMessages: number
  documentsByUniversity: LabelCount[]
  documentsByExamType: LabelCount[]
  topCourses: LabelCount[]
  uploadsLast30Days: DailyCount[]
  signUpsLast30Days: DailyCount[]
}
