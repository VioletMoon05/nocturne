import {doorstep} from '../people/doorstep.js'
import {byId} from '../play/places.js'
import './wayfinding.css'

const distance = (a,b) => Math.hypot(a.x-b.x, a.z-b.z)
const cardinal = [[1,0],[-1,0],[0,1],[0,-1]]

// The four roof terraces have exactly one span each to Meridian. A gate
// in the middle of every span avoids searching the deck across the void.
const west={x:24,z:-6}, north={x:55.4,z:-24}, south={x:49.7,z:24}, east={x:72,z:6.4}
const span = p => p.x < 24 ? west : p.x > 72 ? east : p.z < -24 ? north : p.z > 24 ? south : null

// Search only on pin or after missing a turn. The same clearance test as a
// pedestrian keeps the route on the real spans, sidewalks and doorways.
function streets(city, from, goal, roof) {
  if (roof && span(from)!==span(goal)) {
    const stops = [from,span(from),span(goal),goal].filter(Boolean)
    return stops.slice(1).flatMap((stop,i) => segment(city,stops[i],stop,true))
  }
  if (!roof && (from.x>=204)!==(goal.x>=204)) {
    const gate = {x:193,z:48}
    return [...segment(city,from,gate,false),...segment(city,gate,goal,false)]
  }
  return segment(city,from,goal,roof)
}

function segment(city, from, goal, roof) {
  if (!city.canWalk || distance(from,goal) < 1.4) return [goal]
  const scale = roof ? .5 : 1.2
  const y = roof ? city.roofY : city.streetY
  const walk = (x,z) => city.canWalk(x,y,z,.35)
  function clear(a,b) {
    const n = Math.ceil(distance(a,b)/.25)
    for (let i=1;i<n;i++)
      if (!walk(a.x + (b.x-a.x)*i/n, a.z + (b.z-a.z)*i/n)) return false
    return true
  }
  if (clear(from,goal)) return [goal]
  const open = [], seen = new Map()
  function push(x,z,parent,dir) {
    const key = Math.round(x/scale)*1024 + Math.round(z/scale)
    const cost = parent ? parent.cost+1+(dir !== parent.dir ? .15 : 0) : 0
    if (seen.has(key) && seen.get(key) <= cost) return
    if (!walk(x,z)) {seen.set(key,0);return}
    if (parent && !walk((parent.x+x)/2,(parent.z+z)/2)) return
    seen.set(key,cost)
    const estimate = (Math.abs(x-goal.x)+Math.abs(z-goal.z))/scale
    const score = cost + estimate*1.2
    let lo = 0, hi = open.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (open[mid].score < score) hi = mid
      else lo = mid+1
    }
    open.splice(lo,0,{x,z,key,dir,parent,cost,estimate,score})
  }
  const sx = scale*Math.round(from.x/scale), sz = scale*Math.round(from.z/scale)
  for (let ring=0;ring<3 && !open.length;ring++) {
    for (let i=-ring;i<=ring;i++) for (let j=-ring;j<=ring;j++) push(sx+i*scale,sz+j*scale,null,null)
  }
  let closest
  while (open.length && seen.size < 16000) {
    const node = open.pop()
    if (seen.get(node.key) < node.cost) continue
    if (!closest || node.estimate < closest.estimate) closest = node
    if (node.estimate <= 1.8 && clear(node,goal)) {closest=node;break}
    for (const dir of cardinal) push(node.x+dir[0]*scale,node.z+dir[1]*scale,node,dir)
  }
  // Collapse the cell-by-cell walk to sight lines between corners. Keep
  // the exact arrival point even if its last few steps are on a stair.
  const raw = [goal]
  for (let point=closest;point;point=point.parent) {
    if (point === closest || !point.parent) raw.push({x:point.x,z:point.z})
    if (point.parent && point.dir !== point.parent.dir) raw.push({x:point.parent.x,z:point.parent.z})
  }
  const compact = []
  let at = from
  for (let i=raw.length-1;i>=0;i--) {
    if (i>0 && clear(at,raw[i-1])) continue
    compact.push(raw[i])
    at = raw[i]
  }
  return compact
}

