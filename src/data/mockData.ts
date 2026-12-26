import type { Language, PartnerId } from '../config/affiliateLinks'

export interface Airport {
  code: string
  name: string
  city: string
  country: string
  en?: string
  aliases?: string[]
  cityCode?: string
}

// Curated airports always come before the downloaded directory.
export const FALLBACK_AIRPORTS: Airport[] = [
  { code: 'ORY', city: 'Paris', name: 'Paris-Orly', country: 'FR', aliases: ['باريس', 'أورلي', 'par'] },
  { code: 'AGA', city: 'Agadir', name: 'Agadir Al Massira', country: 'MA', aliases: ['أكادير', 'أغادير', 'أڭادير', 'اكادير'] },
  { code: 'RAK', city: 'Marrakech', name: 'Marrakech Ménara', country: 'MA', aliases: ['مراكش', 'Marrakesh'] },
  { code: 'CMN', city: 'Casablanca', name: 'Mohammed V International', country: 'MA', aliases: ['الدار البيضاء', 'الدارالبيضاء', 'كازابلانكا', 'Casa'] },
  { code: 'TNG', city: 'Tanger', en: 'Tangier', name: 'Tanger Ibn Battouta', country: 'MA', aliases: ['طنجة'] },
  { code: 'FEZ', city: 'Fès', en: 'Fez', name: 'Fès Saïss', country: 'MA', aliases: ['فاس', 'Fez'] },
  { code: 'RBA', city: 'Rabat', name: 'Rabat-Salé', country: 'MA', aliases: ['الرباط', 'رباط'] },
  { code: 'CDG', city: 'Paris', name: 'Paris Charles de Gaulle', country: 'FR', aliases: ['باريس', 'شارل ديغول', 'Roissy', 'par'] },
  { code: 'DXB', city: 'Dubaï', en: 'Dubai', name: 'Dubai International', country: 'AE', aliases: ['دبي'] },
  { code: 'BCN', city: 'Barcelone', en: 'Barcelona', name: 'Barcelona-El Prat', country: 'ES', aliases: ['برشلونة'] },
  { code: 'IST', city: 'Istanbul', name: 'Istanbul Airport', country: 'TR', aliases: ['إسطنبول', 'اسطنبول'] },
  { code: 'LHR', city: 'Londres', en: 'London', name: 'London Heathrow', country: 'GB', aliases: ['لندن', 'LON'] },
  { code: 'FCO', city: 'Rome', name: 'Rome Fiumicino', country: 'IT', aliases: ['Roma', 'روما'] },
  { code: 'LIS', city: 'Lisbonne', en: 'Lisbon', name: 'Humberto Delgado', country: 'PT', aliases: ['Lisboa', 'لشبونة'] },
  { code: 'JTR', city: 'Santorin', en: 'Santorini', name: 'Santorini Thira', country: 'GR', aliases: ['سانتوريني'] },
  { code: 'DPS', city: 'Bali', name: 'Denpasar Ngurah Rai', country: 'ID', aliases: ['بالي', 'Denpasar'] },
  { code: 'HND', city: 'Tokyo', name: 'Tokyo Haneda', country: 'JP', aliases: ['طوكيو', 'TYO'] },
  { code: 'JFK', city: 'New York', name: 'John F. Kennedy International', country: 'US', aliases: ['NYC', 'نيويورك'] },
  { code: 'MAD', city: 'Madrid', name: 'Adolfo Suárez Madrid-Barajas', country: 'ES', aliases: ['مدريد'] },
  { code: 'BRU', city: 'Bruxelles', en: 'Brussels', name: 'Brussels Airport', country: 'BE', aliases: ['بروكسل'] },
  { code: 'AMS', city: 'Amsterdam', name: 'Schiphol', country: 'NL' },
  { code: 'LYS', city: 'Lyon', name: 'Lyon-Saint-Exupéry', country: 'FR' },
  { code: 'MRS', city: 'Marseille', name: 'Marseille Provence', country: 'FR' },
  { code: 'DOH', city: 'Doha', name: 'Hamad International', country: 'QA', aliases: ['الدوحة'] },
  { code: 'CAI', city: 'Le Caire', en: 'Cairo', name: 'Cairo International', country: 'EG', aliases: ['القاهرة'] },
  { code: 'TUN', city: 'Tunis', name: 'Tunis Carthage', country: 'TN', aliases: ['تونس'] },
  { code: 'ALG', city: 'Alger', en: 'Algiers', name: 'Houari Boumédiène', country: 'DZ', aliases: ['الجزائر'] },
  { code: 'BVA', city: 'Paris', name: 'Paris-Beauvais', country: 'FR', aliases: ['Beauvais', 'باريس'] },
]

