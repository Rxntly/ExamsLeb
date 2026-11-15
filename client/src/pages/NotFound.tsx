import { Compass } from 'lucide-react'
import { ButtonLink } from '../components/ui'
import { SearchBox } from '../components/SearchBox'
import { useTitle } from '../lib/hooks'

export default function NotFound({ what = 'page' }: { what?: string }) {
  useTitle('Not found')
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-8xl font-bold text-accent-600 sm:text-9xl" aria-hidden>404</p>
      <span className="mt-6 inline-flex size-12 items-center justify-center rounded-full bg-ink-100 text-ink-500">
        <Compass className="size-6" aria-hidden />
      </span>
      <h1 className="mt-4 text-2xl font-bold sm:text-3xl">We can&apos;t find that {what}</h1>
      <p className="mt-2 max-w-md text-ink-500">
        It may have been moved, deleted, or the link might have a typo. Try searching for the exam or course you were after.
      </p>
      <div className="mt-8 w-full max-w-md"><SearchBox variant="compact" /></div>
      <div className="mt-6 flex gap-3">
        <ButtonLink to="/">Go home</ButtonLink>
        <ButtonLink to="/universities" variant="secondary">Browse universities</ButtonLink>
      </div>
    </div>
  )
}
