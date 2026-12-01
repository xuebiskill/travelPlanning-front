import type { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/app-shell'
import { isTokenUsable } from '@/lib/auth'
import { TOKEN_COOKIE } from '@/lib/auth-cookie'

/** 登录门禁：没有有效 token 的请求一律回到登录页 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value
  if (!isTokenUsable(token)) redirect('/login')

  return <AppShell>{children}</AppShell>
}