export const normalize = (value = '') => value.toLowerCase().normalize('NFD')
  .replace(/\p{M}/gu, '').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ـ/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ').trim()

const regions = {
  fr: new Intl.DisplayNames('fr', { type: 'region' }), en: new Intl.DisplayNames('en', { type: 'region' }),
  ar: new Intl.DisplayNames('ar', { type: 'region' }),
}
const countryCache = new Map<string, string>()
export function countryName(country: string, lang: Language | 'ar'): string {
  if (!/^[A-Z]{2}$/.test(country)) return country
  const key = country + lang
  if (!countryCache.has(key)) countryCache.set(key, regions[lang].of(country) || country)
  return countryCache.get(key)!
}

export function airportCity(a: Airport, lang: Language) {
  return lang === 'en' && a.en ? a.en : a.city
}
const index = new WeakMap<Airport, string>()
export function airportTerms(a: Airport) {
  if (!index.has(a)) index.set(a, normalize([a.code, a.cityCode, a.city, a.en, a.name, a.country,
    countryName(a.country, 'fr'), countryName(a.country, 'en'), countryName(a.country, 'ar'), ...(a.aliases ?? [])].join(' ')))
  return index.get(a)!
}

export function exactAirport(value: string, airports = FALLBACK_AIRPORTS) {
  const code = (value.match(/\(([a-z]{3})\)\s*$/i)?.[1] || value.trim()).toUpperCase()
  const q = normalize(value)
  if (!q) return undefined
  return airports.find(a => a.code === code) || airports.find(a => [a.city, a.en, a.name, ...(a.aliases ?? [])].some(s => s && normalize(s) === q))
}

export function matchCityKey(value: string) {
  return normalize(exactAirport(value)?.city ?? value)
}

export function cityMatches(code: string, query: string) {
  const a = FALLBACK_AIRPORTS.find(airport => airport.code === code)
  const q = normalize(query)
  return !q || !!a && (normalize(a.city) === matchCityKey(query) || airportTerms(a).includes(q))
}

export function iataCode(value?: string) {
  if (!value) return ''
  return (value.trim().match(/(?:^|\()([a-z]{3})\)?$/i)?.[1] || '').toUpperCase()
}

export function city(code: string, lang: Language) {
  const a = FALLBACK_AIRPORTS.find(item => item.code === code)
  return a ? airportCity(a, lang) : code
}
export function country(code: string, lang: Language) {
  const a = FALLBACK_AIRPORTS.find(item => item.code === code)
  return a ? countryName(a.country, lang) : ''
}

const PHOTO_URLS: Record<string, string> = {
  // الوجهات
  marrakech: 'https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=900&q=80',
  barcelona: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=900&q=80',
  istanbul: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80',
  dubai: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80',
  agadir: 'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=900&q=80',
  paris: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=80',
  rome: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=900&q=80',
  lisbon: 'https://images.unsplash.com/photo-1513735492246-483525079686?auto=format&fit=crop&w=900&q=80',
  london: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=900&q=80',
  santorini: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=900&q=80',
  bali: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80',
  tokyo: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=900&q=80',

  // الفنادق
  riad: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=900&q=80',
  terra: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
  bosphore: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
  skyline: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
  atlas: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
  bellevue: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=900&q=80',

  // السيارات
  clio: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80',
  duster: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80',
  fiat: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=900&q=80',
  mercedes: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80',
  golf: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80',
  corolla: 'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=900&q=80',
}

