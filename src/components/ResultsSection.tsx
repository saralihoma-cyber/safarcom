import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, Heart, Info, Luggage, MapPin, Plane, RotateCcw, SearchX, Star, UsersRound, X } from 'lucide-react'
import { buildAffiliateLink, partnerNames } from '../config/affiliateLinks'
import type { AffiliateParams } from '../config/affiliateLinks'
import { useApp } from '../context/AppContext'
import type { SearchRequest } from '../context/AppContext'
import { CARS, DEALS, DESTINATIONS, FLIGHTS, HOTELS, city, cityMatches, country, dateISO, displayDate, formatDuration, iataCode, minOffer, normalize, photo } from '../data/mockData'
import type { Deal, Destination, Flight, Offer } from '../data/mockData'

interface OfferDetails {
  title: string
  subtitle: string
  offers: Offer[]
  params: AffiliateParams
  unit?: string
}

function matchingFlights(search: SearchRequest) {
  const fromCode = iataCode(search.from)
  const toCode = iataCode(search.to)
  return FLIGHTS.filter(f => {
    if (search.direct && f.stops !== 0) return false
    if (fromCode && toCode) return f.fromCode === fromCode && f.toCode === toCode
    const destination = search.to || (search.query !== search.from ? search.query : '')
    const fromMatch = fromCode ? f.fromCode === fromCode : !search.from || cityMatches(f.fromCode, search.from)
    const targetCode = toCode || iataCode(destination)
    return fromMatch && (targetCode ? f.toCode === targetCode : cityMatches(f.toCode, destination))
  })
}

function Notice() {
  const { t } = useApp()
  return <aside className="notice" role="note">
    <Info size={20} />
    <div><strong>{t('Catalogue de démonstration.', 'Demo catalog.')}</strong>{' '}
      {t('Prix indicatifs, non actualisés en temps réel. Safarcom peut percevoir une commission via les liens partenaires, sans surcoût pour vous.',
        'Prices are illustrative, not live quotes. Safarcom may earn a commission through partner links at no extra cost to you.')}
    </div>
  </aside>
}

function FavoriteButton({ code }: { code: string }) {
  const { lang, t, favorites, toggleFavorite } = useApp()
  const saved = favorites.includes(code)
  return <button className="favorite" aria-pressed={saved} aria-label={`${saved ? t('Retirer des favoris', 'Remove from favorites') : t('Ajouter aux favoris', 'Add to favorites')} : ${city(code, lang)}`} onClick={() => toggleFavorite(code)}>
    <Heart strokeWidth={2} size={18} fill={saved ? 'currentColor' : 'none'} />
  </button>
}

function DestinationCard({ item, guide = false, choose }: { item: Destination; guide?: boolean; choose: (item: Destination) => void }) {
  const { t, lang, money } = useApp()
  const flight = FLIGHTS.find(f => f.fromCode === item.origin && f.toCode === item.code)
  return <article className="destination-card">
    <button className="destination-cover" onClick={() => choose(item)}>
      <img src={photo(item.image)} alt="" loading="lazy" />
      <span className="destination-text">
        <span className="destination-heading"><strong>{city(item.code, lang)}</strong><span>{country(item.code, lang)}</span></span>
        {guide ? <ArrowUpRight size={23} /> : flight && <span className="price-chip">{t('Dès', 'From')} <b>{money(minOffer(flight.offers).price)}</b></span>}
      </span>
    </button>
    <FavoriteButton code={item.code} />
  </article>
}

function useTravel() {
  const { runSearch } = useApp()
  return (item: Destination) => runSearch({ tab: 'flights', query: item.code, from: item.origin, to: item.code,
    depart: dateISO(14), ret: dateISO(21), tripType: 'round', pax: 1, cabin: 'economy' })
}

