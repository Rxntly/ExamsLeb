import { BarChart3, FileText, Library, Mail, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { cx } from '../../components/ui'
import { useTitle } from '../../lib/hooks'
import { t } from '../../lib/i18n'

const TABS = [
  { to: '/admin', label: t("Overview"), icon: BarChart3, end: true },
  { to: '/admin/uploads', label: t("Uploads"), icon: FileText },
  { to: '/admin/catalog', label: t("Catalog"), icon: Library },
  { to: '/admin/users', label: t("Users"), icon: Users },
  { to: '/admin/messages', label: t("Messages"), icon: Mail },
]

export default function AdminLayout() {
  useTitle('Admin')
  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-semibold sm:text-4xl">{t("Admin panel")}</h1>
      <nav aria-label={t("Admin sections")} className="mt-6 flex gap-1 overflow-x-auto border-b border-ink-200">
        {TABS.map((tab) => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              cx('-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition', isActive ? "border-accent-600 text-accent-700" : "border-transparent text-ink-500 hover:text-ink-800")
            }
          >
            <tab.icon className="size-4" aria-hidden />
            {tab.label}
          </NavLink>
        ))}
      </nav>
      <div className="pt-8"><Outlet /></div>
    </div>
  )
}

/** Shared table chrome for admin lists. */
export function Table({ head, children, caption }: { head: string[]; children: React.ReactNode; caption: string }) {
  return (
    <div className="sheet overflow-x-auto">
      <table className="w-full min-w-[56rem] text-start text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-ink-200 bg-ink-50 text-xs tracking-wide text-ink-500 uppercase">
            {head.map((h, i) => <th key={i} scope="col" className="px-4 py-3 text-start font-semibold">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-200">{children}</tbody>
      </table>
    </div>
  )
}