export const photo = (name: string) =>
  PHOTO_URLS[name] || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=900&q=80'

export function dateISO(offset = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export function displayDate(iso: string, lang: Language) {
  return new Date(`${iso}T12:00:00`).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
  })
}
export function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return hours ? `${hours} h${mins ? ' ' + String(mins).padStart(2, '0') : ''}` : `${mins} min`
}

export interface Offer { partner: PartnerId; price: number }
export function minOffer(offers: Offer[]) {
  return offers.reduce((best, next) => next.price < best.price ? next : best)
}
function offers(price: number, partners: PartnerId[]): Offer[] {
  return partners.map((partner, i) => ({ partner, price: price + Math.round(i * (2 + price * 0.035)) }))
}
export interface Flight {
  id: string
  fromCode: string
  toCode: string
  airline: string
  departure: string
  arrival: string
  duration: number
  stops: number
  offers: Offer[]
}
function flight(id: string, fromCode: string, toCode: string, airline: string, departure: string,
  arrival: string, duration: number, price: number, stops = 0): Flight {
  return { id, fromCode, toCode, airline, departure, arrival, duration, stops,
    offers: offers(price, ['aviasales', 'skyscanner', 'kiwicom', 'kayak', 'expedia']) }
}

export const FLIGHTS: Flight[] = [
  flight('f-aga-to', 'ORY', 'AGA', 'Transavia', '07:10', '10:40', 210, 89),
  flight('f-aga-ory-to', 'AGA', 'ORY', 'Transavia', '11:25', '14:55', 210, 95),
  flight('f-ory-rak', 'ORY', 'RAK', 'Transavia', '09:00', '12:15', 195, 69),
  flight('f-rak-ory', 'RAK', 'ORY', 'Royal Air Maroc', '14:30', '17:45', 195, 78),
  flight('f-cdg-rak', 'CDG', 'RAK', 'Air France', '12:40', '16:00', 200, 118),
  flight('f-ory-cmn', 'ORY', 'CMN', 'Royal Air Maroc', '08:40', '11:50', 190, 109),
  flight('f-cmn-ory', 'CMN', 'ORY', 'Royal Air Maroc', '16:20', '19:30', 190, 99),
  flight('f-ory-tng', 'ORY', 'TNG', 'Transavia', '10:10', '12:55', 165, 75),
  flight('f-ory-fez', 'ORY', 'FEZ', 'Transavia', '08:30', '11:30', 180, 65),
  flight('f-ory-rba', 'ORY', 'RBA', 'Royal Air Maroc', '17:35', '20:30', 175, 107),
  flight('f-ory-bcn', 'ORY', 'BCN', 'Vueling', '08:30', '10:15', 105, 49),
  flight('f-bcn-ory', 'BCN', 'ORY', 'Vueling', '19:40', '21:25', 105, 52),
  flight('f-ory-ist', 'ORY', 'IST', 'Transavia', '09:20', '14:55', 215, 129),
  flight('f-cdg-ist', 'CDG', 'IST', 'Turkish Airlines', '12:00', '17:40', 220, 160),
  flight('f-ist-cdg', 'IST', 'CDG', 'Turkish Airlines', '16:20', '18:00', 220, 175),
  flight('f-cdg-dxb', 'CDG', 'DXB', 'Emirates', '10:10', '19:50', 400, 329),
  flight('f-ory-dxb', 'ORY', 'DXB', 'Pegasus', '08:10', '21:30', 620, 259, 1),
  flight('f-dxb-cdg', 'DXB', 'CDG', 'Emirates', '08:10', '12:30', 440, 309),
  flight('f-ory-fco', 'ORY', 'FCO', 'Vueling', '11:15', '13:20', 125, 59),
  flight('f-ory-lis', 'ORY', 'LIS', 'TAP Air Portugal', '11:15', '12:50', 155, 64),
  flight('f-cdg-lhr', 'CDG', 'LHR', 'Air France', '12:45', '13:05', 80, 92),
  flight('f-lhr-cdg', 'LHR', 'CDG', 'British Airways', '16:15', '18:35', 80, 102),
  flight('f-ory-jtr', 'ORY', 'JTR', 'Transavia', '06:05', '10:30', 205, 145),
  flight('f-cdg-dps', 'CDG', 'DPS', 'Qatar Airways', '16:00', '17:45', 1125, 619, 1),
  flight('f-cdg-hnd', 'CDG', 'HND', 'Air France', '12:00', '09:40', 820, 799),
  flight('f-cdg-jfk', 'CDG', 'JFK', 'Air France', '09:05', '11:45', 520, 349),
  flight('f-jfk-cdg', 'JFK', 'CDG', 'Delta', '19:30', '08:45', 435, 429),
  flight('f-lhr-jfk', 'LHR', 'JFK', 'British Airways', '12:10', '15:05', 475, 390),
  flight('f-cmn-dxb', 'CMN', 'DXB', 'Emirates', '14:45', '01:15', 450, 489),
  flight('f-cmn-ist', 'CMN', 'IST', 'Turkish Airlines', '10:10', '16:40', 270, 229),
  flight('f-aga-cmn', 'AGA', 'CMN', 'Royal Air Maroc', '07:00', '08:05', 65, 79),
  flight('f-cmn-aga', 'CMN', 'AGA', 'Royal Air Maroc', '18:00', '19:00', 60, 84),
  flight('f-bru-aga', 'BRU', 'AGA', 'TUI fly', '10:00', '13:55', 235, 119),
  flight('f-lys-aga', 'LYS', 'AGA', 'easyJet', '12:00', '15:10', 190, 109),
  flight('f-mad-rak', 'MAD', 'RAK', 'Iberia', '09:10', '11:10', 120, 79),
  flight('f-mrs-tun', 'MRS', 'TUN', 'Tunisair', '10:30', '12:10', 100, 125),
  flight('f-ory-alg', 'ORY', 'ALG', 'Air Algérie', '16:30', '18:45', 135, 155),
]