function Popular() {
  const { t } = useApp()
  const [expanded, setExpanded] = useState(false)
  const track = useRef<HTMLDivElement>(null)
  const travel = useTravel()
  function move(direction: number) {
    const el = track.current
    if (!el || el.children.length < 2) return
    const max = el.scrollWidth - el.clientWidth
    const step = (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft
    const left = direction > 0 && el.scrollLeft >= max - 2 ? 0 : direction < 0 && el.scrollLeft <= 2 ? max : el.scrollLeft + step * direction
    el.scrollTo({ left, behavior: 'smooth' })
  }
  return <div>
    <div className="section-heading">
      <h2>{t('Destinations populaires', 'Popular destinations')}</h2>
      <div className="slider-controls">
        <button className="see-all" onClick={() => setExpanded(!expanded)}>{expanded ? t('Réduire', 'Show less') : t('Tout voir', 'View all')}</button>
        {!expanded && <>
          <button className="circle-control" onClick={() => move(-1)} aria-label={t('Destination précédente', 'Previous destination')}><ChevronLeft size={20} /></button>
          <button className="circle-control" onClick={() => move(1)} aria-label={t('Destination suivante', 'Next destination')}><ChevronRight size={20} /></button>
        </>}
      </div>
    </div>
    <div className={expanded ? 'destination-grid' : 'destination-track'} ref={track}>
      {DESTINATIONS.map(item => <DestinationCard key={item.code} item={item} choose={travel} />)}
    </div>
  </div>
}

function DealCard({ deal, show }: { deal: Deal; show: (details: OfferDetails) => void }) {
  const { lang, t, money } = useApp()
  const title = t(...deal.title)
  const subtitle = t(...deal.description)
  return <button className="deal-card" onClick={() => show({ title, subtitle, offers: deal.offers, params: { query: city(deal.code, lang) } })}>
    <img loading="lazy" src={photo(deal.image)} alt="" />
    <span className="deal-body"><strong>{title}</strong><span>{subtitle}</span>
      <span className="deal-price"><b>{money(minOffer(deal.offers).price)}</b> <del>{money(deal.was)}</del><ArrowRight size={18} className="ml-auto" /></span>
    </span>
  </button>
}

function FlightRow({ f, show }: { f: Flight; show: (details: OfferDetails) => void }) {
  const { lang, money, t, search } = useApp()
  const pax = search?.pax ?? 1
  const factor = (search?.tripType === 'oneway' ? 0.6 : 1) * ({ economy: 1, premiumeconomy: 1.4, business: 2.1, first: 3.5 })[search?.cabin ?? 'economy']
  const prices = f.offers.map(o => ({ ...o, price: Math.round(o.price * factor) * pax }))
  const trip = search?.tripType === 'oneway' ? t('Aller simple', 'One way') : t('Aller-retour', 'Round trip')
  const details: OfferDetails = {
    title: `${city(f.fromCode, lang)} → ${city(f.toCode, lang)}`,
    subtitle: `${f.airline} · ${trip} · ${pax} ${t('adulte', 'adult')}${pax > 1 ? 's' : ''}`,
    params: { from: f.fromCode, to: f.toCode, depart: search?.depart ?? dateISO(14), ret: search?.tripType === 'oneway' ? undefined : search?.ret, pax, cabin: search?.cabin },
    offers: prices,
  }
  return <article className="flight-row" data-flight-id={f.id}>
    <div className="carrier"><span className={f.airline === 'Transavia' ? 'carrier-transavia' : ''}>{f.airline === 'Transavia' ? 't' : <Plane size={20} />}</span>{f.airline}</div>
    <div className="route">
      <div><b>{f.departure}</b><span>{city(f.fromCode, lang)} ({f.fromCode})</span></div>
      <div className="timeline"><span>{formatDuration(f.duration)}</span><div><Plane size={17} /></div><span>{f.stops ? t('1 escale', '1 stop') : t('Direct', 'Nonstop')}</span></div>
      <div><b>{f.arrival}</b><span>{city(f.toCode, lang)} ({f.toCode})</span></div>
    </div>
    <div className="flight-cost"><span className="product-price">{t('Dès', 'From')} <b>{money(minOffer(prices).price)}</b></span><small>{trip}</small></div>
    <button className="primary offer-button" onClick={() => show(details)}>{t('Voir les offres', 'View deals')}<ChevronRight size={17}/></button>
  </article>
}

function ProductCard({ details, image, car, children, show }: {
  details: OfferDetails; image: string; car?: boolean; children: ReactNode; show: (details: OfferDetails) => void
}) {
  const { t, money } = useApp()
  return <article className={`product-card ${car ? 'car' : ''}`}>
    <img src={photo(image)} alt="" loading="lazy" />
    <div className="product-body">
      <h3>{details.title}</h3>
      <p className="flex items-center gap-1.5"><MapPin size={15} />{details.subtitle}</p>
      <div className="product-features">{children}</div>
      <div className="product-bottom">
        <span className="product-price"><b>{money(minOffer(details.offers).price)}</b> {details.unit}</span>
        <button className="primary offer-button" onClick={() => show(details)}>{t('Voir les prix', 'View prices')}<ChevronRight size={16} /></button>
      </div>
    </div>
  </article>
}

function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { t } = useApp()
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { node?.close(); document.body.style.overflow = previous }
  }, [])
  return <dialog ref={dialog} onCancel={close} aria-label={title} onClick={e => { if (e.target === dialog.current) close() }}>
    <div className="modal-content">
      <div className="flex items-center justify-between gap-4"><h2>{title}</h2><button className="circle-control shrink-0" onClick={close} aria-label={t('Fermer', 'Close')}><X size={19} /></button></div>
      {children}
    </div>
  </dialog>
}

