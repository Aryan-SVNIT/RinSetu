import { useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { demoRecoveryData } from './data/demoRecovery'
import { RecoveryCasesPage } from './pages/RecoveryCasesPage'
import { RecoveryOverview } from './pages/RecoveryOverview'

export default function App() {
  const [currentView, setCurrentView] = useState<'overview' | 'cases'>('overview')

  return (
    <AppLayout currentView={currentView} onViewChange={setCurrentView}>
      {currentView === 'overview'
        ? <RecoveryOverview data={demoRecoveryData} />
        : <RecoveryCasesPage />}
    </AppLayout>
  )
}
