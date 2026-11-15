import { ErrorState, Skeleton } from '../../components/ui'
import { api } from '../../lib/api'
import { examLabel, formatNumber } from '../../lib/format'
import { useAsync } from '../../lib/hooks'
import type { Analytics, DailyCount, LabelCount } from '../../lib/types'
import { t } from '../../lib/i18n'

function Metric({ label, value, hint }: { label: string; value: number | undefined; hint?: string }) {
  return (
    <div>
      <dt className="text-sm text-ink-500">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-semibold text-ink-900">{value === undefined ? <Skeleton className="h-9 w-20" /> : formatNumber(value)}</dd>
      {hint && <p className="mt-1 text-xs text-ink-400">{hint}</p>}
    </div>
  )
}

function Bars({ title, rows, format = (s: string) => s }: { title: string; rows: LabelCount[]; format?: (s: string) => string }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-ink-500">{t("No data yet.")}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.label} className="grid grid-cols-[6rem_1fr_2.5rem] items-center gap-3 text-sm">
              <span className="truncate text-ink-700" title={format(r.label)}>{format(r.label)}</span>
              <span className="h-2 overflow-hidden rounded-full bg-ink-100">
                <span className="block h-full origin-left animate-[bar-grow_0.7s_cubic-bezier(0.2,0.7,0.2,1)_both] rounded-full bg-accent-600" style={{ width: `${(r.count / max) * 100}%` }} />
              </span>
              <span className="text-end font-semibold text-ink-900">{r.count}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function AreaChart({ data, label }: { data: DailyCount[]; label: string }) {
  const W = 640, H = 160, P = 8
  const max = Math.max(1, ...data.map((d) => d.count))
  const x = (i: number) => P + (i * (W - P * 2)) / Math.max(1, data.length - 1)
  const y = (v: number) => H - P - (v / max) * (H - P * 2)
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.count).toFixed(1)}`).join(' ')
  const area = `${line} L${x(data.length - 1)},${H - P} L${x(0)},${H - P} Z`
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-40 w-full" role="img" aria-label={label}>
        <path d={area} className="fill-accent-100" />
        <path d={line} className="fill-none stroke-accent-600" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <circle key={d.date} cx={x(i)} cy={y(d.count)} r="6" className="fill-transparent hover:fill-accent-600/30">
            <title>{`${d.date}: ${d.count}`}</title>
          </circle>
        ))}
      </svg>
      <figcaption className="mt-1 flex justify-between text-xs text-ink-400"><span>{data[0]?.date}</span><span>{data[data.length - 1]?.date}</span></figcaption>
    </figure>
  )
}

export default function Overview() {
  const { data, error, reload } = useAsync((s) => api<Analytics>('/api/admin/analytics', { signal: s }), [])
  if (error) return <ErrorState error={error} onRetry={reload} />
  const week = data?.uploadsLast30Days.slice(-7).reduce((n, d) => n + d.count, 0)

  return (
    <div className="space-y-12">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-5">
        <Metric label={t("Total users")} value={data?.totalUsers} hint={data ? t("+{n} in 30 days", { n: data.newUsersLast30Days }) : undefined} />
        <Metric label={t("Total uploads")} value={data?.totalDocuments} hint={data ? t("{n} from guests", { n: data.guestDocuments }) : undefined} />
        <Metric label={t("Total downloads")} value={data?.totalDownloads} />
        <Metric label={t("Uploads this week")} value={week} />
        <Metric label={t("Unread messages")} value={data?.unreadContactMessages} />
      </dl>

      <section>
        <h2 className="text-lg font-semibold">{t("Uploads, last 30 days")}</h2>
        <div className="mt-4">{data ? <AreaChart data={data.uploadsLast30Days} label={t("Uploads per day over the last 30 days")} /> : <Skeleton className="h-40" />}</div>
      </section>

      <div className="grid gap-12 md:grid-cols-2">
        {data ? <Bars title={t("By university")} rows={data.documentsByUniversity} /> : <Skeleton className="h-48" />}
        {data ? <Bars title={t("By exam type")} rows={data.documentsByExamType} format={examLabel} /> : <Skeleton className="h-48" />}
      </div>

      {data && data.topCourses.length > 0 && <Bars title={t("Most uploaded-to courses")} rows={data.topCourses} />}
    </div>
  )
}
