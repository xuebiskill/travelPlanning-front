'use client'

import { ArrowUpRight, Heart, MapPin, Sparkles } from 'lucide-react'
import { useTrip } from '@/components/trip-provider'
import { destinations, localGuides } from '@/lib/travel-data'

export function DiscoverView() {
  const { savedDestinations, toggleSaved, openDestination, setPlannerOpen, setChatOpen, setChatInput } = useTrip()

  return (
    <div className="dashboard-content discover-page">
      <section className="page-intro">
        <div className="page-intro-copy">
          <span className="page-eyebrow">DISCOVER CHINA</span>
          <h1>发现目的地<span>。</span></h1>
          <p>只看中国境内的风景：高原海子、喀斯特山水、徽州古村与滩涂日落，挑一处慢慢走。</p>
        </div>
        <div className="page-intro-actions">
          <button className="planner-entry-button" onClick={() => setPlannerOpen(true)}>规划一场旅行</button>
          <button className="invite-button" onClick={() => setChatOpen(true)}><Sparkles size={14} /> AI 灵感</button>
        </div>
      </section>

      <div className="discover-image-feature">
        <div><span>DOMESTIC, LOCALLY</span><strong>跟着当地人，发现中国的另一面</strong><small>从高原海子到江南古村，找一段适合自己的慢旅行。</small></div>
      </div>

      <section className="guide-highlights" aria-label="当地向导精选路线">
        <div className="guide-highlights-heading"><div><span>LOCAL ROUTES</span><h3>山野湖海之间的精选路线</h3></div><span>灵感精选 · 04</span></div>
        <div className="guide-highlights-list">
          {localGuides.map((guide) => (
            <button key={guide.title} className="guide-highlight-card" aria-label={`让 AI 规划：${guide.title}`} onClick={() => { setChatInput(guide.prompt); setChatOpen(true) }}>
              <img src={guide.image} alt="" />
              <span className="guide-highlight-copy"><strong>{guide.title}</strong><small>{guide.place}</small><span>{guide.details}</span></span>
            </button>
          ))}
        </div>
      </section>

      <section className="destination-section" aria-label="国内目的地列表">
        <div className="section-heading">
          <div><div className="section-kicker">SIX PLACES</div><h2>六处适合慢走的地方</h2></div>
          <button className="text-action" onClick={() => setChatOpen(true)}>让 AI 推荐 <ArrowUpRight size={14} /></button>
        </div>
        <div className="destination-list">
          {destinations.map((destination) => (
            <article key={destination.city} className="destination-card">
              <button className="destination-image" style={{ backgroundImage: `url(${destination.image})` }} aria-label={`查看${destination.city}目的地详情`} title={`查看${destination.city}详情`} onClick={() => openDestination(destination)}>
                <span className="destination-season">{destination.season}</span>
                <span className="destination-cta"><ArrowUpRight size={13} /></span>
              </button>
              <button
                className={`save-destination ${savedDestinations.includes(destination.city) ? 'is-saved' : ''}`}
                aria-label={savedDestinations.includes(destination.city) ? `取消收藏${destination.city}` : `收藏${destination.city}`}
                title={savedDestinations.includes(destination.city) ? '取消收藏' : '收藏目的地'}
                onClick={() => toggleSaved(destination.city)}
              >
                <Heart size={13} fill={savedDestinations.includes(destination.city) ? 'currentColor' : 'none'} />
              </button>
              <div className="destination-meta">
                <div><strong>{destination.city}</strong><small>{destination.country} · {destination.bestTime}</small></div>
                <span className="destination-days">{destination.days}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      <p className="discover-note"><MapPin size={13} /> 目的地都在中国境内，图片为本项目内置素材。</p>
    </div>
  )
}
