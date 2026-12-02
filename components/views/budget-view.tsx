'use client'

import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, CreditCard, Luggage, Plane, Plus, Sparkles } from 'lucide-react'
import { useTrip } from '@/components/trip-provider'
import { ExpenseDialog } from '@/components/expense-dialog'

export function BudgetView() {
  const { expenses, paidFlags, toggleExpense, addExpense, totalSpent, budget } = useTrip()
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false)
  const remaining = Math.max(0, budget - totalSpent)
  const paidRate = Math.min(100, Math.round((totalSpent / budget) * 100))
  const perPerson = Math.round(totalSpent / 2)
  const perDay = Math.round(totalSpent / 4)

  return (
    <div className="dashboard-content">
      <section className="page-intro">
        <div className="page-intro-copy">
          <span className="page-eyebrow">TRIP BUDGET</span>
          <h1>费用清单<span>。</span></h1>
          <p>把机票、住宿、包车和门票都记在这里，随时知道花了多少、还能花多少。</p>
        </div>
        <div className="page-intro-actions">
          <span className="date-line">预算总额 ¥ {budget.toLocaleString('zh-CN')}</span>
          <button className="planner-entry-button" onClick={() => setExpenseDialogOpen(true)}>添加一笔支出 <Plus size={14} /></button>
        </div>
      </section>

      <div className="budget-layout">
        <div className="section-panel budget-panel">
          <div className="section-heading">
            <div><div className="section-kicker">ALL EXPENSES</div><h2>旅行费用清单</h2></div>
            <button className="text-action" onClick={() => setExpenseDialogOpen(true)}>添加支出 <ArrowUpRight size={14} /></button>
          </div>

          <div className="budget-summary">
            <div className="spent-total"><small>已确认花费</small><strong>¥ {totalSpent.toLocaleString('zh-CN')} <em>/ ¥ {budget.toLocaleString('zh-CN')}</em></strong></div>
            <div className="budget-remaining"><span>还可以花</span><strong>¥ {remaining.toLocaleString('zh-CN')}</strong></div>
          </div>
          <div className="budget-bar"><span style={{ width: `${paidRate}%` }} /></div>

          <div className="expense-list">
            {expenses.map((item, index) => (
              <button key={`${item.name}-${index}`} className={`expense-row ${paidFlags[index] ? 'expense-paid' : ''}`} onClick={() => toggleExpense(index)}>
                <span className={`expense-icon icon-${item.icon}`}>
                  {item.icon === 'plane' ? <Plane size={15} /> : item.icon === 'stay' ? <Luggage size={15} /> : item.icon === 'drive' ? <ArrowRight size={15} /> : <CreditCard size={15} />}
                </span>
                <span className="expense-copy"><strong>{item.name}</strong><small>{item.note}</small></span>
                <strong className="expense-price">¥ {item.price.toLocaleString('zh-CN')}</strong>
                <span className="expense-check">{paidFlags[index] && <Check size={12} />}</span>
              </button>
            ))}
          </div>

          <button className="add-expense" onClick={() => setExpenseDialogOpen(true)}><Plus size={14} /> 添加一笔支出</button>
        </div>

        <aside className="section-panel budget-side">
          <div className="section-kicker">SUMMARY</div>
          <h2>预算小结</h2>
          <div className="budget-side-metric"><span>已确认花费</span><strong>¥ {totalSpent.toLocaleString('zh-CN')}</strong></div>
          <div className="budget-side-metric"><span>剩余可用</span><strong>¥ {remaining.toLocaleString('zh-CN')}</strong></div>
          <div className="budget-side-metric"><span>人均（2 人）</span><strong>¥ {perPerson.toLocaleString('zh-CN')}</strong></div>
          <div className="budget-side-metric"><span>每日（4 天）</span><strong>¥ {perDay.toLocaleString('zh-CN')}</strong></div>
          <p className="budget-note">按 4 天 3 夜估算，机票差不多占了一半，早点订能省下不少。点左边的条目可以切换“已确认”状态。</p>
          <button className="budget-side-action" onClick={() => setExpenseDialogOpen(true)}><Sparkles size={14} /> 记一笔新的花费</button>
        </aside>
      </div>

      <ExpenseDialog
        open={expenseDialogOpen}
        onClose={() => setExpenseDialogOpen(false)}
        onSave={(expense) => {
          addExpense(expense)
          setExpenseDialogOpen(false)
        }}
      />
    </div>
  )
}
