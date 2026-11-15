import { BarChart3, FileText, Library, Mail, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { cx } from '../../components/ui'
import { useTitle } from '../../lib/hooks'

const TABS = [
  { to: '/admin', label: 'Overview', icon: BarChart3, end: true },
  { to: '/admin/uploads', label: 'Uploads', icon: FileText },
  { to: '/admin/catalog', label: 'Catalog', icon: Library },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
]

export default function AdminLayout() {
  useTitle('Admin')
  return (
    <div className="container-page py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">Admin panel</h1>
      <nav aria-label="Admin sections" className="mt-6 flex gap-1 overflow-x-auto border-b border-ink-100">
        {TABS.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.end}
            className={({ isActive }) =>
              cx('-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition', isActive ? 'border-accent-600 text-accent-700' : 'border-transparent text-ink-500 hover:text-ink-800')
            }
          >
            <t.icon className="size-4" aria-hidden />
            {t.label}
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
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-ink-200 text-xs tracking-wide text-ink-500 uppercase">
            {head.map((h, i) => <th key={i} scope="col" className="px-3 py-3 font-semibold first:pl-0 last:pr-0">{h}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-100">{children}</tbody>
      </table>
    </div>
  )
}
