import type { Metadata } from 'next'
import { OverviewView } from '@/components/views/overview-view'

export const metadata: Metadata = {
  title: '旅行总览 — 远行',
  description: '这趟旅行的总览：行程、预算与各个页面入口。',
}

export default function Page() {
  return <OverviewView />
}
