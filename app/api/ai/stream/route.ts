import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { TOKEN_COOKIE } from '@/lib/auth-cookie'

/**
 * AI 流式对话代理：把后端的 text/event-stream 原样转发给浏览器。
 * 必须逐块转发，不能 await response.text()，否则前端拿到的是一次性文本。
 */
const BACKEND_BASE = (process.env.API_BASE_URL ?? 'http://localhost:2026').replace(/\/+$/, '')

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const token = (await cookies()).get(TOKEN_COOKIE)?.value
  if (!token) {
    return NextResponse.json({ code: 0, msg: '登录状态已失效，请重新登录' }, { status: 401 })
  }

  let payload: string
  try {
    payload = await request.text()
  } catch {
    return NextResponse.json({ code: 0, msg: '无法读取请求内容' }, { status: 400 })
  }

  try {
    const upstream = await fetch(`${BACKEND_BASE}/api/v1/ai-chats/stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        token,
      },
      body: payload,
      cache: 'no-store',
    })

    if (!upstream.ok || !upstream.body) {
      const text = await upstream.text()
      return new NextResponse(text || JSON.stringify({ code: 0, msg: 'AI 对话失败，请稍后再试' }), {
        status: upstream.status,
        headers: {
          'Content-Type': upstream.headers.get('content-type') ?? 'application/json;charset=UTF-8',
          'Cache-Control': 'no-store',
        },
      })
    }

    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream;charset=UTF-8',
        'Cache-Control': 'no-cache, no-transform',
        'X-Accel-Buffering': 'no',
      },
    })
  } catch {
    return NextResponse.json({ code: 0, msg: '无法连接后端服务，请确认 Spring Boot 已启动' }, { status: 502 })
  }
}