function ResultsDialogs({ details, guide, close }: { details: OfferDetails | null; guide: Destination | null; close: () => void }) {
  const { lang, currency, money, t, savedOpen, favorites, selectTab } = useApp()
  const travel = useTravel()
  if (savedOpen) return <Modal title={t('Mes favoris', 'My favorites')} close={close}>
    {!favorites.length && <div className="empty-saved">
      <Heart size={32}/><p>{t('Enregistrez vos destinations préférées avec le cœur pour les retrouver ici.', 'Tap the heart on your favorite destinations to save them here.')}</p>
      <button className="primary offer-button" onClick={() => { selectTab('flights'); close() }}>{t('Explorer les destinations', 'Explore destinations')}</button>
    </div>}
    {DESTINATIONS.filter(d => favorites.includes(d.code)).map(d => <div className="saved-row" key={d.code}>
      <button onClick={() => { close(); travel(d) }}><img src={photo(d.image)} alt="" /><span><strong>{city(d.code, lang)}</strong><small>{country(d.code, lang)}</small></span></button>
      <FavoriteButton code={d.code} />
    </div>)}
  </Modal>
  if (guide) return <Modal title={city(guide.code, lang)} close={close}>
    <div className="guide-hero"><img src={photo(guide.image)} alt="" /><FavoriteButton code={guide.code} /></div>
    <h3>{t('Une journée sur place', 'A day in the city')}</h3>
    {guide.guide.map((line, i) => <div className="guide-line" key={line[0]}>
      <b>{[t('Matin', 'Morning'), t('Midi', 'Noon'), t('Soir', 'Evening')][i]}</b><p>{t(...line)}</p>
    </div>)}
    <button className="primary offer-button w-full mt-5" onClick={() => { close(); travel(guide) }}><Plane size={18}/>{t('Rechercher les vols', 'Search flights')}</button>
  </Modal>
  if (!details) return null
  return <Modal title={details.title} close={close}>
    <p className="mt-2 text-slate-500 text-sm">{details.subtitle}</p>
    <div className="offer-list">
      {details.offers.map(o => <a key={o.partner} href={buildAffiliateLink(o.partner, { ...details.params, lang, currency })} target="_blank" rel="sponsored noopener noreferrer">
        <strong>{partnerNames[o.partner]}</strong><span>{money(o.price)} <small>{details.unit}</small></span><ExternalLink size={17} />
      </a>)}
    </div>
    <Notice />
  </Modal>
}

