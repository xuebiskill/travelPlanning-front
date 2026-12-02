'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronDown, CircleHelp, Compass, Sparkles, Sun } from 'lucide-react'
import { useTrip } from '@/components/trip-provider'

const NAV_ITEMS = [
  { href: '/', label: '旅行总览' },
  { href: '/discover', label: '发现目的地' },
  { href: '/route', label: '地图路线' },
  { href: '/budget', label: '费用清单' },
]

export function SiteNav() {
  const pathname = usePathname()
  const { openAi, aiOpen } = useTrip()

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <header className="site-nav">
      <Link className="site-brand" href="/">
        <span className="site-brand-mark"><Compass size={17} strokeWidth={1.8} /></span>
        <span className="site-brand-copy"><strong>远行</strong><small>TRAVEL, LOCALLY</small></span>
      </Link>

      <nav className="site-nav-links" aria-label="旅行导航">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`site-nav-link ${isActive(item.href) ? 'is-active' : ''}`}
            aria-current={isActive(item.href) ? 'page' : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="site-nav-actions">
        <span className="site-weather"><Sun size={14} /> 稻城 12°</span>
        <button className="site-icon-button" aria-label="打开 AI 景点推荐" onClick={() => openAi()}><CircleHelp size={17} /></button>
        <button className={`site-ai-button ${aiOpen ? 'is-active' : ''}`} onClick={() => openAi()}><Sparkles size={14} /> <span>AI 对话</span></button>
        <Link className={`site-avatar ${pathname === '/profile' ? 'is-active' : ''}`} href="/profile" aria-label="打开个人主页">
          <span>林</span>
          <ChevronDown size={13} />
        </Link>
      </div>
    </header>
  )
}
