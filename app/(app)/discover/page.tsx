import type { Metadata } from 'next'
import { DiscoverView } from '@/components/views/discover-view'

export const metadata: Metadata = {
  title: '发现目的地 — 远行',
  description: '只推荐中国境内的目的地：山野、湖海与古村。',
}

export default function Page() {
  return <DiscoverView />
}
