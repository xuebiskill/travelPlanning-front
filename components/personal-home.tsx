'use client'

import { ArrowLeft, ArrowRight, CalendarDays, Compass, Heart, MapPin, Plane, Sparkles } from 'lucide-react'
import { LogoutButton } from '@/components/logout-button'

type FavoriteDestination = {
  city: string
  country: string
  season: string
  days: string
  image: string
}

type PersonalHomeProps = {
  favorites: FavoriteDestination[]
  onBack: () => void
  onOpenTrip: () => void
  onDiscover: () => void
}

const memories = [
  { city: '稻城 · 洛绒牛场', date: '2026 年 6 月', image: '/images/cn-hero-plateau.jpg' },
  { city: '婺源 · 篁岭', date: '2025 年 11 月', image: '/images/cn-wuyuan.jpg' },
  { city: '霞浦 · 北岐', date: '2025 年 9 月', image: '/images/cn-xiapu.jpg' },
]

export function PersonalHome({ favorites, onBack, onOpenTrip, onDiscover }: PersonalHomeProps) {
  return (
    <div className="personal-home">
      <header className="personal-heading">
        <div>
          <span className="personal-eyebrow">TRAVEL JOURNAL</span>
          <h1>个人主页</h1>
          <p>把走过的路，慢慢收藏成自己的风景。</p>
        </div>
        <div className="personal-heading-actions">
          <LogoutButton />
          <button className="personal-back-button" onClick={onBack}>
            <ArrowLeft size={15} />
            <span>返回总览</span>
          </button>
        </div>
      </header>

      <section className="personal-cover" aria-label="个人旅行者介绍">
        <img src="/images/cn-hero-plateau.jpg" alt="稻城亚丁的雪山与高原海子" />
        <div className="personal-cover-copy">
          <span className="personal-traveler-tag"><Compass size={13} /> 慢游旅行者</span>
          <div className="personal-identity">
            <span className="personal-avatar">林</span>
            <div>
              <h2>林间晚风</h2>
              <p>慢慢走，看看中国</p>
            </div>
          </div>
          <div className="personal-cover-location"><MapPin size={14} /> 最近在计划：四川 · 稻城亚丁</div>
        </div>
        <div className="personal-cover-note"><span>COLLECT MOMENTS</span><strong>把日子过成风景</strong></div>
      </section>

      <section className="personal-stats" aria-label="旅行足迹统计">
        <article className="personal-stat"><span>走过的城市</span><strong>9 <small>座</small></strong></article>
        <article className="personal-stat"><span>在路上的日子</span><strong>28 <small>天</small></strong></article>
        <article className="personal-stat"><span>收藏目的地</span><strong>{favorites.length} <small>处</small></strong></article>
      </section>

      <div className="personal-content-grid">
        <section className="personal-panel personal-upcoming-panel">
          <div className="personal-section-heading">
            <div><span className="personal-eyebrow">NEXT CHAPTER</span><h2>即将出发</h2></div>
            <button className="personal-inline-link" onClick={onOpenTrip}>行程详情 <ArrowRight size={14} /></button>
          </div>
          <button className="personal-upcoming-card" onClick={onOpenTrip}>
            <img src="/images/cn-hero-plateau.jpg" alt="稻城亚丁的雪山与海子" />
            <span className="personal-upcoming-copy">
              <span className="personal-upcoming-label"><Plane size={13} /> 下一场旅行</span>
              <strong>稻城亚丁 · 雪山与海子</strong>
              <small><CalendarDays size={13} /> 6 月 18 日 — 21 日 · 4 天 3 夜</small>
            </span>
            <ArrowRight className="personal-upcoming-arrow" size={17} />
          </button>
        </section>

        <section className="personal-panel personal-favorites-panel">
          <div className="personal-section-heading">
            <div><span className="personal-eyebrow">SAVED PLACES</span><h2>收藏的目的地</h2></div>
            <Heart size={17} className="personal-heading-icon" />
          </div>
          <div className="personal-favorite-grid">
            {favorites.slice(0, 2).map((destination) => (
              <article className="personal-favorite-card" key={destination.city}>
                <img src={destination.image} alt={`${destination.city}风景`} />
                <div><strong>{destination.city}</strong><span>{destination.season} · {destination.days}</span></div>
              </article>
            ))}
            <button className="personal-discover-card" onClick={onDiscover}>
              <span><Sparkles size={16} /></span>
              <strong>发现下一站</strong>
              <small>收藏一处新风景</small>
            </button>
          </div>
        </section>
      </div>

      <section className="personal-panel personal-memories-panel">
        <div className="personal-section-heading">
          <div><span className="personal-eyebrow">LITTLE MOMENTS</span><h2>旅途记忆</h2></div>
          <span className="personal-memory-count">精选片段 · {memories.length}</span>
        </div>
        <div className="personal-memory-grid">
          {memories.map((memory) => (
            <article className="personal-memory-card" key={memory.city}>
              <img src={memory.image} alt={`${memory.city}旅行照片`} />
              <div><strong>{memory.city}</strong><span>{memory.date}</span></div>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
