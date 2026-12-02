'use client'

import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { TRIP_BUDGET, initialExpenses } from '@/lib/travel-data'
import type { Expense, TravelDestination } from '@/lib/travel-data'

type TravelContextValue = {
  budget: number
  expenses: Expense[]
  paidFlags: boolean[]
  totalSpent: number
  toggleExpense: (index: number) => void
  addExpense: (record?: Expense) => void
  savedDestinations: string[]
  toggleSaved: (city: string) => void
  selectedDestination: TravelDestination | null
  openDestination: (destination: TravelDestination) => void
  closeDestination: () => void
  aiOpen: boolean
  aiDraft: string
  openAi: (message?: string) => void
  closeAi: () => void
}

const TravelContext = createContext<TravelContextValue | null>(null)

export function TripProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses)
  const [paidFlags, setPaidFlags] = useState(() => initialExpenses.map((item) => item.paid))
  const [savedDestinations, setSavedDestinations] = useState<string[]>(['稻城亚丁'])
  const [selectedDestination, setSelectedDestination] = useState<TravelDestination | null>(null)
  const [aiOpen, setAiOpen] = useState(false)
  const [aiDraft, setAiDraft] = useState('')

  const totalSpent = useMemo(
    () => expenses.reduce((sum, item, index) => sum + (paidFlags[index] ? item.price : 0), 0),
    [expenses, paidFlags],
  )

  function toggleExpense(index: number) {
    setPaidFlags((current) => current.map((checked, itemIndex) => (itemIndex === index ? !checked : checked)))
  }

  function addExpense(record?: Expense) {
    const next = record ?? { name: '其他开销', note: '待填写金额', price: 0, paid: false, icon: 'ticket' as const }
    setExpenses((current) => [...current, next])
    setPaidFlags((current) => [...current, next.paid])
  }

  function toggleSaved(city: string) {
    setSavedDestinations((current) => (current.includes(city) ? current.filter((item) => item !== city) : [...current, city]))
  }

  function openDestination(destination: TravelDestination) {
    setSelectedDestination(destination)
  }

  function closeDestination() {
    setSelectedDestination(null)
  }

  function openAi(message = '') {
    setAiDraft(message)
    setAiOpen(true)
  }

  function closeAi() {
    setAiOpen(false)
    setAiDraft('')
  }

  return (
    <TravelContext.Provider
      value={{
        budget: TRIP_BUDGET,
        expenses,
        paidFlags,
        totalSpent,
        toggleExpense,
        addExpense,
        savedDestinations,
        toggleSaved,
        selectedDestination,
        openDestination,
        closeDestination,
        aiOpen,
        aiDraft,
        openAi,
        closeAi,
      }}
    >
      {children}
    </TravelContext.Provider>
  )
}

export function useTrip() {
  const context = useContext(TravelContext)
  if (!context) throw new Error('useTrip 必须在 TripProvider 内使用')
  return context
}
