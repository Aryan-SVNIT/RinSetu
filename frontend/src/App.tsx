import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './components/layout/AppLayout'
import { navigation } from './config/navigation'
import { CaseDetailsPage } from './pages/CaseDetailsPage'
import { LoginPage } from './pages/LoginPage'
import { AgentWorklistPage } from './pages/AgentWorklistPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { DesignPreview } from './pages/DesignPreview'

export default function App() {
  if (import.meta.env.DEV && new URLSearchParams(window.location.search).get('preview') === 'design') {
    return <DesignPreview />
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          {navigation.flatMap(group => group.items.map(({ path, title, Page }) => (
            <Route key={path} path={path} element={<Page title={title} />} />
          )))}
          <Route path="/cases/:caseId" element={<CaseDetailsPage />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/agent/worklist" element={<AgentWorklistPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
