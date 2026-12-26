export type PartnerId =
  | 'skyscanner' | 'kayak' | 'expedia' | 'booking' | 'agoda' | 'hotelscom'
  | 'discovercars' | 'rentalcars' | 'aviasales' | 'kiwicom' | 'autoeurope'
  | 'klook' | 'airalo' | 'gettransfer'

export type Currency = 'EUR' | 'USD'
export type Language = 'fr' | 'en'

export interface AffiliateParams {
  from?: string
  to?: string
  query?: string
  depart?: string
  ret?: string
  pax?: number
  rooms?: number
  lang?: Language
  currency?: Currency
  cabin?: string
}

export const partnerNames: Record<PartnerId, string> = {
  skyscanner: 'Skyscanner', kayak: 'KAYAK', expedia: 'Expedia', booking: 'Booking.com',
  agoda: 'Agoda', hotelscom: 'Hotels.com', discovercars: 'DiscoverCars', rentalcars: 'Rentalcars.com',
  aviasales: 'Aviasales', kiwicom: 'Kiwi.com', autoeurope: 'AutoEurope', klook: 'Klook',
  airalo: 'Airalo', gettransfer: 'GetTransfer',
}

const websites: Record<PartnerId, string> = {
  skyscanner: 'https://www.skyscanner.net/', kayak: 'https://www.kayak.com/',
  expedia: 'https://www.expedia.com/', booking: 'https://www.booking.com/',
  agoda: 'https://www.agoda.com/', hotelscom: 'https://www.hotels.com/',
  discovercars: 'https://www.discovercars.com/', rentalcars: 'https://www.rentalcars.com/',
  aviasales: 'https://www.aviasales.com/', kiwicom: 'https://www.kiwi.com/',
  autoeurope: 'https://www.autoeurope.com/', klook: 'https://www.klook.com/',
  airalo: 'https://www.airalo.com/', gettransfer: 'https://gettransfer.com/',
}

// جميع روابط Travelpayouts (tp.st) الخاصة بحسابك Safarcom-three
export const TRAVELPAYOUTS_LINKS = {
  flights: {
    aviasales: 'https://aviasales.tp.st/AoCsLxox',
    kiwi: 'https://kiwi.tp.st/OJccuiSa',
    airhelp: 'https://airhelp.tp.st/UxgobuzL',
    compensair: 'https://compensair.tp.st/mQw1wcuf',
  },
  carsAndTransfers: {
    autoEuropePrimary: 'https://autoeurope.tp.st/hKdTBTD5',
    autoEuropeSecondary: 'https://autoeurope.tp.st/WCcugjOF',
    qeeq: 'https://qeeq.tp.st/NPot9pBF',
    getRentacar: 'https://getrentacar.tp.st/WFqR4t2U',
    getTransfer: 'https://gettransfer.tp.st/oAD5hPRn',
    kiwitaxi: 'https://kiwitaxi.tp.st/SqDvtj9z',
    bikesBooking: 'https://bikesbooking.tp.st/JgfbJyOY',
  },
  activitiesAndTours: {
    klook: 'https://klook.tp.st/G7ptG2dm',
    klookSecondary: 'https://klook.tp.st/fm4JXG4I',
    kkday: 'https://kkday.tp.st/u2YdL464',
    tiqets: 'https://tiqets.tp.st/Xzarrj91',
    goCity: 'https://gocity.tp.st/G0mzgCLO',
  },
  esim: {
    airalo: 'https://airalo.tp.st/6oqUvRAH',
    airaloSecondary: 'https://airalo.tp.st/ibTuxS5E',
    saily: 'https://saily.tp.st/Xk22xBw6',
    yesim: 'https://yesim.tp.st/rEKBwxF2',
    gigsky: 'https://gigsky.tp.st/zs8uxiq2',
  },
  general: {
    tpPrimary: 'https://tp.st/F5x0Hwaj',
    tpSecondary: 'https://tp.st/LxAFq9y3',
  },
} as const

export interface PartnerConfig {
  baseUrl?: string
  tracking?: Record<string, string>
  redirect?: (destination: string, search: AffiliateParams) => string
}

