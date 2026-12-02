'use client'

import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { ACCOUNT_STORAGE_KEY, ROLE_STORAGE_KEY, TOKEN_STORAGE_KEY } from '@/lib/auth-cookie'
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  MapPin,
  Phone,
  RefreshCw,
  Route,
  ShieldCheck,
  Sparkles,
  UserRound,
} from 'lucide-react'

/** 登录 / 注册 / 找回密码三种表单 */
type Mode = 'login' | 'register' | 'forget'

type Notice = { tone: 'error' | 'success'; text: string }

type AuthResponse = {
  code?: number
  msg?: string | null
  data?: { token?: string | null; role?: string | null } | null
}

/* 登录态 cookie 由 /api/auth/[action] 写入，这里只负责记住上次账号 */

/* 以下规则与后端保持一致，见 UsernameUtil / PasswordValidatorUtil / PhoneNumberValidatorUtil */
const USERNAME_PATTERN = /^[a-zA-Z0-9_\u4e00-\u9fa5]{1,6}$/
const RESERVED_USERNAMES = ['admin', 'root', 'system', 'test']
const PHONE_PATTERN = /^1[3-9]\d{9}$/
const PASSWORD_KINDS = [/[0-9]/, /[a-z]/, /[A-Z]/, /[@#$%^&+=]/]

const COPY: Record<Mode, { eyebrow: string; title: string; description: string }> = {
  login: {
    eyebrow: 'WELCOME BACK',
    title: '欢迎回来',
    description: '登录后继续你的旅行计划，路线、预算和收藏都还在原处。',
  },
  register: {
    eyebrow: 'START A JOURNEY',
    title: '开始一段旅程',
    description: '注册一个账号，把想去的地方都收进旅行工作台。',
  },
  forget: {
    eyebrow: 'RESET PASSWORD',
    title: '重设密码',
    description: '用注册时的手机号验证身份，设置一个新的登录密码。',
  },
}

function checkUsername(value: string): string | null {
  if (!value) return '请输入用户名'
  if (!USERNAME_PATTERN.test(value)) return '用户名为 1—6 位中文、字母、数字或下划线'
  if (/^\d+$/.test(value)) return '用户名不能是纯数字'
  if (RESERVED_USERNAMES.includes(value.toLowerCase())) return '这个用户名不可用，请换一个'
  return null
}

function checkPhone(value: string): string | null {
  if (!value) return '请输入手机号'
  if (!PHONE_PATTERN.test(value)) return '请输入 11 位有效手机号'
  return null
}

function checkPassword(value: string): string | null {
  if (!value) return '请输入密码'
  if (value.length < 6 || value.length > 30) return '密码长度需在 6—30 位之间'
  const kinds = PASSWORD_KINDS.filter((pattern) => pattern.test(value)).length
  if (kinds < 3) return '密码需包含数字、大小写字母、特殊符号中的至少 3 类'
  return null
}

function failureText(status: number): string {
  if (status === 401) return '账号或密码不正确，请重新输入'
  if (status === 429) return '尝试次数过多，请稍后再试'
  if (status === 502) return '无法连接后端服务，请确认 Spring Boot 已在 2026 端口启动'
  return '操作失败，请稍后再试'
}

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>('login')
  const [account, setAccount] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [captchaImage, setCaptchaImage] = useState('')
  const [captchaUuid, setCaptchaUuid] = useState('')
  const [captchaInput, setCaptchaInput] = useState('')
  const [captchaLoading, setCaptchaLoading] = useState(false)
  const [captchaError, setCaptchaError] = useState('')
  const redirectTimer = useRef<number | null>(null)

  /** 拉一张新验证码：后端 /user/code 返回 base64 图片 + uuid */
  async function loadCaptcha() {
    setCaptchaLoading(true)
    setCaptchaError('')
    setCaptchaInput('')
    try {
      const response = await fetch('/api/auth/code', { cache: 'no-store' })
      const body = (await response.json()) as {
        code?: number
        msg?: string
        data?: { code?: string; uuId?: string }
      }
      if (!response.ok || body.code !== 1 || !body.data?.code || !body.data.uuId) {
        throw new Error(body.msg || '验证码加载失败')
      }
      setCaptchaImage(body.data.code)
      setCaptchaUuid(body.data.uuId)
    } catch (error) {
      setCaptchaImage('')
      setCaptchaUuid('')
      setCaptchaError(error instanceof Error ? error.message : '验证码加载失败')
    } finally {
      setCaptchaLoading(false)
    }
  }

  /* 登录模式需要验证码；从注册/找回密码切回登录时重新拉一张 */
  useEffect(() => {
    if (mode === 'login') void loadCaptcha()
  }, [mode])

  /* 记住的账号回填；卸载时清掉跳转定时器 */
  useEffect(() => {
    const saved = window.localStorage.getItem(ACCOUNT_STORAGE_KEY)
    if (saved) {
      setAccount(saved)
      setRemember(true)
    }
  }, [])

  useEffect(() => () => {
    if (redirectTimer.current !== null) window.clearTimeout(redirectTimer.current)
  }, [])

  const copy = COPY[mode]
  const primaryPassword = mode === 'forget' ? newPassword : password

  function switchMode(next: Mode) {
    setMode(next)
    setNotice(null)
    setPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setShowPassword(false)
    setShowConfirm(false)
  }

  function fillDemoAccount() {
    switchMode('login')
    setAccount('林间晚风')
    setPassword('travel@2026')
    setRemember(true)
  }

  function changePrimaryPassword(event: ChangeEvent<HTMLInputElement>) {
    if (mode === 'forget') setNewPassword(event.target.value)
    else setPassword(event.target.value)
  }

  /** 本地校验，规则与后端一致，减少一次无效请求 */
  function validate(): string | null {
    if (mode === 'login') {
      if (!account.trim()) return '请输入用户名'
      if (!password) return '请输入密码'
      if (!captchaUuid) return '验证码未加载，请点击验证码刷新'
      if (!captchaInput.trim()) return '请输入图形验证码'
      return null
    }

    if (mode === 'register') {
      const accountError = checkUsername(account.trim())
      if (accountError) return accountError
      const phoneError = checkPhone(phone.trim())
      if (phoneError) return phoneError
      const passwordError = checkPassword(password)
      if (passwordError) return passwordError
      if (password !== confirmPassword) return '两次输入的密码不一致'
      return null
    }

    const phoneError = checkPhone(phone.trim())
    if (phoneError) return phoneError
    const passwordError = checkPassword(newPassword)
    if (passwordError) return passwordError
    if (newPassword !== confirmPassword) return '两次输入的密码不一致'
    return null
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setNotice(null)

    const error = validate()
    if (error) {
      setNotice({ tone: 'error', text: error })
      return
    }

    const action = mode
    const payload = action === 'login'
      ? { username: account.trim(), password, code: captchaInput.trim(), uuId: captchaUuid }
      : action === 'register'
        ? { username: account.trim(), password, phone: phone.trim() }
        : { phone: phone.trim(), newPassword, confirmPassword }

    setBusy(true)
    try {
      /* 走同源 API 路由转发到 Spring Boot，避免浏览器跨域 */
      const response = await fetch(`/api/auth/${action}`, {
        method: action === 'forget' ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      let body: AuthResponse = {}
      try {
        body = (await response.json()) as AuthResponse
      } catch {
        body = {}
      }

      if (!response.ok || body.code !== 1) {
        setNotice({ tone: 'error', text: body.msg?.trim() || failureText(response.status) })
        if (action === 'login') void loadCaptcha()
        return
      }

      if (action === 'forget') {
        switchMode('login')
        setNotice({ tone: 'success', text: body.msg?.trim() || '密码已更新，请用新密码登录' })
        return
      }

      const token = body.data?.token
      if (!token) {
        setNotice({ tone: 'error', text: '登录成功但未拿到 token，请检查后端返回结构' })
        return
      }

      window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
      window.localStorage.setItem(ROLE_STORAGE_KEY, body.data?.role ?? 'USER')
      if (remember) window.localStorage.setItem(ACCOUNT_STORAGE_KEY, account.trim())
      else window.localStorage.removeItem(ACCOUNT_STORAGE_KEY)

      setNotice({
        tone: 'success',
        text: action === 'login' ? '登录成功，正在进入旅行工作台…' : '注册成功，正在进入旅行工作台…',
      })
      redirectTimer.current = window.setTimeout(() => window.location.assign('/'), 700)
    } catch {
      setNotice({ tone: 'error', text: failureText(502) })
      if (action === 'login') void loadCaptcha()
    } finally {
      setBusy(false)
    }
  }

  const submitText = mode === 'login' ? '登录' : mode === 'register' ? '创建账号' : '重置密码'
  const busyText = mode === 'login' ? '正在登录' : mode === 'register' ? '正在创建' : '正在提交'

  return (
    <main className="auth-page">
      <aside className="auth-visual">
        <span className="auth-brand">
          <span className="auth-brand-symbol"><Compass size={20} strokeWidth={1.7} /></span>
          <span className="auth-brand-word">远行<span>·</span></span>
        </span>

        <div className="auth-visual-copy">
          <span className="auth-eyebrow">YOUR NEXT JOURNEY</span>
          <h1>去雪山下的<br />地方<span>。</span></h1>
          <p>从目的地灵感到每日行程，从预算到地图，<br />把一场中国境内的旅行慢慢拼完整。</p>
        </div>

        <div className="auth-visual-foot">
          <span><MapPin size={13} /> 四川 · 稻城亚丁</span>
          <span><Route size={13} /> 6 月 18 日 — 21 日</span>
          <span><Sparkles size={13} /> AI 随行规划</span>
        </div>
      </aside>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-card-head">
            {mode === 'forget' && (
              <button type="button" className="auth-back-mode" onClick={() => switchMode('login')}>
                <ArrowLeft size={13} /> 返回登录
              </button>
            )}
            <span className="auth-card-eyebrow">{copy.eyebrow}</span>
            <h2>{copy.title}</h2>
            <p>{copy.description}</p>
          </div>

          {mode !== 'forget' && (
            <div className="auth-mode-switch" role="tablist" aria-label="登录或注册">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={mode === 'login' ? 'is-active' : ''}
                onClick={() => switchMode('login')}
              >
                登录
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={mode === 'register' ? 'is-active' : ''}
                onClick={() => switchMode('register')}
              >
                注册
              </button>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode !== 'forget' && (
              <label className="auth-field">
                <span className="auth-label">{mode === 'login' ? '账号' : '用户名'}</span>
                <span className="auth-input-wrap">
                  <UserRound size={16} />
                  <input
                    name="username"
                    value={account}
                    onChange={(event) => setAccount(event.target.value)}
                    placeholder={mode === 'login' ? '请输入用户名' : '1—6 位中文、字母、数字或下划线'}
                    autoComplete="username"
                    autoFocus
                    maxLength={16}
                  />
                </span>
              </label>
            )}

            {mode !== 'login' && (
              <label className="auth-field">
                <span className="auth-label">手机号</span>
                <span className="auth-input-wrap">
                  <Phone size={16} />
                  <input
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value.replace(/\D/g, ''))}
                    placeholder="请输入 11 位手机号"
                    autoComplete="tel"
                    maxLength={11}
                  />
                </span>
              </label>
            )}

            <label className="auth-field">
              <span className="auth-label">{mode === 'login' ? '密码' : mode === 'register' ? '设置密码' : '新密码'}</span>
              <span className="auth-input-wrap has-action">
                <LockKeyhole size={16} />
                <input
                  name={mode === 'forget' ? 'newPassword' : 'password'}
                  type={showPassword ? 'text' : 'password'}
                  value={primaryPassword}
                  onChange={changePrimaryPassword}
                  placeholder="请输入密码"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  maxLength={30}
                />
                <button
                  type="button"
                  className="auth-eye"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? '隐藏密码' : '显示密码'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </span>
            </label>

            {mode === 'login' && (
              <div className="auth-field">
                <span className="auth-label">图形验证码 <small>2 分钟内有效</small></span>
                <div className="auth-captcha-row">
                  <span className="auth-input-wrap">
                    <ShieldCheck size={16} />
                    <input
                      name="captcha"
                      value={captchaInput}
                      onChange={(event) => setCaptchaInput(event.target.value.replace(/\s/g, ''))}
                      placeholder="输入图中验证码"
                      autoComplete="off"
                      inputMode="text"
                      maxLength={6}
                      aria-label="图形验证码"
                    />
                  </span>
                  <div className="auth-captcha-box">
                    <button
                      type="button"
                      className="auth-captcha-image"
                      onClick={() => void loadCaptcha()}
                      aria-label="刷新验证码"
                      disabled={captchaLoading}
                    >
                      {captchaImage ? <img src={captchaImage} alt="图形验证码，点击刷新" /> : <span>{captchaLoading ? '加载中…' : '点击加载'}</span>}
                    </button>
                    <button type="button" className="auth-captcha-refresh" onClick={() => void loadCaptcha()} disabled={captchaLoading}>
                      <RefreshCw size={11} /> 换一张
                    </button>
                  </div>
                </div>
                {captchaError && (
                  <p className="auth-hint is-error">
                    {captchaError}
                    <button type="button" className="auth-text-link" onClick={() => void loadCaptcha()}>重试</button>
                  </p>
                )}
              </div>
            )}

            {mode !== 'login' && (
              <label className="auth-field">
                <span className="auth-label">确认密码</span>
                <span className="auth-input-wrap has-action">
                  <LockKeyhole size={16} />
                  <input
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="请再输入一次密码"
                    autoComplete="new-password"
                    maxLength={30}
                  />
                  <button
                    type="button"
                    className="auth-eye"
                    onClick={() => setShowConfirm((visible) => !visible)}
                    aria-label={showConfirm ? '隐藏密码' : '显示密码'}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </span>
              </label>
            )}

            {mode !== 'login' && (
              <p className="auth-hint">密码 6—30 位，需包含数字、大小写字母、特殊符号（@ # $ % ^ &amp; + =）中的至少 3 类。</p>
            )}

            {mode === 'login' && (
              <div className="auth-row">
                <label className="auth-remember">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(event) => setRemember(event.target.checked)}
                  />
                  <span>记住账号</span>
                </label>
                <button type="button" className="auth-text-link" onClick={() => switchMode('forget')}>
                  忘记密码？
                </button>
              </div>
            )}

            {notice && (
              <p
                className={`auth-notice is-${notice.tone}`}
                role={notice.tone === 'error' ? 'alert' : 'status'}
              >
                <span className="auth-notice-dot" />
                {notice.text}
              </p>
            )}

            <button className="auth-submit" type="submit" disabled={busy}>
              {busy ? (
                <>
                  <span className="auth-spinner" />
                  {busyText}…
                </>
              ) : (
                <>
                  {submitText}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {mode === 'login' && (
            <button type="button" className="auth-demo" onClick={fillDemoAccount}>
              <KeyRound size={14} />
              <span>体验账号 <b>林间晚风</b> / <b>travel@2026</b>，点击自动填入</span>
            </button>
          )}

          <div className="auth-card-foot">
            <span>
              {mode === 'login' ? '还没有账号？' : mode === 'register' ? '已经有账号了？' : '想起来了？'}
            </span>
            <button
              type="button"
              className="auth-card-foot-link"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? '立即注册' : '去登录'}
              <ArrowRight size={12} />
            </button>
          </div>
        </div>

        <p className="auth-gate-note">登录后即可进入旅行工作台</p>
      </section>
    </main>
  )
}
