'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Clock3, Loader2, MapPin, Plus, Send, Sparkles, Ticket, Trash2, X } from 'lucide-react'
import { streamAiChat } from '@/lib/ai-stream'
import { RegionPicker } from '@/components/region-picker'
import {
  BackendApiError,
  addToTravelList,
  getTravelList,
  listDestinations,
  removeFromTravelList,
} from '@/lib/backend-api'
import type { AttractionOption, Destination, TravelList } from '@/lib/backend-api'
import { aiPrompts } from '@/lib/travel-data'

type AiPlannerProps = {
  initialMessage: string
  onClose: () => void
}

type ChatMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
  error?: boolean
}

const CATEGORY_TONES: Record<string, string> = {
  人文: 'culture',
  自然: 'nature',
  美食: 'food',
  亲子: 'family',
  休闲: 'leisure',
}

function messageOf(error: unknown, fallback: string) {
  return error instanceof BackendApiError ? error.message : fallback
}

function categoryTone(category: string | null) {
  return CATEGORY_TONES[category ?? ''] ?? 'default'
}

function formatPrice(value: number | null) {
  const price = Number(value ?? 0)
  return price > 0 ? `¥ ${price.toLocaleString('zh-CN')}` : '免费'
}

/** 简单渲染模型返回的 Markdown：换行分段 + **加粗**，避免气泡里出现原始星号 */
function renderAssistantContent(content: string) {
  return content.split('\n').map((line, lineIndex) => {
    if (!line.trim()) return <span key={`gap-${lineIndex}`} className="ai-chat-gap" aria-hidden="true" />

    const parts = line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)
    return (
      <p key={`line-${lineIndex}`}>
        {parts.map((part, partIndex) =>
          part.startsWith('**') && part.endsWith('**') && part.length > 4
            ? <strong key={partIndex}>{part.slice(2, -2)}</strong>
            : <span key={partIndex}>{part}</span>,
        )}
      </p>
    )
  })
}