// The Lark's stairs double back directly above the first flight. A 2D grid
// would mistake the upper landing for the pavement below it.
function stairs(z) {
  const origin = z < 24 ? -48 : 96
  return [[-32.14, .12, 10.3], [-32.14, 6.525, -1.7], [-30.264, 6.525, -1.7],
    [-30.264, 12.93, 10.09], [-28.2, 12.93, 10.09], [-28.2,12.93,0]]
    .map(([x,y,d]) => ({x,y,z:origin+d,stairs:true}))
}

function levelAt(p,city) {
  if (p.y > city.roofY-.5) return 'roof'
  if (p.y > .42 && p.x > -33.1 && p.x < -26.8 && Math.abs(p.z-(p.z<24?-48:96)) < 12) return 'platform'
  return 'street'
}

export function walkingRoute(city, player, goal) {
  const path = []
  let level = levelAt(player,city), from = player
  if (level === 'platform') {
    const flight = stairs(player.z)
    const step = player.y > 12.82 ? player.x > -29.5 ? 4 : 3 :
      player.y < 6.4 ? 0 : player.y > 6.65 || player.x > -31.2 ? 2 : 1
    if (goal.level === 'platform') return flight.slice(step+1)
    path.push(...flight.slice(0,step+1).reverse())
    from = flight[0]
    level = 'street'
  }
  if ((level === 'roof') !== (goal.level === 'roof')) {
    const roof = level === 'roof'
    const upper = {x:0,z:12.35}, lower = {x:0,z:17.65}
    path.push(...streets(city,from,roof ? upper : lower,roof),{x:0,z:14.94,lift:true})
    if (!roof && distance(goal,path.at(-1)) < .5) return path
    from = roof ? lower : upper
    path.push(from)
  }
  if (goal.level === 'platform') {
    const [entry,...steps] = stairs(goal.z)
    path.push(...streets(city,from,entry,false),...steps)
  } else path.push(...streets(city,from,goal,goal.level === 'roof'))
  return path
}

