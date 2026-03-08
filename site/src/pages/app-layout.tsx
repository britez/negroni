import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AppSidebar } from '@/components/shared/app-sidebar'
import { AppHeader } from '@/components/shared/app-header'

/**
 * AppLayout — wrapper for all authenticated routes (/dashboard/*).
 *
 * Structure:
 *   ┌─────────────┬──────────────────────────────┐
 *   │  Sidebar    │  AppHeader (56px)             │
 *   │  (240px)    ├──────────────────────────────┤
 *   │  desktop    │  <Outlet />  (scrollable)     │
 *   │  only       │                              │
 *   └─────────────┴──────────────────────────────┘
 *
 * On mobile (<1024px) the sidebar is hidden; a hamburger in the header
 * opens it as a drawer with an overlay.
 */
export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <AppSidebar
        drawerOpen={drawerOpen}
        onDrawerClose={() => setDrawerOpen(false)}
      />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader onMenuOpen={() => setDrawerOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