export function AiPlanner({ initialMessage, onClose }: AiPlannerProps) {
  const [destinations, setDestinations] = useState<Destination[]>([])
  const [destinationsLoading, setDestinationsLoading] = useState(true)
  const [destinationsError, setDestinationsError] = useState('')
  const [destinationsReloadKey, setDestinationsReloadKey] = useState(0)
  const [destinationId, setDestinationId] = useState<string | null>(null)
  const [customDestinationName, setCustomDestinationName] = useState('')
  const [regionPickerOpen, setRegionPickerOpen] = useState(false)

  const [message, setMessage] = useState(initialMessage.slice(0, 500))
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sending, setSending] = useState(false)
  const [recommendError, setRecommendError] = useState('')
  const [attractions, setAttractions] = useState<AttractionOption[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())

  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState('')
  const [notice, setNotice] = useState('')
  const [list, setList] = useState<TravelList | null>(null)
  const [listLoading, setListLoading] = useState(false)
  const [listError, setListError] = useState('')
  const [listReloadKey, setListReloadKey] = useState(0)
  const [removingId, setRemovingId] = useState<string | null>(null)

  const chatRef = useRef<HTMLDivElement | null>(null)
  const resultsRef = useRef<HTMLElement | null>(null)
  const listRef = useRef<HTMLElement | null>(null)
  const streamRef = useRef<AbortController | null>(null)

  /* 目的地列表 */
  useEffect(() => {
    let active = true
    setDestinationsLoading(true)
    setDestinationsError('')
    listDestinations()
      .then((items) => {
        if (!active) return
        setDestinations(items)
        setDestinationId((current) => current ?? items[0]?.id ?? null)
      })
      .catch((error: unknown) => {
        if (active) setDestinationsError(messageOf(error, '目的地加载失败，请稍后再试'))
      })
      .finally(() => {
        if (active) setDestinationsLoading(false)
      })
    return () => {
      active = false
    }
  }, [destinationsReloadKey])

  /* 输入的新地名被 AI 建档并出现在目的地列表后，收起输入框里的临时名称 */
  useEffect(() => {
    if (!customDestinationName || !destinationId) return
    const matched = destinations.find((destination) => destination.id === destinationId)
    if (matched?.name === customDestinationName) setCustomDestinationName('')
  }, [customDestinationName, destinationId, destinations])

  /* 当前目的地的旅行清单 */
  useEffect(() => {
    if (!destinationId) {
      setList(null)
      return
    }
    let active = true
    setListLoading(true)
    setListError('')
    getTravelList(destinationId)
      .then((value) => {
        if (active) setList(value)
      })
      .catch((error: unknown) => {
        if (active) setListError(messageOf(error, '清单加载失败，请稍后再试'))
      })
      .finally(() => {
        if (active) setListLoading(false)
      })
    return () => {
      active = false
    }
  }, [destinationId, listReloadKey])

  /* 流式文本逐段追加，聊天区域始终滚到底部 */
  useEffect(() => {
    const element = chatRef.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages])

  /* 景点事件到达后滚到卡片区；加入清单后滚到清单 */
  useEffect(() => {
    if (attractions.length > 0) resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [attractions])

  useEffect(() => {
    if (notice) listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [notice])

  /* 关闭面板时中断正在进行的 SSE 连接 */
  useEffect(() => () => {
    streamRef.current?.abort()
  }, [])

  const currentDestination = destinations.find((destination) => destination.id === destinationId) ?? null
  const customName = customDestinationName.trim()
  const destinationLabel = currentDestination?.name ?? customName ?? ''
  const hasDestination = Boolean(destinationId || customName)
  const selectedAttractions = useMemo(
    () => attractions.filter((attraction) => selectedIds.has(attraction.id)),
    [attractions, selectedIds],
  )
  const ticketTotal = useMemo(
    () => selectedAttractions.reduce((sum, attraction) => sum + Number(attraction.ticketPrice ?? 0), 0),
    [selectedAttractions],
  )
  const authFailed = [destinationsError, recommendError, listError, addError].some((text) => text.includes('登录'))

  function resetConversation() {
    streamRef.current?.abort()
    streamRef.current = null
    setSending(false)
    setMessages([])
    setAttractions([])
    setSelectedIds(new Set())
    setRecommendError('')
    setAddError('')
    setNotice('')
  }

  function chooseDestination(id: string | null) {
    if (id === destinationId && !customDestinationName) return
    setRegionPickerOpen(false)
    setCustomDestinationName('')
    setDestinationId(id)
    resetConversation()
  }

  function applyCustomDestination() {
    const name = customDestinationName.trim().slice(0, 64)
    if (!name || sending) return
    if (!destinationId && name === customName) return
    setRegionPickerOpen(false)
    setDestinationId(null)
    setCustomDestinationName(name)
    resetConversation()
  }

  function handleRegionsAdded(items: Destination[]) {
    setRegionPickerOpen(false)
    if (items.length === 0) return
    setDestinations((current) => {
      const merged = new Map(current.map((item) => [item.id, item]))
      items.forEach((item) => merged.set(item.id, item))
      return Array.from(merged.values())
    })
    setCustomDestinationName('')
    setDestinationId(items[0].id)
    resetConversation()
    setNotice(items.length === 1 ? `已加入目的地「${items[0].name}」` : `已加入 ${items.length} 个目的地`)
    setDestinationsReloadKey((key) => key + 1)
  }

  function toggleAttraction(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  async function handleSend() {
    const text = message.trim()
    if (!text || sending) return

    streamRef.current?.abort()
    const controller = new AbortController()
    streamRef.current = controller

    const assistantId = `assistant-${Date.now()}`
    setSending(true)
    setRecommendError('')
    setAddError('')
    setNotice('')
    setAttractions([])
    setSelectedIds(new Set())
    setMessage('')
    setMessages((current) => [
      ...current,
      { id: `user-${Date.now()}`, role: 'user', content: text },
      { id: assistantId, role: 'assistant', content: '', streaming: true },
    ])

    try {
      await streamAiChat(
        { destinationId, destinationName: destinationId ? null : customName || null, message: text },
        {
          onMessage(delta) {
            setMessages((current) =>
              current.map((item) => (item.id === assistantId ? { ...item, content: item.content + delta } : item)),
            )
          },
          onAttractions(options) {
            setAttractions(options)
            /* 新地方由 AI 建档后，后端会返回新目的地 id，前端接着加载它的清单 */
            if (!destinationId && options[0]?.destinationId) {
              setDestinationId(options[0].destinationId)
              setDestinationsReloadKey((key) => key + 1)
            }
          },
          onError(errorMessage) {
            setRecommendError(errorMessage)
            setMessages((current) =>
              current.map((item) =>
                item.id === assistantId
                  ? { ...item, content: item.content || '这次没有回答成功，请稍后再试。', streaming: false, error: true }
                  : item,
              ),
            )
          },
          onDone() {
            setMessages((current) =>
              current.map((item) => (item.id === assistantId ? { ...item, streaming: false } : item)),
            )
          },
        },
        controller.signal,
      )
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      const errorText = messageOf(error, 'AI 对话失败，请稍后再试')
      setRecommendError(errorText)
      setMessages((current) =>
        current.map((item) =>
          item.id === assistantId
            ? { ...item, content: item.content || '这次没有回答成功，请稍后再试。', streaming: false, error: true }
            : item,
        ),
      )
    } finally {
      if (streamRef.current === controller) {
        streamRef.current = null
        setSending(false)
      }
    }
  }

  async function handleAdd() {
    if (!destinationId || selectedIds.size === 0 || adding) return
    setAddError('')
    setNotice('')
    setAdding(true)
    try {
      const updated = await addToTravelList(destinationId, Array.from(selectedIds))
      setList(updated)
      setSelectedIds(new Set())
      setNotice(`已加入「${updated.title ?? `${updated.destinationName}旅行清单`}」`)
    } catch (error) {
      setAddError(messageOf(error, '加入旅行清单失败，请稍后再试'))
    } finally {
      setAdding(false)
    }
  }

  async function handleRemove(attractionId: string) {
    if (!destinationId || removingId) return
    setRemovingId(attractionId)
    setAddError('')
    try {
      await removeFromTravelList(destinationId, attractionId)
      setList((current) =>
        current ? { ...current, items: current.items.filter((item) => item.attractionId !== attractionId) } : current,
      )
    } catch (error) {
      setAddError(messageOf(error, '移除景点失败，请稍后再试'))
    } finally {
      setRemovingId(null)
    }
  }

  const chatPlaceholder = hasDestination
    ? `问问 AI：${destinationLabel} 3 天怎么玩？喜欢历史和美食。`
    : '想聊哪座城市、哪条路线，直接问我就好。'

  return (
    <div className="trip-planner-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="trip-planner ai-planner" role="dialog" aria-modal="true" aria-labelledby="ai-planner-title">
        <header className="trip-planner-header">
          <button className="planner-back" onClick={onClose}><ArrowLeft size={16} /> 返回工作台</button>
          <span className="planner-brand"><span><Sparkles size={14} /></span> 远行 · AI 旅行对话</span>
          <button className="planner-close" aria-label="关闭 AI 旅行对话" onClick={onClose}><X size={18} /></button>
        </header>

        <div className="trip-planner-scroll">
          <section className="planner-hero ai-hero" style={{ backgroundImage: "linear-gradient(90deg, rgba(13,28,22,.86), rgba(13,28,22,.18)), url('/images/cn-hero-plateau.jpg')" }}>
            <span className="planner-eyebrow">AI TRAVEL CHAT</span>
            <h1 id="ai-planner-title">选个目的地，<br />和 AI 聊聊这趟旅行。</h1>
            <p>回答会流式出现；目的地不在库里也可以直接输入，AI 会为它建档并生成可加入清单的景点。</p>
            <div className="planner-steps">
              <span className={messages.length === 0 ? 'current' : ''}><i>01</i> 选择目的地</span><b />
              <span className={messages.length > 0 ? 'current' : ''}><i>02</i> AI 对话</span><b />
              <span className={list?.items.length ? 'current' : ''}><i>03</i> 加入清单</span>
            </div>
          </section>

          {authFailed && (
            <div className="ai-auth-bar" role="alert">
              <span>登录状态已失效，请重新登录后再试。</span>
              <button type="button" onClick={() => window.location.assign('/login')}>去登录</button>
            </div>
          )}

          <section className="planner-section" aria-labelledby="ai-destination-title">
            <div className="planner-section-heading">
              <div><span>STEP 01</span><h2 id="ai-destination-title">这次想去哪里？</h2></div>
              <small>{destinationsLoading ? '加载中…' : `${destinations.length} 个目的地`}</small>
            </div>

            <button
              type="button"
              className={`ai-chat-mode ${!hasDestination ? 'is-selected' : ''}`}
              aria-pressed={!hasDestination}
              onClick={() => chooseDestination(null)}
            >
              <span><Sparkles size={15} /> 不绑定目的地，直接聊</span>
              {!hasDestination && <Check size={14} />}
            </button>

            <form
              className={`ai-custom-destination ${customName && !destinationId ? 'is-active' : ''}`}
              onSubmit={(event) => {
                event.preventDefault()
                applyCustomDestination()
              }}
            >
              <MapPin size={15} />
              <input
                value={customDestinationName}
                onChange={(event) => setCustomDestinationName(event.target.value.slice(0, 64))}
                maxLength={64}
                disabled={sending}
                placeholder="没找到？直接输入地名，例如 成都"
                aria-label="输入目的地名称"
              />
              <button type="submit" disabled={!customName || sending}>用这个地名</button>
            </form>
            {customName && !destinationId && (
              <p className="ai-custom-hint">
                <Sparkles size={12} />
                AI 会为「{customName}」自动建档，并生成 3–8 个可加入清单的景点。
              </p>
            )}

            <button
              type="button"
              className={`ai-region-trigger ${regionPickerOpen ? 'is-open' : ''}`}
              aria-expanded={regionPickerOpen}
              onClick={() => setRegionPickerOpen((open) => !open)}
            >
              <MapPin size={15} />
              <span>从全国地区目录添加目的地</span>
              <small>{destinations.length} 个已添加</small>
            </button>

            {regionPickerOpen && (
              <RegionPicker
                existingNames={destinations.map((destination) => destination.name)}
                onAdded={handleRegionsAdded}
                onClose={() => setRegionPickerOpen(false)}
              />
            )}

            {destinationsLoading ? (
              <div className="ai-destinations">
                {[0, 1].map((index) => <span key={index} className="ai-destination ai-skeleton" />)}
              </div>
            ) : destinationsError ? (
              <div className="ai-inline-error" role="alert">
                <span>{destinationsError}</span>
                <button type="button" onClick={() => setDestinationsReloadKey((key) => key + 1)}>重新加载</button>
              </div>
            ) : destinations.length === 0 ? (
              <div className="ai-empty">后端还没有配置目的地。先在数据库执行 <code>sql/destination_attraction.sql</code>，再刷新这里。</div>
            ) : (
              <div className="ai-destinations">
                {destinations.map((destination) => {
                  const selected = destinationId === destination.id
                  const region = destination.city && destination.city !== destination.name
                    ? [destination.province, destination.city].filter((value): value is string => Boolean(value)).join(' · ')
                    : destination.province ?? destination.city ?? destination.country ?? '中国'
                  return (
                    <button
                      key={destination.id}
                      type="button"
                      className={`ai-destination ${selected ? 'is-selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => chooseDestination(destination.id)}
                    >
                      <span className="ai-destination-top">
                        <span className="ai-destination-name">{destination.name}</span>
                        {destination.hot === 1 && <span className="ai-destination-hot">HOT</span>}
                        <span className="ai-destination-check">{selected && <Check size={13} />}</span>
                      </span>
                      <span className="ai-destination-meta">{region}</span>
                      <span className="ai-destination-summary">{destination.summary ?? '暂无简介'}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          <section className="planner-section" aria-labelledby="ai-chat-title">
            <div className="planner-section-heading">
              <div><span>STEP 02 · {destinationLabel || '自由对话'}</span><h2 id="ai-chat-title">和 AI 聊聊这趟旅行</h2></div>
              <small>{sending ? 'AI 正在回答…' : '流式回复'}</small>
            </div>

            <div className="ai-chat" ref={chatRef} aria-live="polite">
              {messages.length === 0 ? (
                <div className="ai-chat-empty">
                  <span className="ai-chat-empty-icon"><Sparkles size={16} /></span>
                  <p>{hasDestination ? `关于${destinationLabel}，想聊点什么？` : '想聊哪座城市、哪条路线，直接问我就好。'}</p>
                </div>
              ) : (
                messages.map((item) => (
                  <div className={`ai-bubble ${item.role}`} key={item.id}>
                    {item.role === 'assistant' && <span className="ai-bubble-avatar"><Sparkles size={13} /></span>}
                    <div className={`ai-bubble-content ${item.error ? 'is-error' : ''}`}>
                      {item.role === 'assistant' ? renderAssistantContent(item.content) : item.content}
                      {item.streaming && <span className="ai-cursor" aria-hidden="true" />}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="ai-request">
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={500}
                rows={3}
                disabled={sending}
                placeholder={chatPlaceholder}
                aria-label="描述你的旅行问题"
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault()
                    void handleSend()
                  }
                }}
              />
              <div className="ai-request-footer">
                <div className="ai-prompts">
                  {aiPrompts.map((prompt) => (
                    <button key={prompt} type="button" onClick={() => setMessage(prompt)} disabled={sending}>{prompt}</button>
                  ))}
                </div>
                <button className="planner-generate ai-recommend" type="button" onClick={() => void handleSend()} disabled={!message.trim() || sending}>
                  {sending ? <><Loader2 size={15} className="spin" /> AI 正在回答…</> : <>发送 <Send size={15} /></>}
                </button>
              </div>
            </div>

            {recommendError && <p className="ai-error" role="alert">{recommendError}</p>}
          </section>

          {attractions.length > 0 && (
            <section className="planner-section" aria-labelledby="ai-result-title" ref={resultsRef}>
              <div className="planner-section-heading">
                <div><span>ATTRACTIONS</span><h2 id="ai-result-title">可以加入清单的景点</h2></div>
                <small>已选 {selectedIds.size} 个</small>
              </div>
              <div className="ai-options">
                {attractions.map((attraction) => {
                  const selected = selectedIds.has(attraction.id)
                  return (
                    <button
                      key={attraction.id}
                      type="button"
                      className={`ai-option ${selected ? 'is-selected' : ''}`}
                      aria-pressed={selected}
                      onClick={() => toggleAttraction(attraction.id)}
                    >
                      <span className="ai-option-top">
                        <span className={`ai-option-icon tone-${categoryTone(attraction.category)}`}>{attraction.name.slice(0, 1)}</span>
                        <span className="ai-option-title">
                          <strong>{attraction.name}</strong>
                          <small>{attraction.category ?? '景点'}{attraction.rating != null ? ` · ${attraction.rating} 分` : ''}</small>
                        </span>
                        <span className="ai-option-check">{selected ? <Check size={14} /> : <Plus size={14} />}</span>
                      </span>
                      {attraction.reason && <span className="ai-option-reason"><Sparkles size={12} />{attraction.reason}</span>}
                      {attraction.description && attraction.description !== attraction.reason && (
                        <span className="ai-option-desc">{attraction.description}</span>
                      )}
                      <span className="ai-option-meta">
                        <span><Ticket size={12} />{formatPrice(attraction.ticketPrice)}</span>
                        {attraction.openTime && <span><Clock3 size={12} />{attraction.openTime}</span>}
                      </span>
                      {attraction.address && <span className="ai-option-address"><MapPin size={12} />{attraction.address}</span>}
                    </button>
                  )
                })}
              </div>
            </section>
          )}

          {destinationId ? (
            <section className="planner-section" aria-labelledby="ai-list-title" ref={listRef}>
              <div className="planner-section-heading">
                <div><span>MY LIST</span><h2 id="ai-list-title">我的旅行清单</h2></div>
                <small>{listLoading ? '加载中…' : `${list?.items.length ?? 0} 个景点`}</small>
              </div>

              {listLoading ? (
                <span className="ai-skeleton ai-skeleton-list" />
              ) : listError ? (
                <div className="ai-inline-error" role="alert">
                  <span>{listError}</span>
                  <button type="button" onClick={() => setListReloadKey((key) => key + 1)}>重试</button>
                </div>
              ) : list && list.items.length > 0 ? (
                <div className="ai-list">
                  {list.items.map((item, index) => (
                    <div className="ai-list-item" key={item.id}>
                      <span className="ai-list-index">{String(index + 1).padStart(2, '0')}</span>
                      <span className="ai-list-copy">
                        <strong>{item.attractionName}</strong>
                        <small>{item.address ?? '地址待补充'}</small>
                      </span>
                      <button
                        type="button"
                        className="ai-list-remove"
                        aria-label={`从清单移除${item.attractionName}`}
                        onClick={() => handleRemove(item.attractionId)}
                        disabled={removingId === item.attractionId}
                      >
                        {removingId === item.attractionId ? <Loader2 size={14} className="spin" /> : <Trash2 size={14} />}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="ai-empty">还没有加入任何景点。等 AI 推荐后勾选想去的就行。</div>
              )}
            </section>
          ) : (
            <section className="planner-section">
              <div className="planner-section-heading">
                <div><span>MY LIST</span><h2>我的旅行清单</h2></div>
              </div>
              <div className="ai-empty">
                {customName
                  ? sending
                    ? `正在为「${customName}」生成景点并建档，完成后这里会自动出现清单。`
                    : `「${customName}」还没有建档。发送一条消息，让 AI 生成景点后就能加入清单。`
                  : '先在上方选择一个目的地，或直接输入一个地名；AI 生成景点后，这里就会出现可加入的清单。'}
              </div>
            </section>
          )}

          <div className="planner-bottom-spacer" />
        </div>

        <footer className="planner-footer ai-footer">
          <div className="planner-selection-summary">
            <span>已选景点 · 点击卡片选择</span>
            <div className="planner-selected-chips">
              {selectedAttractions.length ? selectedAttractions.map((attraction) => (
                <button key={attraction.id} type="button" onClick={() => toggleAttraction(attraction.id)}>
                  {attraction.name}<X size={11} />
                </button>
              )) : <strong>还没有选择景点</strong>}
            </div>
          </div>
          <div className="ai-footer-actions">
            {notice && <span className="ai-success"><Check size={13} />{notice}</span>}
            {addError && <span className="ai-error-inline" role="alert">{addError}</span>}
            <span className="ai-total"><Ticket size={14} /> ¥ {ticketTotal.toLocaleString('zh-CN')}</span>
            <button className="planner-generate" type="button" onClick={handleAdd} disabled={!destinationId || selectedIds.size === 0 || adding}>
              {adding ? <><Loader2 size={16} className="spin" /> 正在加入…</> : <>加入旅行清单 <ArrowRight size={16} /></>}
            </button>
          </div>
        </footer>
      </section>
    </div>
  )
}
