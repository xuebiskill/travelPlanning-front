import { NextResponse } from 'next/server'

/**
 * 图形验证码代理：后端 /user/code 是公开接口，不需要登录 token。
 * 返回 { code: 'data:image/png;base64,...', uuId: '...' }。
 */
const BACKEND_BASE = (process.env.API_BASE_URL ?? 'http://localhost:2026').replace(/\/+$/, '')

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const upstream = await fetch(`${BACKEND_BASE}/user/code`, { cache: 'no-store' })
    const text = await upstream.text()
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('content-type') ?? 'application/json;charset=UTF-8',
        'Cache-Control': 'no-store',
      },
    })
  } catch {
    return NextResponse.json({ code: 0, msg: '验证码服务不可用，请稍后再试' }, { status: 502 })
  }
}
