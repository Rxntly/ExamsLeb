import { ChevronDown, LayoutDashboard, LogOut, Menu, Settings, Upload, User as UserIcon, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { SearchBox } from './SearchBox'
import { useToast } from './overlay'
import { Avatar, ButtonLink, cx } from './ui'
import { lang, setLang, t } from '../lib/i18n'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2" aria-label={t("Prexams Lebanon home")}>
      <svg viewBox="0 0 32 32" className="size-8" aria-hidden>
        <rect width="32" height="32" rx="4" fill={light ? "#adbbda" : '#3d52a0'} />
        <path d="M10 8h8l5 5v11a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" fill="#fff" />
        <path d="M18 8v5h5" fill={light ? "#ede8f5" : "#adbbda"} />
        <path d="M12.5 18h7M12.5 21h4.5" stroke={light ? '#1f2c66' : '#3d52a0'} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <span className={cx('font-display text-lg font-semibold tracking-tight', light ? "text-white" : "text-ink-900")}>
        {t("Prexams")}<span className={light ? "text-mist-400" : "text-accent-600"}>{".lb"}</span>
      </span>
    </Link>
  )
}

/** Switches between English and Arabic. The page reloads so every string and the text direction change together. */
function LangSwitch({ className }: { className?: string }) {
  const next = lang === 'ar' ? 'en' : 'ar'
  return (
    <button
      type="button"
      lang={next}
      onClick={() => setLang(next)}
      aria-label={next === 'ar' ? 'التبديل إلى العربية' : 'Switch to English'}
      className={cx('inline-flex h-8 items-center rounded-lg border border-ink-300 px-3 text-sm font-semibold text-ink-800 transition hover:border-accent-600 hover:text-accent-700 active:scale-[0.97]', className)}
    >
      {next === 'ar' ? 'العربية' : 'English'}
    </button>
  )
}

