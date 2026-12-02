'use client'

import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import type { Expense, ExpenseIcon } from '@/lib/travel-data'

type ExpenseDialogProps = {
  open: boolean
  onClose: () => void
  onSave: (expense: Expense) => void
}

const CATEGORIES = ['交通', '住宿', '门票', '餐饮', '购物', '其他'] as const

const CATEGORY_ICONS: Record<string, ExpenseIcon> = {
  交通: 'plane',
  住宿: 'stay',
  包车: 'drive',
  门票: 'ticket',
  餐饮: 'ticket',
  购物: 'ticket',
  其他: 'ticket',
}

function today() {
  return new Date().toISOString().slice(0, 10)
}

export function ExpenseDialog({ open, onClose, onSave }: ExpenseDialogProps) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>('交通')
  const [note, setNote] = useState('')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(today())
  const [paid, setPaid] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setTitle('')
    setCategory('交通')
    setNote('')
    setAmount('')
    setDate(today())
    setPaid(false)
    setError('')
  }, [open])

  useEffect(() => {
    if (!open) return
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const price = Number(amount)
  const canSave = title.trim().length > 0 && amount.trim().length > 0 && Number.isFinite(price) && price >= 0

  function handleSubmit(event: { preventDefault: () => void }) {
    event.preventDefault()
    if (!canSave) {
      setError('请填写支出名称和金额')
      return
    }
    onSave({
      name: title.trim(),
      note: note.trim() || `${category}支出`,
      price,
      paid,
      icon: CATEGORY_ICONS[category] ?? 'ticket',
      category,
      date,
    })
  }

  return (
    <div
      className="expense-dialog-overlay"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="expense-dialog" role="dialog" aria-modal="true" aria-labelledby="expense-dialog-title">
        <header className="expense-dialog-head">
          <div>
            <span>NEW EXPENSE</span>
            <h2 id="expense-dialog-title">添加一笔支出</h2>
          </div>
          <button type="button" className="expense-dialog-close" aria-label="关闭添加支出" onClick={onClose}>
            <X size={17} />
          </button>
        </header>

        <form className="expense-dialog-form" onSubmit={handleSubmit}>
          <label className="expense-dialog-field expense-dialog-field-wide">
            <span>支出名称</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value.slice(0, 64))}
              placeholder="例如：往返机票、亚丁民宿"
              maxLength={64}
              autoFocus
            />
          </label>

          <label className="expense-dialog-field">
            <span>分类</span>
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>

          <label className="expense-dialog-field">
            <span>金额（元）</span>
            <input
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/[^\d.]/g, ''))}
              inputMode="decimal"
              placeholder="0.00"
            />
          </label>

          <label className="expense-dialog-field">
            <span>日期</span>
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>

          <label className="expense-dialog-field">
            <span>状态</span>
            <button
              type="button"
              className={`expense-dialog-paid ${paid ? 'is-paid' : ''}`}
              aria-pressed={paid}
              onClick={() => setPaid((current) => !current)}
            >
              <span>{paid ? <Check size={12} /> : null}</span>
              {paid ? '已确认' : '待确认'}
            </button>
          </label>

          <label className="expense-dialog-field expense-dialog-field-wide">
            <span>备注（可选）</span>
            <input
              value={note}
              onChange={(event) => setNote(event.target.value.slice(0, 120))}
              placeholder="例如：成都 — 稻城 · 2 人"
              maxLength={120}
            />
          </label>

          {error && <p className="expense-dialog-error" role="alert">{error}</p>}

          <div className="expense-dialog-actions">
            <button type="button" className="expense-dialog-cancel" onClick={onClose}>取消</button>
            <button type="submit" className="expense-dialog-submit" disabled={!canSave}>
              记入清单 <Check size={14} />
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
