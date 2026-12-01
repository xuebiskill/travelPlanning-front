'use client'

import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, CircleHelp, Command, FileText, GitBranch, Globe2, Layers3, Menu, Mic, MoreHorizontal, Plus, Search, Settings2, Sparkles, SquarePen, Zap } from 'lucide-react'

const starterPrompts = [
  { icon: <Globe2 size={16} />, title: '探索一个想法', detail: '帮我梳理思路并制定计划' },
  { icon: <FileText size={16} />, title: '分析一份文档', detail: '提炼重点，找到关键洞察' },
  { icon: <GitBranch size={16} />, title: '协助编写代码', detail: '从想法到可运行的实现' },
]

export function AgentWorkspace() {
  const [prompt, setPrompt] = useState('')
  const [conversation, setConversation] = useState<{ user: string; reply: string } | null>(null)
  const [activeNav, setActiveNav] = useState('新对话')
  const [mobileNav, setMobileNav] = useState(false)

  function sendMessage(value = prompt) {
    const text = value.trim()
    if (!text) return
    setConversation({ user: text, reply: '收到，我已经开始梳理这个问题。先明确目标与关键约束，再为你整理出一份清晰、可执行的方案。' })
    setPrompt('')
  }

  return (
    <main className="agent-shell">
      <aside className={`agent-sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <a href="#main" className="brand" aria-label="序光 Agent 首页"><span className="brand-mark"><Sparkles size={17} /></span><span>序光</span><span className="brand-ai">AGENT</span></a>
        <button className="new-chat" onClick={() => { setConversation(null); setActiveNav('新对话'); setMobileNav(false) }}><SquarePen size={16} /> <span>开启新对话</span><kbd>⌘ K</kbd></button>
        <div className="side-label">工作空间</div>
        <nav className="side-nav" aria-label="主导航">
          <button className={activeNav === '新对话' ? 'nav-item selected' : 'nav-item'} onClick={() => setActiveNav('新对话')}><Sparkles size={16} />新对话</button>
          <button className={activeNav === '探索' ? 'nav-item selected' : 'nav-item'} onClick={() => setActiveNav('探索')}><Search size={16} />探索</button>
          <button className={activeNav === '项目' ? 'nav-item selected' : 'nav-item'} onClick={() => setActiveNav('项目')}><Layers3 size={16} />项目</button>
        </nav>
        <div className="history-heading"><span>最近对话</span><button aria-label="更多对话"><MoreHorizontal size={16} /></button></div>
        <div className="history-list"><button className="history-item">灵感板的交互设计</button><button className="history-item">整理本周的研究笔记</button><button className="history-item">一个轻量的习惯追踪器</button></div>
        <div className="sidebar-bottom"><button className="upgrade-card"><span className="upgrade-icon"><Zap size={16} /></span><span><strong>让灵感持续发生</strong><small>升级以探索更多可能</small></span><ArrowUp size={15} /></button><button className="profile"><span className="avatar">林</span><span className="profile-name"><strong>林间晚风</strong><small>个人工作空间</small></span><MoreHorizontal size={17} /></button></div>
      </aside>
      {mobileNav && <button className="mobile-scrim" aria-label="关闭导航" onClick={() => setMobileNav(false)} />}
      <section className="main-area" id="main">
        <header className="topbar"><div className="top-left"><button className="mobile-menu icon-button" aria-label="打开导航" onClick={() => setMobileNav(true)}><Menu size={19} /></button><span className="mobile-brand"><Sparkles size={17} /> 序光</span><button className="model-picker">序光 Agent <ChevronDown size={14} /></button><span className="model-badge"><span />在线</span></div><div className="top-actions"><button className="icon-button help-button" aria-label="帮助"><CircleHelp size={17} /></button><button className="settings-button"><Settings2 size={15} /> 设置</button><span className="top-avatar">林</span></div></header>
        <div className="conversation-stage">
          {!conversation ? <div className="welcome-block"><div className="welcome-orb" aria-hidden="true"><span className="orb-core"><Sparkles size={24} /></span><i className="orb-ring ring-one"/><i className="orb-ring ring-two"/><i className="orb-dot dot-one"/><i className="orb-dot dot-two"/></div><div className="eyebrow"><span /> 你的智能协作伙伴</div><h1>你好，林间晚风<span className="wave">。</span><br /><span className="gradient-heading">今天想一起做什么？</span></h1><p className="welcome-description">从一个小小的念头开始，让我帮你把它变成现实。</p><div className="prompt-cards">{starterPrompts.map((item) => <button key={item.title} className="prompt-card" onClick={() => sendMessage(item.title)}><span className="prompt-card-icon">{item.icon}</span><span className="prompt-card-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><ArrowUp size={15} className="prompt-arrow" /></button>)}</div></div> : <div className="chat-thread"><div className="user-message">{conversation.user}</div><div className="assistant-message"><div className="assistant-avatar"><Sparkles size={15} /></div><div><div className="assistant-label">序光 <span>刚刚</span></div><p>{conversation.reply}</p><div className="thinking-card"><span className="thinking-icon"><Sparkles size={14} /></span><span><strong>思路已就绪</strong><small>可以继续告诉我更多细节</small></span><ChevronDown size={15} /></div></div></div></div>}
          <div className="composer-wrap"><div className="composer"><textarea aria-label="发送消息" placeholder="告诉我你正在想什么…" value={prompt} onChange={(event) => setPrompt(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) { event.preventDefault(); sendMessage() } }} rows={2} /><div className="composer-footer"><div className="composer-tools"><button className="tool-button" aria-label="添加附件"><Plus size={17} /></button><span className="tool-divider"/><button className="mode-button"><Sparkles size={14} /> 深度思考 <ChevronDown size={12} /></button><button className="mode-button web-mode"><Globe2 size={14} /> 联网搜索</button></div><div className="send-tools"><button className="icon-button mic-button" aria-label="语音输入"><Mic size={16} /></button><button className="send-button" aria-label="发送消息" onClick={() => sendMessage()} disabled={!prompt.trim()}>{prompt.trim() ? <ArrowUp size={17} /> : <Command size={15} />}</button></div></div></div><div className="composer-hint">序光可能会出错，请核实重要信息 <span>·</span> <button>使用说明</button></div></div>
        </div>
        <footer className="page-footer"><span>由好奇心驱动，由序光陪伴</span><span className="footer-status"><i/> 所有系统运行正常</span></footer>
      </section>
    </main>
  )
}