const NAV = [
  { to: '/universities', label: t("Universities") },
  { to: '/users', label: t("Community") },
  { to: '/faq', label: t("Help") },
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
        className="flex items-center gap-2 rounded-lg p-1 pe-2 transition hover:bg-ink-100"
      >
        <Avatar name={user.fullName} size="sm" />
        <ChevronDown className={cx('size-4 text-ink-500 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="animate-pop absolute end-0 z-40 mt-2 w-60 rounded-xl border border-ink-200 bg-white p-2 shadow-pop">
          <div className="border-b border-ink-200 px-3 pt-2 pb-3">
            <p className="truncate text-sm font-semibold text-ink-900">{user.fullName}</p>
            <p className="truncate text-xs text-ink-500">@{user.username}</p>
          </div>
          <div className="pt-2" onClick={() => setOpen(false)}>
            <Link role="menuitem" to={`/users/${user.username}`} className={item}><UserIcon className="size-4" aria-hidden />{t("My profile")}</Link>
            <Link role="menuitem" to="/settings" className={item}><Settings className="size-4" aria-hidden />{t("Settings")}</Link>
            {isAdmin && <Link role="menuitem" to="/admin" className={item}><LayoutDashboard className="size-4" aria-hidden />{t("Admin panel")}</Link>}
            <button
              role="menuitem"
              type="button"
              className={item}
              onClick={async () => {
                await logout()
                toast.success(t("You have been signed out."))
                navigate('/')
              }}
            >
              <LogOut className="size-4" aria-hidden />{t("Sign out")}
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
    <header className="material sticky top-0 z-30 border-b border-ink-200/80">
      <div className="container-page flex h-16 items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label={t("Main")}>
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              className={({ isActive }) => cx('relative px-3 py-2 text-sm font-medium transition', isActive ? "text-ink-900 after:absolute after:inset-x-3 after:-bottom-[17px] after:h-0.5 after:bg-accent-600" : "text-ink-600 hover:text-ink-900")}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="ms-auto hidden w-72 lg:block">{!home && <SearchBox variant="compact" />}</div>
        <div className="ms-auto flex items-center gap-3 lg:ms-0">
          <LangSwitch />
          <ButtonLink to="/upload" icon={Upload} size="sm" className="hidden sm:inline-flex">
            {t("Upload")}
          </ButtonLink>
          {initializing ? (
            <span className="skeleton size-8 rounded-full" aria-hidden />
          ) : user ? (
            <UserMenu />
          ) : (
            <div className="hidden items-center gap-1 sm:flex">
              <ButtonLink to="/login" variant="ghost" size="sm">{t("Log in")}</ButtonLink>
              <ButtonLink to="/register" variant="secondary" size="sm">{t("Sign up")}</ButtonLink>
            </div>
          )}
          <button type="button" className="rounded-lg p-2 text-ink-700 hover:bg-ink-100 md:hidden" aria-label={mobile ? t("Close menu") : t("Open menu")} aria-expanded={mobile} onClick={() => setMobile((m) => !m)}>
            {mobile ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </div>
      {mobile && (
        <div className="animate-fade-in border-t border-ink-200 bg-white md:hidden">
          <div className="container-page space-y-1 py-4">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="block rounded-lg px-3 py-3.5 text-sm font-medium text-ink-700 hover:bg-ink-50">{n.label}</NavLink>
            ))}
            <Link to="/upload" className="block rounded-lg px-3 py-3.5 text-sm font-medium text-accent-700 hover:bg-accent-50">{t("Upload material")}</Link>
            {!user && !initializing && (
              <div className="flex gap-3 pt-3">
                <ButtonLink to="/login" variant="secondary" className="flex-1">{t("Log in")}</ButtonLink>
                <ButtonLink to="/register" className="flex-1">{t("Sign up")}</ButtonLink>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  const { user, isAdmin } = useAuth()
  const col = 'space-y-3 text-sm'
  const head = 'text-xs font-semibold tracking-[0.04em] text-mist-400 uppercase'
  const link = 'block text-navy-100 hover:text-white hover:underline'
  return (
    <footer className="mt-24 bg-navy-900 text-navy-100">
      <div className="stripe h-1" aria-hidden />
      <div className="container-page grid gap-10 py-14 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-navy-100">{t("Past exams from Lebanese universities, shared by students for students. Free to browse, instant to upload.")}</p>
          <ButtonLink to="/upload" icon={Upload} className="mt-6 !bg-mist-400 !text-ink-900 hover:!bg-mist-500">{t("Upload material")}</ButtonLink>
        </div>
        <div className={cx(col, 'md:col-span-2 md:col-start-7')}>
          <p className={head}>{t("Browse")}</p>
          <Link className={link} to="/universities">{t("Universities")}</Link>
          <Link className={link} to="/users">{t("Community")}</Link>
          <Link className={link} to="/upload">{t("Upload material")}</Link>
        </div>
        <div className={cx(col, 'md:col-span-2')}>
          <p className={head}>{t("Help")}</p>
          <Link className={link} to="/faq">{t("FAQ")}</Link>
          <Link className={link} to="/contact">{t("Contact us")}</Link>
        </div>
        <div className={cx(col, 'md:col-span-2')}>
          <p className={head}>{t("Account")}</p>
          {user ? (
            <>
              <Link className={link} to={`/users/${user.username}`}>{t("My profile")}</Link>
              <Link className={link} to="/settings">{t("Settings")}</Link>
              {isAdmin && <Link className={link} to="/admin">{t("Admin panel")}</Link>}
            </>
          ) : (
            <>
              <Link className={link} to="/login">{t("Log in")}</Link>
              <Link className={link} to="/register">{t("Sign up")}</Link>
            </>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="container-page py-6 text-xs text-navy-100/80">{t("© {year} Prexams Lebanon. Shared materials remain the property of their authors; please upload responsibly.", { year: new Date().getFullYear() })}</p>
      </div>
    </footer>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        {t("Skip to content")}
      </a>
      <div className="stripe h-1" aria-hidden />
      <Header />
      <main id="main" key={pathname} className="animate-fade-in flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
