import { Search, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Avatar, Badge, cx, EmptyState, ErrorState, Input, ListSkeleton, PageHeader, Pagination, Select } from '../components/ui'
import { api } from '../lib/api'
import { useUniversities } from '../lib/catalog'
import { formatDate } from '../lib/format'
import { useAsync, useDebounced, useTitle } from '../lib/hooks'
import type { Paged, PublicUserCard } from '../lib/types'
import { t } from '../lib/i18n'

export default function UsersPage() {
  useTitle(t("Community"))
  const [q, setQ] = useState('')
  const [uni, setUni] = useState('')
  const [page, setPage] = useState(1)
  const dq = useDebounced(q, 300)
  const unis = useUniversities()
  useEffect(() => { setPage(1) }, [dq, uni])

  const users = useAsync((s) => api<Paged<PublicUserCard>>('/api/users', { query: { search: dq, universityId: uni, page, pageSize: 20 }, signal: s }), [dq, uni, page])

  return (
    <div className="container-page py-12">
      <PageHeader title={t("Community")} subtitle={t("Students who share their materials publicly. Members with Privacy Mode on aren't listed.")} />
      <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_16rem]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-3 start-3 size-4 text-ink-400" aria-hidden />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search by name or username")} aria-label={t("Search members")} className="ps-9" />
        </div>
        <Select aria-label={t("University")} value={uni} onChange={(e) => setUni(e.target.value)}>
          <option value="">{t("All universities")}</option>
          {unis.data?.map((u) => <option key={u.id} value={u.id}>{u.shortName}</option>)}
        </Select>
      </div>

      <div className="mt-4">
        {users.error ? (
          <ErrorState error={users.error} onRetry={users.reload} />
        ) : users.loading && !users.data ? (
          <ListSkeleton rows={8} />
        ) : users.data && users.data.items.length === 0 ? (
          <EmptyState icon={Users} title={t("No members found")}>
            {dq || uni ? t("No public members match these filters.") : t("No one has joined with a public profile yet.")}
          </EmptyState>
        ) : (
          <ul className={cx('divide-y divide-ink-200 transition-opacity', users.loading && 'opacity-60')}>
            {users.data?.items.map((u) => (
              <li key={u.username}>
                <Link to={`/users/${u.username}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 py-4">
                  <Avatar name={u.fullName} />
                  <span className="min-w-0">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-ink-900 group-hover:text-accent-600">{u.fullName}</span>
                      <span className="text-sm text-ink-500">@{u.username}</span>
                      {u.universityShortName && <Badge>{u.universityShortName}</Badge>}
                    </span>
                    <span className="mt-1 block truncate text-sm text-ink-500">{u.bio ?? t("Joined {date}", { date: formatDate(u.joinedAtUtc) })}</span>
                  </span>
                  <span className="text-end text-sm text-ink-500"><strong className="block text-ink-900">{u.uploadCount}</strong>{u.uploadCount === 1 ? t("upload") : t("uploads")}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {users.data && <Pagination page={users.data.page} totalPages={users.data.totalPages} onChange={setPage} />}
      </div>
    </div>
  )
}
