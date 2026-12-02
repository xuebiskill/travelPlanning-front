'use client'

import { ArrowRight, Heart, MapPin, Sparkles, X } from 'lucide-react'
import { AiPlanner } from '@/components/ai-planner'
import { useTrip } from '@/components/trip-provider'

export function TripOverlays() {
  const {
    selectedDestination,
    closeDestination,
    savedDestinations,
    toggleSaved,
    aiOpen,
    aiDraft,
    openAi,
    closeAi,
  } = useTrip()

  return (
    <>
      {selectedDestination && (
        <div className="destination-detail-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDestination() }}>
          <section className="destination-detail" role="dialog" aria-modal="true" aria-labelledby="destination-detail-title">
            <div className="destination-detail-cover" style={{ backgroundImage: `url(${selectedDestination.image})` }}>
              <button className="destination-detail-close" aria-label="关闭目的地详情" onClick={closeDestination}><X size={17} /></button>
              <span>{selectedDestination.season}</span>
            </div>
            <div className="destination-detail-body">
              <div className="destination-detail-country"><MapPin size={13} />{selectedDestination.country}</div>
              <h2 id="destination-detail-title">{selectedDestination.city}</h2>
              <p className="destination-detail-summary">{selectedDestination.summary}</p>
              <div className="destination-detail-facts"><div><small>推荐停留</small><strong>{selectedDestination.days}</strong></div><div><small>适合出行</small><strong>{selectedDestination.bestTime}</strong></div></div>
              <div className="destination-detail-highlights">
                <h3>值得安排</h3>
                <ul>{selectedDestination.highlights.map((highlight) => <li key={highlight}><MapPin size={13} />{highlight}</li>)}</ul>
              </div>
              <div className="destination-detail-actions">
                <button className={`destination-detail-save ${savedDestinations.includes(selectedDestination.city) ? 'is-saved' : ''}`} onClick={() => toggleSaved(selectedDestination.city)}>
                  <Heart size={15} fill={savedDestinations.includes(selectedDestination.city) ? 'currentColor' : 'none'} />
                  {savedDestinations.includes(selectedDestination.city) ? '已收藏' : '收藏目的地'}
                </button>
                <button
                  className="destination-detail-plan"
                  onClick={() => {
                    closeDestination()
                    openAi('喜欢慢慢逛，帮我推荐 3–5 个值得去的景点')
                  }}
                >
                  用 AI 推荐景点<ArrowRight size={15} />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {aiOpen && <AiPlanner initialMessage={aiDraft} onClose={closeAi} />}

      <button className="floating-ai" onClick={() => openAi()} aria-label="打开 AI 旅行对话">
        <span className="floating-ai-icon"><Sparkles size={18} /></span>
        <span>AI 旅行对话</span>
        <span className="floating-pulse" />
      </button>
    </>
  )
}
