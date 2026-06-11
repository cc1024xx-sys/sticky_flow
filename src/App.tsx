import { Layout } from './components/Layout'
import { AppProvider, useApp } from './store/AppContext'
import { DrawPage } from './pages/DrawPage'
import { FocusPage } from './pages/FocusPage'
import { PoolPage } from './pages/PoolPage'
import { ProgressPage } from './pages/ProgressPage'

function AppContent() {
  const { view, setView } = useApp()

  if (view === 'focus') {
    return (
      <Layout view={view} onNavigate={setView} hideNav>
        <FocusPage />
      </Layout>
    )
  }

  return (
    <Layout view={view} onNavigate={setView}>
      {view === 'draw' && <DrawPage />}
      {view === 'pool' && <PoolPage />}
      {view === 'progress' && <ProgressPage />}
    </Layout>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
