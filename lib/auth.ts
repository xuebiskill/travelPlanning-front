import { TOKEN_COOKIE } from '@/lib/auth-cookie'

/**
 * 只在校验 token 是否还能用：
 * 解码 JWT 的 payload 检查 exp，不验证签名（签名校验由 Spring Boot 负责）。
 * 这样过期的 cookie 不会让受保护页面渲染出一个空壳。
 */
export function isTokenUsable(token: string | null | undefined): boolean {
  if (!token) return false

  const parts = token.split('.')
  if (parts.length !== 3) return false

  try {
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8')) as { exp?: unknown }
    return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

/** 服务端 layout 用：从 cookie store 里取登录 token 并校验 */
export function readUsableToken(cookieStore: { get: (name: string) => { value: string } | undefined }): string | null {
  const token = cookieStore.get(TOKEN_COOKIE)?.value
  return token && isTokenUsable(token) ? token : null
}
