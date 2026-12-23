import { hopExtra, type Hop } from './rides'
// Every price, bus and stay here is simulated. Travel times follow real routes from Pune.
export const at = (day: number, h: number, m = 0) => day * 1440 + h * 60 + m
// A trip starts on day 0. SUN is the day you come home and MON the morning after, whichever dates you pick.
export const FRI = 0, SAT = 1
export let SUN = 2, MON = 3, WORK = at(3, 9, 30), CHECKOUT = at(2, 11)
let first = 0, more = 0
type Days = { start?: number; more?: number }
export const setDays = (a: Days) => { first = a.start ?? 0; more = a.more ?? 0; SUN = 2 + more; MON = 3 + more; WORK = at(MON, 9, 30); CHECKOUT = at(SUN, 11) }
export const withDays = <T,>(a: Days, f: () => T): T => { const was = { start: first, more }; setDays(a); try { return f() } finally { setDays(was) } }
const NAMES = ['Friday', 'Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday']
/** Days are counted from Friday 25 December 2026. */
export const nameOf = (n: number) => NAMES[((n % 7) + 7) % 7]
export const dateOf = (n: number) => new Date(2026, 11, 25 + n).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
export const dname = (d: number) => nameOf(first + d)
export const ddate = (d: number) => `${dname(d)} ${dateOf(first + d)}`
export const extra = () => more
export const isWeekend = () => first % 7 === 0 && !more
export const noun = (n = 1) => (isWeekend() ? 'weekend' : 'trip') + (n === 1 ? '' : 's')
export const clock = (t: number) => {
  const m = ((t % 1440) + 1440) % 1440, h = Math.floor(m / 60), mm = m % 60
  return `${h % 12 || 12}${mm ? ':' + String(mm).padStart(2, '0') : ''} ${h < 12 ? 'AM' : 'PM'}`
}
export const when = (t: number) => `${dname(Math.floor(t / 1440)).slice(0, 3)} ${clock(t)}`
export const hrs = (m: number) => { const h = Math.floor(m / 60), r = m % 60; return h ? (r ? `${h} h ${r} m` : `${h} h`) : `${r} m` }
export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')

export type Own = 'bike' | 'car' | 'cab'
export type Mode = 'bus' | 'train' | 'flight' | Own
export type Leg = { id: string; mode: Mode; name: string; start: number; dep: number; arr: number; end: number; fare: number }
export type Stay = { id: string; name: string; area: string; price: number; opens: number; late: number; bags: boolean; guest: string; age: string }
export type Act = { id: string; name: string; note: string; price: number; t: number; /** minutes it takes, an hour if left out */ len?: number }
export type Vibe = 'hills' | 'beach' | 'old' | 'city' | 'thrill'
export type Trip = {
  id: string; name: string; art: string; tag: string; vibe: Vibe; via: string
  fri?: Leg; sat?: Leg; noFri?: string; noSat?: string; rets: Leg[]; stays: Stay[]; acts: Act[]
  local: number; localNote: string; food: number; small: number; smallNote: string
  morning: string; after: string; never?: string; day?: Leg; crowd?: boolean; steps?: boolean
  /** going by road on your own time, with the distance one way */
  road?: { by: Own; km: number }
}
export type Ask = {
  /** for each person, everything included */
  budget: number; people: number; leave: 'fri' | 'sat' | null; back: number | null; vibes: Vibe[]
  /** learned while you use it */
  max?: number; no: Mode[]; quiet?: boolean; easy?: boolean; not: Vibe[]; hide: string[]; pins: string[]
  /** places you typed by name, they come first */
  lead?: string[]
  day?: boolean
  /** the day you leave, counted from Friday 25 December, and nights beyond a usual weekend */
  start?: number; more?: number
  /** your own bike or car, or a cab. Left out, it plans with buses, trains and flights */
  own?: Own
  /** the earliest you can leave home, and how full you like your days */
  from?: number; pace?: 'slow' | 'go'; sort?: Sort
  /** how you get to the station in Pune, an auto if left out */
  hop?: Hop
}
export type Sort = 'low' | 'near' | 'long'
export const FREE = at(FRI, 18, 30)
/** The start time you set, unless you have since asked for the other day. */
export const startOf = (a: Ask) => a.from !== undefined && (!a.leave || (a.leave === 'sat') === (a.from >= at(SAT, 0))) ? a.from : undefined
export const EMPTY: Ask = { budget: 8000, people: 2, leave: null, back: null, vibes: [], no: [], not: [], hide: [], pins: [] }

const go = (id: string, mode: Mode, name: string, start: number, dep: number, arr: number, fare: number): Leg => ({ id, mode, name, start, dep, arr, end: arr, fare })
const ret = (id: string, mode: Mode, name: string, start: number, dep: number, end: number, fare: number): Leg => ({ id, mode, name, start, dep, arr: end, end, fare })
const h = (x: number, m = 0) => x * 60 + m

