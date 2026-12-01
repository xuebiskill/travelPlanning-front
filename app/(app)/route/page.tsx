import type { Metadata } from 'next'
import { RouteView } from '@/components/views/route-view'

export const metadata: Metadata = {
  title: '地图路线 — 远行',
  description: '地图与每日行程：按天查看停靠点与路线。',
}

export default function Page() {
  return <RouteView />
}
