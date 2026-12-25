import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'
import { Armchair, ArrowRightLeft, BedDouble, CalendarDays, CarFront, Check, ChevronDown, ChevronLeft, ChevronRight, MapPin, Minus, Plane, PlaneLanding, PlaneTakeoff, Plus, Search, UsersRound, X } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useApp } from '../context/AppContext'
import type { Cabin, SearchRequest, Transmission, TripType } from '../context/AppContext'
import { CARS, DESTINATIONS, FALLBACK_AIRPORTS, HOTELS, airportCity, airportTerms, countryName, dateISO, displayDate, exactAirport, normalize } from '../data/mockData'
import type { Airport } from '../data/mockData'
import { usePopup } from '../usePopup'

const AIRPORTS_URL = 'https://api.travelpayouts.com/data/en/airports.json'
const CITIES_URL = 'https://api.travelpayouts.com/data/en/cities.json'
type Place = Airport | string
type TravelAirport = { code: string; city_code?: string; country_code: string; name: string; iata_type?: string; city_name?: string }
type TravelCity = { code: string; name: string }

async function directory<T>(url: string): Promise<T[]> {
  const controller = new AbortController()
  const timeout = window.setTimeout(() => controller.abort(), 9000)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) return []
    const data: unknown = await response.json()
    return Array.isArray(data) ? data : []
  } catch {
    return []
  } finally { window.clearTimeout(timeout) }
}

function uniqueAirports(entries: Airport[]): Airport[] {
  const seen = new Set<string>()
  return entries.filter(a => {
    if (!a.name || !/^[A-Z]{3}$/.test(a.code) || seen.has(a.code)) return false
    seen.add(a.code)
    return true
  })
}

let localRequest: Promise<Airport[]> | undefined
let worldRequest: Promise<Airport[]> | undefined
let currentAirports = FALLBACK_AIRPORTS
function useAirports(enabled: boolean) {
  const [airports, setAirports] = useState(currentAirports)
  useEffect(() => {
    if (!enabled) return
    let mounted = true
    localRequest ??= directory<Airport>('/data/airports.json').then(rows => uniqueAirports([...FALLBACK_AIRPORTS, ...rows]))
    worldRequest ??= Promise.all([localRequest, directory<TravelAirport>(AIRPORTS_URL), directory<TravelCity>(CITIES_URL)])
      .then(([local, remote, cities]) => {
        const cityNames = new Map(cities.map(c => [c.code, c.name]))
        const nearby = new Map(local.map(a => [a.code, a.city]))
        const global: Airport[] = remote.filter(a => a && (!a.iata_type || a.iata_type === 'airport') && a.name && a.code).map(a => ({
          code: a.code, name: a.name, country: a.country_code ?? '', cityCode: a.city_code,
          city: a.city_name || cityNames.get(a.city_code || a.code) || nearby.get(a.code) || a.name,
        }))
        return uniqueAirports([...FALLBACK_AIRPORTS, ...global, ...local])
      }).catch(() => localRequest!)
    const update = (next: Airport[]) => {
      if (mounted) { currentAirports = next; setAirports(next) }
    }
    localRequest.then(update)
    worldRequest.then(update)
    return () => { mounted = false }
  }, [enabled])
  return airports
}

