'use client'

import dynamic from 'next/dynamic'
import { ArrowRight, ArrowUpRight, CalendarDays, Cloud, Plus, Sun } from 'lucide-react'
import { useTrip } from '@/components/trip-provider'
import { itinerary } from '@/lib/travel-data'

const TripMap = dynamic(() => import('@/components/trip-map-client').then((module) => module.TripMap), {
  ssr: false,
  loading: () => <div className="map-loading"><span className="map-loading-pulse" />正在绘制旅程地图…</div>,
})

export function RouteView() {
  const { openAi } = useTrip()

  return (
    <div className="dashboard-content route-page">
      <section className="page-intro">
        <div className="page-intro-copy">
          <span className="page-eyebrow">THE ROUTE</span>
          <h1>地图路线<span>。</span></h1>
          <p>地图、每日停靠点和行程节奏都在这一页。切换日期看每天的路线，需要补充随时问 AI。</p>
        </div>
        <div className="page-intro-actions">
          <span className="date-line"><CalendarDays size={13} /> 6 月 18 日 — 21 日 · 4 天 3 夜</span>
          <button className="planner-entry-button" onClick={() => openAi('帮我推荐 3–5 个适合这趟行程的景点')}>让 AI 补充行程 <ArrowRight size={14} /></button>
        </div>
      </section>

      <section className="planner-grid">
        <div className="section-panel map-panel">
          <div className="section-heading">
            <div><div className="section-kicker">ON THE MAP</div><h2>把旅程，画在地图上</h2></div>
            <button className="text-action" onClick={() => openAi('帮我看看这条路线怎么安排更顺')}>询问路线 <ArrowUpRight size={14} /></button>
          </div>
          <TripMap />
        </div>

        <div className="section-panel itinerary-panel">
          <div className="section-heading">
            <div><div className="section-kicker">YOUR DAYS</div><h2>每日行程</h2></div>
            <button className="text-action" onClick={() => openAi('帮我按天补充这趟行程的景点')}>查看全部行程 <ArrowUpRight size={14} /></button>
          </div>
          <div className="itinerary-list">
            {itinerary.map((item) => (
              <article className="itinerary-item" key={item.date}>
                <div className="day-marker"><span>{item.date}</span><i /></div>
                <div className="itinerary-copy"><small>{item.day}</small><strong>{item.title}</strong><span>{item.detail}</span></div>
                <span className="day-weather">{item.icon === 'cloud' ? <Cloud size={13} /> : <Sun size={13} />} {item.weather}</span>
              </article>
            ))}
          </div>
          <button className="add-day" onClick={() => openAi('帮我补充几个适合这趟行程的景点')}><Plus size={14} /> 用 AI 补充行程</button>
        </div>
      </section>
    </div>
  )
}