export const TRIPS: Trip[] = [
  {
    id: 'maha', crowd: true, tag: "Cool hills, cheap jeeps", name: 'Mahabaleshwar', art: 'hills', vibe: 'hills', via: 'AC bus',
    day: ret('d', 'bus', 'Evening bus', at(SAT, 16, 40), at(SAT, 17), at(SAT, 21, 30), 450),
    sat: go('o', 'bus', 'AC seater bus from Swargate', at(SAT, 5, 45), at(SAT, 6, 30), at(SAT, 10, 15), 450),
    fri: go('of', 'bus', 'AC sleeper bus from Swargate', at(FRI, 18, 45), at(FRI, 19, 30), at(FRI, 23, 15), 520),
    rets: [ret('r1', 'bus', 'Afternoon bus', at(SUN, 12, 40), at(SUN, 13), at(SUN, 17, 30), 390), ret('r2', 'bus', 'Evening bus', at(SUN, 15, 40), at(SUN, 16), at(SUN, 20, 30), 450), ret('r3', 'bus', 'Last bus', at(SUN, 18, 10), at(SUN, 18, 30), at(SUN, 23), 420)],
    stays: [
      { id: 's1', name: 'Pine Nook Homestay', area: '8 min walk from the market', price: 1800, opens: h(13), late: h(22), bags: true, guest: 'Room matched the photos. Hot water only till 10 AM.', age: '2 weeks ago' },
      { id: 's2', name: 'Hotel Valley Edge', area: 'Near Kate’s Point, 10 min by auto', price: 2400, opens: h(12), late: h(30), bags: true, guest: 'Clean, desk is open all night. Food is average.', age: '5 days ago' },
      { id: 's3', name: 'Old Bazaar Rooms', area: 'Above the main market', price: 1400, opens: h(12), late: h(23, 45), bags: false, guest: 'Small but clean. Noisy till 11 PM.', age: '3 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Arthur’s Seat', note: 'Shared jeep, best before sunset', price: 350, t: at(SAT, 15, 30) }, { id: 'a2', name: 'Venna Lake boat', note: '30 minutes, short queue at 10 AM', price: 200, t: at(SUN, 10) }, { id: 'a3', name: 'Pratapgad fort', note: 'About 450 steps, half a day', price: 300, len: 240, t: at(SUN, 11, 45) }],
    local: 500, localNote: 'Autos and shared jeeps', food: 550, small: 200, smallNote: 'Entry fees and parking', morning: 'Breakfast in the market, then Kate’s Point', after: 'Strawberries and lunch near the bus stand',
  },
  {
    id: 'ali', tag: "A sea fort you can walk to", name: 'Alibaug', art: 'fort', vibe: 'beach', via: 'State bus',
    sat: go('o', 'bus', 'First bus from Swargate', at(SAT, 5, 15), at(SAT, 6), at(SAT, 10, 15), 335), noFri: 'The last bus leaves at 6:30 PM, before you’re free',
    rets: [ret('r1', 'bus', 'Afternoon bus', at(SUN, 13, 10), at(SUN, 13, 30), at(SUN, 18, 30), 335), ret('r2', 'bus', 'Evening bus', at(SUN, 15, 10), at(SUN, 15, 30), at(SUN, 20, 30), 335), ret('r3', 'bus', 'Last bus', at(SUN, 18, 10), at(SUN, 18, 30), at(SUN, 23, 30), 335)],
    stays: [
      { id: 's1', name: 'Nagaon Courtyard', area: '4 min walk from Nagaon beach', price: 2100, opens: h(12), late: h(22), bags: true, guest: 'Quiet, home food if you tell them early.', age: '1 week ago' },
      { id: 's2', name: 'Sea Lane Cottage', area: 'On Alibaug beach road', price: 2600, opens: h(13), late: h(23), bags: true, guest: 'Good room, crowded on Saturday evening.', age: '4 days ago' },
      { id: 's3', name: 'Station Road Lodge', area: '6 min walk from the bus stand', price: 1300, opens: h(12), late: h(30), bags: true, guest: 'Basic. Fine for one night.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Kolaba Fort', note: 'You can walk across at low tide', price: 50, t: at(SAT, 16) }, { id: 'a2', name: 'Nagaon beach', note: 'Free, calmer than Alibaug beach', price: 0, t: at(SUN, 8) }, { id: 'a3', name: 'Water rides', note: 'Fix the price before you sit', price: 500, t: at(SUN, 11, 30) }],
    local: 500, localNote: 'Autos to the beach and back', food: 600, small: 150, smallNote: 'Fort ticket and lockers', morning: 'Poha near the bus stand, bags at your stay', after: 'Fish thali before the bus',
  },
  {
    id: 'lona', crowd: true, tag: "Close and easy", name: 'Lonavala', art: 'ghat', vibe: 'hills', via: 'Train',
    day: ret('d', 'train', 'Evening train', at(SAT, 17, 40), at(SAT, 18), at(SAT, 20, 15), 120),
    sat: go('o', 'train', 'Morning train from Pune Junction', at(SAT, 7, 10), at(SAT, 8), at(SAT, 9, 20), 120),
    fri: go('of', 'train', 'Evening train from Pune Junction', at(FRI, 19, 20), at(FRI, 20, 10), at(FRI, 21, 30), 120),
    rets: [ret('r1', 'train', 'Afternoon train', at(SUN, 14, 40), at(SUN, 15), at(SUN, 17, 10), 120), ret('r2', 'train', 'Evening train', at(SUN, 17, 40), at(SUN, 18), at(SUN, 20, 15), 120), ret('r3', 'train', 'Late train', at(SUN, 20, 10), at(SUN, 20, 30), at(SUN, 22, 45), 120)],
    stays: [
      { id: 's1', name: 'Tungarli Lake Rooms', area: '10 min by auto from the station', price: 2000, opens: h(12), late: h(23), bags: true, guest: 'Late checkout is ₹200 extra. Ask before.', age: '6 days ago' },
      { id: 's2', name: 'Ghat View Lodge', area: 'On the old highway', price: 1600, opens: h(13), late: h(22), bags: false, guest: 'View is real. Room is small.', age: '3 weeks ago' },
      { id: 's3', name: 'Hotel Rail Side', area: '5 min walk from the station', price: 1200, opens: h(12), late: h(30), bags: true, guest: 'Trains are loud at night.', age: '1 week ago' },
    ],
    acts: [{ id: 'a1', name: 'Karla Caves', note: 'About 350 steps, go before noon', price: 150, t: at(SUN, 11, 30) }, { id: 'a2', name: 'Tiger Point', note: 'Sunset, corn and chai', price: 0, t: at(SAT, 16, 45) }, { id: 'a3', name: 'Lohagad fort', note: 'Easy climb, about 4 hours in all', price: 200, len: 240, t: at(SAT, 13, 30) }],
    local: 700, localNote: 'Autos, fix the fare first', food: 550, small: 150, smallNote: 'Entry fees', morning: 'Vada pav and chai, then Tungarli lake', after: 'Chikki shopping near the station',
  },
  {
    id: 'goa', crowd: true, tag: "The big one", name: 'Goa', art: 'palms', vibe: 'beach', via: 'Flight',
    sat: go('o', 'flight', 'Morning flight from Pune', at(SAT, 4, 45), at(SAT, 7), at(SAT, 9, 45), 3900), noFri: 'Friday evening flights cost about double',
    rets: [ret('r1', 'flight', 'Afternoon flight', at(SUN, 12), at(SUN, 14, 30), at(SUN, 17), 3900), ret('r2', 'flight', 'Evening flight', at(SUN, 15), at(SUN, 17, 40), at(SUN, 20, 10), 4400), ret('r3', 'flight', 'Night flight', at(SUN, 18), at(SUN, 20, 45), at(SUN, 23, 15), 3700)],
    stays: [
      { id: 's1', name: 'Benaulim Garden Stay', area: '5 min walk from Benaulim beach', price: 1900, opens: h(13), late: h(23), bags: true, guest: 'Peaceful, scooter on rent next door.', age: '4 days ago' },
      { id: 's2', name: 'Casa Colva', area: 'Colva, 2 min from the beach', price: 2700, opens: h(14), late: h(30), bags: true, guest: 'Great balcony. Music till late.', age: '1 week ago' },
      { id: 's3', name: 'Majorda Backpackers', area: 'Private room in a hostel', price: 1500, opens: h(12), late: h(30), bags: true, guest: 'Friendly. Shared bathroom.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Cabo de Rama fort', note: 'Scooter ride, sunset over the sea', price: 400, t: at(SAT, 16) }, { id: 'a2', name: 'Benaulim beach', note: 'Free, quiet before 9 AM', price: 0, t: at(SUN, 7, 30) }, { id: 'a3', name: 'Dolphin boat', note: 'Early, and not guaranteed', price: 500, t: at(SUN, 9) }],
    local: 2000, localNote: 'Airport cabs on both ends', food: 750, small: 200, smallNote: 'Fuel and parking', morning: 'Drop bags, breakfast at a beach shack', after: 'Last swim, then lunch near the airport road',
  },
  {
    id: 'kolh', tag: "Food and old forts", name: 'Kolhapur', art: 'palace', vibe: 'old', via: 'AC bus',
    sat: go('o', 'bus', 'AC bus from Swargate', at(SAT, 5, 45), at(SAT, 6, 30), at(SAT, 11), 500),
    fri: go('of', 'bus', 'Evening AC bus from Swargate', at(FRI, 18, 45), at(FRI, 19, 30), at(SAT, 0), 550),
    rets: [ret('r1', 'bus', 'Afternoon bus', at(SUN, 12, 40), at(SUN, 13), at(SUN, 18, 15), 430), ret('r2', 'bus', 'Evening bus', at(SUN, 15, 10), at(SUN, 15, 30), at(SUN, 20, 45), 500), ret('r3', 'bus', 'Last bus', at(SUN, 17, 40), at(SUN, 18), at(SUN, 23, 15), 460)],
    stays: [
      { id: 's1', name: 'Rankala House', area: 'Facing Rankala lake', price: 1700, opens: h(12), late: h(24, 30), bags: true, guest: 'Lovely lake walk in the morning.', age: '1 week ago' },
      { id: 's2', name: 'Hotel Bhavani Court', area: '7 min walk from the temple', price: 2200, opens: h(12), late: h(30), bags: true, guest: 'Clean and central. Parking is tight.', age: '9 days ago' },
      { id: 's3', name: 'Shahu Lodge', area: 'Opposite the bus stand', price: 1100, opens: h(10), late: h(30), bags: false, guest: 'Simple room, very early check in.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Panhala fort', note: '45 minutes by shared cab', price: 300, t: at(SAT, 15) }, { id: 'a2', name: 'Mahalaxmi temple', note: 'Free, go before 7 AM', price: 0, t: at(SUN, 6, 30) }, { id: 'a3', name: 'New Palace museum', note: 'About an hour', price: 100, t: at(SUN, 11) }],
    local: 400, localNote: 'Autos in the city', food: 450, small: 150, smallNote: 'Museum and shoe stand', morning: 'Misal first. Always misal first.', after: 'Chappal lane, then the bus',
  },
  {
    id: 'goabus', tag: "Two nights on a bus", name: 'Goa by night bus', art: 'palms', vibe: 'beach', via: 'Night bus',
    fri: go('of', 'bus', 'Night sleeper bus from Swargate', at(FRI, 20, 15), at(FRI, 21), at(SAT, 7), 1300), noSat: 'It only works if you leave on Friday night',
    rets: [ret('r1', 'bus', 'Night sleeper bus', at(SUN, 19, 30), at(SUN, 20), at(MON, 6, 45), 1400)],
    stays: [
      { id: 's1', name: 'Benaulim Garden Stay', area: '5 min walk from Benaulim beach', price: 1900, opens: h(13), late: h(23), bags: true, guest: 'Peaceful, scooter on rent next door.', age: '4 days ago' },
      { id: 's3', name: 'Majorda Backpackers', area: 'Private room in a hostel', price: 1500, opens: h(12), late: h(30), bags: true, guest: 'Friendly. Shared bathroom.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Cabo de Rama fort', note: 'Scooter ride, sunset over the sea', price: 400, t: at(SAT, 16) }, { id: 'a2', name: 'Benaulim beach', note: 'Free, quiet before 9 AM', price: 0, t: at(SUN, 7, 30) }],
    local: 900, localNote: 'Autos and a scooter', food: 750, small: 200, smallNote: 'Fuel and parking', morning: 'Drop bags, breakfast at a beach shack', after: 'Beach till 6, shower at the stay, then the bus',
  },
  {
    id: 'sata', tag: "Quiet hills, under three hours", name: 'Satara', art: 'plateau', vibe: 'hills', via: 'AC bus',
    sat: go('o', 'bus', 'AC bus from Swargate', at(SAT, 6, 15), at(SAT, 7, 0), at(SAT, 9, 40), 240), fri: go('of', 'bus', 'Evening AC bus from Swargate', at(FRI, 18, 30), at(FRI, 19, 15), at(FRI, 21, 55), 280),
    rets: [ret('r1', 'bus', 'Afternoon bus', at(SUN, 12, 40), at(SUN, 13, 0), at(SUN, 16, 10), 210), ret('r2', 'bus', 'Evening bus', at(SUN, 16, 10), at(SUN, 16, 30), at(SUN, 19, 40), 260), ret('r3', 'bus', 'Last bus', at(SUN, 18, 40), at(SUN, 19, 0), at(SUN, 22, 10), 230)],
    stays: [
      { id: 's1', name: 'Yavateshwar Farm Stay', area: '15 min by auto, on the hill road', price: 1700, opens: h(12), late: h(22, 30), bags: true, guest: 'Home food, very quiet at night.', age: '1 week ago' },
      { id: 's2', name: 'Hotel Rajpath Court', area: '8 min walk from the bus stand', price: 1300, opens: h(12), late: h(30), bags: true, guest: 'Plain rooms, clean sheets.', age: '2 weeks ago' },
      { id: 's3', name: 'Lake Road Cottages', area: 'Near the Kaas road', price: 2300, opens: h(13), late: h(22), bags: false, guest: 'Lovely view, weak phone signal.', age: '5 days ago' },
    ],
    acts: [{ id: 'a1', name: 'Ajinkyatara fort', note: 'Drive up, sunset over the town', price: 0, t: at(SAT, 16, 30) }, { id: 'a2', name: 'Thoseghar viewpoint', note: 'Shared jeep, an hour each way', price: 250, t: at(SUN, 8, 30) }, { id: 'a3', name: 'Sajjangad fort', note: 'About 250 steps', price: 150, t: at(SUN, 9) }],
    local: 500, localNote: 'Autos and a shared jeep', food: 450, small: 100, smallNote: 'Parking and entry', morning: 'Kandi pedha and chai near the bus stand', after: 'Lunch, then a slow walk to the bus',
  },
  {
    id: 'panc', tag: "Flat top hill, wide open", name: 'Panchgani', art: 'plateau2', vibe: 'hills', via: 'AC bus',
    sat: go('o', 'bus', 'AC bus from Swargate', at(SAT, 6, 0), at(SAT, 6, 45), at(SAT, 10, 0), 410), fri: go('of', 'bus', 'Evening AC bus from Swargate', at(FRI, 18, 15), at(FRI, 19, 0), at(FRI, 22, 15), 460),
    rets: [ret('r1', 'bus', 'Afternoon bus', at(SUN, 12, 55), at(SUN, 13, 15), at(SUN, 17, 0), 360), ret('r2', 'bus', 'Evening bus', at(SUN, 15, 55), at(SUN, 16, 15), at(SUN, 20, 0), 430), ret('r3', 'bus', 'Last bus', at(SUN, 18, 10), at(SUN, 18, 30), at(SUN, 22, 15), 390)],
    stays: [
      { id: 's1', name: 'Silver Oak House', area: '6 min walk from the market', price: 2000, opens: h(12), late: h(23), bags: true, guest: 'Good breakfast, warm blankets.', age: '4 days ago' },
      { id: 's2', name: 'Parsi Point Rooms', area: 'On the valley side', price: 2500, opens: h(13), late: h(23), bags: true, guest: 'Balcony view is worth it.', age: '1 week ago' },
      { id: 's3', name: 'Bazaar Lodge', area: 'Above the main road', price: 1300, opens: h(12), late: h(30), bags: true, guest: 'Fine for one night. Bus horns early.', age: '3 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Table Land', note: 'Walk up in 20 minutes, go before 6 PM', price: 50, t: at(SAT, 16, 30) }, { id: 'a2', name: 'Parsi Point', note: 'Free, best early', price: 0, t: at(SUN, 7, 30) }, { id: 'a3', name: 'Rajpuri caves', note: 'Quiet, 20 minutes by auto', price: 200, t: at(SUN, 11, 30) }],
    local: 450, localNote: 'Autos', food: 500, small: 150, smallNote: 'Entry and parking', morning: 'Strawberry cream on the market road', after: 'Corn, then the bus',
  },
  {
    id: 'math', tag: "No cars allowed up there", name: 'Matheran', art: 'forest', vibe: 'hills', via: 'Train and taxi', steps: true,
    sat: go('o', 'train', 'Morning train from Pune Junction', at(SAT, 5, 55), at(SAT, 6, 45), at(SAT, 10, 30), 330),
    rets: [ret('r1', 'train', 'Afternoon taxi and train', at(SUN, 12, 25), at(SUN, 12, 45), at(SUN, 17, 0), 310), ret('r2', 'train', 'Evening taxi and train', at(SUN, 15, 25), at(SUN, 15, 45), at(SUN, 20, 0), 330)],
    stays: [
      { id: 's1', name: 'Red Soil Bungalow', area: '15 min walk from the market', price: 2400, opens: h(12), late: h(21), bags: true, guest: 'Monkeys, so keep the windows shut.', age: '6 days ago' },
      { id: 's2', name: 'Market House', area: 'In the middle of the bazaar', price: 1700, opens: h(12), late: h(22), bags: true, guest: 'Easy to find, a bit noisy till 10 PM.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Louisa Point', note: 'Sunset, 40 minutes on foot', price: 0, t: at(SAT, 16, 45) }, { id: 'a2', name: 'Charlotte Lake', note: 'Shaded walk, free', price: 0, t: at(SUN, 8) }, { id: 'a3', name: 'Echo Point', note: 'Short walk from the market', price: 0, t: at(SUN, 10) }],
    local: 700, localNote: 'Shared taxi and porter', food: 600, small: 150, smallNote: 'Town entry fee', morning: 'Breakfast in the bazaar, bags at your stay', after: 'Chikki, then the walk to the taxi stand',
  },
  {
    id: 'karj', tag: "River mornings, two hours away", name: 'Karjat', art: 'river', vibe: 'thrill', via: 'Train', steps: true,
    sat: go('o', 'train', 'Morning train from Pune Junction', at(SAT, 6, 40), at(SAT, 7, 30), at(SAT, 9, 25), 110), fri: go('of', 'train', 'Evening train from Pune Junction', at(FRI, 18, 55), at(FRI, 19, 45), at(FRI, 21, 40), 110),
    rets: [ret('r1', 'train', 'Afternoon train', at(SUN, 13, 40), at(SUN, 14, 0), at(SUN, 16, 25), 110), ret('r2', 'train', 'Evening train', at(SUN, 16, 40), at(SUN, 17, 0), at(SUN, 19, 25), 110), ret('r3', 'train', 'Late train', at(SUN, 19, 25), at(SUN, 19, 45), at(SUN, 22, 10), 110)],
    stays: [
      { id: 's1', name: 'Ulhas River Camp', area: 'Tents by the river, 20 min by auto', price: 1500, opens: h(12), late: h(22, 30), bags: true, guest: 'Cold at night, great fire.', age: '1 week ago' },
      { id: 's2', name: 'Mango Farm Rooms', area: 'On a working farm', price: 2200, opens: h(13), late: h(22), bags: true, guest: 'Kind family, simple food.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Kondana caves', note: 'A forest climb, about 3 hours', price: 200, t: at(SUN, 7, 30) }, { id: 'a2', name: 'River swim', note: 'At the camp, life jacket given', price: 150, t: at(SAT, 15, 30) }, { id: 'a3', name: 'Bhor Ghat viewpoint', note: 'By auto, trains far below', price: 250, t: at(SUN, 11, 30) }],
    local: 700, localNote: 'Autos both ways', food: 550, small: 100, smallNote: 'Guide tip', morning: 'Misal near the station', after: 'Lunch by the river, then the train',
  },
  {
    id: 'kola', tag: "White water rafting", name: 'Kolad', art: 'rapids', vibe: 'thrill', via: 'Bus',
    sat: go('o', 'bus', 'Early bus from Swargate', at(SAT, 5, 15), at(SAT, 6, 0), at(SAT, 9, 30), 320),
    rets: [ret('r1', 'bus', 'Afternoon bus', at(SUN, 13, 10), at(SUN, 13, 30), at(SUN, 17, 30), 290), ret('r2', 'bus', 'Evening bus', at(SUN, 16, 10), at(SUN, 16, 30), at(SUN, 20, 30), 320)],
    stays: [
      { id: 's1', name: 'Kundalika River Tents', area: 'On the river, near the rafting start', price: 1600, opens: h(12), late: h(22), bags: true, guest: 'Food included at dinner. Bring a jacket.', age: '5 days ago' },
      { id: 's2', name: 'Highway Residency', area: '2 min from the bus stop', price: 1400, opens: h(12), late: h(30), bags: true, guest: 'Clean, only for sleeping.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Rafting', note: 'Morning only, about 2 hours', price: 1200, t: at(SUN, 8, 30) }, { id: 'a2', name: 'Kayak on the lake', note: 'An hour, easy', price: 400, t: at(SAT, 16) }, { id: 'a3', name: 'Zip line', note: 'Across the river', price: 350, t: at(SUN, 11, 30) }],
    local: 500, localNote: 'Autos to the river', food: 550, small: 150, smallNote: 'Dry bag and photos', morning: 'Tea at the bus stop, bags at your stay', after: 'Lunch, then the bus',
  },
  {
    id: 'nash', tag: "Vineyards and old temples", name: 'Nashik', art: 'vine', vibe: 'old', via: 'AC bus',
    sat: go('o', 'bus', 'AC bus from Shivajinagar', at(SAT, 5, 30), at(SAT, 6, 15), at(SAT, 11, 0), 470), fri: go('of', 'bus', 'Night AC bus from Shivajinagar', at(FRI, 18, 45), at(FRI, 19, 30), at(SAT, 0, 15), 520),
    rets: [ret('r1', 'bus', 'Afternoon bus', at(SUN, 12, 25), at(SUN, 12, 45), at(SUN, 18, 0), 410), ret('r2', 'bus', 'Evening bus', at(SUN, 14, 40), at(SUN, 15, 0), at(SUN, 20, 15), 480), ret('r3', 'bus', 'Last bus', at(SUN, 17, 25), at(SUN, 17, 45), at(SUN, 23, 0), 440)],
    stays: [
      { id: 's1', name: 'Gangapur Road Stay', area: '10 min by auto from the vineyards', price: 2100, opens: h(12), late: h(30), bags: true, guest: 'Quiet lane, good shower.', age: '1 week ago' },
      { id: 's2', name: 'Panchavati Lodge', area: 'Near the river ghats', price: 1200, opens: h(11), late: h(30), bags: true, guest: 'Temple bells at 5 AM.', age: '2 weeks ago' },
      { id: 's3', name: 'Vine Side Rooms', area: 'Beside a vineyard', price: 3200, opens: h(14), late: h(23), bags: true, guest: 'Lovely mornings, far from town.', age: '3 days ago' },
    ],
    acts: [{ id: 'a1', name: 'Vineyard tour', note: 'Tasting included, 21 and above', price: 600, t: at(SAT, 16, 30) }, { id: 'a2', name: 'Trimbakeshwar temple', note: 'Go early, the line grows', price: 150, t: at(SUN, 6, 30) }, { id: 'a3', name: 'Pandavleni caves', note: 'About 200 steps', price: 50, t: at(SUN, 11) }],
    local: 700, localNote: 'Autos and a cab', food: 500, small: 150, smallNote: 'Entry fees', morning: 'Misal in the old city', after: 'Lunch thali, then the bus',
  },
  {
    id: 'ello', tag: "Caves cut from one hill", name: 'Ellora', art: 'caves', vibe: 'old', via: 'AC bus',
    sat: go('o', 'bus', 'Early AC bus from Shivajinagar', at(SAT, 5, 0), at(SAT, 5, 45), at(SAT, 11, 15), 560),
    rets: [ret('r1', 'bus', 'Midday bus', at(SUN, 11, 40), at(SUN, 12, 0), at(SUN, 18, 0), 500), ret('r2', 'bus', 'Afternoon bus', at(SUN, 14, 10), at(SUN, 14, 30), at(SUN, 20, 30), 560), ret('r3', 'bus', 'Last bus', at(SUN, 16, 55), at(SUN, 17, 15), at(SUN, 23, 15), 520)],
    stays: [
      { id: 's1', name: 'Caves View Guesthouse', area: '10 min walk from the caves', price: 1800, opens: h(12), late: h(22), bags: true, guest: 'Watch the sunrise from the roof.', age: '1 week ago' },
      { id: 's2', name: 'City Square Hotel', area: 'In Sambhajinagar, near the bus stand', price: 1500, opens: h(12), late: h(30), bags: true, guest: 'Easy for the early bus back.', age: '4 days ago' },
    ],
    acts: [{ id: 'a1', name: 'Ellora caves', note: 'Start at Cave 16, half a day', price: 40, t: at(SAT, 14) }, { id: 'a2', name: 'Bibi ka Maqbara', note: 'An hour is enough', price: 25, t: at(SUN, 8, 30) }, { id: 'a3', name: 'Daulatabad fort', note: 'About 750 steps', price: 25, t: at(SUN, 8) }],
    local: 900, localNote: 'Shared cab to the caves', food: 500, small: 150, smallNote: 'Lockers and guide tip', morning: 'Naan khaliya near the bus stand', after: 'Himroo shops, then the bus',
  },
  {
    id: 'mumb', tag: "Food, sea breeze, late nights", name: 'Mumbai', art: 'city', vibe: 'city', via: 'Train', crowd: true,
    sat: go('o', 'train', 'Morning train from Pune Junction', at(SAT, 6, 25), at(SAT, 7, 15), at(SAT, 10, 40), 180), fri: go('of', 'train', 'Evening train from Pune Junction', at(FRI, 17, 40), at(FRI, 18, 30), at(FRI, 21, 55), 190),
    rets: [ret('r1', 'train', 'Afternoon train', at(SUN, 13, 25), at(SUN, 13, 45), at(SUN, 17, 40), 170), ret('r2', 'train', 'Evening train', at(SUN, 16, 25), at(SUN, 16, 45), at(SUN, 20, 40), 190), ret('r3', 'train', 'Late train', at(SUN, 19, 10), at(SUN, 19, 30), at(SUN, 23, 25), 170)],
    stays: [
      { id: 's1', name: 'Fort House Rooms', area: '6 min walk from CSMT', price: 2600, opens: h(12), late: h(30), bags: true, guest: 'Tiny room, perfect location.', age: '3 days ago' },
      { id: 's2', name: 'Colaba Pods', area: 'Single pods, shared bathroom', price: 1200, opens: h(14), late: h(30), bags: true, guest: 'Clean and safe. Lockers are free.', age: '1 week ago' },
      { id: 's3', name: 'Marine Lines Residency', area: '10 min walk from the sea', price: 3400, opens: h(13), late: h(30), bags: true, guest: 'Old building, big windows.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Marine Drive', note: 'Free, stay for the lights', price: 0, t: at(SAT, 18) }, { id: 'a2', name: 'Elephanta boat', note: 'Boats from the Gateway, half a day', price: 300, len: 210, t: at(SUN, 11, 30) }, { id: 'a3', name: 'Kala Ghoda walk', note: 'Galleries and cafes', price: 0, t: at(SUN, 12, 45) }],
    local: 500, localNote: 'Local trains and taxis', food: 800, small: 100, smallNote: 'Lockers', morning: 'Bun maska near the station', after: 'Lunch in Fort, then the train',
  },
  {
    id: 'igat', tag: "Hardly anyone goes", name: 'Igatpuri', art: 'lake', vibe: 'hills', via: 'Train', steps: true,
    sat: go('o', 'train', 'Morning train from Pune Junction', at(SAT, 5, 40), at(SAT, 6, 30), at(SAT, 10, 45), 190),
    rets: [ret('r1', 'train', 'Midday train', at(SUN, 11, 55), at(SUN, 12, 15), at(SUN, 17, 0), 180), ret('r2', 'train', 'Afternoon train', at(SUN, 14, 40), at(SUN, 15, 0), at(SUN, 19, 45), 190)],
    stays: [
      { id: 's1', name: 'Bhavali Lake Farm', area: '20 min by auto, facing the lake', price: 2000, opens: h(12), late: h(21), bags: true, guest: 'So quiet you hear frogs.', age: '2 weeks ago' },
      { id: 's2', name: 'Station Hill Lodge', area: '5 min walk from the station', price: 1200, opens: h(12), late: h(30), bags: true, guest: 'Basic, clean, helpful owner.', age: '1 week ago' },
    ],
    acts: [{ id: 'a1', name: 'Bhavali dam', note: 'Free, go for the last light', price: 0, t: at(SAT, 16, 30) }, { id: 'a2', name: 'Tringalwadi fort', note: 'Easy climb, about 3 hours', price: 150, t: at(SUN, 7) }, { id: 'a3', name: 'Dhamma Giri gate', note: 'Quiet garden, free', price: 0, t: at(SUN, 10, 30) }],
    local: 700, localNote: 'Autos both ways', food: 500, small: 100, smallNote: 'Guide tip', morning: 'Vada pav at the station', after: 'Lunch near the station',
  },
  {
    id: 'ganp', noSat: 'It only works if you leave on Friday night', tag: "A temple right on the sand", name: 'Ganpatipule', art: 'cove', vibe: 'beach', via: 'Night bus',
    fri: go('of', 'bus', 'Night sleeper bus from Swargate', at(FRI, 20, 45), at(FRI, 21, 30), at(SAT, 6, 0), 780),
    rets: [ret('r1', 'bus', 'Midday bus', at(SUN, 12, 40), at(SUN, 13, 0), at(SUN, 22, 0), 690), ret('r2', 'bus', 'Night bus back', at(SUN, 20, 10), at(SUN, 20, 30), at(MON, 5, 30), 790)],
    stays: [
      { id: 's1', name: 'Malgund Beach House', area: '3 min walk from the beach', price: 1900, opens: h(12), late: h(22), bags: true, guest: 'Fish thali if you ask in the morning.', age: '6 days ago' },
      { id: 's2', name: 'Temple Road Rooms', area: '2 min from the temple', price: 1400, opens: h(11), late: h(30), bags: true, guest: 'Simple. Hot water in a bucket.', age: '2 weeks ago' },
    ],
    acts: [{ id: 'a1', name: 'Aare Ware beach road', note: 'By auto, the best view on the coast', price: 350, t: at(SAT, 16, 30) }, { id: 'a2', name: 'Ganpatipule temple', note: 'Before 8 AM it is calm', price: 0, t: at(SUN, 7) }, { id: 'a3', name: 'Jaigad fort', note: 'An hour is enough', price: 200, t: at(SUN, 9) }],
    local: 700, localNote: 'Autos', food: 600, small: 100, smallNote: 'Lockers', morning: 'Breakfast by the sea, then the beach', after: 'Lunch, then the bus',
  },
  { id: 'kash', tag: "", name: 'Kashid', art: 'palms', vibe: 'beach', via: 'Bus and ferry', rets: [], stays: [], acts: [], local: 0, localNote: '', food: 0, small: 0, smallNote: '', morning: '', after: '', never: 'You’d change buses at Alibaug both ways. Too tight for one night' },
]
export const trip = (id: string) => TRIPS.find(t => t.id === id)!