// ربط الشركاء المفعّلين + تحويل العلامات غير المتاحة في Travelpayouts مؤقتاً إلى بدائل متتبعة
export const affiliateConfig: Partial<Record<PartnerId, PartnerConfig>> = {
  aviasales: {
    redirect: () => TRAVELPAYOUTS_LINKS.flights.aviasales,
  },
  kiwicom: {
    redirect: () => TRAVELPAYOUTS_LINKS.flights.kiwi,
  },
  skyscanner: {
    redirect: () => TRAVELPAYOUTS_LINKS.flights.aviasales,
  },
  kayak: {
    redirect: () => TRAVELPAYOUTS_LINKS.flights.kiwi,
  },
  autoeurope: {
    redirect: () => TRAVELPAYOUTS_LINKS.carsAndTransfers.autoEuropePrimary,
  },
  discovercars: {
    redirect: () => TRAVELPAYOUTS_LINKS.carsAndTransfers.autoEuropePrimary,
  },
  rentalcars: {
    redirect: () => TRAVELPAYOUTS_LINKS.carsAndTransfers.getRentacar,
  },
  gettransfer: {
    redirect: () => TRAVELPAYOUTS_LINKS.carsAndTransfers.getTransfer,
  },
  klook: {
    redirect: () => TRAVELPAYOUTS_LINKS.activitiesAndTours.klook,
  },
  airalo: {
    redirect: () => TRAVELPAYOUTS_LINKS.esim.airalo,
  },
}

const dayMonth = (date: string) => date.slice(8, 10) + date.slice(5, 7)
const shortDate = (date: string) => date.slice(2).replaceAll('-', '')

export function buildAffiliateLink(
  partner: PartnerId,
  search: AffiliateParams = {},
  config: PartnerConfig = affiliateConfig[partner] ?? {},
): string {
  const { from, to, depart, ret, query, pax = 1, rooms = 1, lang = 'fr', currency = 'EUR', cabin = 'economy' } = search
  const url = new URL(config.baseUrl || websites[partner])
  const add = (entries: Record<string, string | number | undefined>) => {
    for (const [name, value] of Object.entries(entries)) {
      if (value !== undefined && value !== '') url.searchParams.set(name, String(value))
    }
  }
  if (from && to && depart && /^[A-Z]{3}$/.test(from) && /^[A-Z]{3}$/.test(to)) {
    if (partner === 'skyscanner') {
      url.pathname = `/transport/flights/${from.toLowerCase()}/${to.toLowerCase()}/${shortDate(depart)}/${ret ? shortDate(ret) + '/' : ''}`
      add({ adultsv2: pax, cabinclass: cabin, currency })
    } else if (partner === 'kayak') {
      url.pathname = `/flights/${from}-${to}/${depart}${ret ? '/' + ret : ''}/${pax}adults`
      add({ currency, sort: 'bestflight_a' })
    } else if (partner === 'aviasales') {
      url.pathname = `/search/${from}${dayMonth(depart)}${to}${ret ? dayMonth(ret) : ''}${pax}`
      add({ currency })
    } else if (partner === 'kiwicom') {
      url.pathname = `/${lang}/search/results/${from}/${to}/${depart}/${ret || 'no-return'}`
      add({ adults: pax, currency })
    } else if (partner === 'expedia') {
      url.pathname = '/Flights-Search'
      add({ trip: ret ? 'roundtrip' : 'oneway', leg1: `from:${from},to:${to},departure:${depart}TANYT`,
        leg2: ret ? `from:${to},to:${from},departure:${ret}TANYT` : undefined, passengers: `adults:${pax}`, mode: 'search' })
    }
  } else if (query) {
    switch (partner) {
      case 'booking':
        url.pathname = `/searchresults.${lang}.html`
        add({ ss: query, checkin: depart, checkout: ret, group_adults: pax, no_rooms: rooms, selected_currency: currency })
        break
      case 'agoda':
        url.pathname = '/search'
        add({ textToSearch: query, checkIn: depart, checkOut: ret, adults: pax, rooms, currency })
        break
      case 'hotelscom':
      case 'expedia':
        url.pathname = '/Hotel-Search'
        add({ destination: query, startDate: depart, endDate: ret, adults: pax, rooms })
        break
      case 'discovercars':
      case 'rentalcars':
      case 'autoeurope':
        add({ location: query, pickup: depart, dropoff: ret, currency })
        break
      case 'klook':
        url.pathname = `/${lang}/search/result/`
        add({ query })
        break
      default: break
    }
  }
  if (config.tracking) add(config.tracking)
  return config.redirect?.(url.toString(), search) ?? url.toString()
}
