import { useState, useEffect } from 'react'
import { Plus, Check, ChevronLeft, Home, List } from 'lucide-react'

type Frequency = 'daily' | 'weekly' | 'monthly'

interface Habit {
  id: string
  name: string
  tags: string[]
  frequency: Frequency
  targetCount: number
  identity: string
  cue: string
  attraction: string
  ease: string
  logs: { date: string; note?: string }[]
}

const TAGS = ['Health', 'Personal Growth', 'Productivity', 'Mindfulness', 'Relationships']

function getPeriodKey(freq: Frequency): string {
  const now = new Date()
  if (freq === 'daily') return now.toISOString().slice(0, 10)
  if (freq === 'weekly') {
    const start = new Date(now)
    start.setDate(now.getDate() - now.getDay())
    return start.toISOString().slice(0, 10)
  }
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

function getProgress(habit: Habit) {
  const key = getPeriodKey(habit.frequency)
  const count = habit.logs.filter(l => l.date.startsWith(key.slice(0, habit.frequency === 'monthly' ? 7 : 10))).length
  return { done: count, remaining: Math.max(0, habit.targetCount - count) }
}

export default function App() {
  const [screen, setScreen] = useState<'dashboard' | 'habits' | 'create' | 'detail'>('dashboard')
  const [habits, setHabits] = useState<Habit[]>([])
  const [selected, setSelected] = useState<Habit | null>(null)
  const [form, setForm] = useState({
    name: '',
    tags: [] as string[],
    frequency: 'weekly' as Frequency,
    targetCount: 3,
    identity: '',
    cue: '',
    attraction: '',
    ease: '',
  })

  useEffect(() => {
    const saved = localStorage.getItem('habits')
    if (saved) setHabits(JSON.parse(saved))
    // Telegram ready
    if ((window as any).Telegram?.WebApp) {
      (window as any).Telegram.WebApp.ready()
      (window as any).Telegram.WebApp.expand()
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits))
  }, [habits])

  const todayDone = habits.filter(h => {
    const p = getProgress(h)
    return h.frequency === 'daily' ? p.done >= h.targetCount : false
  }).length

  const addHabit = () => {
    if (!form.name.trim()) return
    const newHabit: Habit = {
      id: Date.now().toString(),
      ...form,
      logs: [],
    }
    setHabits([...habits, newHabit])
    setForm({ name: '', tags: [], frequency: 'weekly', targetCount: 3, identity: '', cue: '', attraction: '', ease: '' })
    setScreen('habits')
  }

  const logHabit = (id: string, note?: string) => {
    setHabits(habits.map(h => {
      if (h.id !== id) return h
      const today = new Date().toISOString().slice(0, 10)
      return { ...h, logs: [...h.logs, { date: today, note }] }
    }))
  }

  const toggleTag = (tag: string) => {
    setForm(f => ({
      ...f,
      tags: f.tags.includes(tag) ? f.tags.filter(t => t !== tag) : [...f.tags, tag]
    }))
  }

  if (screen === 'dashboard') {
    return (
      <div className="min-h-screen bg-cream p-5 pb-24">
        <h1 className="cursive text-4xl text-center text-terracotta mb-6">Your Habits</h1>
        <p className="cursive text-2xl text-center text-sage mb-8">I am becoming the person who...</p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="bg-white/70 rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">Today</p>
            <p className="text-3xl font-semibold text-sage">{todayDone}/{habits.filter(h => h.frequency === 'daily').length || 0}</p>
          </div>
          <div className="bg-white/70 rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-gray-500">Active</p>
            <p className="text-3xl font-semibold text-blush">{habits.length}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {TAGS.map(tag => (
            <span key={tag} className="px-3 py-1 rounded-full text-xs bg-beige text-terracotta">{tag}</span>
          ))}
        </div>

        <button onClick={() => setScreen('habits')} className="w-full bg-sage text-white rounded-2xl py-4 font-medium">
          View Habits
        </button>

        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur border-t border-beige flex justify-around py-3">
          <button onClick={() => setScreen('dashboard')} className="text-sage"><Home size={22} /></button>
          <button onClick={() => setScreen('habits')} className="text-gray-400"><List size={22} /></button>
          <button onClick={() => setScreen('create')} className="bg-sage text-white rounded-full p-3 -mt-6 shadow-lg"><Plus size={22} /></button>
        </nav>
      </div>
    )
  }

  if (screen === 'habits') {
    return (
      <div className="min-h-screen bg-cream p-5 pb-24">
        <div className="flex items-center mb-6">
          <button onClick={() => setScreen('dashboard')} className="mr-3"><ChevronLeft /></button>
          <h1 className="cursive text-3xl text-terracotta">Habits</h1>
        </div>

        {habits.length === 0 && (
          <p className="text-center text-gray-500 mt-20">No habits yet. Create your first one.</p>
        )}

        <div className="space-y-4">
          {habits.map(habit => {
            const { done, remaining } = getProgress(habit)
            const progress = Math.min(100, (done / habit.targetCount) * 100)
            return (
              <div key={habit.id} onClick={() => { setSelected(habit); setScreen('detail') }} className="bg-white/80 rounded-2xl p-4 shadow-sm">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium">{habit.name}</h3>
                  <button onClick={(e) => { e.stopPropagation(); logHabit(habit.id) }} className="w-10 h-10 rounded-full bg-sage/20 flex items-center justify-center text-sage">
                    <Check size={20} />
                  </button>
                </div>
                <div className="flex gap-1 mb-2">
                  {habit.tags.map(t => <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-blush/60">{t}</span>)}
                </div>
                <div className="w-full bg-beige rounded-full h-2 mb-1">
                  <div className="bg-sage h-2 rounded-full" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs text-gray-500">{done}/{habit.targetCount} · {remaining} left this {habit.frequency}</p>
              </div>
            )
          })}
        </div>

        <nav className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur border-t border-beige flex justify-around py-3">
          <button onClick={() => setScreen('dashboard')} className="text-gray-400"><Home size={22} /></button>
          <button onClick={() => setScreen('habits')} className="text-sage"><List size={22} /></button>
          <button onClick={() => setScreen('create')} className="bg-sage text-white rounded-full p-3 -mt-6 shadow-lg"><Plus size={22} /></button>
        </nav>
      </div>
    )
  }

  if (screen === 'create') {
    return (
      <div className="min-h-screen bg-cream p-5 pb-24">
        <div className="flex items-center mb-6">
          <button onClick={() => setScreen('habits')} className="mr-3"><ChevronLeft /></button>
          <h1 className="cursive text-3xl text-terracotta">New Habit</h1>
        </div>

        <div className="space-y-5">
          <input
            placeholder="Habit name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            className="w-full bg-white/70 rounded-2xl px-4 py-3 outline-none"
          />

          <div>
            <p className="text-sm mb-2">Tags</p>
            <div className="flex flex-wrap gap-2">
              {TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1 rounded-full text-sm ${form.tags.includes(tag) ? 'bg-sage text-white' : 'bg-beige'}`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-3">
            <select
              value={form.frequency}
              onChange={e => setForm({ ...form, frequency: e.target.value as Frequency })}
              className="flex-1 bg-white/70 rounded-2xl px-4 py-3"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
            <input
              type="number"
              min={1}
              value={form.targetCount}
              onChange={e => setForm({ ...form, targetCount: Number(e.target.value) })}
              className="w-20 bg-white/70 rounded-2xl px-3 py-3 text-center"
            />
          </div>

          <div className="bg-white/70 rounded-2xl p-4">
            <p className="cursive text-xl text-sage mb-2">Who are you becoming?</p>
            <textarea
              placeholder="I am the kind of person who..."
              value={form.identity}
              onChange={e => setForm({ ...form, identity: e.target.value })}
              className="w-full bg-transparent outline-none resize-none"
              rows={2}
            />
          </div>

          <div className="bg-white/70 rounded-2xl p-4 space-y-3">
            <div>
              <p className="text-sm font-medium text-sage">Make it Obvious</p>
              <input placeholder="Cue or habit stacking..." value={form.cue} onChange={e => setForm({ ...form, cue: e.target.value })} className="w-full mt-1 outline-none" />
            </div>
            <div>
              <p className="text-sm font-medium text-blush">Make it Attractive</p>
              <input placeholder="Temptation bundling..." value={form.attraction} onChange={e => setForm({ ...form, attraction: e.target.value })} className="w-full mt-1 outline-none" />
            </div>
            <div>
              <p className="text-sm font-medium text-terracotta">Make it Easy</p>
              <input placeholder="2-minute rule / reduce friction..." value={form.ease} onChange={e => setForm({ ...form, ease: e.target.value })} className="w-full mt-1 outline-none" />
            </div>
          </div>

          <button onClick={addHabit} className="w-full bg-sage text-white rounded-2xl py-4 font-medium">
            Create Habit
          </button>
        </div>
      </div>
    )
  }

  if (screen === 'detail' && selected) {
    const { done, remaining } = getProgress(selected)
    return (
      <div className="min-h-screen bg-cream p-5 pb-24">
        <div className="flex items-center mb-6">
          <button onClick={() => setScreen('habits')} className="mr-3"><ChevronLeft /></button>
          <h1 className="cursive text-3xl text-terracotta">{selected.name}</h1>
        </div>

        <div className="bg-white/80 rounded-2xl p-6 text-center mb-6">
          <p className="text-4xl font-semibold text-sage">{done}/{selected.targetCount}</p>
          <p className="text-sm text-gray-500">{remaining} left this {selected.frequency}</p>
        </div>

        {selected.identity && (
          <p className="cursive text-xl text-center text-sage mb-6">"{selected.identity}"</p>
        )}

        <div className="space-y-3 mb-6">
          {selected.cue && <div className="bg-white/70 rounded-xl p-3"><span className="text-xs text-sage">Obvious:</span> {selected.cue}</div>}
          {selected.attraction && <div className="bg-white/70 rounded-xl p-3"><span className="text-xs text-blush">Attractive:</span> {selected.attraction}</div>}
          {selected.ease && <div className="bg-white/70 rounded-xl p-3"><span className="text-xs text-terracotta">Easy:</span> {selected.ease}</div>}
        </div>

        <button onClick={() => logHabit(selected.id)} className="w-full bg-sage text-white rounded-2xl py-4 font-medium">
          Check Off
        </button>
      </div>
    )
  }

  return null
}