/** what a stay went up by while it was being held */
/** Distance and drive time from Pune, one way. */
const ROAD: Record<string, [number, number]> = { maha: [120, 195], ali: [145, 225], lona: [65, 95], goa: [450, 630], kolh: [235, 270], sata: [112, 150], panc: [102, 165], math: [120, 180], karj: [100, 160], kola: [115, 180], nash: [212, 300], ello: [265, 350], mumb: [150, 210], igat: [230, 330], ganp: [330, 480] }
/** Nobody should be on the road all day for one night there. */
const TOO_FAR = 420
export const OWN: Record<Own, { t: string; pick: string; seats: number; cost: string }> = {
  bike: { t: 'bike', pick: 'My bike', seats: 2, cost: 'Petrol' }, car: { t: 'car', pick: 'My car', seats: 4, cost: 'Petrol and tolls' }, cab: { t: 'cab', pick: 'Cab', seats: 4, cost: 'Cab' },
}
export const need = (o: Own, n: number) => Math.ceil(n / OWN[o].seats)
/** Petrol for the distance. A cab charges for at least 250 km a day. */
const roadCost = (o: Own, km: number, days: number, n: number) => Math.round((o === 'cab' ? Math.max(km * 2, 250 * days) * 13 : km * 2 * (o === 'car' ? 9 : 2.5)) * need(o, n) / 10) * 10
/** More nights in the same place. The fuller plan goes in the middle and the last morning stays light. */
const longer = new Map<string, Trip>()
function stretch(t: Trip): Trip {
  if (!more || t.never) return t
  const k = t.id + more, was = longer.get(k); if (was) return was
  const by = more * 1440, late = t.acts.filter(x => x.t >= at(2, 0)).sort((x, y) => (y.len ?? 60) - (x.len ?? 60))
  const q: Trip = { ...t, rets: t.rets.map(r => ({ ...r, start: r.start + by, dep: r.dep + by, arr: r.arr + by, end: r.end + by })), acts: t.acts.map(x => { const i = late.indexOf(x); return i < 0 ? x : { ...x, t: x.t + Math.min(i, more) * 1440 } }), local: Math.round(t.local * (1 + more * .6) / 10) * 10 }
  longer.set(k, q); return q
}
/** The same place, planned for the road: you leave when you like, stop for breaks and need no autos. */
function drive(t: Trip, a: Ask): Trip | string | null {
  const o = a.own!, r = ROAD[t.id]
  if (!r) return null
  const [km, base] = r, breaks = Math.max(0, Math.ceil(base / 120) - 1), min = Math.round((base * (o === 'bike' ? 1.1 : 1) + breaks * 15) / 5) * 5
  if (min > TOO_FAR + (more ? 180 : 0)) return `${hrs(min)} each way on the road, too far for ${more ? 'a short trip' : 'one night'}`
  const s = startOf(a), f = s !== undefined && s < at(SAT, 0) ? s : FREE, m = Math.max(at(SAT, 6), s ?? 0), name = `${km} km ${o === 'cab' ? 'by cab' : `on your ${o}`.replace('on your car', 'in your car')}${breaks ? `, ${breaks > 1 ? breaks + ' breaks' : 'one break'}` : ''}`
  const leg = (id: string, start: number): Leg => ({ id, mode: o, name, start, dep: start, arr: start + min, end: start + min, fare: 0 })
  const road = (x: string) => x.replace(/^By auto, (.)/, (_, c) => c.toUpperCase()).replace(/^Shared jeep, (.)/, (_, c) => c.toUpperCase()).replace('by shared cab', 'away').replace('by auto', `by ${o}`)
  const end = (x: string) => x.replace(/, then (?:a slow walk|the walk) to the .*$/, ', then the ride back').replace(/the (?:bus|train)$/, 'the ride back')
  return {
    ...t, tag: t.tag.replace(/, (?:under three hours|two hours away)$/, ''), via: OWN[o].t, road: { by: o, km }, noFri: undefined, noSat: undefined,
    fri: f + min <= at(FRI, 23) ? leg('of', f) : undefined, sat: leg('o', m),
    rets: [at(SUN, 12), at(SUN, 15), at(SUN, 17, 30)].map((x, i) => leg('r' + (i + 1), x)), day: min <= 210 ? leg('d', at(SAT, 17)) : undefined,
    stays: t.stays.map(x => ({ ...x, area: road(x.area) })), acts: t.acts.map(x => ({ ...x, note: road(x.note) })),
    local: t.id === 'math' ? 300 : 0, localNote: 'Shuttle and porter, no vehicles go up', smallNote: 'Parking and entry fees', after: end(t.after),
  }
}

