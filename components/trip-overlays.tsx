'use client'

import { ArrowDown, ArrowRight, ArrowUpRight, CalendarDays, Compass, Heart, MapPin, Send, Sparkles, X } from 'lucide-react'
import { TripPlanner } from '@/components/trip-planner'
import { useTrip } from '@/components/trip-provider'
import { destinations, suggestions } from '@/lib/travel-data'

export function TripOverlays() {
  const {
    selectedDestination,
    closeDestination,
    savedDestinations,
    toggleSaved,
    plannerOpen,
    setPlannerOpen,
    generateRoute,
    chat,
    chatOpen,
    setChatOpen,
    chatInput,
    setChatInput,
    submitChat,
  } = useTrip()

  const { messages, status, error } = chat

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
                <button className="destination-detail-plan" onClick={() => { const city = selectedDestination.city; closeDestination(); setChatInput(`帮我规划一趟${city}的旅行`); setChatOpen(true) }}>
                  用 AI 规划行程<ArrowRight size={15} />
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {plannerOpen && <TripPlanner destinations={destinations} onClose={() => setPlannerOpen(false)} onGenerate={generateRoute} />}

      <button className="floating-ai" onClick={() => setChatOpen(true)} aria-label="打开 AI 旅行规划助手">
        <span className="floating-ai-icon"><Sparkles size={18} /></span>
        <span>AI 旅行规划</span>
        <span className="floating-pulse" />
      </button>

      {chatOpen && (
        <div className="chat-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setChatOpen(false) }}>
          <section className="ai-drawer" role="dialog" aria-modal="true" aria-labelledby="ai-title">
            <header className="ai-drawer-header">
              <div className="ai-avatar"><Sparkles size={18} /></div>
              <div className="ai-title-copy"><strong id="ai-title">远行旅行灵感</strong><small><i /> 随时为你的下一程出发</small></div>
              <button className="drawer-close" aria-label="关闭助手" onClick={() => setChatOpen(false)}><X size={18} /></button>
            </header>
            <div className="chat-context">
              <span><MapPin size={13} /> 国内灵感目的地</span>
              <span><CalendarDays size={13} /> 随时出发</span>
              <button onClick={() => setChatOpen(false)}>收起 <ArrowDown size={12} /></button>
            </div>
            <div className="ai-messages" aria-live="polite">
              {messages.length === 0 ? (
                <div className="ai-welcome">
                  <span className="ai-welcome-mark"><Compass size={23} /></span>
                  <h3>下一场旅行，<br />想要怎样的风景？</h3>
                  <p>告诉我想去的季节、同行的人，或只是当下的心情。我会陪你在国内找到适合的目的地。</p>
                  <div className="ai-suggestions">
                    {suggestions.map((suggestion) => <button key={suggestion} onClick={() => submitChat(suggestion)}>{suggestion}<ArrowUpRight size={13} /></button>)}
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <article key={message.id} className={`ai-message ${message.role === 'user' ? 'from-user' : 'from-assistant'}`}>
                    {message.role === 'assistant' && <span className="message-avatar"><Sparkles size={13} /></span>}
                    <div className="message-content">{message.parts.map((part, index) => part.type === 'text' ? <p key={`${message.id}-${index}`}>{part.text}</p> : null)}</div>
                  </article>
                ))
              )}
              {(status === 'submitted' || status === 'streaming') && <div className="typing-indicator"><i /><i /><i /><span>正在为你寻找灵感…</span></div>}
              {error && <div className="chat-error">这次没有连接成功，请稍后再试。</div>}
            </div>
            <form className="ai-input-form" onSubmit={(event) => { event.preventDefault(); submitChat() }}>
              <textarea
                aria-label="描述你想要的旅行"
                placeholder="描述你想要的旅行…"
                rows={2}
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); submitChat() } }}
              />
              <div className="ai-input-footer">
                <span><Sparkles size={13} /> AI 旅行规划师</span>
                <button type="submit" disabled={!chatInput.trim() || status !== 'ready'} aria-label="发送消息"><Send size={15} /></button>
              </div>
            </form>
            <p className="ai-disclaimer">灵感由 AI 生成，预订前请确认当地最新信息。</p>
          </section>
        </div>
      )}
    </>
  )
}
