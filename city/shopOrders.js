import { random } from './draft.js'

// Read the six bays as one shop. The first two departments have their
// own hanging plaques, with a different subject on each side of the door.
// At the dressmaker a true gown and scent counter sit under the French
// signs. A travel agent has one luggage case, one ship and one wicket.
const trades=[
  ['gown','scent','hat','silks','machine'],
  ['suit','tie','fedora','machine','silks'],
  ['horn','score','album','microphone','wireless'],
  ['flowers','garland','palm','urn','paper'],
  ['wireless','valves','microphone','horn','album'],
  ['folios','journals','reading','paper','chart'],
  ['liner','tickets','luggage','chart','paper']
]

// Select an existing casting without changing the displays registered
// individually at the through-arches. New work tables are shared as well.
const exhibits={
  gown:[0,3,4,5],hat:[0,0,1,2],
  suit:[1,4,3,5],fedora:[1,2,1,0],
  horn:[2,0,2,3],album:[2,5],wireless:[4,4,0,1],
  flowers:[3,1,4,3],
  folios:[5,4,3,5],journals:[5,0,1,2],
  luggage:[6,0,4,1,3,5,2]
}
export function showOrder(kind,seed,poster,near) {
  const rand=random(seed^0x5463ade)
  const profile=trades[kind]
  // Rotate colours and accent pieces away from the nearest houses
  // in the same trade. Do not introduce a shuffle into the city RNG.
  const local=near.slice(0,2)
  let style=Math.floor(rand()*6)
  for(let i=0;i<6;i++) {
    const n=(i+style)%6
    if(!local.some(h=>h.style%3===n%3)){style=n;break}
  }
  const high=kind===6?2:1
  const cells=[-3,-2,-1,1,2,3].map(slot=>({slot,lamp:Math.floor(rand()*3)}))
  const wall=cells.find(c=>c.slot===poster)
  if(wall)wall.subject='print'
  function assign(cell,subject,label) {
    cell.subject=subject
    cell.label=label
    const pick=exhibits[subject]
    if(pick)cell.stock=[pick[0],pick[1+style%(pick.length-1)]]
  }
  const choices=side=>cells.filter(c=>!c.subject&&(!side||Math.sign(c.slot)===side))
  function pick(list){return list[Math.floor(rand()*list.length)]}
  const first=local.length?-local[0].first:rand()<.5?-1:1
  for(const hand of [0,1]){
    const list=choices(hand?-first:first)
    const preferred=list.filter(c=>!local.some(h=>h.stalls[hand]===c.slot))
    const cell=pick(preferred.length?preferred:list)
    assign(cell,profile[hand],hand?(kind===6?1:2):0)
  }
  const spare=profile[3+style%2],other=profile[4-style%2]
  const wide=wall?-Math.sign(poster):seed&32?-1:1
  const quiet=pick(choices(wide))
  const shades=['venetian','portiere','roller']
  const curtain=Math.floor(rand()*3)
  assign(quiet,shades[curtain])
  quiet.lamp=3
  quiet.shade=true
  const next=pick(choices(-wide))
  assign(next,profile[2])
  assign(pick(choices()),spare)
  if(!wall)assign(choices()[0],other)
  // A solitary glow over the open page is more legible than a full bank
  // of lamps. Departures and the taller tailored displays need headroom.
  for(const cell of cells){
    if(['reading','chart','tickets','paper','valves'].includes(cell.subject))cell.lamp=3
    if(cell.subject==='gown'||cell.subject==='suit')cell.lamp=1
  }
  const stalls=profile.slice(0,2).map(s=>cells.find(c=>c.subject===s).slot)
  let pattern
  for(let i=0;i<shades.length;i++){
    quiet.subject=shades[(curtain+i)%shades.length]
    pattern=cells.map(c=>c.subject).join('|')
    if(!near.some(h=>h.pattern===pattern))break
  }
  return {cells,first,style,stalls,high,pattern}
}