export const JUMP = 650
export type Pick = { ret: string; stay: string | null; acts: string[]; /** the stay whose price went up */ raised?: string; /** rides to the station, and from the stop to your stay */ home?: Hop; near?: Hop }
export type Plan = { trip: Trip; out: Leg; pick: Pick; day?: boolean; /** the stay the estimate is based on, until you choose */ base: string }

const early = (p: Plan) => p.out.arr <= at(SAT, 3)
export const nights = (p: Plan) => p.day ? 0 : (early(p) ? 2 : 1) + more
/** from the stop to the front desk */
export const REACH = 20
export const rate = (p: Plan, s: Stay) => s.price + (p.pick.raised === s.id ? JUMP : 0)
/** Does this stay still let you in when you get there? */
export const letsIn = (s: Stay, out: Leg) => out.arr <= at(SAT, 3) ? s.late >= out.arr + REACH : true
const rough = /Shared bathroom|loud|^Basic|Tiny|horns|bucket|bells/
const score = (s: Stay, out: Leg) => s.price + (s.bags ? 0 : 500) + Math.max(0, s.opens - (out.arr % 1440)) * 1.5 + (rough.test(s.guest) || /Shared|shared/.test(s.area) ? 1000 : 0)
const ranked = (t: Trip, out: Leg) => t.stays.filter(s => letsIn(s, out)).sort((a, b) => score(a, out) - score(b, out))
export const stayOf = (p: Plan) => p.trip.stays.find(s => s.id === (p.pick.stay ?? p.base))!
export const retOf = (p: Plan) => p.day ? p.trip.day! : p.trip.rets.find(r => r.id === p.pick.ret)!
/** Can you still do this between reaching and leaving? */
export const fits = (a: Act, p: Plan) => a.t + (a.len ?? 60) <= retOf(p).start && a.t >= p.out.arr
/** Something you kept at about the same time. */
export const clash = (a: Act, p: Plan) => p.trip.acts.find(b => b.id !== a.id && p.pick.acts.includes(b.id) && fits(b, p) && Math.abs(a.t - b.t) < 170)

