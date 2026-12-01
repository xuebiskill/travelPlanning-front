import { NextResponse } from 'next/server'
import { TOKEN_COOKIE, TOKEN_MAX_AGE_SECONDS } from '@/lib/auth-cookie'

/**
 * 登录相关接口的同源转发层。
 *
 * 浏览器只请求 /api/auth/login，由 Next 在服务端转发到 Spring Boot，
 * 这样开发时前端跑在 3000/1029 上都不会撞 CORS。
 * 登录/注册成功时，这里同时写入 httpOnly 的登录 cookie，供受保护页面做门禁。
 * 后端地址可用环境变量 API_BASE_URL 覆盖，默认 http://localhost:2026。
 */
const BACKEND_BASE = (process.env.API_BASE_URL ?? 'http://localhost:2026').replace(/\/+$/, '')

const ACTIONS = {
  login: 'POST',
  register: 'POST',
  forget: 'PUT',
} as const

type AuthAction = keyof typeof ACTIONS

type AuthBody = {
  code?: number
  msg?: string | null
  data?: { token?: string | null; role?: string | null } | null
}

function isAuthAction(value: string): value is AuthAction {
  return Object.prototype.hasOwnProperty.call(ACTIONS, value)
}

function parseBody(text: string): AuthBody | null {
  try {
    const parsed: unknown = JSON.parse(text)
    return parsed && typeof parsed === 'object' ? (parsed as AuthBody) : null
  } catch {
    return null
  }
}

function isSuccessWithToken(action: AuthAction, body: AuthBody | null): body is AuthBody & { data: { token: string } } {
  return action !== 'forget' && body?.code === 1 && typeof body.data?.token === 'string' && body.data.token.length > 0
}

const unavailable = (message: string, status = 502) => NextResponse.json({ code: 0, msg: message }, { status })

async function forward(request: Request, action: AuthAction) {
  let payload: string
  try {
    payload = await request.text()
  } catch {
    return unavailable('无法读取请求内容', 400)
  }

  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  /* 把真实客户端 IP 透传给后端，登录接口按 IP 限流、超限封禁才生效 */
  const clientIp = request.headers.get('x-forwarded-for') ?? request.headers.get('x-real-ip')
  if (clientIp) headers['X-Forwarded-For'] = clientIp

  try {
    const upstream = await fetch(`${BACKEND_BASE}/user/${action}`, {
      method: ACTIONS[action],
      headers,
      body: payload,
      cache: 'no-store',
    })
    const text = await upstream.text()
    const body = parseBody(text)

    if (!body) {
      return new NextResponse(text, {
        status: upstream.status,
        headers: {
          'Content-Type': upstream.headers.get('content-type') ?? 'text/plain;charset=UTF-8',
          'Cache-Control': 'no-store',
        },
      })
    }

    const response = NextResponse.json(body, { status: upstream.status })
    response.headers.set('Cache-Control', 'no-store')

    if (isSuccessWithToken(action, body)) {
      response.cookies.set({
        name: TOKEN_COOKIE,
        value: body.data.token,
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: TOKEN_MAX_AGE_SECONDS,
      })
    }

    return response
  } catch {
    return unavailable(`无法连接后端服务，请确认 ${BACKEND_BASE} 已启动`)
  }
}

export async function POST(request: Request, context: { params: Promise<{ action: string }> }) {
  const { action } = await context.params
  if (!isAuthAction(action) || ACTIONS[action] !== 'POST') return unavailable('不支持的接口', 404)
  return forward(request, action)
}

export async function PUT(request: Request, context: { params: Promise<{ action: string }> }) {
  const { action } = await context.params
  if (!isAuthAction(action) || ACTIONS[action] !== 'PUT') return unavailable('不支持的接口', 404)
  return forward(request, action)
}
