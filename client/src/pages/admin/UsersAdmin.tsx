import { Ban, FileText, RotateCcw, Search, Trash2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { ConfirmDialog, useToast } from '../../components/overlay'
import { Badge, cx, EmptyState, ErrorState, Input, ListSkeleton, Pagination, Select } from '../../components/ui'
import { api, ApiError } from '../../lib/api'
import { formatDate } from '../../lib/format'
import { useAsync, useDebounced } from '../../lib/hooks'
import type { AdminUser, Paged, Role } from '../../lib/types'
import { Table } from './AdminLayout'
import { t } from '../../lib/i18n'

export default function UsersAdmin() {
  const { user: me } = useAuth()
  const toast = useToast()
  const [q, setQ] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const dq = useDebounced(q, 300)
  useEffect(() => { setPage(1) }, [dq, role, status])
  const [deleting, setDeleting] = useState<AdminUser | null>(null)

  const list = useAsync((s) => api<Paged<AdminUser>>('/api/admin/users', { query: { search: dq, role, isActive: status, page, pageSize: 20 }, signal: s }), [dq, role, status, page])

  const act = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn()
      toast.success(ok)
      list.reload()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : t("That action failed."))
    }
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-[1fr_10rem_10rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 start-3 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search name, username or email")} aria-label={t("Search users")} className="ps-9" />
        </div>
        <Select aria-label={t("Role")} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">{t("All roles")}</option><option value="Student">{t("Student")}</option><option value="Admin">{t("Admin")}</option>
        </Select>
        <Select aria-label={t("Status")} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">{t("Any status")}</option><option value="true">{t("Active")}</option><option value="false">{t("Banned")}</option>
        </Select>
      </div>

      <div className="mt-6">
        {list.error ? <ErrorState error={list.error} onRetry={list.reload} /> : list.loading && !list.data ? <ListSkeleton rows={8} /> : list.data && list.data.items.length === 0 ? (
          <EmptyState icon={Users} title={t("No users match")}>{t("Adjust the filters or search term.")}</EmptyState>
        ) : (
          <div className={cx('transition-opacity', list.loading && 'opacity-60')}>
            <Table caption="Users" head={[t("User"), t("Role"), t("Status"), t("Uploads"), t("Joined"), t("Actions")]}>
              {list.data?.items.map((u) => {
                const self = u.id === me?.id
                return (
                  <tr key={u.id} className="align-middle">
                    <td className="px-4 py-3">
                      <span className="block font-semibold text-ink-900">{u.fullName} <span className="font-normal text-ink-500">@{u.username}</span></span>
                      <span className="text-xs text-ink-500">{u.email}</span>
                      {u.isProfilePrivate && <Badge className="ms-2">{t("Private")}</Badge>}
                    </td>
                    <td className="px-4 py-3">
                      <Select aria-label={t("Role for {name}", { name: u.fullName })} className="h-8 w-28 text-xs" value={u.role} disabled={self}
                        onChange={(e) => act(() => api(`/api/admin/users/${u.id}/role`, { method: 'PUT', body: { role: e.target.value as Role } }), t("{name} is now {role}.", { name: u.fullName, role: t(e.target.value) }))}>
                        <option value="Student">{t("Student")}</option><option value="Admin">{t("Admin")}</option>
                      </Select>
                    </td>
                    <td className="px-4 py-3">{u.isActive ? <Badge tone="accent">{t("Active")}</Badge> : <Badge tone="danger">{t("Banned")}</Badge>}</td>
                    <td className="px-4 py-3">
                      {u.documentCount > 0 ? <Link to={`/admin/uploads?uploaderId=${u.id}`} className="inline-flex items-center gap-1 font-semibold text-accent-600 hover:text-accent-700"><FileText className="size-3.5" aria-hidden />{u.documentCount}</Link> : <span className="text-ink-400">0</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-ink-600">{formatDate(u.createdAtUtc)}</td>
                    <td className="px-4 py-3">
                      <div className="flex shrink-0 gap-1">
                        <button disabled={self} aria-label={u.isActive ? t("Ban {name}", { name: u.fullName }) : t("Unban {name}", { name: u.fullName })} title={u.isActive ? t("Ban") : t("Unban")}
                          onClick={() => act(() => api(`/api/admin/users/${u.id}/status`, { method: 'PUT', body: { isActive: !u.isActive } }), u.isActive ? t("{name} was banned.", { name: u.fullName }) : t("{name} was reinstated.", { name: u.fullName }))}
                          className="rounded-md p-2 text-ink-500 hover:bg-ink-100 disabled:opacity-30">
                          {u.isActive ? <Ban className="size-4" aria-hidden /> : <RotateCcw className="size-4" aria-hidden />}
                        </button>
                        <button disabled={self} aria-label={t("Delete {name}", { name: u.fullName })} onClick={() => setDeleting(u)} className="rounded-md p-2 text-danger-600 hover:bg-danger-50 disabled:opacity-30"><Trash2 className="size-4" aria-hidden /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </Table>
          </div>
        )}
        {list.data && <Pagination page={list.data.page} totalPages={list.data.totalPages} onChange={setPage} />}
      </div>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} title={t("Delete {name}?", { name: deleting?.fullName ?? "" })} message={t("The account is removed. Their uploads stay on the site and are shown as Anonymous.")}
        onConfirm={async () => { if (deleting) { await act(() => api(`/api/admin/users/${deleting.id}`, { method: 'DELETE' }), t("User deleted.")); setDeleting(null) } }} />
    </div>
  )
}
