import { useCallback, useState } from 'react'
import { matchPath, Outlet, useLocation } from 'react-router'
import { navigation } from '../../config/navigation'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { MobileDrawer } from './MobileDrawer'

export function AppLayout() {
  const { pathname } = useLocation()
  const section = navigation.flatMap(group => group.items).find(item => matchPath(item.path, pathname))
  const title = section?.title ?? 'Case Details'
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  return (
    <div className="flex h-dvh overflow-hidden bg-page">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-10 focus:rounded-control focus:bg-surface focus:p-3">Skip to content</a>
      <aside id="desktop-nav" className={`hidden shrink-0 lg:block ${collapsed ? 'w-[4.5rem]' : 'w-64'}`}>
        <Sidebar collapsed={collapsed} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={title} collapsed={collapsed} drawerOpen={drawerOpen}
          onToggle={() => setCollapsed(value => !value)} onOpen={() => setDrawerOpen(true)} />
        <main id="main-content" tabIndex={-1} className="relative min-h-0 flex-1 overflow-y-auto px-4 py-7 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-6xl"><Outlet /></div>
        </main>
      </div>
      <MobileDrawer open={drawerOpen} onClose={closeDrawer}>
        <Sidebar onClose={closeDrawer} />
      </MobileDrawer>
    </div>
  )
}