type LocalText = [string, string]
export interface Destination { code: string; origin: string; image: string; guide: LocalText[] }
export const DESTINATIONS: Destination[] = [
  { code: 'RAK', origin: 'ORY', image: 'marrakech', guide: [
    ['Parcourez les ruelles de la médina avant l’animation des souks.', 'Wander the medina lanes before the souks get busy.'],
    ['Déjeunez dans le patio d’un riad, puis explorez le jardin Majorelle.', 'Have lunch in a riad courtyard, then explore Jardin Majorelle.'],
    ['Regardez le soleil descendre sur Jemaa el-Fna depuis une terrasse.', 'Watch the sun go down over Jemaa el-Fna from a rooftop.'],
  ] },
  { code: 'BCN', origin: 'ORY', image: 'barcelona', guide: [
    ['Commencez par les mosaïques du parc Güell et la vue sur la mer.', 'Start with Park Güell’s mosaics and sea views.'],
    ['Descendez vers la Sagrada Família, puis faites une pause à Gràcia.', 'Head down to the Sagrada Família and take a break in Gràcia.'],
    ['Promenez-vous dans El Born avant de partager des tapas.', 'Stroll around El Born before sharing a few tapas.'],
  ] },
  { code: 'IST', origin: 'ORY', image: 'istanbul', guide: [
    ['Découvrez les coupoles de Sultanahmet à la lumière du matin.', 'Discover the domes of Sultanahmet in the morning light.'],
    ['Traversez le Bosphore en ferry pour déjeuner à Kadıköy.', 'Cross the Bosphorus by ferry for lunch in Kadıköy.'],
    ['Savourez un thé face au coucher de soleil sur la Corne d’Or.', 'Sip tea as the sun sets over the Golden Horn.'],
  ] },
  { code: 'DXB', origin: 'CDG', image: 'dubai', guide: [
    ['Commencez dans les ruelles historiques d’Al Fahidi.', 'Start in the historic lanes of Al Fahidi.'],
    ['Traversez la crique en abra et flânez dans les souks de Deira.', 'Cross the creek by abra and browse the souks of Deira.'],
    ['Rejoignez le front de mer pour voir la ville s’illuminer.', 'Head to the waterfront to see the city light up.'],
  ] },
  { code: 'AGA', origin: 'ORY', image: 'agadir', guide: [
    ['Profitez de la fraîcheur du matin pour marcher le long de la baie.', 'Enjoy the cool morning air with a walk along the bay.'],
    ['Goûtez les fruits de saison au marché Souk El Had.', 'Try seasonal fruit at Souk El Had.'],
    ['Admirez la baie et les lumières du port depuis Agadir Oufella.', 'See the bay and the lights of the port from Agadir Oufella.'],
  ] },
  { code: 'ORY', origin: 'AGA', image: 'paris', guide: [
    ['Remontez les rues de Montmartre jusqu’au Sacré-Cœur.', 'Wander uphill through Montmartre to the Sacré-Cœur.'],
    ['Pique-niquez aux Tuileries avant de longer les quais de Seine.', 'Picnic in the Tuileries before walking along the Seine.'],
    ['Terminez au Trocadéro avec une vue sur la tour Eiffel.', 'Finish at the Trocadéro with views of the Eiffel Tower.'],
  ] },
  { code: 'FCO', origin: 'ORY', image: 'rome', guide: [
    ['Explorez le Colisée et les vestiges du Forum romain.', 'Explore the Colosseum and the ruins of the Roman Forum.'],
    ['Faites une halte autour de la place Navone pour une glace.', 'Pause near Piazza Navona for a gelato.'],
    ['Dînez dans une trattoria du Trastevere.', 'Dine in a little trattoria in Trastevere.'],
  ] },
  { code: 'LIS', origin: 'ORY', image: 'lisbon', guide: [
    ['Suivez les ruelles pavées de l’Alfama jusqu’à un belvédère.', 'Follow Alfama’s cobbled streets to a viewpoint.'],
    ['Découvrez les azulejos avant une pause gourmande à Belém.', 'Look for azulejos before a sweet break in Belém.'],
    ['Suivez le Tage à pied jusqu’au coucher du soleil.', 'Stroll along the Tagus at sunset.'],
  ] },
  { code: 'LHR', origin: 'CDG', image: 'london', guide: [
    ['Promenez-vous de Westminster au quartier de South Bank.', 'Walk from Westminster to the South Bank.'],
    ['Composez un déjeuner au fil des étals de Borough Market.', 'Build your lunch from the stalls at Borough Market.'],
    ['Rejoignez les théâtres et les lumières du West End.', 'Explore the theatres and lights of the West End.'],
  ] },
  { code: 'JTR', origin: 'ORY', image: 'santorini', guide: [
    ['Photographiez les façades blanches et bleues de Fira.', 'Photograph Fira’s white and blue facades.'],
    ['Rejoignez les plages volcaniques de la côte est.', 'Head to the volcanic beaches of the east coast.'],
    ['Installez-vous à Oia face à la caldeira.', 'Find a spot in Oia overlooking the caldera.'],
  ] },
  { code: 'DPS', origin: 'CDG', image: 'bali', guide: [
    ['Partez tôt pour découvrir les rizières autour d’Ubud.', 'Head out early to discover the rice fields around Ubud.'],
    ['Faites une pause dans une petite cantine traditionnelle.', 'Pause for lunch at a traditional warung.'],
    ['Écoutez la musique balinaise dans le centre d’Ubud.', 'Listen to Balinese music in central Ubud.'],
  ] },
  { code: 'HND', origin: 'CDG', image: 'tokyo', guide: [
    ['Découvrez le temple Sensō-ji et les rues d’Asakusa.', 'Visit Sensō-ji temple and the streets of Asakusa.'],
    ['Traversez le parc de Ueno avant un bol de ramen.', 'Cross Ueno Park before a bowl of ramen.'],
    ['Explorez les enseignes lumineuses de Shinjuku.', 'Explore the bright neon streets of Shinjuku.'],
  ] },
]

