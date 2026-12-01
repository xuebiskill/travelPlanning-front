'use client'

import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { ROLE_COOKIE, ROLE_STORAGE_KEY, TOKEN_COOKIE, TOKEN_STORAGE_KEY } from '@/lib/auth-cookie'

type LogoutButtonProps = {
  /** button：个人主页里的胶囊按钮；link：页脚里的小号文字链接 */
  variant?: 'button' | 'link'
}

export function LogoutButton({ variant = 'button' }: LogoutButtonProps) {
  const [busy, setBusy] = useState(false)

  async function handleLogout() {
    if (busy) return
    setBusy(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      /* 后端不可达也要退出，本地清理继续 */
    }
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
    window.localStorage.removeItem(ROLE_STORAGE_KEY)
    /* httpOnly cookie 由 /api/auth/logout 清除，这里兜底清一下旧版本留下的同名 cookie */
    document.cookie = `${TOKEN_COOKIE}=; path=/; max-age=0; samesite=lax`
    document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; samesite=lax`
    window.location.assign('/login')
  }

  return (
    <button type="button" className={variant === 'link' ? 'logout-link' : 'logout-button'} onClick={handleLogout} disabled={busy}>
      <LogOut size={variant === 'link' ? 12 : 14} />
      {busy ? '退出中…' : '退出登录'}
    </button>
  )
}
