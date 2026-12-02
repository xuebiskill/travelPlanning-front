import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { TOKEN_COOKIE } from '@/lib/auth-cookie'

/**
 * 受保护业务接口的统一转发层：
 *   /api/backend/api/v1/...  ->  http://localhost:2026/api/v1/...
 *
 * 浏览器用同源请求，token 从 httpOnly 登录 cookie 里取，不暴露给页面脚本。
 * 只放行 /api/v1 前缀，避免变成任意后端路径的代理。
 */
const BACKEND_BASE = (process.env.API_BASE_URL ?? 'http://localhost:2026').replace(/\/+$/, '')

async function handle(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params

  if (path.length < 2 || path[0] !== 'api' || path[1] !== 'v1') {
    return NextResponse.json({ code: 0, msg: '不支持的接口' }, { status: 404 })
  }

  const token = (await cookies()).get(TOKEN_COOKIE)?.value
  if (!token) {
    return NextResponse.json({ code: 0, msg: '登录状态已失效，请重新登录' }, { status: 401 })
  }

  const url = new URL(request.url)
  const target = `${BACKEND_BASE}/${path.join('/')}${url.search}`
  const method = request.method
  const body = method === 'GET' || method === 'HEAD' ? undefined : await request.text()

  const headers: Record<string, string> = { token }
  if (body) {
    headers['Content-Type'] = request.headers.get('content-type') ?? 'application/json'
  }

  try {
    const upstream = await fetch(target, { method, headers, body, cache: 'no-store' })
    /* 204/205/304 不能带响应体，直接透传空响应（旅游清单删除接口就是 204） */
    if (upstream.status === 204 || upstream.status === 205 || upstream.status === 304) {
      return new NextResponse(null, { status: upstream.status, headers: { 'Cache-Control': 'no-store' } })
    }
    const text = await upstream.text()
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') ?? 'application/json;charset=UTF-8',
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return NextResponse.json({ code: 0, msg: '无法连接后端服务，请确认 Spring Boot 已启动' }, { status: 502 })
  }
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const DELETE = handle