export type Line = { label: string; note: string; cost: number; forgot?: boolean }
export function lines(p: Plan, n: number): Line[] {
  const s = stayOf(p), r = retOf(p), nt = nights(p), rooms = Math.ceil(n / 2)
  const acts = p.trip.acts.filter(a => p.pick.acts.includes(a.id) && fits(a, p)).reduce((x, a) => x + a.price, 0)
  const days = p.day ? 1 : 2 + more + (early(p) ? 0.4 : 0)
  const mode = p.out.mode === 'flight' ? 'Flights' : p.out.mode === 'train' ? 'Trains' : 'Buses'
  const all: Line[] = [
    p.trip.road ? { label: `${OWN[p.trip.road.by].cost}, both ways`, note: `${p.trip.road.km * 2} km, ${need(p.trip.road.by, n)} ${p.trip.road.by}${need(p.trip.road.by, n) > 1 ? 's' : ''}`, cost: roadCost(p.trip.road.by, p.trip.road.km, p.day ? 1 : (early(p) ? 3 : 2) + more, n), forgot: true } : { label: `${mode}, both ways`, note: `${inr(p.out.fare)} + ${inr(r.fare)}${n > 1 ? ' each' : ''}`, cost: (p.out.fare + r.fare) * n },
    { label: p.pick.stay ? s.name : 'Stay, about', note: `${nt} night${nt > 1 ? 's' : ''}, ${rooms} room${rooms > 1 ? 's' : ''}`, cost: rate(p, s) * nt * rooms },
    { label: 'Things to do', note: acts ? 'Only what you kept' : 'Nothing paid', cost: acts * n },
    { label: 'Food, kept aside', note: `About ${inr(p.trip.food)} a day${n > 1 ? ' each' : ''}`, cost: Math.round(p.trip.food * days * n / 10) * 10, forgot: true },
    { label: 'Getting around', note: p.trip.road ? p.trip.localNote : p.day ? 'To the station, and once you’re there' : 'To the station, your stay and outings', cost: p.trip.local * Math.ceil(n / 3) + hopExtra(p, s, n), forgot: true },
    { label: 'Small things', note: p.trip.smallNote, cost: p.trip.small * n, forgot: true },
  ]
  return all.filter((l, i) => !(p.day && i === 1) && !(p.trip.road && l.label === 'Getting around' && !l.cost))
}
export const total = (p: Plan, n: number) => lines(p, n).reduce((x, l) => x + l.cost, 0)
/** What Cleartrip collects: rides, stay and things to do. Food, autos and small things are paid on the trip. */
export const payNow = (p: Plan, n: number) => lines(p, n).reduce((x, l) => x + (l.forgot ? 0 : l.cost), 0)
export const each = (p: Plan, n: number) => Math.ceil(total(p, n) / n)
export const there = (p: Plan) => retOf(p).start - p.out.arr
export const ride = (p: Plan) => p.out.arr - p.out.dep
export const rest = (p: Plan) => Math.max(0, WORK - retOf(p).end)
export const gapBefore = (p: Plan) => early(p) ? 0 : Math.max(0, at(SAT, 0) + stayOf(p).opens - p.out.arr)
export const isEarly = early
/** Turns two dates into an ask. Two days means leaving in the morning, one day means home the same night. */
export function goDates(a: Ask, from: number, to: number, off = false): Ask {
  const n = Math.min(to - from, off ? 3 : 4), q: Ask = { ...a, back: null, from: undefined, day: undefined, leave: null, more: undefined }
  return n <= 0 ? { ...q, start: from - 1, day: true, leave: 'sat' } : n === 1 || off ? { ...q, start: from - 1, leave: 'sat', more: n - 1 || undefined } : { ...q, start: from, more: n - 2 || undefined }
}
export const backOf = (a: Ask) => a.back ?? at(SUN, 21)

