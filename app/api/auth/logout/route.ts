import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { TOKEN_COOKIE } from '@/lib/auth-cookie'

const BACKEND_BASE = (process.env.API_BASE_URL ?? 'http://localhost:2026').replace(/\/+$/, '')

/**
 * 退出登录：通知后端删掉 Redis 里的 token，并在响应里清掉 httpOnly 登录 cookie。
 * 后端不可达时也返回成功，客户端仍会清本地登录态并跳回登录页。
 */
export async function POST() {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value

  if (token) {
    try {
      await fetch(`${BACKEND_BASE}/user/quit`, {
        method: 'DELETE',
        headers: { token },
        cache: 'no-store',
      })
    } catch {
      /* ignore: 退出登录以本地清理为准 */
    }
  }

  const response = NextResponse.json({ code: 1, msg: '已退出登录' })
  response.cookies.set({
    name: TOKEN_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return response
}