// Keep the bearing relative to the view, even while looking out of a side window.
export function wayfinding({hud,camera,people,city,arrival}){
  const dial=document.createElement('div')
  dial.className='needle'
  dial.hidden=true
  dial.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14.5" fill="none" stroke="currentColor" stroke-opacity=".54"/><path fill="currentColor" d="M16 3.5 22 23 16 19 10 23Z"/><path fill="currentColor" opacity=".62" d="M16 21 18 23 16 28 14 23Z"/></svg><span></span><small></small>'
  hud.append(dial)
  const [needle,label,range]=dial.children
  let mark=null, first=arrival, landed=false
  const state=people.state
  function clear(){mark=null;first=false;landed=false;dial.hidden=true}
  function plan(){
    const p=people.hero.position
    mark.start={x:p.x,z:p.z}
    mark.level=levelAt(p,city)
    mark.steps=walkingRoute(city,p,mark.goal)
  }
  function pin(id,title){
    const remove=mark?.id===id
    clear()
    const entry=byId.get(id)
    if(remove||(!entry&&!doorstep[id]))return
    const goal=entry?.entrance || {x:doorstep[id][0],z:doorstep[id][1],level:'street'}
    mark={id,title:title||entry?.title,goal}
    plan()
  }
  function path(){
    if(!mark)return []
    // A car or train may have carried the player well off the walking route.
    if(distance(mark.start,people.hero.position)>4 || levelAt(people.hero.position,city)!==mark.level)plan()
    return mark.steps
  }
  function advance(p){
    const level=levelAt(p,city)
    if(level!==mark.level){
      // Keep the route previewed on the map after a lift ride. A fresh
      // search from inside the car can pick a different street on exit.
      const lift=mark.steps.findIndex(a=>a.lift)
      if(lift>=0 && lift+1<mark.steps.length && distance(mark.steps[lift],p)<3 &&
          (level==='roof')===(mark.goal.level==='roof')){
        mark.start=mark.steps[lift]
        mark.steps.splice(0,lift+1)
        mark.level=level
      }else if(mark.steps[0].stairs && distance(mark.start,p)<3){
        mark.level=level
      }else plan()
    }
    const {steps,goal}=mark
    const onPlatform=level==='platform' && p.y>12.8 && p.x>-29.5
    const radius=level==='roof'?1.35:state.driving?6:3.1
    if(level===goal.level && (level==='platform' ? onPlatform : distance(p,goal)<radius)) {
      clear()
      return null
    }
    // Preserve the original destination bearing behind the wheel. Pedestrian
    // turns may involve narrow doors and passages that no car can enter.
    if(state.driving)return goal.level==='roof' ? {x:0,z:17.65,lift:true} : goal
    while(steps.length>1){
      const a=steps[0]
      if(a.lift)break
      const gap=distance(a,p)
      if(gap>(a.stairs ? .67 : 1.05))break
      // Hold the bearing on a tight corner until the next stride clears it.
      if(gap>.24&&!a.stairs&&city.canWalk){
        const b=steps[1], t=Math.min(1,1.15/(distance(p,b)||1))
        if(!city.canWalk(p.x+(b.x-p.x)*t,p.y,p.z+(b.z-p.z)*t,.32))break
      }
      mark.start=steps.shift()
    }
    const target=steps[0]
    if(target.lift && distance(target,p)<1.7)return null
    if(!target.stairs&&!target.lift&&distance(mark.start,p)>8){
      const dx=target.x-mark.start.x,dz=target.z-mark.start.z
      const t=Math.max(0,Math.min(1,((p.x-mark.start.x)*dx+(p.z-mark.start.z)*dz)/(dx*dx+dz*dz||1)))
      const drift=Math.hypot(p.x-mark.start.x-t*dx,p.z-mark.start.z-t*dz)
      if(drift>6)plan()
    }
    return mark.steps[0]
  }
  function tick(){
    const {x,y,z}=people.hero.position
    const roof=y>city.roofY-.5
    if(state.touring)first=false
    if(!roof && y<1 && first){first=false;landed=state.place==='lift'}
    if(landed && (roof||z>20||Math.abs(x)>3))landed=false
    const excluded=state.riding||state.flying||state.boating||state.dancing||state.touring||state.elevated||state.tramRide||state.midnightView||state.aiming||state.airborne||state.performing||state.transfer||state.outcome||state.onWheel
    if(excluded || !(mark||first||landed) || (first && Math.hypot(x+1.29,z+5.08)<.3)){dial.hidden=true;return}
    let tx,tz,title,remaining=0
    if(mark){
      const point=advance(people.hero.position)
      if(!point){dial.hidden=true;return}
      tx=point.x;tz=point.z
      const viaLift=(mark.level==='roof')!==(mark.goal.level==='roof')
      title=point.stairs?'Station stairs':viaLift?'Glass lift':mark.title
      if(!state.driving && !point.stairs){
        for(let i=1;i<mark.steps.length;i++){
          const prev=mark.steps[i-1],next=mark.steps[i]
          if(prev.lift)break
          remaining+=distance(prev,next)
        }
      }
    }else if(roof){
      if(first&&!mark&& (x>12.4||z< -9||x< -9)){first=false;dial.hidden=true;return}
      if(x>34 && (z>10||z< -11)){tx=z>10?49.7:55.4;tz=-6;title='Meridian garden'}
      else if(x>12){tx=10;tz=-6;title='Sky bridge'}
      else {tx=0;tz=14.9;title='Glass lift'}
    }else if(landed||state.place==='lift'){
      tx=0;tz=21;title='Star Avenue'
    }else {dial.hidden=true;return}
    const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz)
    if(!mark && d<2.6 && roof){dial.hidden=true;return}
    if(!mark && !roof && !landed && state.place!=='lift' && d<(state.driving?6:3.5)){
      clear()
      return
    }
    const m=camera.matrixWorld.elements
    const angle=Math.atan2(dx*m[0]+dz*m[2],-dx*m[8]-dz*m[10])
    const text=Math.round(d+remaining)+' m'
    if(label.textContent!==title)label.textContent=title
    if(range.textContent!==text)range.textContent=text
    needle.style.transform='rotate('+angle.toFixed(3)+'rad)'
    dial.hidden=false
  }
  return {pin,tick,clear,path,get selected(){return mark?.id}}
}