function make(t: Trip, out: Leg, ret: string, a: Ask): Plan {
  const p: Plan = { trip: t, out, pick: { ret, stay: null, acts: [], ...(a.hop && !t.road ? { home: a.hop } : {}) }, day: a.day, base: t.stays[0].id }
  if (!a.day) for (const x of t.acts) if (p.pick.acts.length < (a.pace === 'slow' ? 1 : a.pace === 'go' ? 3 : 2) + more && fits(x, p) && !clash(x, p)) p.pick.acts.push(x.id)
  // best stay that keeps the whole weekend inside the budget, else the cheapest one
  const opts = ranked(t, out)
  if (!a.day && opts.length) p.base = (opts.find(s => each({ ...p, base: s.id }, a.people) <= a.budget) ?? [...opts].sort((x, y) => x.price - y.price)[0]).id
  return p
}
export type Dropped = { trip: Trip; why: string; kind: 'time' | 'money' | 'route' | 'filter'; over?: number }
export type Result = { plans: Plan[]; dropped: Dropped[] }
export const plan = (a: Ask): Result => withDays(a, () => find(a))
function find(a: Ask): Result {
  const plans: Plan[] = [], dropped: Dropped[] = [], back = backOf(a)
  for (const raw of TRIPS) {
    const t0 = stretch(raw)
    if (a.hide.includes(t0.id)) continue
    const by = a.own ? drive(t0, a) : t0
    if (!by) continue
    if (typeof by === 'string') { dropped.push({ trip: t0, why: by, kind: 'route' }); continue }
    // easy on the legs leaves out climbs and long stairs too
    const t = a.easy ? { ...by, acts: by.acts.filter(x => !/climb|steps|trek/i.test(x.note)) } : by
    // a place you pinned never just disappears, it says what ruled it out
    const out = (why: string) => { if (a.pins.includes(t.id) || a.lead?.includes(t.id)) dropped.push({ trip: t, why, kind: 'filter' }) }
    if (a.not.includes(t.vibe)) { out(`You said no ${VIBES.find(v => v.v === t.vibe)!.t.toLowerCase()}`); continue }
    if (a.quiet && t.crowd) { out('It gets crowded'); continue }
    if (a.easy && t.steps) { out('It needs a lot of walking'); continue }
    if (t.never) { dropped.push({ trip: t, why: more ? t.never.split('.')[0] : t.never, kind: 'route' }); continue }
    const outs = a.day ? (t.day ? [t.sat!] : []) : (a.leave === 'sat' ? [t.sat] : [t.fri, t.sat]).filter((x): x is Leg => !!x)
    if (!outs.length) { dropped.push({ trip: t, why: a.day ? 'Too far for one day' : t.noSat?.replace('Friday', dname(FRI)) ?? 'No way to get there in time', kind: 'time' }); continue }
    const all = outs.length
    const from = startOf(a); if (from !== undefined && !a.day) for (let i = outs.length - 1; i >= 0; i--) if (outs[i].start < from) outs.splice(i, 1)
    if (all && !outs.length) { const l = (t.sat ?? t.fri)!; dropped.push({ trip: t, why: `You’d need to leave home by ${when(l.start)}`, kind: 'time' }); continue }
    const o = outs[0]
    if (a.no.includes(o.mode)) { out(`It needs a ${o.mode}`); continue }
    if (a.max && o.arr - o.dep > a.max) { out(`The ride is ${hrs(o.arr - o.dep)}`); continue }
    const fit = a.day ? [t.day!] : t.rets.filter(r => r.end <= back)
    if (!fit.length) { dropped.push({ trip: t, why: `Earliest you’d be home is ${when(t.rets[0].end)}`, kind: 'time' }); continue }
    // try what they asked for first, then the shorter version of the same trip
    const tries = outs.map(x => make(t, x, fit[fit.length - 1].id, a)), ok = tries.find(p => each(p, a.people) <= a.budget)
    if (ok) { plans.push(ok); continue }
    const low = tries.sort((x, y) => each(x, a.people) - each(y, a.people))[0]
    dropped.push({ trip: t, why: `${inr(each(low, a.people) - a.budget)}${a.people > 1 ? ' each' : ''} over your budget`, kind: 'money', over: each(low, a.people) - a.budget })
  }
  const by: Record<Sort, (p: Plan) => number> = { low: p => each(p, a.people), near: ride, long: p => -there(p) }
  plans.sort((x, y) => a.sort ? by[a.sort](x) - by[a.sort](y) : rank(y, a) - rank(x, a))
  return { plans, dropped }
}
/** Time there counts most, long rides and tired Mondays count against. */
const rank = (p: Plan, a: Ask) => (a.lead?.includes(p.trip.id) ? 5000 : 0) + (a.vibes.includes(p.trip.vibe) ? 1000 : 0) + (a.pace === 'slow' ? -ride(p) / 6 - (p.trip.steps ? 25 : 0) : a.pace === 'go' ? p.pick.acts.length * 14 : 0) + there(p) / 60 - ride(p) / 40 - (rest(p) < 240 ? 60 : 0) + (each(p, a.people) < a.budget * .8 ? 3 : 0) + (p.trip.crowd ? -2 : 0)
/** The least each place can cost with these answers. The budget control draws its limits from this. */
export const prices = (a: Ask) => plan({ ...a, budget: 0 }).dropped.filter(d => d.kind === 'money').map(d => ({ trip: d.trip, min: d.over! })).sort((x, y) => x.min - y.min)
export const VIBES: { v: Vibe; t: string }[] = [{ v: 'hills', t: 'Hills' }, { v: 'beach', t: 'Beach' }, { v: 'old', t: 'Old places' }, { v: 'city', t: 'City' }, { v: 'thrill', t: 'Adventure' }]
export const MODES: Record<Mode, string> = { bus: 'buses', train: 'trains', flight: 'flights', bike: 'bike trips', car: 'car trips', cab: 'cabs' }

