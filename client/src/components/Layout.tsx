import { ChevronDown, LayoutDashboard, LogOut, Menu, Settings, Upload, User as UserIcon, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { SearchBox } from './SearchBox'
import { useToast } from './overlay'
import { Avatar, ButtonLink, cx } from './ui'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2" aria-label="Prexams Lebanon home">
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="8" fill="#2057e6" />
        <path d="M10 8h8l5 5v11a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" fill="#fff" />
        <path d="M18 8v5h5" fill="#c9d8ff" />
        <path d="M12.5 18h7M12.5 21h4.5" stroke="#2057e6" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className={cx('font-display text-lg font-bold tracking-tight', light ? 'text-white' : 'text-ink-900')}>
        Prexams<span className="text-accent-600">.lb</span>
      </span>
    </Link>
  )
}

const NAV = [
  { to: '/universities', label: 'Universities' },
  { to: '/users', label: 'Community' },
  { to: '/faq', label: 'Help' },
]

function UserMenu() {
  const { user, isAdmin, logout } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  if (!user) return null
  const item = 'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-700 hover:bg-ink-50'
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2 rounded-lg p-1 pr-2 transition hover:bg-ink-100"
      >
        <Avatar name={user.fullName} size="sm" />
        <ChevronDown className={cx('size-4 text-ink-500 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="animate-pop absolute right-0 z-40 mt-2 w-60 rounded-xl border border-ink-100 bg-white p-2 shadow-pop">
          <div className="border-b border-ink-100 px-3 pt-2 pb-3">
            <p className="truncate text-sm font-semibold text-ink-900">{user.fullName}</p>
            <p className="truncate text-xs text-ink-500">@{user.username}</p>
          </div>
          <div className="pt-2" onClick={() => setOpen(false)}>
            <Link role="menuitem" to={`/users/${user.username}`} className={item}><UserIcon className="size-4" aria-hidden />My profile</Link>
            <Link role="menuitem" to="/settings" className={item}><Settings className="size-4" aria-hidden />Settings</Link>
            {isAdmin && <Link role="menuitem" to="/admin" className={item}><LayoutDashboard className="size-4" aria-hidden />Admin panel</Link>}
            <button
              role="menuitem"
              type="button"
              className={item}
              onClick={async () => {
                await logout()
                toast.success('You have been signed out.')
                navigate('/')
              }}
            >
              <LogOut className="size-4" aria-hidden />Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function Header() {
  const { user, initializing } = useAuth()
  const [mobile, setMobile] = useState(false)
  const { pathname } = useLocation()
  const home = pathname === '/'

  useEffect(() => { setMobile(false) }, [pathname])

  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => cx('rounded-lg px-3 py-2 text-sm font-medium transition', isActive ? 'bg-accent-50 text-accent-700' : 'text-ink-600 hover:bg-ink-100')}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ml-auto hidden w-72 lg:block">{!home && <SearchBox variant="compact" />}</div>
        <div className="ml-auto flex items-center gap-3 lg:ml-0">
          <ButtonLink to="/upload" icon={Upload} size="sm" className="hidden sm:inline-flex">
            Upload
          </ButtonLink>
          {initializing ? (
            <span className="skeleton size-8 rounded-full" aria-hidden />
          ) : user ? (
            <UserMenu />
          ) : (
            <div className="hidden items-center gap-1 sm:flex">
              <ButtonLink to="/login" variant="ghost" size="sm">Log in</ButtonLink>
              <ButtonLink to="/register" variant="secondary" size="sm">Sign up</ButtonLink>
            </div>
          )}
          <button type="button" className="rounded-lg p-2 text-ink-700 hover:bg-ink-100 md:hidden" aria-label={mobile ? 'Close menu' : 'Open menu'} aria-expanded={mobile} onClick={() => setMobile((m) => !m)}>
            {mobile ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      {mobile && (
        <div className="animate-fade-in border-t border-ink-100 bg-white md:hidden">
          <div className="container-page space-y-1 py-4">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="block rounded-lg px-3 py-3 text-sm font-medium text-ink-700 hover:bg-ink-50">{n.label}</NavLink>
            ))}
            <Link to="/upload" className="block rounded-lg px-3 py-3 text-sm font-medium text-accent-700 hover:bg-accent-50">Upload material</Link>
            {!user && !initializing && (
              <div className="flex gap-3 pt-3">
                <ButtonLink to="/login" variant="secondary" className="flex-1">Log in</ButtonLink>
                <ButtonLink to="/register" className="flex-1">Sign up</ButtonLink>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  const col = 'space-y-3 text-sm'
  const link = 'text-ink-300 hover:text-white'
  return (
    <footer className="mt-24 bg-ink-950 text-ink-300">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm">Past exams from Lebanese universities, shared by students for students. Free to browse, instant to upload.</p>
        </div>
        <div className={col}>
          <p className="font-semibold text-white">Browse</p>
          <Link className={cx('block', link)} to="/universities">Universities</Link>
          <Link className={cx('block', link)} to="/users">Community</Link>
          <Link className={cx('block', link)} to="/upload">Upload material</Link>
        </div>
        <div className={col}>
          <p className="font-semibold text-white">Help</p>
          <Link className={cx('block', link)} to="/faq">FAQ</Link>
          <Link className={cx('block', link)} to="/contact">Contact us</Link>
        </div>
        <div className={col}>
          <p className="font-semibold text-white">Account</p>
          <Link className={cx('block', link)} to="/login">Log in</Link>
          <Link className={cx('block', link)} to="/register">Sign up</Link>
          <Link className={cx('block', link)} to="/settings">Settings</Link>
        </div>
      </div>
      <div className="border-t border-ink-800">
        <p className="container-page py-6 text-xs text-ink-400">© {new Date().getFullYear()} Prexams Lebanon. Shared materials remain the property of their authors; please upload responsibly.</p>
      </div>
    </footer>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <Header />
      <main id="main" key={pathname} className="animate-fade-up flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
