import { ButtonLink } from '../components/ui'
import { SearchBox } from '../components/SearchBox'
import { useTitle } from '../lib/hooks'
import { t } from '../lib/i18n'

export default function NotFound({ what = 'page' }: { what?: string }) {
  useTitle(t("Not found"))
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-start justify-center py-16">
      <p className="font-mono text-7xl font-medium text-ink-300 sm:text-8xl" aria-hidden>404</p>
      <h1 className="mt-4 text-2xl font-semibold sm:text-3xl">{t("We can't find that {what}", { what: t(what) })}</h1>
      <p className="mt-2 max-w-md text-ink-500">
        {t("It may have been moved, deleted, or the link might have a typo. Try searching for the exam or course you were after.")}
      </p>
      <div className="mt-8 w-full max-w-md"><SearchBox variant="compact" /></div>
      <div className="mt-6 flex gap-3">
        <ButtonLink to="/">{t("Go home")}</ButtonLink>
        <ButtonLink to="/universities" variant="secondary">{t("Browse universities")}</ButtonLink>
      </div>
    </div>
  )
}
