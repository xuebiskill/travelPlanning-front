'use client'

import { useState } from 'react'
import { ArrowRight, Building2, ChevronDown, Compass, Heart, MapPin, Menu, X } from 'lucide-react'
import type { DestinationCategory, TravelDestination } from '@/lib/travel-data'

export type { DestinationCategory, TravelDestination }

type FilterKey = DestinationCategory | 'all'

type DestinationShowcaseProps = {
  destinations: TravelDestination[]
  savedDestinations: string[]
  onToggleSaved: (city: string) => void
  onOpenDestination: (destination: TravelDestination) => void
  onBack: () => void
  onOpenFavorites: () => void
}

const filters: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '全部目的地' },
  { key: 'mountain', label: '山野秘境' },
  { key: 'water', label: '湖海风光' },
  { key: 'village', label: '古村古镇' },
]

export function DestinationShowcase({ destinations, savedDestinations, onToggleSaved, onOpenDestination, onBack, onOpenFavorites }: DestinationShowcaseProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [menuOpen, setMenuOpen] = useState(false)
  const filteredDestinations = destinations.filter((destination) => activeFilter === 'all' || destination.category === activeFilter)

  return (
    <div className="destination-showcase">
      <section className="guide-hero" aria-labelledby="guide-hero-title">
        <div className="guide-hero-shade" />
        <div className="guide-hero-topline">
          <button className="guide-brand" onClick={onBack} aria-label="返回旅行总览"><span><Compass size={13} /></span> 远行 <i>·</i> LOCAL TRAILS</button>
          <div className="guide-menu-wrap">
            <button className="guide-menu-trigger" aria-label={menuOpen ? '关闭导航菜单' : '打开导航菜单'} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={16} /> : <Menu size={16} />}</button>
            {menuOpen && <div className="guide-menu-popover"><button onClick={() => { setMenuOpen(false); onBack() }}>旅行总览</button><button onClick={() => { setMenuOpen(false); onOpenFavorites() }}>我的收藏</button></div>}
          </div>
        </div>

        <div className="guide-hero-copy">
          <span className="guide-eyebrow">TRAVEL, LOCALLY</span>
          <h1 id="guide-hero-title">跟着当地人，<br />发现中国的另一面</h1>
          <p>从高原海子到江南古村，在国内找到一段更适合自己的旅程。</p>
        </div>

        <div className="guide-filter-list" aria-label="按目的地类型筛选">
          {filters.map((filter) => {
            const count = filter.key === 'all' ? destinations.length : destinations.filter((destination) => destination.category === filter.key).length
            return <button key={filter.key} className={activeFilter === filter.key ? 'is-active' : ''} aria-pressed={activeFilter === filter.key} onClick={() => setActiveFilter(filter.key)}><span>{filter.label}</span><small>{String(count).padStart(2, '0')}</small></button>
          })}
        </div>

        <div className="guide-search-strip"><div><small>目的地</small><strong><MapPin size={13} /> 精选国内目的地</strong></div><span className="guide-search-divider" /><div><small>探索方式</small><strong><Building2 size={13} /> 山野 · 湖海 · 古村 <ChevronDown size={13} /></strong></div></div>
      </section>

      <section className="showcase-panel" aria-labelledby="showcase-title">
        <div className="showcase-panel-top"><span className="showcase-panel-brand"><Compass size={11} /> 远行 <i>·</i> LOCAL TRAILS</span><button className="showcase-panel-menu" aria-label="显示全部目的地" onClick={() => setActiveFilter('all')}><Menu size={13} /></button></div>
        <div className="showcase-layout">
          <div className="showcase-intro">
            <div className="showcase-intro-label"><span className="showcase-highlight-label">精选目的地</span><span className="showcase-total">{String(filteredDestinations.length).padStart(2, '0')} 个灵感</span></div>
            <h2 id="showcase-title">跟着当地人<br />发现中国的<br />另一种风景</h2>
            <p>从川西雪山到皖南古村，挑一处喜欢的风景，看看当地人会怎样带你慢慢走。</p>
            <button className="showcase-view-all" onClick={() => setActiveFilter('all')}>浏览全部目的地 <ArrowRight size={14} /></button>
          </div>

          <div className="showcase-cards" aria-live="polite">
            {filteredDestinations.map((destination) => <article className={`showcase-destination-card showcase-${destination.className}`} key={destination.city}>
              <div className="showcase-card-image-wrap">
                <button className="showcase-card-image" style={{ backgroundImage: `url(${destination.image})` }} aria-label={`查看${destination.city}详情`} onClick={() => onOpenDestination(destination)}><span>{destination.season}</span><i><ArrowRight size={14} /></i></button>
                <button className={`showcase-save ${savedDestinations.includes(destination.city) ? 'is-saved' : ''}`} aria-label={savedDestinations.includes(destination.city) ? `取消收藏${destination.city}` : `收藏${destination.city}`} onClick={() => onToggleSaved(destination.city)}><Heart size={14} fill={savedDestinations.includes(destination.city) ? 'currentColor' : 'none'} /></button>
              </div>
              <div className="showcase-card-copy"><div><h3>{destination.city}</h3><span>{destination.days}</span></div><p>{destination.country} <i>·</i> {destination.season}</p></div>
            </article>)}
          </div>
        </div>
      </section>

      <div className="showcase-page-note"><span>远行 · 在中国，慢慢走</span><span>为下一段旅程留一点时间</span></div>
    </div>
  )
}
