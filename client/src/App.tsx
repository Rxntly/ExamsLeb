import { Component, lazy, Suspense, type ErrorInfo, type ReactNode } from 'react'
import { createBrowserRouter, isRouteErrorResponse, RouterProvider, useRouteError } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import { RequireAdmin, RequireAuth } from './components/guards'
import { Layout } from './components/Layout'
import { ToastProvider } from './components/overlay'
import { Button, Spinner } from './components/ui'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import { t } from './lib/i18n'

const Universities = lazy(() => import('./pages/Universities'))
const UniversityDetail = lazy(() => import('./pages/UniversityDetail'))
const CoursePage = lazy(() => import('./pages/CoursePage'))
const DocumentPage = lazy(() => import('./pages/DocumentPage'))
const SearchPage = lazy(() => import('./pages/SearchPage'))
const UploadPage = lazy(() => import('./pages/UploadPage'))
const UsersPage = lazy(() => import('./pages/UsersPage'))
const UserProfile = lazy(() => import('./pages/UserProfile'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const LoginPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('./pages/AuthPages').then((m) => ({ default: m.RegisterPage })))
const FaqPage = lazy(() => import('./pages/HelpPages').then((m) => ({ default: m.FaqPage })))
const ContactPage = lazy(() => import('./pages/HelpPages').then((m) => ({ default: m.ContactPage })))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const Overview = lazy(() => import('./pages/admin/Overview'))
const Uploads = lazy(() => import('./pages/admin/Uploads'))
const Catalog = lazy(() => import('./pages/admin/Catalog'))
const UsersAdmin = lazy(() => import('./pages/admin/UsersAdmin'))
const Messages = lazy(() => import('./pages/admin/Messages'))

class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(error, info.componentStack) }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div role="alert" className="container-page flex min-h-[60vh] flex-col items-start justify-center">
        <h1 className="text-3xl font-semibold">{t("This page crashed")}</h1>
        <p className="mt-2 max-w-md text-ink-500">{this.state.error.message || t("An unexpected error occurred.")}</p>
        <Button className="mt-6" onClick={() => { this.setState({ error: null }); window.location.assign('/') }}>{t("Reload the app")}</Button>
      </div>
    )
  }
}

/** Router-level errors: real 404s show the friendly page; anything else shows the actual error. */
function RouteError() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />
  const message = error instanceof Error ? error.message : t("An unexpected error occurred.")
  console.error(error)
  return (
    <div role="alert" className="container-page flex min-h-[60vh] flex-col items-start justify-center">
      <h1 className="text-3xl font-semibold">{t("Something went wrong")}</h1>
      <p className="mt-2 max-w-md text-ink-500">{message}</p>
      <Button className="mt-6" onClick={() => window.location.assign('/')}>{t("Reload the app")}</Button>
    </div>
  )
}

const fallback = <div className="container-page flex min-h-[40vh] items-center justify-center"><Spinner label={t("Loading page")} /></div>
const lazyEl = (node: ReactNode) => <Suspense fallback={fallback}>{node}</Suspense>

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: 'universities', element: lazyEl(<Universities />) },
      { path: 'universities/:slug', element: lazyEl(<UniversityDetail />) },
      { path: 'courses/:id', element: lazyEl(<CoursePage />) },
      { path: 'documents/:id', element: lazyEl(<DocumentPage />) },
      { path: 'search', element: lazyEl(<SearchPage />) },
      { path: 'upload', element: lazyEl(<RequireAuth reason="Sign in to upload. Sign-up is instant — no email verification — and your upload can still be anonymous."><UploadPage /></RequireAuth>) },
      { path: 'users', element: lazyEl(<UsersPage />) },
      { path: 'users/:username', element: lazyEl(<UserProfile />) },
      { path: 'settings', element: lazyEl(<RequireAuth><SettingsPage /></RequireAuth>) },
      { path: 'login', element: lazyEl(<LoginPage />) },
      { path: 'register', element: lazyEl(<RegisterPage />) },
      { path: 'faq', element: lazyEl(<FaqPage />) },
      { path: 'contact', element: lazyEl(<ContactPage />) },
      {
        path: 'admin',
        element: lazyEl(<RequireAdmin><AdminLayout /></RequireAdmin>),
        children: [
          { index: true, element: lazyEl(<Overview />) },
          { path: 'uploads', element: lazyEl(<Uploads />) },
          { path: 'catalog', element: lazyEl(<Catalog />) },
          { path: 'users', element: lazyEl(<UsersAdmin />) },
          { path: 'messages', element: lazyEl(<Messages />) },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}
