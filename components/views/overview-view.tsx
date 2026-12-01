'use client'

import Link from 'next/link'
import { ArrowRight, CalendarDays, Clock3, MapPin, Plus, Route, Sparkles, Wallet } from 'lucide-react'
import { useTrip } from '@/components/trip-provider'
import { destinations } from '@/lib/travel-data'

export function OverviewView() {
  const { totalSpent, budget, setPlannerOpen, setChatOpen, setChatInput } = useTrip()

  return (
    <div className="dashboard-content">
      <section className="page-intro">
        <div className="page-intro-copy">
          <span className="page-eyebrow">YOUR TRAVEL DESK</span>
          <h1>旅途，即将开始<span>。</span></h1>
          <p>这里是这趟旅行的总览：先看行程与预算，再分别进入地图、费用和目的地页面。</p>
        </div>
        <div className="page-intro-actions">
          <span className="date-line"><CalendarDays size={13} /> 2026 年 6 月 · 夏</span>
          <button className="planner-entry-button" onClick={() => setPlannerOpen(true)}>规划一场旅行 <ArrowRight size={14} /></button>
          <button className="invite-button" onClick={() => navigator.clipboard?.writeText(window.location.href)}>邀请旅伴</button>
        </div>
      </section>

      <section className="hero-trip" aria-label="即将开始的旅程">
        <div className="hero-image">
          <div className="hero-topline">
            <span className="hero-tag"><i /> 下一场旅行</span>
            <button
              className="hero-more"
              aria-label="咨询稻城行程建议"
              title="咨询这趟行程"
              onClick={() => { setChatInput('帮我看看稻城亚丁的行程还有哪些准备事项'); setChatOpen(true) }}
            >
              ···
            </button>
          </div>
          <div className="hero-copy">
            <div className="hero-location"><MapPin size={13} /> 四川 · 稻城亚丁</div>
            <h2>去雪山下的海子边<span>。</span></h2>
            <div className="hero-meta">
              <span><CalendarDays size={13} /> 6 月 18 日 — 21 日</span>
              <span><Clock3 size={13} /> 4 天 3 夜</span>
              <span><MapPin size={13} /> 2 位旅人</span>
            </div>
          </div>
        </div>
        <div className="hero-strip">
          <div className="hero-strip-item"><small>距离出发</small><strong>12 天</strong></div>
          <div className="hero-strip-item"><small>准备进度</small><strong>68%</strong></div>
          <div className="hero-strip-item"><small>预算</small><strong>¥ {budget.toLocaleString('zh-CN')}</strong></div>
          <div className="hero-strip-item"><small>同行</small><strong>2 位旅人</strong></div>
          <Link className="hero-strip-cta" href="/route">查看每日行程 <ArrowRight size={15} /></Link>
        </div>
      </section>

      <div className="quick-stats">
        <div className="quick-stat"><span className="stat-icon green"><MapPin size={16} /></span><span><small>已规划目的地</small><strong>{destinations.length} <em>个地点</em></strong></span></div>
        <div className="quick-stat"><span className="stat-icon sand"><Wallet size={16} /></span><span><small>本次行程预算</small><strong>¥ {budget.toLocaleString('zh-CN')} <em>元总额</em></strong></span></div>
        <div className="quick-stat"><span className="stat-icon coral"><Clock3 size={16} /></span><span><small>已确认花费</small><strong>¥ {totalSpent.toLocaleString('zh-CN')} <em>元</em></strong></span></div>
        <button className="stat-ai" onClick={() => setChatOpen(true)}><span className="ai-spark"><Sparkles size={16} /></span><span><small>点击获取目的地建议</small><strong>问 AI 规划下一站 <ArrowRight size={13} /></strong></span></button>
      </div>

      <section className="overview-links" aria-label="进入其余页面">
        <Link className="overview-link" href="/route">
          <span className="overview-link-icon"><Route size={18} /></span>
          <strong>地图路线</strong>
          <small>把地图和每日行程单独放在一页，按天查看停靠点与路线。</small>
          <span className="overview-link-more">打开地图 <ArrowRight size={13} /></span>
        </Link>
        <Link className="overview-link" href="/budget">
          <span className="overview-link-icon"><Wallet size={18} /></span>
          <strong>费用清单</strong>
          <small>记录每一笔花费，随时看到还剩多少预算。</small>
          <span className="overview-link-more">管理费用 <ArrowRight size={13} /></span>
        </Link>
        <Link className="overview-link" href="/discover">
          <span className="overview-link-icon"><MapPin size={18} /></span>
          <strong>发现目的地</strong>
          <small>六处国内目的地，按山野、湖海、古村慢慢挑。</small>
          <span className="overview-link-more">看看下一站 <ArrowRight size={13} /></span>
        </Link>
      </section>

      <section className="overview-note">
        <div>
          <span className="page-eyebrow">NEXT STEP</span>
          <h2>还没想好怎么排？</h2>
          <p>打开行程规划器，先选目的地和景点，再让 AI 按地理位置排成每日路线。</p>
        </div>
        <button className="planner-entry-button" onClick={() => setPlannerOpen(true)}>开始排路线 <Plus size={14} /></button>
      </section>
    </div>
  )
}
