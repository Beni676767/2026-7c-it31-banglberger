import { useEffect, useState } from 'preact/hooks'
import type { Item } from '../shared/schemas'
import { api } from './api'

export function App() {
  const [items, setItems] = useState<Item[]>([])
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Gaming')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function reload() {
    try {
      setError('')
      setItems(await api.list())
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    reload()
  }, [])

  async function add(e: Event) {
    e.preventDefault()
    if (!title.trim()) {
      setError('Bitte gib einen Titel für deine Quest ein.')
      return
    }

    try {
      setError('')
      await api.create({ title: title.trim(), category: category.trim() || 'Gaming', note: '' })
      setTitle('')
      await reload()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function toggle(item: Item) {
    try {
      setError('')
      await api.update(item.id, { done: !item.done })
      await reload()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  async function remove(item: Item) {
    try {
      setError('')
      await api.remove(item.id)
      await reload()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const completed = items.filter((item) => item.done).length

  return (
    <main class="min-h-screen px-4 py-8 sm:px-6 lg:px-10">
      <div class="mx-auto max-w-6xl">
        <header class="mb-8 flex items-end justify-between gap-4">
          <div>
            <p class="mb-2 text-xs font-black tracking-[0.24em] text-brand">GAMING / QUEST-BOARD</p>
            <h1 class="text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">Meine Quests</h1>
          </div>
          <div class="hidden rounded-2xl border border-violet-200 bg-white/80 px-5 py-3 text-right shadow-sm sm:block">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Fortschritt</p>
            <p class="text-xl font-black text-slate-900">{completed} / {items.length}</p>
          </div>
        </header>

        {error && (
          <div class="mb-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-800" role="alert">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={add} class="mb-8 rounded-3xl border border-white/80 bg-white/90 p-4 shadow-[0_18px_50px_rgba(56,45,91,.12)] backdrop-blur sm:p-5">
          <div class="flex flex-col gap-3 sm:flex-row">
            <label class="sr-only" for="quest-title">Quest-Titel</label>
            <input
              id="quest-title"
              class="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-violet-100"
              placeholder="Neue Quest eingeben …"
              value={title}
              onInput={(e) => setTitle((e.target as HTMLInputElement).value)}
              required
              maxLength={80}
            />
            <label class="sr-only" for="quest-category">Kategorie</label>
            <input
              id="quest-category"
              class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-brand focus:ring-4 focus:ring-violet-100 sm:w-44"
              value={category}
              onInput={(e) => setCategory((e.target as HTMLInputElement).value)}
              maxLength={40}
            />
            <button class="rounded-xl bg-brand px-5 py-3 font-black text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-brand-dark" type="submit">
              + Quest hinzufügen
            </button>
          </div>
        </form>

        {loading ? (
          <p class="rounded-2xl border border-slate-200 bg-white p-6 text-center text-slate-500">Quests werden geladen …</p>
        ) : items.length === 0 ? (
          <p class="rounded-2xl border border-dashed border-violet-300 bg-white/60 p-10 text-center text-slate-500">Noch keine Quests. Leg deine erste Quest an.</p>
        ) : (
          <ul class="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <li key={item.id} class={`group rounded-3xl border bg-white p-5 shadow-[0_12px_35px_rgba(56,45,91,.08)] transition hover:-translate-y-1 ${item.done ? 'border-emerald-200' : 'border-slate-200'}`}>
                <div class="flex items-start gap-4">
                  <input
                    class="mt-1 h-5 w-5 shrink-0 accent-brand"
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggle(item)}
                    aria-label={`${item.title} ${item.done ? 'als offen markieren' : 'als erledigt markieren'}`}
                  />
                  <div class="min-w-0 flex-1">
                    <span class="mb-2 inline-block rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-brand">
                      {item.category}
                    </span>
                    <h2 class={`text-lg font-extrabold text-slate-900 ${item.done ? 'line-through opacity-50' : ''}`}>{item.title}</h2>
                    {item.note && <p class="mt-1 text-sm text-slate-500">{item.note}</p>}
                  </div>
                  <button
                    type="button"
                    class="rounded-lg px-2 py-1 text-sm font-bold text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                    onClick={() => remove(item)}
                    aria-label={`Quest ${item.title} löschen`}
                  >
                    Löschen
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