function PlaceInput({ name, label, placeholder, icon: Icon, value, options, onChange, flight = false }: {
  name: string; label: string; placeholder: string; icon: LucideIcon; value: Place; options: Airport[]
  onChange: (value: Place) => void; flight?: boolean
}) {
  const { lang, t } = useApp()
  const { ref, open, setOpen } = usePopup()
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  const [cursor, setCursor] = useState(-1)
  const selected = typeof value === 'object'
  const text = selected ? airportCity(value, lang) + (flight ? ` (${value.code})` : '') : value
  const items = useMemo(() => {
    if (!open) return []
    const q = selected ? '' : normalize(value)
    if (!q) return options.slice(0, 10)
    const matches = options.filter(a => airportTerms(a).includes(q))
    const exact = matches.find(a => a.code.toLowerCase() === q)
    return (exact ? [exact, ...matches.filter(a => a !== exact)] : matches).slice(0, 12)
  }, [open, value, selected, options])

  const choose = (a: Airport) => {
    onChange(a)
    setOpen(false)
    setCursor(-1)
    input.current?.blur()
  }
  function keys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' && open && cursor >= 0 && items[cursor]) {
      event.preventDefault()
      choose(items[cursor])
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      const next = event.key === 'ArrowDown' ? Math.min(cursor + 1, items.length - 1) : Math.max(0, cursor - 1)
      setCursor(next)
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' })
    }
  }
  return <div className={`input-wrap place-${name}`} ref={ref}>
    <label className={`field place-field ${open ? 'field-open' : ''}`}>
      <Icon className="field-icon" strokeWidth={1.9} />
      <span className="field-body">
        <span className="field-label">{label}</span>
        <input name={name} ref={input} role="combobox" aria-label={label} aria-expanded={open} aria-controls={id}
          aria-autocomplete="list" aria-activedescendant={cursor >= 0 ? `${id}-${cursor}` : undefined}
          autoComplete="off" spellCheck={false} value={text} placeholder={placeholder}
          onFocus={e => { e.currentTarget.select(); setCursor(-1); setOpen(true) }}
          onClick={e => { if (selected) e.currentTarget.select(); setOpen(true) }} onKeyDown={keys}
          onChange={e => { onChange(e.target.value); setOpen(true); setCursor(-1) }} />
      </span>
    </label>
    {open && text && <button type="button" className="clear-input" aria-label={`${t('Effacer', 'Clear')} ${label}`} onClick={() => {
      onChange(''); setCursor(-1); input.current?.focus()
    }}><X size={15} /></button>}
    {open && <div id={id} role="listbox" aria-label={label} className="popup places-menu">
      {items.map((a, i) => <button type="button" key={`${a.code}-${a.name}`} id={`${id}-${i}`} role="option"
        aria-selected={i === cursor} className="pop-option place-option" onMouseDown={e => e.preventDefault()} onClick={() => choose(a)}>
        {flight ? <Plane size={18} /> : <MapPin size={18} />}
        <span><strong>{airportCity(a, lang)}</strong><small>{flight && `${a.name} · `}{countryName(a.country, lang)}</small></span>
        {flight && <b>{a.code}</b>}
      </button>)}
      {!items.length && <p className="p-3 text-sm text-slate-500">{t('Aucune suggestion. Vous pouvez lancer la recherche.', 'No suggestions. You can still search.')}</p>}
    </div>}
  </div>
}

