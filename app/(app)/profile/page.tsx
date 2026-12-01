import type { Metadata } from 'next'
import { ProfileView } from '@/components/views/profile-view'

export const metadata: Metadata = {
  title: '个人主页 — 远行',
  description: '旅行足迹、收藏目的地与即将出发的行程。',
}

export default function Page() {
  return <ProfileView />
}
