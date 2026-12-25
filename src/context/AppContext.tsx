import { createContext, useContext, useEffect, useRef, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import type { Currency, Language } from '../config/affiliateLinks'

export type Tab = 'flights' | 'hotels' | 'cars' | 'deals' | 'guides'
export type TripType = 'round' | 'oneway'
export type Cabin = 'economy' | 'premiumeconomy' | 'business' | 'first'
export type Transmission = 'all' | 'manual' | 'automatic'

export interface SearchRequest {
  tab: Tab
  query: string
  from?: string
  to?: string
  tripType?: TripType
  depart?: string
  ret?: string
  pax?: number
  cabin?: Cabin
  direct?: boolean
  rooms?: number
  transmission?: Transmission
}

interface AppState {
  tab: Tab
  selectTab: (tab: Tab) => void
  search: SearchRequest | null
  runSearch: (request: SearchRequest) => void
  resetSearch: () => void
  formVersion: number
  resultsRef: RefObject<HTMLElement | null>
  lang: Language
  setLang: (lang: Language) => void
  t: (fr: string, en: string) => string
  currency: Currency
  setCurrency: (value: Currency) => void
  money: (value: number) => string
  favorites: string[]
  toggleFavorite: (code: string) => void
  savedOpen: boolean
  setSavedOpen: (show: boolean) => void
}

const AppContext = createContext<AppState | null>(null)

const SEO_META: Record<Language, { title: string; description: string }> = {
  fr: {
    title: 'Safarcom — Comparez vols, hôtels et voitures au meilleur prix',
    description:
      'Comparez les vols, hôtels, locations de voitures, offres et guides voyage sur Safarcom. Accédez à nos partenaires fiables en un seul endroit.',
  },
  en: {
    title: 'Safarcom — Compare flights, hotels and cars at the best price',
    description:
      'Compare flights, hotels, car rentals, deals and travel guides on Safarcom. Access trusted partners in one place.',
  },
}

function readPreference(key: string): string | null {
  try { return localStorage.getItem(`safarcom.${key}`) } catch { return null }
}

function savedPlaces(): string[] {
  try {
    const saved: unknown = JSON.parse(readPreference('favorites') || '[]')
    return Array.isArray(saved) ? saved.filter(s => typeof s === 'string') : []
  } catch { return [] }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<Tab>('flights')
  const [search, setSearch] = useState<SearchRequest | null>(null)
  const [formVersion, setFormVersion] = useState(0)
  const [lang, setLang] = useState<Language>(() => readPreference('lang') === 'en' ? 'en' : 'fr')
  const [currency, setCurrency] = useState<Currency>(() => readPreference('currency') === 'USD' ? 'USD' : 'EUR')
  const [favorites, setFavorites] = useState<string[]>(savedPlaces)
  const [savedOpen, setSavedOpen] = useState(false)
  const resultsRef = useRef<HTMLElement>(null)
  const t = (fr: string, en: string) => lang === 'fr' ? fr : en

  useEffect(() => {
    const meta = SEO_META[lang]
    document.documentElement.lang = lang
    document.title = meta.title

    const descriptionTag = document.querySelector('meta[name="description"]')
    if (descriptionTag) {
      descriptionTag.setAttribute('content', meta.description)
    }

    try {
      localStorage.setItem('safarcom.lang', lang)
      localStorage.setItem('safarcom.currency', currency)
      localStorage.setItem('safarcom.favorites', JSON.stringify(favorites))
    } catch { /* Browsing without storage still supports in-memory preferences. */ }
  }, [lang, currency, favorites])

  function runSearch(request: SearchRequest) {
    setTab(request.tab)
    setSearch({ ...request })
    setFormVersion(version => version + 1)
    setSavedOpen(false)
  }

  useEffect(() => {
    if (!search) return
    const frame = requestAnimationFrame(() => {
      if (resultsRef.current) resultsRef.current.scrollIntoView({ behavior: 'smooth' })
    })
    return () => cancelAnimationFrame(frame)
  }, [search])

  function selectTab(next: Tab) {
    setTab(next)
    setSearch(null)
    setSavedOpen(false)
    setFormVersion(version => version + 1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function toggleFavorite(code: string) {
    setFavorites(current => current.includes(code) ? current.filter(id => id !== code) : [...current, code])
  }

  // Fixed illustrative conversion for the demo catalogue, not a live exchange rate.
  const formatter = new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-US', {
    style: 'currency', currency, currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0,
  })
  const money = (eur: number) => formatter.format(currency === 'USD' ? eur * 1.1 : eur)

  return <AppContext.Provider value={{
    tab, selectTab, search, runSearch, resetSearch: () => selectTab(tab), resultsRef, formVersion,
    lang, setLang, currency, setCurrency, t, money, favorites, toggleFavorite, savedOpen, setSavedOpen,
  }}>{children}</AppContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components -- Public reader for this provider.
export function useApp() {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp requires AppProvider')
  return value
}
