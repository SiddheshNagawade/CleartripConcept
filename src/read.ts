import { at, SUN, MON, SAT, FRI, setDays, withDays, goDates, nameOf, dateOf, dname, TRIPS, inr, clock, type Ask, type Mode, type Vibe } from './engine'

export type Key = 'budget' | 'people' | 'leave' | 'back' | 'vibes' | 'go' | 'more'
export type Span = { s: number; e: number; k: Key }
export type Read = { ask: Ask; spans: Span[]; known: Key[]; said: string[]; city?: string }

const NUM: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5 }
const N = String.raw`(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|do|teen|chaa?r|paanch)`
const num = (x: string) => NUM[x.toLowerCase()] ?? +x
const VIBE: [Vibe, string][] = [['beach', 'beach(?:es)?|sea|coast|ocean|samundar'], ['hills', 'hills?|mountains?|green(?:ery)?|nature|pahad|hill station'], ['old', 'forts?|temples?|palaces?|history|heritage|caves|old places?'], ['city', 'city|shopping|nightlife|party|cafes?'], ['thrill', 'adventur(?:e|ous)|rafting|trek(?:king|s)?|camping|thrill']]
const NO = String.raw`(?:no|not|without|avoid|hate|except|don['’]?t (?:want|like)(?: (?:a|any|the))?|nothing)\s+(?:a\s+|the\s+|too\s+(?:many|much)\s+)?`

