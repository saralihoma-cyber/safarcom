import { BedDouble, BookOpen, CarFront, Check, ChevronDown, Code2, Heart, Plane, Tag } from 'lucide-react'
import { AppProvider, useApp } from './context/AppContext'
import { buildAffiliateLink, partnerNames } from './config/affiliateLinks'
import { SearchCard } from './components/SearchCard'
import { ResultsSection } from './components/ResultsSection'
import { usePopup } from './usePopup'

const tabs = [
  ['flights', 'Vols', 'Flights', Plane],
  ['hotels', 'Hôtels', 'Hotels', BedDouble],
  ['cars', 'Voitures', 'Cars', CarFront],
  ['deals', 'Offres', 'Deals', Tag],
  ['guides', 'Guides', 'Guides', BookOpen],
] as const

function Brand() {
  const { selectTab, t } = useApp()
  return (
    <button className="brand" onClick={() => selectTab('flights')} aria-label={t('Accueil Safarcom', 'Safarcom home')}>
      <img src="/favicon.svg" width="45" height="45" alt="" />
      <span>Safar<span>com</span></span>
    </button>
  )
}

function LocaleMenu({ language = false }: { language?: boolean }) {
  const { lang, setLang, currency, setCurrency, t } = useApp()
  const { open, setOpen, ref } = usePopup()
  const options = language
    ? [['fr', 'Français'], ['en', 'English']]
    : [['EUR', 'EUR  €'], ['USD', 'USD  $']]
  const value = language ? lang : currency
  const label = language ? t('Langue', 'Language') : t('Devise', 'Currency')
  return (
    <div className="locale" ref={ref}>
      <button className="locale-trigger" aria-label={`${label} : ${value.toUpperCase()}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        {language && <i className={`flag flag-${lang}`} aria-hidden="true" />}
        {value.toUpperCase()} <ChevronDown size={15} strokeWidth={2.3} />
      </button>
      {open && <div className="popup locale-menu" role="group" aria-label={label}>
        {options.map(([id, text]) => (
          <button key={id} className="pop-option" aria-pressed={value === id} onClick={() => {
            if (id === 'fr' || id === 'en') setLang(id)
            if (id === 'EUR' || id === 'USD') setCurrency(id)
            setOpen(false)
          }}>
            {language && <i className={`flag flag-${id}`} />} {text}
            {id === value && <Check size={16} className="ml-auto text-primary" />}
          </button>
        ))}
      </div>}
    </div>
  )
}

function Header() {
  const { tab, selectTab, t, favorites, setSavedOpen } = useApp()
  return (
    <header className="site-header">
      <div className="shell header-inner">
        <Brand />
        <nav className="nav" aria-label={t('Services de voyage', 'Travel services')}>
          {tabs.map(([id, fr, en, Icon]) => (
            <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => selectTab(id)}>
              <Icon size={20} strokeWidth={2} />{t(fr, en)}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <LocaleMenu language />
          <span className="header-rule" />
          <LocaleMenu />
          <button className="saved-trigger" aria-label={`${t('Mes favoris', 'My favorites')} (${favorites.length})`} onClick={() => setSavedOpen(true)}>
            <Heart size={21} strokeWidth={2.1} />
            {favorites.length > 0 && <span>{favorites.length}</span>}
          </button>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  const { tab, t, search, formVersion } = useApp()
  const headlines = {
    flights: ['Le monde vous', 'attend', 'The world', 'awaits', 'Comparez vols, hôtels et voitures en un seul endroit.', 'Compare flights, hotels and cars in one place.'],
    hotels: ['Votre séjour', 'idéal', 'Your perfect', 'stay', 'Comparez les hôtels et trouvez votre prochaine adresse.', 'Compare hotels and find your next place to stay.'],
    cars: ['À vous la', 'route', 'Take the', 'wheel', 'Comparez les voitures de location et partez en liberté.', 'Compare rental cars and explore at your own pace.'],
    deals: ['Les belles', 'escapades', 'Travel for', 'less', 'Explorez nos offres de voyage par destination.', 'Explore our travel deals by destination.'],
    guides: ['Envie', 'd’ailleurs', 'Time to', 'explore', 'Des idées et des itinéraires pour votre prochain voyage.', 'Ideas and itineraries for your next trip.'],
  }[tab]
  return (
    <section className="hero" aria-labelledby="hero-headline">
      <div className={`hero-background ${tab === 'flights' ? '' : `scenic banner-${tab}`}`} aria-hidden="true" />
      <div className="shell relative">
        <div className="hero-intro">
          <div className="hero-copy">
            <h1 id="hero-headline">{t(headlines[0], headlines[2])} <span className="swash">{t(headlines[1], headlines[3])}.
              <svg viewBox="0 0 210 18" fill="none" preserveAspectRatio="none" aria-hidden="true">
                <path d="M3 13.6C45.1 2.5 138-4.2 198.8 7.7c10.9 2.2 14.1 6.1 2.3 5.1C135.5 6.7 67.2 9 8.8 17.1c-7.8 1.1-11.1-2.1-5.8-3.5Z" fill="#FFCF34" />
              </svg>
            </span></h1>
            <p>{t(headlines[4], headlines[5])}</p>
          </div>
          {tab === 'flights' && <img className="hero-plane" fetchPriority="high" src="/images/jet.webp" alt="" />}
        </div>
        <SearchCard key={`${tab}-${formVersion}`} initial={search} />
      </div>
    </section>
  )
}

const partners = ['aviasales', 'kiwicom', 'autoeurope', 'klook', 'airalo', 'gettransfer'] as const

function PartnerMark({ id }: { id: typeof partners[number] }) {
  switch (id) {
    case 'aviasales': return <><svg viewBox="0 0 36 36" fill="none"><rect x="1" y="1" width="34" height="34" rx="11" fill="currentColor"/><path d="M6.5 16.2 27 9.1c1.1-.4 2 .4 1.6 1.6l-7 19.3-5-9.8-10.1-4Z" fill="white"/><path d="m15.5 19.6 8.9-6.7-7.8 8Z" fill="currentColor"/></svg>aviasales</>
    case 'kiwicom': return <><svg viewBox="0 0 36 36" fill="none"><circle cx="18" cy="18" r="17" fill="currentColor"/><path d="M7 25c3-10 6-14 15.2-14 4.1 0 5.2-2 6-3.8C31 19 24.8 25.5 14 24.8c-2.4-.2-5 .1-7 .2Z" fill="white"/><path d="M8 25c3.5-1 10.8-5.5 15.5-10.7-4 6.6-9.5 11.5-14 13.1Z" fill="currentColor"/></svg>Kiwi.com</>
    case 'autoeurope': return <><svg viewBox="0 0 48 35" fill="none"><path fill="#1757A7" d="M0 8 33 5l-3 5-21 2zm6 7 22-2-3 5-12 1zm7 7 10-1-3 5z"/><path d="M25 24C44 13 45-2 23 6 47-7 60 12 25 30Z" fill="#F68A25"/></svg><span>Auto<span>Europe</span></span></>
    case 'klook': return <><svg viewBox="0 0 38 34" fill="none" strokeWidth="6.2" strokeLinecap="round"><path d="M14 17C-1-2-1 36 14 20l9-10" stroke="#ff5b00"/><path d="M15 14 18 10C25 1 38 11 32 21" stroke="#ffb213"/><path d="M32 21c-3 7-9 6-14 0l-4-5" stroke="#ff4c82"/></svg>Klook</>
    case 'airalo': return <><svg viewBox="0 0 36 36" fill="none"><path d="M3 19C3 10.7 9.7 4 18 4" stroke="#FF635D" strokeWidth="5.6" strokeLinecap="round"/><path d="M10.6 19a7.4 7.4 0 0 1 14.8 0V30" stroke="#1257AC" strokeWidth="5.6" strokeLinecap="round"/><path d="M33 19a15 15 0 0 0-9-13.8" stroke="#FFAD31" strokeWidth="5.6" strokeLinecap="round"/><path d="M3.7 24a15 15 0 0 0 13.9 9V19" stroke="#E9566C" strokeWidth="5.6" strokeLinecap="round"/></svg>airalo</>
    case 'gettransfer': return <><svg viewBox="0 0 34 34" fill="none"><circle cx="17" cy="17" r="16.5" fill="#09B47B"/><path d="m7 14 6.5-6.5L20 14h-4v6h-5v-6zm20 6-6.5 6.5L14 20h4v-6h5v6z" fill="#fff"/></svg>GetTransfer</>
  }
}

function PartnerBar() {
  const { t, lang, currency } = useApp()
  return (
    <aside className="shell partners" aria-label={t('Nos partenaires', 'Our partners')}>
      <span className="partner-label">{t('Nos partenaires', 'Our partners')}</span>
      {partners.map(id => <a className={`partner ${id}`} key={id} href={buildAffiliateLink(id, { lang, currency })} aria-label={partnerNames[id]} title={partnerNames[id]} target="_blank" rel="sponsored noopener noreferrer"><PartnerMark id={id} /></a>)}
    </aside>
  )
}

function Footer() {
  const { t, selectTab } = useApp()
  return (
    <footer className="footer">
      <div className="shell">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <Brand />
          <div className="flex flex-wrap gap-x-7 gap-y-3 text-sm font-semibold">
            {tabs.map(([id, fr, en]) => <button key={id} className="hover:text-primary" onClick={() => selectTab(id)}>{t(fr, en)}</button>)}
          </div>
        </div>
        <div className="footer-end">
          <span>© {new Date().getFullYear()} Safarcom</span>
          <a className="inline-flex items-center gap-1.5 hover:text-primary" href="/source/index.html"><Code2 size={16}/>{t('Code source', 'Source code')}</a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Header />
      <main>
        <Hero />
        <PartnerBar />
        <ResultsSection />
      </main>
      <Footer />
    </AppProvider>
  )
}