function hotel(id: string, code: string, name: string, stars: number, price: number) {
  return { id, code, name, stars, offers: offers(price, ['booking', 'agoda', 'hotelscom']) }
}
export const HOTELS = [
  hotel('riad', 'RAK', 'Riad Jasmin', 4, 68), hotel('terra', 'BCN', 'Casa Terra', 4, 105),
  hotel('bosphore', 'IST', 'Bosphorus House', 5, 94), hotel('skyline', 'DXB', 'Skyline Residence', 5, 165),
  hotel('atlas', 'AGA', 'Atlas Océan', 4, 78), hotel('bellevue', 'ORY', 'Hôtel Bellevue', 4, 128),
]
function car(id: string, name: string, codes: string[], seats: number, bags: number, automatic: boolean, price: number) {
  return { id, name, codes, seats, bags, transmission: automatic ? 'automatic' : 'manual',
    offers: offers(price, ['discovercars', 'rentalcars', 'autoeurope']) }
}
export const CARS = [
  car('clio', 'Renault Clio', ['AGA', 'RAK', 'ORY', 'CMN', 'LIS', 'RBA'], 5, 2, false, 21),
  car('duster', 'Dacia Duster', ['RAK', 'AGA', 'FEZ', 'IST', 'CMN', 'TNG'], 5, 4, false, 36),
  car('fiat', 'Fiat 500', ['BCN', 'LIS', 'FCO', 'ORY', 'JTR'], 4, 1, true, 27),
  car('mercedes', 'Mercedes Classe E', ['DXB', 'IST', 'ORY', 'LHR', 'BCN'], 5, 3, true, 83),
  car('golf', 'Volkswagen Golf', ['ORY', 'AGA', 'CMN', 'RAK', 'BCN', 'FCO', 'LHR'], 5, 3, true, 39),
  car('corolla', 'Toyota Corolla', ['IST', 'HND', 'DXB', 'DPS', 'RBA', 'TNG', 'FEZ'], 5, 3, true, 32),
]