/** One honest line on why this card is where it is. */
export function because(p: Plan, all: Plan[], a: Ask) {
  if (!p.day && retOf(p).end > backOf(a)) return 'Home later than you asked'
  if (each(p, a.people) > a.budget) return `${inr(each(p, a.people) - a.budget)} over your budget`
  if (rest(p) < 240) return `Only ${hrs(rest(p))} at home before work`
  const min = (f: (q: Plan) => number) => all.length > 2 && all.every(q => q === p || f(q) > f(p))
  if (min(q => each(q, a.people))) return 'Lowest price here'
  if (min(q => ride(q))) return 'Shortest ride'
  if (min(q => -there(q))) return 'Most time there'
  return p.trip.tag
}

export type Reason = { t: string; patch: Partial<Ask>; also: number; learned?: string }
/** Reasons that make sense for this card, each with what else it would take off the list. */
export function reasons(p: Plan, all: Plan[], a: Ask): Reason[] {
  const t = p.trip, c = each(p, a.people), mid = (f: (q: Plan) => number) => [...all].map(f).sort((x, y) => x - y)[Math.floor(all.length / 2)]
  const cap = Math.max(1000, Math.floor((c - 1) / 500) * 500), max = Math.floor((ride(p) - 1) / 30) * 30
  const list: Omit<Reason, 'also'>[] = [{ t: 'Already been', patch: {} }]
  if (ride(p) >= mid(ride) && max >= 90) list.push({ t: 'Too much travel', patch: { max }, learned: `Rides under ${hrs(max)}` })
  if (c >= mid(q => each(q, a.people)) && c > 3500) list.push({ t: 'Costs too much', patch: { budget: cap }, learned: `Under ${inr(cap)}` })
  if (t.crowd) list.push({ t: 'Too crowded', patch: { quiet: true }, learned: 'Quiet places' })
  if (t.steps) list.push({ t: 'Too much walking', patch: { easy: true }, learned: 'Easy on the legs' })
  if (!a.vibes.includes(t.vibe)) list.push({ t: `Not in the mood for ${{ hills: 'hills', beach: 'a beach', old: 'old places', city: 'a city', thrill: 'adventure' }[t.vibe]}`, patch: { not: [...a.not, t.vibe] }, learned: `No ${VIBES.find(v => v.v === t.vibe)!.t.toLowerCase()}` })
  if (list.length < 4 && !t.road) list.push({ t: `Don’t want a ${p.out.mode}`, patch: { no: [...a.no, p.out.mode] }, learned: `No ${MODES[p.out.mode]}` })
  // always at least three to pick from
  const has = (k: 'max' | 'budget') => list.some(r => r.patch[k])
  if (list.length < 3 && !has('max') && max >= 90) list.push({ t: 'Want it closer', patch: { max }, learned: `Rides under ${hrs(max)}` })
  if (list.length < 3 && !has('budget') && cap >= 2000) list.push({ t: 'Want it cheaper', patch: { budget: cap }, learned: `Under ${inr(cap)}` })
  return list.slice(0, 4).map(r => { const left = plan({ ...a, ...r.patch, hide: [...a.hide, t.id] }).plans.map(q => q.trip.id); return { ...r, also: all.filter(q => q !== p && !left.includes(q.trip.id)).length } })
}

