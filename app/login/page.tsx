import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthScreen } from '@/components/auth-screen'
import { isTokenUsable } from '@/lib/auth'
import { TOKEN_COOKIE } from '@/lib/auth-cookie'

export const metadata: Metadata = {
  title: '登录 — 远行',
  description: '登录远行账号，继续规划下一场中国境内的旅行。',
}

export default async function LoginPage() {
  /* 已登录就直接进工作台，避免重复登录 */
  const token = (await cookies()).get(TOKEN_COOKIE)?.value
  if (isTokenUsable(token)) redirect('/')

  return <AuthScreen />
}