function DateField({ value, onChange, label, name, min, disabled = false }: {
  value: string; onChange: (value: string) => void; label: string; name: 'depart' | 'ret'; min: string; disabled?: boolean
}) {
  const { t, lang } = useApp()
  const { open, setOpen, ref } = usePopup()
  const [view, setView] = useState(value.slice(0, 7))
  const [year, month] = view.split('-').map(Number)
  const first = new Date(year, month - 1, 1)
  const firstDay = (first.getDay() + 6) % 7
  const days = new Date(year, month, 0).getDate()
  const weekdays = lang === 'fr' ? ['Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa', 'Di'] : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']
  function turnPage(direction: number) {
    const next = new Date(year, month - 1 + direction, 1)
    setView(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`)
  }
  function toggle() {
    setView(value.slice(0, 7))
    setOpen(!open)
  }
  const commit = (next: string) => {
    if (next && next >= min) onChange(next)
    setOpen(false)
  }
  return <div ref={ref} className={`input-wrap date-${name}`}>
    <label className={`field date-field ${open && !disabled ? 'field-open' : ''} ${disabled ? 'is-disabled' : ''}`}>
      <CalendarDays className="field-icon" strokeWidth={1.9} />
      <span className="field-body">
        <span className="field-label">{label}</span>
        <span className="field-text">{disabled ? '—' : displayDate(value, lang)}</span>
      </span>
      <input type="date" name={name} value={value} aria-label={label} min={min} disabled={disabled}
        onClick={e => { e.preventDefault(); toggle() }} onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle() }
        }} onChange={e => commit(e.target.value)} />
    </label>
    {open && !disabled && <div className="popup calendar" role="group" aria-label={label}>
      <div className="calendar-title">
        <button type="button" disabled={view <= min.slice(0, 7)} onClick={() => turnPage(-1)} aria-label={t('Mois précédent', 'Previous month')}><ChevronLeft size={17} /></button>
        <strong>{first.toLocaleDateString(lang, { month: 'long', year: 'numeric' })}</strong>
        <button type="button" onClick={() => turnPage(1)} aria-label={t('Mois suivant', 'Next month')}><ChevronRight size={17} /></button>
      </div>
      <div className="calendar-grid">
        {weekdays.map(day => <span key={day}>{day}</span>)}
        {Array.from({ length: firstDay }, (_, i) => <i key={i} />)}
        {Array.from({ length: days }, (_, i) => {
          const iso = `${view}-${String(i + 1).padStart(2, '0')}`
          return <button type="button" key={iso} disabled={iso < min} aria-label={displayDate(iso, lang)} aria-pressed={value === iso} onClick={() => commit(iso)}>{i + 1}</button>
        })}
      </div>
    </div>}
  </div>
}

function OptionMenu<T extends string>({ label, value, options, onChange, icon: Icon }: {
  label: string; value: T; options: Record<T, string>; onChange: (v: T) => void; icon: LucideIcon
}) {
  const { open, ref, setOpen } = usePopup()
  return <div ref={ref} className="option-wrap">
    <button type="button" className="top-button" aria-expanded={open} aria-label={`${label} : ${options[value]}`} onClick={() => setOpen(!open)}>
      <Icon size={18} />{options[value]}<ChevronDown size={15} />
    </button>
    {open && <div className="popup small-menu">
      {(Object.keys(options) as T[]).map(key => <button type="button" className="pop-option" key={key} aria-pressed={key === value}
        onClick={() => { onChange(key); setOpen(false) }}>{options[key]} {value === key && <Check size={16} className="ml-auto text-primary" />}</button>)}
    </div>}
  </div>
}

function Counter({ value, setValue, room = false }: { value: number; setValue: (n: number) => void; room?: boolean }) {
  const { t } = useApp()
  const { open, setOpen, ref } = usePopup()
  const label = room ? t('Chambres', 'Rooms') : t('Adultes', 'Adults')
  const word = room ? t('chambre', 'room') : t('adulte', 'adult')
  return <div className="option-wrap" ref={ref}>
    <button type="button" className="top-button" onClick={() => setOpen(!open)} aria-expanded={open}>
      {room ? <BedDouble size={18} /> : <UsersRound size={18} />}{value} {word}{value > 1 && 's'}<ChevronDown size={15} />
    </button>
    {open && <div className="popup counter-menu">
      <div className="flex items-center gap-3">
        <strong className="mr-auto">{label}</strong>
        <button type="button" disabled={value <= 1} aria-label={t('Diminuer', 'Decrease')} onClick={() => setValue(value - 1)}><Minus size={15} /></button>
        <span aria-live="polite">{value}</span>
        <button type="button" disabled={value >= 9} aria-label={t('Augmenter', 'Increase')} onClick={() => setValue(value + 1)}><Plus size={15} /></button>
      </div>
      <button type="button" className="text-primary mt-4 font-bold float-right" onClick={() => setOpen(false)}>{t('Terminé', 'Done')}</button>
    </div>}
  </div>
}

function initialPlace(value: string): Place {
  return exactAirport(value, currentAirports) ?? value
}
function placeValue(value: Place, airports: Airport[]) {
  if (typeof value !== 'string') return value.code
  return exactAirport(value, airports)?.code ?? value.trim()
}

export function SearchCard({ initial }: { initial: SearchRequest | null }) {
  const { tab, t, runSearch } = useApp()
  const flight = tab === 'flights'
  const hotel = tab === 'hotels'
  const car = tab === 'cars'
  const airports = useAirports(flight)
  const [from, setFrom] = useState<Place>(() => initialPlace(initial ? initial.from ?? '' : 'ORY'))
  const [to, setTo] = useState<Place>(() => initialPlace(initial ? initial.to ?? '' : 'AGA'))
  const [query, setQuery] = useState<Place>(() => initialPlace(initial?.query ?? ''))
  const [tripType, setTripType] = useState<TripType>(initial?.tripType ?? 'round')
  const [direct, setDirect] = useState(initial?.direct ?? false)
  const [pax, setPax] = useState(initial?.pax ?? (hotel ? 2 : 1))
  const [rooms, setRooms] = useState(initial?.rooms ?? 1)
  const [cabin, setCabin] = useState<Cabin>(initial?.cabin ?? 'economy')
  const [transmission, setTransmission] = useState<Transmission>(initial?.transmission ?? 'all')
  const [depart, setDepart] = useState(initial?.depart ?? dateISO(14))
  const [ret, setRet] = useState(() => {
    const previous = initial?.ret || dateISO(21)
    return previous < depart ? depart : previous
  })
  const [error, setError] = useState(false)
  const options = useMemo(() => {
    const codes = hotel ? HOTELS.map(h => h.code) : car ? CARS.flatMap(c => c.codes) : DESTINATIONS.map(d => d.code)
    return FALLBACK_AIRPORTS.filter(a => codes.includes(a.code))
  }, [hotel, car])
  function updateDepart(next: string) {
    setDepart(next)
    setRet(old => old < next ? next : old)
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (flight) {
      const origin = placeValue(from, airports)
      const destination = placeValue(to, airports)
      if (!origin && !destination) { setError(true); return }
      runSearch({ tab: 'flights', query: destination || origin, from: origin, to: destination,
        tripType, depart, ret: tripType === 'oneway' ? undefined : ret, pax, cabin, direct })
    } else {
      const term = typeof query === 'string' ? query.trim() : query.code
      if (hotel) runSearch({ tab, query: term, depart, ret, pax, rooms })
      else if (car) runSearch({ tab, query: term, depart, ret, transmission })
      else runSearch({ tab, query: term })
    }
  }
  return <form onSubmit={submit} className={`search-card search-${tab}`}>
    {flight && <div className="search-options">
      <div className="trip-options" role="radiogroup" aria-label={t('Type de voyage', 'Trip type')}>
        {(['round', 'oneway'] as const).map(type => <label className="trip-option" key={type}>
          <input type="radio" name="tripType" checked={tripType === type} value={type} onChange={() => setTripType(type)} />
          {type === 'round' ? t('Aller-retour', 'Round trip') : t('Aller simple', 'One way')}
        </label>)}
      </div>
      <span className="option-rule" />
      <div className="traveler-options">
        <Counter value={pax} setValue={setPax} />
        <OptionMenu<Cabin> icon={Armchair} label={t('Classe', 'Cabin')} value={cabin} onChange={setCabin}
          options={{ economy: t('Économique', 'Economy'), premiumeconomy: t('Premium éco', 'Premium economy'), business: t('Affaires', 'Business'), first: t('Première', 'First') }} />
      </div>
      <label className="direct-option"><input type="checkbox" checked={direct} onChange={e => setDirect(e.target.checked)} />
        <span>{t('Vols directs', 'Direct flights')}<span className="direct-more">{t(' uniquement', ' only')}</span></span>
      </label>
    </div>}
    {hotel && <div className="search-options"><Counter value={pax} setValue={setPax} /><Counter value={rooms} setValue={setRooms} room /></div>}
    {car && <div className="search-options">
      <OptionMenu<Transmission> icon={CarFront} label={t('Transmission', 'Transmission')} value={transmission} onChange={setTransmission}
        options={{ all: t('Toutes les transmissions', 'All transmissions'), manual: t('Manuelle', 'Manual'), automatic: t('Automatique', 'Automatic') }} />
    </div>}
    <div className="search-fields">
      {flight ? <div className="route-fields">
        <PlaceInput flight icon={PlaneTakeoff} name="from" label={t('Départ', 'From')} placeholder={t('Ville ou aéroport', 'City or airport')}
          value={from} onChange={v => { setFrom(v); setError(false) }} options={airports} />
        <button className="swap" type="button" aria-label={t('Inverser les aéroports', 'Swap airports')} onClick={() => { setFrom(to); setTo(from) }}><ArrowRightLeft size={18} strokeWidth={2.3} /></button>
        <PlaceInput flight icon={PlaneLanding} name="to" label={t('Destination', 'To')} placeholder={t('Ville ou aéroport', 'City or airport')}
          value={to} onChange={v => { setTo(v); setError(false) }} options={airports} />
      </div> : <PlaceInput icon={hotel ? BedDouble : MapPin} name="query" options={options} value={query} onChange={setQuery}
        label={car ? t('Lieu de prise en charge', 'Pick-up location') : t('Destination', 'Destination')}
        placeholder={hotel ? t('Ville ou nom de l’hôtel', 'City or hotel name') : car ? t('Ville ou aéroport', 'City or airport') : t('Une ville, un pays…', 'A city, a country…')} />}
      {(flight || car || hotel) && <div className="date-fields">
        <DateField name="depart" min={dateISO()} value={depart} onChange={updateDepart} label={hotel ? t('Arrivée', 'Check-in') : car ? t('Prise en charge', 'Pick-up') : t('Aller', 'Departure')} />
        <DateField name="ret" min={depart} value={ret} onChange={setRet} disabled={flight && tripType === 'oneway'} label={hotel ? t('Départ', 'Check-out') : t('Retour', 'Return')} />
      </div>}
      <button type="submit" className="primary search-button"><Search size={23} strokeWidth={2.4} />{t('Rechercher', 'Search')}</button>
    </div>
    {error && <p role="alert" className="mt-3 text-sm font-semibold text-red-600">{t('Indiquez une ville ou un aéroport de départ ou d’arrivée.', 'Enter a departure or arrival city or airport.')}</p>}
  </form>
}
