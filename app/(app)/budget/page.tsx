import type { Metadata } from 'next'
import { BudgetView } from '@/components/views/budget-view'

export const metadata: Metadata = {
  title: '费用清单 — 远行',
  description: '记录每一笔旅行花费，随时看到还剩多少预算。',
}

export default function Page() {
  return <BudgetView />
}