/** Reads whatever was typed. It only keeps what it is sure of and marks the words it used. */
export const read = (text: string, base: Ask): Read => withDays(base, () => parse(text, base))
const WD = String.raw`(mon|tue|wed|thu|fri|sat|sun)[a-z]*`, MO = String.raw`(dec|jan|feb|mar)[a-z]*`
const wd = (x: string) => ['fri', 'sat', 'sun', 'mon', 'tue', 'wed', 'thu'].indexOf(x.toLowerCase()), md = (d: string, m: string) => Math.round((+new Date(/dec/i.test(m) ? 2026 : 2027, { dec: 11, jan: 0, feb: 1, mar: 2 }[m.toLowerCase() as 'dec'], +d) - +new Date(2026, 11, 25)) / 864e5)
function parse(text: string, base: Ask): Read {
  const a: Ask = { ...base }, spans: Span[] = [], skip: Omit<Span, 'k'>[] = [], known = new Set<Key>(), said: string[] = []
  const used = (i: number, n: number) => [...spans, ...skip].some(x => i < x.e && i + n > x.s)
  const hit = (re: string, k: Key, f: (m: RegExpExecArray) => string | void) => {
    const m = new RegExp(re, 'i').exec(text)
    if (!m || used(m.index, m[0].length)) return false
    const w = f(m); spans.push({ s: m.index, e: m.index + m[0].length, k }); known.add(k); if (w) said.push(w); return true
  }
  // a city after "from" is where they live, not where they want to go
  const c = new RegExp(`\\bfrom (bangalore|bengaluru|delhi|hyderabad|chennai|roorkee|dehradun|kolkata|nagpur|${TRIPS.map(t => t.name.split(' ')[0]).join('|')})\\b`, 'i').exec(text)
  if (c) skip.push({ s: c.index, e: c.index + c[0].length })
  // people first, a budget can depend on it
  const group = (n: number) => { a.people = Math.max(1, Math.min(6, n)); return n > 6 ? '6 people, the most we can plan for' : `${a.people} ${a.people > 1 ? 'people' : 'person'}` }
  hit(String.raw`\b(?:family|group|team|gang) of ` + N + String.raw`\b`, 'people', m => group(num(m[1]))) ||
    hit(String.raw`\b(?:me and |with )?` + N + String.raw`\s+(?:friends|dost|others)\b`, 'people', m => group(num(m[1]) + 1)) ||
    hit(String.raw`\b` + N + String.raw`\s+(?:of us|people|persons?|log|adults)\b`, 'people', m => group(num(m[1]))) ||
    hit(String.raw`\b(?:me and |with )?(?:a |my )?(?:friend|wife|husband|girlfriend|boyfriend|partner|couple)\b`, 'people', () => { a.people = 2; return '2 people' }) ||
    hit(String.raw`\b(?:just me|alone|solo|by myself|akela|akele|i(?= can do))\b`, 'people', () => { a.people = 1; return 'just you' })
  const money = (v: number, m: string) => {
    // "15,000 for 3 people" and "8k total" mean everyone, unless they say each
    const after = text.slice(text.indexOf(m) + m.length), all = !/\b(?:each|per (?:person|head))\b/i.test(text) && (/total|in all|for all|together/i.test(m) || /\b(?:total|in all|for all|altogether|overall)\b/i.test(text) || new RegExp(`^\\s*for (?:the |all )?${N}\\b`, 'i').test(after))
    a.budget = Math.max(500, Math.round(v / (all ? a.people : 1))); return `${inr(a.budget)}${a.people > 1 ? ' each' : ''}` }
  const TAIL = String.raw`(?:\s*(?:each|per person|per head|total|in all|for all|together))?`
  hit(String.raw`(?:under |within |around |about )?(?:₹|rs\.?\s*|inr\s*)?(\d+(?:\.\d+)?)\s*(?:k|hazaa?r|thousand)\b` + TAIL, 'budget', m => money(+m[1] * 1000, m[0])) ||
    hit(String.raw`(?:under |within |around |about )?(?:₹|rs\.?\s*|inr\s*)(\d[\d,]{2,})` + TAIL, 'budget', m => money(+m[1].replace(/,/g, ''), m[0])) ||
    hit(String.raw`(?:under |within |around |about )?\b(\d{1,2},\d{3}|\d{4,5})\b` + TAIL, 'budget', m => money(+m[1].replace(/,/g, ''), m[0])) ||
    hit(String.raw`\b(?:cheap|broke|low budget|tight budget|sasta)\b`, 'budget', () => { a.budget = 5000; return 'around ₹5,000' })
  // which days: "off Tuesday and Wednesday", "22 to 26 Jan", "3 nights", "long weekend"
  const days = (f: number, l: number, off = false) => { Object.assign(a, goDates(a, f, l, off)); setDays(a); known.add('leave'); const [x, y] = [f, Math.min(l, f + (off ? 3 : 4))]; return x === y ? `${nameOf(x)} ${dateOf(x)}` : `${dateOf(x)} to ${dateOf(y)}` }
  const pair = new RegExp(String.raw`\b(off|free|holiday|leav\w+|from|start\w*)\s+(?:on\s+)?` + WD + String.raw`(?:\s*(?:and|to|till|until|-|–)\s*|.{0,18}?\b(?:back|home|return\w*)\s+(?:by\s+|on\s+)?)` + WD + String.raw`\b`, 'i'), pm = pair.exec(text)
  if (pm) { const f = wd(pm[2]), n = (wd(pm[3]) - f + 7) % 7; if (!(f < 2 && f + n >= 2 && f + n <= 3) && n > 0 && n < 5) hit(pair.source, 'back', () => days(f, f + n, /off|free|holiday/i.test(pm[1]))) }
  hit(String.raw`\b(\d{1,2})(?:st|nd|rd|th)?\s*` + `(?:${MO}\\s*)?` + String.raw`(?:to|till|until|-|–)\s*(\d{1,2})(?:st|nd|rd|th)?\s*` + MO + String.raw`\b`, 'back', m => { const l = md(m[3], m[4]), f = md(m[1], m[2] ?? m[4]); return f > -2 && l >= f ? days(f, l) : undefined }) ||
    hit(String.raw`\brepublic day\b(?: weekend)?`, 'back', () => days(28, 32)) ||
    hit(String.raw`\blong weekend\b`, 'back', () => days(0, 3)) ||
    hit(String.raw`\bnext weekend\b`, 'back', () => { a.start = 7; a.more = undefined; setDays(a); return 'next weekend' }) ||
    hit(String.raw`\bthis weekend\b`, 'back', () => { a.start = a.more = undefined; setDays(a); return 'this weekend' })
  hit(String.raw`\b(?:for )?` + N + String.raw`[\s-]*(day|night)s?\b(?! ago)`, 'back', m => { const n = num(m[1]) - (/day/i.test(m[2]) ? 1 : 0), s = (a.start ?? 0) + (n < 2 ? 1 : 0); days(s, s + n); return n < 1 ? 'one day' : n > 4 ? 'four nights, the longest we plan' : `${n} night${n > 1 ? 's' : ''}` })
  const home = String.raw`(?:back|home|return(?:ing)?|till|until|to)(?:\s+(?:by|on|before|at))?\s+`
  const CLOCK = String.raw`(\d{1,2})(?::(\d\d))?\s*(am|pm)?`
  const exact = (d: string, hh: string, mm?: string, ap?: string) => { const mon = /^mon/i.test(d), H = (+hh % 12) + ((ap ?? (mon ? 'am' : 'pm')).toLowerCase() === 'pm' ? 12 : 0); a.back = at(mon ? MON : SUN, H, +(mm ?? 0)); return `home by ${dname(mon ? MON : SUN)} ${clock(a.back)}` }
  if (hit(home + String.raw`(?:on )?(?:saturday|sat)\b(?:\s+(?:night|evening))?|\b(?:day trip|only saturday|just saturday|one day only)\b`, 'back', () => { a.day = true; a.leave = 'sat'; a.back = null; return `just for ${dname(SAT)}` })) known.add('leave')
  else hit(home + String.raw`(?:on )?(sunday|sun|monday|mon)\s+(?:(?:night|evening|morning)\s+)?(?:at |by |before )?` + CLOCK + String.raw`\b(?!\s*(?:k\b|people|of us|friends|,\d))`, 'back', m => exact(m[1], m[2], m[3], m[4])) ||
    hit(home + CLOCK + String.raw`\s+(?:on )?(sunday|sun|monday|mon)\b`, 'back', m => exact(m[4], m[1], m[2], m[3])) ||
    hit(home + String.raw`(?:monday|mon)\b(?:\s+morning)?`, 'back', () => { a.back = at(MON, 9); return 'home by Monday 9 AM' }) ||
    hit(home + String.raw`(?:sunday|sun)\s+(?:midnight|late)|\blate (?:on )?sunday(?: night)?`, 'back', () => { a.back = at(SUN, 23, 59); return 'home by Sunday midnight' }) ||
    hit(home + String.raw`(?:sunday|sun)\b(?:\s+(?:night|evening))?|\b(?:office|work|class|college|school) on monday`, 'back', () => { a.back = at(SUN, 21); return 'home by Sunday 9 PM' })
  const CANT = String.raw`\b(?:no|not|can['’]?t|cannot|won['’]?t|don['’]?t)\s+(?:want to\s+|be able to\s+)?(?:leave\s+|leaving\s+|go\s+|free\s+)?(?:on\s+)?`
  hit(CANT + String.raw`(?:friday|fri)\b`, 'leave', () => { a.leave = 'sat'; return `leaving ${dname(SAT)}` }) ||
    hit(CANT + String.raw`(?:saturday|sat)\b`, 'leave', () => { a.leave = 'fri'; return `leaving ${dname(FRI)}` }) ||
    hit(String.raw`\b(?:leav\w+ |from |free )?(?:on )?(?:friday|fri)\b(?:\s+(?:after work|night|evening))?|\bafter work\b`, 'leave', () => { a.leave = 'fri'; return `leaving ${dname(FRI)}` }) ||
    hit(String.raw`\b(?:leav\w+ |from |free )?(?:on )?(?:saturday|sat)\b(?:\s+morning)?`, 'leave', () => { a.leave = 'sat'; return `leaving ${dname(SAT)}` })
  hit(String.raw`\b(?:(?:take|taking|by|on|in|need|want|book) )?(?:a |an |my |the )?(cab|taxi|auto|bike|scooter) (?:to|till|from|for) (?:the |pune )?(?:railway |bus |train )?(?:station|stand|junction|airport|swargate|shivajinagar)\b`, 'more', m => { const h = /auto/i.test(m[1]) ? 'auto' : /cab|taxi/i.test(m[1]) ? 'cab' : 'bike'; a.hop = h; return `${h} to the station` })
  hit(String.raw`\b(?:(?:my )?\w+ (?:will|can) )?(?:drop|dropping) me\b(?: (?:at|to) (?:the )?(?:station|stand|airport))?`, 'more', () => { a.hop = 'drop'; return 'someone drops you' })
  hit(String.raw`\b(?:(?:on|by|with|in|take|taking|using|have|driving|riding)\s+)?(?:(?:my|our|own|the|a)\s+)*(?:my|our|own|by|on|in)\s+(bike|bullet|scooter|motorcycle|car|cab|taxi)s?\b|\b(?:have|got|own|taking|riding|driving) (?:a |an )?(?:bike|car)\b|\b(bike|car|cab) (?:trip|ride|drive)\b|\b(road trip|drive (?:down|there)|take (?:a )?cab)\b`, 'go', m => { const w = (m[1] ?? m[2] ?? m[3] ?? m[0]).toLowerCase(), o = /bike|bullet|scooter|motor/.test(w) ? 'bike' : /cab|taxi/.test(w) ? 'cab' : 'car'; a.own = o; return o === 'cab' ? 'by cab' : `your own ${o}` })
  if (!spans.some(s => s.k === 'go')) hit(String.raw`\b(?:by|take|taking) (?:a |the )?(?:public transport|bus or train)\b`, 'go', () => { a.own = undefined; return 'bus or train' })
  hit(NO + String.raw`(?:bus(?:es)?)\b`, 'more', () => { a.no = [...new Set<Mode>([...a.no, 'bus'])]; return 'no buses' })
  hit(NO + String.raw`(?:flights?|fly(?:ing)?|planes?)\b`, 'more', () => { a.no = [...new Set<Mode>([...a.no, 'flight'])]; return 'no flights' })
  hit(NO + String.raw`trains?\b`, 'more', () => { a.no = [...new Set<Mode>([...a.no, 'train'])]; return 'no trains' })
  hit(String.raw`\b(?:only|by) trains?\b`, 'more', () => { a.no = ['bus', 'flight']; a.own = undefined; return 'only trains' })
  // how they feel says as much as what they ask for
  hit(String.raw`\b(?:(?:rough|long|bad|hard|hectic|tough|crazy) (?:week|month|day)|burn(?:t|ed) ?out|exhausted|drained|stressed|tired|need (?:a )?(?:break|rest)|clear my head)\b`, 'more', () => { a.pace = 'slow'; a.quiet = true; return 'a slow, quiet trip' })
  hit(String.raw`\b(?:bored(?! of)|restless|something (?:new|fun|exciting))\b`, 'more', () => { a.pace = 'go'; return 'full days' })
  hit(String.raw`\b(?:(?:with|taking|take|bringing|and) )?(?:my |our )(?:old |elderly )?(?:parents|mom|mum|dad|mother|father|family|kids?)\b`, 'more', m => { a.easy = true; if (!known.has('people') && /parents|family/i.test(m[0])) { a.people = 3; return '3 people, easy on the legs' } return 'easy on the legs' })
  hit(NO + String.raw`(?:crowd(?:s|ed)?)\b|\b(?:quiet|peaceful|calm|less crowded|shant)\b`, 'more', () => { a.quiet = true; return 'quiet places' })
  hit(NO + String.raw`(?:trek(?:s|king)?|walking|climbing|steps|stairs)\b|\b(?:easy(?: on (?:the|my|their) (?:knees|legs))?|relax(?:ed|ing)?|with (?:my )?(?:parents|kids|family))\b`, 'more', () => { a.easy = true; return 'easy on the legs' })
  hit(String.raw`\b(?:near ?by|not (?:too )?far|close by|short (?:ride|drive|trip)|paas)\b`, 'more', () => { a.max = 180; return 'rides under 3 h' })
  hit(NO + String.raw`(?:long (?:rides?|travel|drives?)|travel(?:ling)?)\b`, 'more', () => { a.max = 180; return 'rides under 3 h' })
  for (const [v, w] of VIBE) {
    if (hit(NO + `(?:${w})\\b`, 'more', () => { a.not = [...new Set([...a.not, v])]; a.vibes = a.vibes.filter(x => x !== v); return `no ${v === 'thrill' ? 'adventure' : v === 'old' ? 'old places' : v}` })) continue
    hit(`\\b(?:some |a |the )?(?:${w})\\b`, 'vibes', m => { a.vibes = [...new Set([...a.vibes, v])]; a.not = a.not.filter(x => x !== v); return m[0].trim() })
  }
  // "been to Lonavala and Goa" rules out both
  const names = TRIPS.filter(t => t.id !== 'goabus' && !t.never).map(t => t.name.split(' ')[0]).join('|')
  hit(`(?:${NO}|been to |done |seen |went to |bored of )((?:${names})(?:\\s*(?:and|or|&|nor|aur)\\s*(?:${names}))+)\\b`, 'more', m => { const no = m[1].split(/\s*(?:\band\b|\bor\b|&|\bnor\b|\baur\b)\s*/i), ids = TRIPS.filter(t => no.some(x => x.toLowerCase() === t.name.split(' ')[0].toLowerCase())).map(t => t.id); a.hide = [...new Set([...a.hide, ...ids])]; return `not ${no.join(' or ')}` })
  for (const t of TRIPS) {
    const n = t.name.split(' ')[0]
    if (t.id === 'goabus' || t.never) continue
    const ids = t.id === 'goa' ? ['goa', 'goabus'] : [t.id]
    if (hit(`(?:${NO}|been to |done |seen |went to |bored of )${n}\\b`, 'more', () => { a.hide = [...new Set([...a.hide, ...ids])]; return `not ${n}` })) continue
    hit(`\\b${n}\\b`, 'more', () => { a.lead = [...new Set([...(a.lead ?? []), ...ids])]; a.hide = a.hide.filter(x => !ids.includes(x)); return `${n} first` })
  }
  hit(String.raw`\b(?:anywhere|anything|whatever|surprise me|kahi(?:n)? bhi)\b`, 'vibes', () => { a.vibes = []; return 'anywhere' })
  spans.sort((x, y) => x.s - y.s)
  return { ask: a, spans, known: [...known], said: [...new Set(said)], city: c && !/pune/i.test(c[1]) ? c[1] : undefined }
}
