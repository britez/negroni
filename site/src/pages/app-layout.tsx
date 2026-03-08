import { useReducer } from 'react'
import { Outlet } from 'react-router-dom'
import { AppSidebar } from '@/components/shared/app-sidebar'
import { AppHeader } from '@/components/shared/app-header'

// ─── Layout state machine ─────────────────────────────────────────────────────

interface LayoutState {
  drawerOpen: boolean
  collapsed: boolean
}

type LayoutAction =
  | { type: 'OPEN_DRAWER' }
  | { type: 'CLOSE_DRAWER' }
  | { type: 'TOGGLE_COLLAPSE' }

const initialLayoutState: LayoutState = { drawerOpen: false, collapsed: false }

function layoutReducer(state: LayoutState, action: LayoutAction): LayoutState {
  switch (action.type) {
    case 'OPEN_DRAWER':      return { ...state, drawerOpen: true }
    case 'CLOSE_DRAWER':     return { ...state, drawerOpen: false }
    case 'TOGGLE_COLLAPSE':  return { ...state, collapsed: !state.collapsed }
  }
}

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
  const [{ drawerOpen, collapsed }, dispatch] = useReducer(layoutReducer, initialLayoutState)

  return (
    <div className="flex h-screen bg-zinc-950 overflow-hidden">
      <AppSidebar
        collapsed={collapsed}
        onToggleCollapse={() => dispatch({ type: 'TOGGLE_COLLAPSE' })}
        drawerOpen={drawerOpen}
        onDrawerClose={() => dispatch({ type: 'CLOSE_DRAWER' })}
      />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <AppHeader onMenuOpen={() => dispatch({ type: 'OPEN_DRAWER' })} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export { layoutReducer, initialLayoutState }
export type { LayoutState, LayoutAction }
