'use client'

import { createContext, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { TRIP_BUDGET, initialExpenses } from '@/lib/travel-data'
import type { Expense, TravelDestination } from '@/lib/travel-data'

type ChatState = ReturnType<typeof useChat>

type TravelContextValue = {
  budget: number
  expenses: Expense[]
  paidFlags: boolean[]
  totalSpent: number
  toggleExpense: (index: number) => void
  addExpense: () => void
  savedDestinations: string[]
  toggleSaved: (city: string) => void
  selectedDestination: TravelDestination | null
  openDestination: (destination: TravelDestination) => void
  closeDestination: () => void
  chat: ChatState
  chatOpen: boolean
  setChatOpen: (open: boolean) => void
  chatInput: string
  setChatInput: (value: string) => void
  submitChat: (text?: string) => void
  plannerOpen: boolean
  setPlannerOpen: (open: boolean) => void
  generateRoute: (prompt: string) => void
}

const TravelContext = createContext<TravelContextValue | null>(null)

export function TripProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses)
  const [paidFlags, setPaidFlags] = useState(() => initialExpenses.map((item) => item.paid))
  const [savedDestinations, setSavedDestinations] = useState<string[]>(['稻城亚丁'])
  const [selectedDestination, setSelectedDestination] = useState<TravelDestination | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [plannerOpen, setPlannerOpen] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const chat = useChat({ transport: new DefaultChatTransport({ api: '/api/chat' }) })

  const totalSpent = useMemo(
    () => expenses.reduce((sum, item, index) => sum + (paidFlags[index] ? item.price : 0), 0),
    [expenses, paidFlags],
  )

  function toggleExpense(index: number) {
    setPaidFlags((current) => current.map((checked, itemIndex) => (itemIndex === index ? !checked : checked)))
  }

  function addExpense() {
    setExpenses((current) => [...current, { name: '其他开销', note: '待填写金额', price: 0, paid: false, icon: 'ticket' }])
    setPaidFlags((current) => [...current, false])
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

  function submitChat(text = chatInput) {
    if (!text.trim() || chat.status !== 'ready') return
    chat.sendMessage({ text: text.trim() })
    setChatInput('')
  }

  function generateRoute(prompt: string) {
    if (chat.status !== 'ready') return
    chat.sendMessage({ text: prompt })
    setPlannerOpen(false)
    setChatOpen(true)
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
        chat,
        chatOpen,
        setChatOpen,
        chatInput,
        setChatInput,
        submitChat,
        plannerOpen,
        setPlannerOpen,
        generateRoute,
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
