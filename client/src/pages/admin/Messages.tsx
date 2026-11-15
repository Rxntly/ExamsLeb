import { Check, ChevronDown, Inbox, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ConfirmDialog, useToast } from '../../components/overlay'
import { Badge, Button, cx, EmptyState, ErrorState, Input, ListSkeleton, Pagination } from '../../components/ui'
import { api, ApiError } from '../../lib/api'
import { formatDate, timeAgo } from '../../lib/format'
import { useAsync, useDebounced } from '../../lib/hooks'
import type { ContactMessage, Paged } from '../../lib/types'
import { t } from '../../lib/i18n'

export default function Messages() {
  const toast = useToast()
  const [unreadOnly, setUnreadOnly] = useState(true)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<ContactMessage | null>(null)
  const dq = useDebounced(q, 300)
  useEffect(() => { setPage(1) }, [dq, unreadOnly])

  const list = useAsync((s) => api<Paged<ContactMessage>>('/api/admin/contact-messages', { query: { isRead: unreadOnly ? false : undefined, search: dq, page, pageSize: 15 }, signal: s }), [dq, unreadOnly, page])

  const setRead = async (m: ContactMessage, isRead: boolean) => {
    try {
      await api(`/api/admin/contact-messages/${m.id}/read`, { method: 'PUT', body: { isRead } })
      list.reload()
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : t("Could not update the message."))
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-64 flex-1">
          <Search className="pointer-events-none absolute top-3 start-3 size-4 text-ink-400" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search sender, subject or message")} aria-label={t("Search messages")} className="ps-9" />
        </div>
        <div className="flex rounded-lg border border-ink-200 p-1" role="group" aria-label={t("Filter")}>
          {[{ v: true, l: t("Unresolved") }, { v: false, l: t("All") }].map((o) => (
            <button key={o.l} aria-pressed={unreadOnly === o.v} onClick={() => setUnreadOnly(o.v)} className={cx('rounded-md px-4 py-1.5 text-sm font-medium transition', unreadOnly === o.v ? "bg-ink-900 text-white" : "text-ink-600 hover:bg-ink-100")}>{o.l}</button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        {list.error ? <ErrorState error={list.error} onRetry={list.reload} /> : list.loading && !list.data ? <ListSkeleton rows={5} /> : list.data && list.data.items.length === 0 ? (
          <EmptyState icon={Inbox} title={unreadOnly ? t("Inbox zero") : t("No messages")}>{unreadOnly ? t("Every message has been resolved.") : t("Nobody has used the contact form yet.")}</EmptyState>
        ) : (
          <ul className={cx('divide-y divide-ink-200 transition-opacity', list.loading && 'opacity-60')}>
            {list.data?.items.map((m) => {
              const open = openId === m.id
              return (
                <li key={m.id}>
                  <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : m.id)} className="flex w-full items-center gap-4 py-4 text-start">
                    <span className={cx('size-2 shrink-0 rounded-full', m.isRead ? "bg-transparent" : "bg-accent-600")} aria-label={m.isRead ? t("Resolved") : t("Unresolved")} />
                    <span className="min-w-0 flex-1">
                      <span className={cx('block truncate text-sm', m.isRead ? "text-ink-700" : "font-semibold text-ink-900")}>{m.subject}</span>
                      <span className="block truncate text-xs text-ink-500">{m.name} · {m.email}</span>
                    </span>
                    <span className="hidden text-xs text-ink-500 sm:block" title={formatDate(m.createdAtUtc)}>{timeAgo(m.createdAtUtc)}</span>
                    <ChevronDown className={cx('size-4 text-ink-400 transition-transform', open && 'rotate-180')} aria-hidden />
                  </button>
                  {open && (
                    <div className="animate-fade-in pb-6 ps-6">
                      <p className="max-w-3xl whitespace-pre-line text-sm text-ink-700">{m.message}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <Button size="sm" icon={Check} variant={m.isRead ? 'secondary' : 'primary'} onClick={() => setRead(m, !m.isRead)}>{m.isRead ? t("Mark unresolved") : t("Mark resolved")}</Button>
                        <a href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + m.subject)}`} className="text-sm font-semibold text-accent-600 hover:text-accent-700">{t("Reply by email")}</a>
                        <Button size="sm" variant="ghost" icon={Trash2} className="ms-auto text-danger-600 hover:bg-danger-50" onClick={() => setDeleting(m)}>{t("Delete")}</Button>
                        {m.isRead && <Badge>{t("Resolved")}</Badge>}
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        )}
        {list.data && <Pagination page={list.data.page} totalPages={list.data.totalPages} onChange={setPage} />}
      </div>

      <ConfirmDialog open={!!deleting} onClose={() => setDeleting(null)} title={t("Delete this message?")} message={t("It will be permanently removed.")}
        onConfirm={async () => {
          if (!deleting) return
          try { await api(`/api/admin/contact-messages/${deleting.id}`, { method: 'DELETE' }); toast.success(t("Message deleted.")); list.reload() } catch (e) { toast.error(e instanceof ApiError ? e.message : t("Could not delete.")) }
          setDeleting(null)
        }} />
    </div>
  )
}