export interface Deal {
  id: string
  code: string
  image: string
  title: LocalText
  description: LocalText
  was: number
  offers: Offer[]
}
export const DEALS: Deal[] = [
  { id: 'd-agadir', code: 'AGA', image: 'agadir', title: ['Évasion à Agadir', 'Escape to Agadir'], description: ['Séjour de 3 nuits en bord de mer', '3 nights by the sea'], was: 249, offers: offers(195, ['booking', 'agoda']) },
  { id: 'd-rome', code: 'FCO', image: 'rome', title: ['Week-end à Rome', 'Weekend in Rome'], description: ['2 nuits au cœur de la ville', '2 nights in the city center'], was: 225, offers: offers(175, ['hotelscom', 'expedia']) },
  { id: 'd-lisbon', code: 'LIS', image: 'lisbon', title: ['Virée à Lisbonne', 'Explore Lisbon'], description: ['Voiture de location • 3 jours', 'Rental car • 3 days'], was: 99, offers: offers(69, ['discovercars', 'rentalcars']) },
  { id: 'd-rak', code: 'RAK', image: 'riad', title: ['Un riad à Marrakech', 'A riad in Marrakech'], description: ['2 nuits dans la médina', '2 nights in the medina'], was: 169, offers: offers(125, ['booking', 'agoda']) },
  { id: 'd-bcn', code: 'BCN', image: 'barcelona', title: ['Cap sur Barcelone', 'Discover Barcelona'], description: ['Voiture de location • 4 jours', 'Rental car • 4 days'], was: 145, offers: offers(102, ['autoeurope', 'discovercars']) },
  { id: 'd-paris', code: 'ORY', image: 'paris', title: ['Parenthèse à Paris', 'A break in Paris'], description: ['Séjour de 2 nuits', '2-night city break'], was: 299, offers: offers(218, ['hotelscom', 'agoda']) },
]
