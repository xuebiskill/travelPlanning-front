'use client'

import type { ReactNode } from 'react'
import { LogoutButton } from '@/components/logout-button'
import { SiteNav } from '@/components/site-nav'
import { TripOverlays } from '@/components/trip-overlays'
import { TripProvider } from '@/components/trip-provider'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <TripProvider>
      <main className="travel-app">
        <div className="site-sheet">
          <SiteNav />
          <div className="app-body">{children}</div>
          <footer className="dashboard-footer app-footer">
            <span>留一点时间，给意料之外的风景。</span>
            <span>远行 · 在中国，慢慢走 · <LogoutButton variant="link" /></span>
          </footer>
        </div>
        <TripOverlays />
      </main>
    </TripProvider>
  )
}