export type Timing = { id: string; leg: Leg; d: number; h: number; late?: boolean; need?: boolean }
/** What changes if you leave or come back at another time. */
export function timings(p: Plan, a: Ask): { outs: Timing[]; rets: Timing[]; best?: { out: Leg; ret: Leg; save: number; lose: number } } {
  const now = each(p, a.people), n = a.people
  const swapOut = (o: Leg): Plan => { const q = { ...p, out: o }; return !p.pick.stay && !letsIn(stayOf(q), o) ? { ...q, base: ranked(p.trip, o)[0]?.id ?? p.base } : q }
  const swapRet = (q: Plan, r: Leg): Plan => ({ ...q, pick: { ...q.pick, ret: r.id } })
  const outs = p.day ? [] : [p.trip.fri, p.trip.sat].filter((x): x is Leg => !!x).map(o => { const q = swapOut(o); return { id: o.id, leg: o, d: each(q, n) - now, h: there(q) - there(p), need: a.leave === 'sat' && o === p.trip.fri } })
  const rets = p.day ? [] : p.trip.rets.map(r => { const q = swapRet(p, r); return { id: r.id, leg: r, d: each(q, n) - now, h: there(q) - there(p), late: r.end > backOf(a) } })
  let best: { out: Leg; ret: Leg; save: number; lose: number } | undefined
  for (const o of outs) if (!o.need) for (const r of rets) if (!r.late) { const q = swapRet(swapOut(o.leg), r.leg), save = now - each(q, n); if (save >= 50 && save > (best?.save ?? 0)) best = { out: o.leg, ret: r.leg, save, lose: there(p) - there(q) } }
  return { outs, rets, best }
}
export const withOut = (p: Plan, o: Leg): Plan => { const q = { ...p, out: o }, s = stayOf(q); if (letsIn(s, o)) return q; return { ...q, base: ranked(p.trip, o)[0]?.id ?? p.base, pick: { ...p.pick, stay: null } } }

export type Way = { title: string; sub: string; ask: Ask }
/** Honest ways out, each one checked by running the planner again. */
export function waysOut(a: Ask): Way[] {
  const out: Way[] = [], ea = a.people > 1 ? ' each' : ''
  const name = (r: Result) => r.plans.map(p => p.trip.name).slice(0, 2).join(' and '), fit = (r: Result) => `${name(r)} ${r.plans.length > 1 ? 'fit' : 'fits'}`
  const add = (title: string, sub: (r: Result) => string, ask: Ask) => { const r = plan(ask); if (r.plans.length) out.push({ title, sub: sub(r), ask }); return !!r.plans.length }
  const open: Ask = { ...a, hide: [], not: [], no: [], quiet: undefined, easy: undefined, max: undefined }
  if (a.own) add('Go by bus or train', fit, { ...a, own: undefined })
  if (!a.own) for (const m of a.no) add(`Allow ${MODES[m]}`, fit, { ...a, no: a.no.filter(x => x !== m) })
  if (a.quiet) add('Allow crowded places', fit, { ...a, quiet: undefined })
  if (a.easy) add('Allow more walking', fit, { ...a, easy: undefined })
  if (a.max) add('Allow longer rides', fit, { ...a, max: undefined })
  if (a.hide.length || a.not.length) add('Bring back what you removed', r => `${r.plans.length} ${noun(r.plans.length)} would fit again`, { ...a, hide: [], not: [] })
  if (!out.length && JSON.stringify(open) !== JSON.stringify(a)) add('Start with no filters', r => `${r.plans.length} ${noun(r.plans.length)} would fit`, open)
  for (let b = Math.ceil((a.budget + 1) / 100) * 100; b <= 40000; b += 100) if (add(`Add ${inr(b - a.budget)}${ea}`, r => `${fit(r)} at ${inr(b)}${ea}`, { ...a, budget: b })) break
  if (!a.day) add(`Go just for ${dname(SAT)}`, r => `No room to pay for. ${name(r)}, home by ${clock(retOf(r.plans[0]).end)}`, { ...a, day: true, leave: 'sat', more: undefined })
  if (backOf(a) < at(SUN, 23, 59)) add(`Get home later on ${dname(SUN)}`, r => `${fit(r)}`, { ...a, back: at(SUN, 23, 59) })
  if (a.people === 1) add('Take one friend', r => `You split the room. ${fit(r)}`, { ...a, people: 2 })
  // Very tight asks need two changes at once: the closest budget that works, with a later Sunday.
  if (!out.length) {
    const late: Ask = { ...open, back: Math.max(backOf(a), at(SUN, 21)), leave: null, from: undefined }
    for (let b = Math.ceil((a.budget + 1) / 100) * 100; b <= 40000; b += 100) if (add(`Start again from ${inr(b)}${ea}`, r => `${fit(r)}, home by ${when(retOf(r.plans[0]).end)}`, { ...late, budget: b })) break
  }
  return out.slice(0, 3)
}