export function ResultsSection() {
  const { tab, search, resultsRef, t, lang, selectTab, resetSearch, setSavedOpen } = useApp()
  const [details, setDetails] = useState<OfferDetails | null>(null)
  const [guide, setGuide] = useState<Destination | null>(null)
  const query = search?.query ?? ''
  const q = normalize(query)
  const home = tab === 'flights' && !search
  const flights = search?.tab === 'flights' ? matchingFlights(search) : []
  const hotels = HOTELS.filter(h => cityMatches(h.code, query) || normalize(h.name).includes(q))
  const cars = CARS.filter(c => (!search?.transmission || search.transmission === 'all' || c.transmission === search.transmission) &&
    (c.codes.some(code => cityMatches(code, query)) || normalize(c.name).includes(q)))
  const deals = DEALS.filter(d => cityMatches(d.code, query) || normalize(d.title.join(' ')).includes(q))
  const guides = DESTINATIONS.filter(d => cityMatches(d.code, query))
  const count = { flights, hotels, cars, deals, guides }[tab].length
  const title = {
    flights: t('Vols disponibles', 'Available flights'), hotels: t('Hôtels à découvrir', 'Hotels to explore'),
    cars: t('Voitures de location', 'Rental cars'), deals: t('Offres du moment', 'Featured deals'), guides: t('Guides de voyage', 'Travel guides'),
  }[tab]
  const searchLabel = search?.tab === 'flights'
    ? [search.from || t('Tous les départs', 'All origins'), search.to || t('Toutes les destinations', 'All destinations')].join(' → ')
    : city(query, lang)
  const dates = search?.depart ? [displayDate(search.depart, lang), search.ret && displayDate(search.ret, lang)].filter(Boolean).join(' – ') : ''
  return <section className="shell results" ref={resultsRef} aria-label={t('Résultats', 'Results')}>
    {home ? <>
      <Popular />
      <Notice />
      <div className="section-heading more-heading"><h2>{t('Offres du moment', 'Featured deals')}</h2>
        <button className="see-all flex items-center gap-2" onClick={() => selectTab('deals')}>{t('Toutes les offres', 'All deals')}<ArrowRight size={17} /></button>
      </div>
      <div className="three-grid">{DEALS.slice(0, 3).map(deal => <DealCard key={deal.id} deal={deal} show={setDetails} />)}</div>
    </> : <>
      <div className="section-heading result-heading">
        <div aria-live="polite"><h2>{title}{search && ` (${count})`}</h2>
          {search && <p className="results-label">{[searchLabel, dates].filter(Boolean).join(' · ')}</p>}
        </div>
        {search && count > 0 && <button className="reset" onClick={resetSearch}><RotateCcw size={16}/>{t('Réinitialiser la recherche', 'Reset search')}</button>}
      </div>
      {!count ? <div className="empty-results">
        <div><SearchX size={30} /></div>
        <h3>{tab === 'flights' ? t('Aucun vol ne correspond à votre recherche.', 'No flights match your search.') : t('Aucun résultat pour cette recherche.', 'No results for this search.')}</h3>
        <p>{t('Essayez une autre ville ou modifiez vos critères de recherche.', 'Try a different city or change your search criteria.')}</p>
        <button className="primary offer-button" onClick={resetSearch}><RotateCcw size={17} />{t('Réinitialiser la recherche', 'Reset search')}</button>
      </div> : <>
        {tab === 'flights' && <div className="grid gap-4">{flights.map(f => <FlightRow key={f.id} f={f} show={setDetails} />)}</div>}
        {tab === 'hotels' && <div className="three-grid">{hotels.map(h => <ProductCard key={h.id} image={h.id} show={setDetails}
          details={{ title: h.name, subtitle: `${city(h.code, lang)}, ${country(h.code, lang)}`, offers: h.offers, unit: t('/ nuit', '/ night'),
            params: { query: city(h.code, lang), depart: search?.depart, ret: search?.ret, rooms: search?.rooms, pax: search?.pax } }}>
          {Array.from({ length: h.stars }, (_, i) => <Star key={i} size={16} fill="#f6af25" stroke="#f6af25" />)}
        </ProductCard>)}</div>}
        {tab === 'cars' && <div className="three-grid">{cars.map(c => {
          const code = c.codes.find(value => cityMatches(value, query)) ?? c.codes[0]
          return <ProductCard key={c.id} image={c.id} car show={setDetails} details={{ title: c.name, subtitle: `${city(code, lang)}, ${country(code, lang)}`,
            offers: c.offers, unit: t('/ jour', '/ day'), params: { query: city(code, lang), depart: search?.depart, ret: search?.ret } }}>
            <UsersRound size={16}/>{c.seats}<Luggage size={16} className="ml-3"/>{c.bags}<span className="ml-3">{c.transmission === 'manual' ? t('Manuelle', 'Manual') : t('Automatique', 'Automatic')}</span>
          </ProductCard>
        })}</div>}
        {tab === 'deals' && <div className="three-grid">{deals.map(d => <DealCard key={d.id} deal={d} show={setDetails} />)}</div>}
        {tab === 'guides' && <div className="destination-grid">{guides.map(item => <DestinationCard key={item.code} item={item} guide choose={setGuide} />)}</div>}
      </>}
      <Notice />
    </>}
    <ResultsDialogs details={details} guide={guide} close={() => { setGuide(null); setDetails(null); setSavedOpen(false) }} />
  </section>
}
