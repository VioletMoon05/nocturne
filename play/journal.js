import './journal.css'
import { padGlyph } from './pad.js'

// The programme refers to existing map entries. Only the encore goes straight
// to a performance. The other tickets remain invitations even after stamping.
const programme = [
  {
    id:'piano', place:'The Opal Room', title:'Call & response',
    task:'Sit in at the grand piano. Play four notes, then pause for the saxophone to answer.',
    memory:'Four notes at the grand piano. A breath of silence, then the tenor answered from the terrace.',
    keys:[['Enter','left','Sit in'], ['A S D F','dpad','Play notes']],
    touch:'Tap Sit in, then play the keys on the piano.'
  },
  {
    id:'ballroom', place:'The ballroom', title:'The midnight turn',
    task:'Ask for a turn during the foxtrot. Stay on the floor until the pair finish all eight beats.',
    memory:'One turn, eight beats. For a moment the lights of the city spun round the dance floor.',
    keys:[['E','left','Queue turn'], ['C','top','Leave']],
    touch:'Tap Turn during the dance and wait for the figure to finish.'
  },
  {
    id:'tram', place:'Line 24', title:'Ring the bell',
    task:'Ride the tram for 24 metres. While the car is moving, ring for the next stop.',
    memory:'A single bell over the clatter of the rails. The lights of Star Avenue slid past the carriage window.',
    keys:[['E','left','Request stop'], ['C','top','Change view']],
    touch:'Once the tram starts moving, tap Request.',
    metres:24
  },
  {
    id:'roadster', place:'Star Avenue', title:'A night drive',
    task:'Drive any car for 96 metres. In the parked Opal, steer left to pull away from the kerb.',
    memory:'Two blocks of wet asphalt and neon, with the lights of Star Avenue sliding over the bonnet.',
    keys:[['E','left','Get in'], ['W A S D','rt','Drive']],
    touch:'Tap Drive by a parked car. Push the stick forward to move.',
    metres:96
  },
  {
    id:'boat', place:'The Vesper', title:'Out on the river',
    task:'Take the helm of the Vesper and steer the launch for 72 metres under your own power.',
    memory:'The wheel came alive under your hands. A trail of silver ran all the way back to Rivergate.',
    keys:[['W A S D','rt','Take control'], ['E','left','Return']],
    touch:'Push the stick forward to take the helm. Tap Return to go back.',
    metres:72
  },
  {
    id:'pier', place:'The Empress', title:'Above the pier',
    task:'Call a carriage at the Empress gate. Ride the wheel to its highest point above the pier.',
    memory:'At the top of the Empress, the carriage hung still and the whole city fit in a single window.',
    keys:[['E','left','Board'], ['C','top','Change view']],
    touch:'Tap Ride the Empress at the gate. Tap Speed up for a quicker ride.'
  }
]
const encore = {id:'midnight', place:'The observatory', title:'Twelve on the Meridian'}
const bookKey = 'nocturne.souvenirs.v1'
const number = i => String(i).padStart(2,'0')
const pad = id => `<span class="jn-pad">${padGlyph(id)}</span>`
const key = (name,id) => `<kbd>${name}</kbd>${pad(id)}`
const diamond = '<span class="jn-lozenge" aria-hidden="true"></span>'

function readBook() {
  try {
    const ids = JSON.parse(localStorage.getItem(bookKey))
    if(Array.isArray(ids)) return new Set(ids.filter(id => programme.some(entry => entry.id===id)))
  } catch { /* A private tab can still keep a book for this visit. */ }
  return new Set()
}

function controls(entry) {
  if(!entry.keys)return ''
  return `<div class="jn-controls">
    ${entry.keys.map(([name,id,label])=>`<span>${key(name,id)}${label}</span>`).join('')}
    <small>${entry.touch}</small>
  </div>`
}

export function createJournal({root,hud,people,city,jam,midnight,prefs,close,sfx,map,travel,restriction=()=>''}) {
  const state = people.state
  // The river and wheel can be switched off in the legacy test scenes.
  const entries = programme.filter(item =>
    (item.id!=='boat' || state.boat) && (item.id!=='pier' || city.wheel))
  const tickets = [...entries,encore]
  const stops = new Map(entries.map(item=>[item.id,item]))
  const total = entries.length
  const book = readBook()
  const souvenirs = () => [...book].filter(id=>stops.has(id))
  let count = souvenirs().length
  const next = () => tickets.findIndex(entry => !book.has(entry.id))
  const metres = {roadster:0,boat:0,tram:0}
  let selected = next(), lastCount = count
  let toastLeft = 0, finale = false, edition = null, waiting = 0

  root.hidden = true
  root.setAttribute('aria-label','A Night Out · Souvenir programme')
  root.innerHTML = `
    <div class="jn-wrap">
      <div class="jn-bar">
        <button type="button" data-jn="back">${key('Esc','right')}Back</button>
        <span class="jn-bar-name">Nocturne ${diamond} Journal</span>
        <span class="jn-browse">${key('↑ ↓','dpad')}Browse</span>
      </div>
      <div class="jn-book">
        <div class="jn-cover">
          <div class="jn-heading">
            <div class="jn-rule">Souvenir programme</div>
            <h2>A Night Out</h2>
            <p></p>
          </div>
          <div class="jn-index" role="tablist" aria-label="Evening programme" aria-orientation="vertical">
            ${tickets.map((item,i)=>`<button type="button" role="tab" aria-controls="jn-ticket" id="jn-tab-${i}" data-ticket="${i}">
              <span class="jn-number">${i===total?diamond:number(i+1)}</span>
              <span>${i===total?'Midnight':item.place}</span>
              <span class="jn-punch"></span>
            </button>`).join('')}
          </div>
        </div>
        <div id="jn-ticket" role="tabpanel"></div>
      </div>
    </div>`
  const panel = root.querySelector('#jn-ticket')
  const tabs = [...root.querySelectorAll('[data-ticket]')]
  const heading = root.querySelector('.jn-heading p')
  const toast = document.createElement('div')
  toast.className = 'jn-toast'
  toast.setAttribute('role','status')
  toast.hidden = true
  const credit = document.createElement('div')
  credit.className = 'jn-credit'
  credit.hidden = true
  hud.append(toast,credit)

  function readTicket(focus=false) {
    const entry = tickets[selected]
    const ending = selected===total
    const complete = count===total
    const blocked = ending && complete && restriction(people.state)
    const order = souvenirs().indexOf(entry.id)+1
    const distance = Math.floor(metres[entry.id])
    const caption = ending ?
      complete ? 'Your invitation' : 'Finale' :
      order ? 'Souvenir '+number(order) : 'Admit one'
    const text = ending ?
      complete ? 'Wind the clock at the observatory. Tonight’s fireworks open with a credit just for you.' :
        `Collect ${total-count} more ${total-count===1?'stamp':'stamps'} for a special showing of the midnight fireworks, starring you.` :
      order ? entry.memory : entry.task
    const action = ending ?
      complete ? 'Strike midnight' : 'Find next stop' :
      'Find on map'
    heading.textContent = complete ? 'Every stamp collected' : 'Collect the stamps in any order'
    for(const [i,tab] of tabs.entries()) {
      const item = tickets[i], stamped = book.has(item.id)
      tab.tabIndex = i===selected ? 0 : -1
      tab.setAttribute('aria-selected', String(i===selected))
      tab.setAttribute('aria-label', i===total ?
        'Midnight, '+count+' of '+total+' stamps' : item.place+(stamped?', stamped':''))
      tab.classList.toggle('jn-inked',stamped)
      tab.querySelector('.jn-punch').textContent = i===total ? count+' / '+total : ''
    }
    panel.setAttribute('aria-labelledby','jn-tab-'+selected)
    panel.innerHTML = `
      <div class="jn-serial"><span>${caption}</span><span>${ending?'XII':'Nº '+number(selected+1)}</span></div>
      <div class="jn-art">
        ${illustration(entry.id)}
        ${order?seal(order):''}
      </div>
      <div class="jn-copy" aria-live="polite" aria-atomic="true">
        <div class="jn-rule">${entry.place}</div>
        <h3>${entry.title}</h3>
        <p>${text}</p>
        ${!ending&&!order ? controls(entry) : ''}
        ${!order&&distance>0 ? `<div class="jn-distance">${Math.min(distance,entry.metres)} / ${entry.metres} m</div>` : ''}
      </div>
      <button type="button" class="jn-go" data-jn="accept" ${blocked?'disabled':''}>${key('Enter','bottom')}${action}</button>`
    if(blocked) {
      const message=panel.querySelector('.jn-copy p')
      message.className='jn-reason'
      message.textContent=blocked
    }
    if(focus)tabs[selected].focus({preventScroll:true})
  }
  function choose(index,focus=true) {
    const i = (index+tickets.length)%tickets.length
    if(selected!==i) {
      selected=i
      sfx('move')
      readTicket(focus)
    }
  }
  function command(action) {
    if(action==='back') { close(); return }
    if(action==='prev'||action==='up'||action==='left') choose(selected-1)
    if(action==='next'||action==='down'||action==='right') choose(selected+1)
    if(action!=='accept'&&action!=='mark')return
    if(selected===total && count===total && action==='accept') {
      if(restriction(people.state)) {sfx('back');readTicket(true);return}
      sfx('pick')
      finale = true
      edition = midnight.edition+1
      waiting = 3
      credit.hidden = true
      travel('midnight')
    } else {
      sfx('pick')
      map(tickets[selected===total?next():selected].id)
    }
  }
  root.addEventListener('click',event=>{
    const button = event.target.closest('button')
    if(!button)return
    if(button.dataset.ticket!=null)choose(+button.dataset.ticket,false)
    else command(button.dataset.jn)
  })

  function stamp(id) {
    if(book.has(id))return
    const item = stops.get(id)
    if(!item)return
    book.add(id)
    count++
    try { localStorage.setItem(bookKey,JSON.stringify([...book])) } catch {}
    sfx('stamp')
    toastLeft = count===total ? 5.5 : 3.6
    toast.classList.toggle('jn-still',!!prefs.motion)
    toast.style.opacity = '1'
    toast.innerHTML = `${diamond}<div><small>Stamped · ${count} / ${total}</small>
      <strong>${count===total?'Midnight invitation ready':item.place}</strong></div>${key('J','dleft')}`
    toast.hidden = false
  }

  // Only a performance launched with the invitation gets the credits.
  // Follow the actual show clock so an interruption, restart or pause is safe.
  function credits(dt) {
    // Allow for a delayed arrival but never credit an earlier performance.
    if(waiting>0 && midnight.edition<edition) {
      waiting-=dt
      return
    }
    waiting=0
    if(!state.midnightView || !midnight.active || edition!==midnight.edition) {
      finale=false
      credit.hidden=true
      return
    }
    const t=midnight.time, left=midnight.duration-t
    const intro=t<12
    const alpha=intro ? Math.min(t-3.7,10.2-t) : Math.min(6.7-left,left-.2)
    if(alpha<=0){credit.hidden=true;return}
    if(credit.hidden || credit.dataset.part!==String(intro)) {
      const route=souvenirs()
      const place = id => stops.get(id).place.replace(/^The /,'the ')
      credit.dataset.part=String(intro)
      credit.innerHTML = intro ?
        '<small>Nocturne presents</small><strong>A Night Out</strong><small>Starring you</small>' :
        `<small>From ${place(route[0])}</small><strong>to ${place(route.at(-1))}</strong><small>One night in Nocturne</small>`
      credit.hidden=false
    }
    credit.style.opacity = prefs.motion ? '1' : String(Math.min(1,alpha))
  }

  let vehicle='', x=0, z=0, engaged=false
  let queued=0, turnTime=0
  let strikes=0, replies=0
  function tick(dt) {
    if(toastLeft>0) {
      toastLeft-=dt
      if(toastLeft<=0)toast.hidden=true
      else toast.style.opacity = prefs.motion ? '1' : String(Math.min(1,toastLeft*2.5))
    }
    if(finale)credits(dt)
    if(count===total || dt<=0)return
    const s=state, p=people.hero.position
    if(s.touring || s.outcome) {
      vehicle=''
      queued=strikes=replies=0
      return
    }
    // A song playing in the club, a chord held down, and a prior sax reply
    // cannot supply new strikes. Require a reply after the fourth attack.
    if(s.performing && jam.active && !book.has('piano')) {
      const session=jam.report()
      if(session.strikes===strikes && strikes>=4 && session.responses>replies)stamp('piano')
      strikes=session.strikes
      replies=session.responses
    } else strikes=replies=0
    // The couple also turn on their own. Remember only the figure the player
    // called and wait for the dancers to reach the following phrase.
    if(s.dancing && !book.has('ballroom')) {
      if(s.turnQueued){queued=s.turnBeat;turnTime=s.danceTime}
      else if(queued) {
        if(s.danceTime<=turnTime)queued=0
        else if(s.turnBeat>queued){stamp('ballroom');queued=0}
      }
    } else queued=0
    if(s.onWheel && s.wheelPhase==='ride' && p.y>=68)stamp('pier')

    // Odometers measure horizontal travel of the actual occupied vehicle.
    // Changing scenes, getting in, spinning the tyres and the guided cruise
    // don't contribute. A request belongs to a single tram ride.
    const mode=s.tramRide?'tram':
      s.driving&&!s.transfer?'roadster':
      s.boating&&!s.boat.automatic&&!s.boat.boarding&&!s.boat.returning?'boat':''
    if(mode!==vehicle) {
      vehicle=mode
      engaged=false
      metres.tram=0
      x=p.x; z=p.z
    }
    if(!mode || book.has(mode))return
    if(mode==='tram'||Math.abs(people.controls.z)>.05)engaged=true
    const d=Math.hypot(p.x-x,p.z-z)
    x=p.x; z=p.z
    if(engaged && s.speed>.05 && d<(s.speed+4)*Math.min(dt,.1))metres[mode]+=d
    if(mode==='tram'&&!s.stopRequested)return
    if(metres[mode]>=stops.get(mode)?.metres)stamp(mode)
  }
  return {
    show(){
      // The programme now displays the stamp. Retire its HUD notice before
      // resuming, especially when going straight into the midnight credits.
      toastLeft=0
      toast.hidden=true
      if(count!==lastCount)selected=next()
      lastCount=count
      root.classList.toggle('jn-still',!!prefs.motion)
      root.hidden=false
      readTicket()
    },
    hide(){root.hidden=true},
    command,tick,
    get count(){return count},
    get total(){return total},
    get nextTitle(){return tickets[next()].title}
  }
}


// A small set of hand-cut theatre prints. The plate for the skyline and
// the brass registration lines stay fixed as the foreground block changes.
const ink = '#0c2131', gold = '#efbe6f', paper = '#ffedbd'
const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('')
const rays = (n,x,y,draw) => repeat(n,i=>
  `<g transform="translate(${x} ${y}) rotate(${360*i/n})">${draw(i)}</g>`)
function seal(n) {
  return `<svg class="jn-seal" viewBox="0 0 110 110" aria-hidden="true" style="color:#a73326">
    <circle cx="55" cy="55" r="52" fill="#f7e9c7" stroke="none"/>
    <g fill="none" stroke="currentColor">
      <circle cx="55" cy="55" r="49" stroke-width="2.5"/>
      <circle cx="55" cy="55" r="45" stroke-dasharray="1.2 1.7"/>
      <circle cx="55" cy="55" r="31"/>
      <path id="jn-seal-top" d="M19 55a36 36 0 0 1 72 0" stroke="none"/>
      <path id="jn-seal-foot" d="M13 55a42 42 0 0 0 84 0" stroke="none"/>
    </g>
    <g fill="currentColor" stroke="none" font-family="Josefin,sans-serif" font-weight="650" font-size="10" letter-spacing="2" text-anchor="middle">
      <text><textPath href="#jn-seal-top" startOffset="50%">NOCTURNE</textPath></text>
      <text><textPath href="#jn-seal-foot" startOffset="50%">STAMPED</textPath></text>
      <text x="56" y="65" font-family="Cormorant,serif" font-size="36" letter-spacing="-1">${number(n)}</text>
      <path d="M17 50l3 5-3 5-3-5zm76 0 3 5-3 5-3-5zM40 35l15-3 15 3zM40 75h30l-15 3z"/>
    </g></svg>`
}
function skyline() {
  const buildings = [
    [6,52,31],[32,78,31],[57,31,25],[81,61,18],[97,76,30],[119,95,27],
    [143,79,16],[154,102,33],[182,91,27],[206,108,43],[246,97,31],
    [274,67,18],[290,91,29],[317,75,24],[341,44,26],[363,78,32],[392,28,23],[411,63,23]
  ]
  return buildings.map(([x,y,w],i)=>`<g transform="translate(${x} ${y})">
    <path fill="${i%2?ink:'#19354b'}" d="M0 ${129-y}V9h4V4h3V0h${w-14}v4h3v5h4v${120-y}Z"/>
    <path fill="url(#jn-lights)" d="M3 13h${w-6}v${112-y}H3Z"/>
    <path stroke="${gold}" opacity=".85" d="M5 8V5h${w-10}v3M2 11h${w-4}"/>
    ${y<50?`<path stroke="${gold}" d="M${w/2} 5V-10m-4 15V-2m8 7V-2"/>`:''}
  </g>`).join('')
}
function illustration(id) {
  const [sky,haze,accent] = {
    piano:['#18233e','#b75f58','#a83433'],ballroom:['#462039','#d87455','#ae282e'],
    tram:['#0e3443','#44887d','#a23526'],roadster:['#122f44','#907197','#19786b'],
    boat:['#133250','#47899a','#904231'],pier:['#302242','#b86155','#a5392a'],
    midnight:['#0d1d39','#644260','#a4392e']
  }[id]
  const edge = 'M18 2h404v7h9v9h7v148h-7v9h-9v7H18v-7H9v-9H2V18h7V9h9Z'
  return `<svg class="jn-scene" viewBox="0 0 440 184" aria-hidden="true">
    <defs>
      <linearGradient id="jn-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".87" stop-color="${haze}"/><stop offset="1" stop-color="${gold}"/></linearGradient>
      <linearGradient id="jn-sun" x2="0" y2="1"><stop stop-color="${paper}"/><stop offset="1" stop-color="#e89149"/></linearGradient>
      <pattern id="jn-lights" width="15" height="22" patternUnits="userSpaceOnUse">
        <path stroke="${gold}" stroke-width="1.6" d="M2 0v3m5-3v3m5-3v3M2 11v3m5-3v3M2 16v3m10-3v3"/>
        <path stroke="${paper}" opacity=".6" d="M7 5v3m5-3v3M2 21h12"/>
      </pattern>
      <clipPath id="jn-plate"><path d="${edge}"/></clipPath>
    </defs>
    <g clip-path="url(#jn-plate)">
      <rect width="440" height="145" fill="url(#jn-sky)"/>
      <g fill="${paper}" opacity=".094">${rays(34,220,97,()=>'<path d="M0 0l7-259h17Z"/>')}</g>
      ${[[112,28],[83,18],[33,34],[318,38],[290,16],[384,62],[136,47],[373,23]].map(([x,y])=>
        `<path transform="translate(${x} ${y})" fill="${paper}" d="M0-5 1-1 4 0 1 1 0 5-1 1-4 0-1-1Z"/>`).join('')}
      <circle cx="220" cy="92" r="71" fill="none" stroke="${gold}" stroke-width=".9"/>
      <circle cx="220" cy="92" r="67" fill="url(#jn-sun)"/>
      ${skyline()}
      <path fill="${ink}" d="M0 126h440v58H0z"/>
      <path stroke="${gold}" opacity=".9" d="M0 128h440m-440 4h440M0 167h440"/>
      <path stroke="${paper}" opacity=".5" d="M12 139h48m-9 6h40m-69 9h76m-3-15h48m188 3h68m-44 14h53m-88 7h42m27-11h39"/>
      <g fill="${ink}" color="${accent}">${subject(id)}</g>
    </g>
    <path d="${edge}" stroke="${ink}" stroke-width="2" fill="none"/>
    <path d="${edge}" transform="translate(4 4) scale(.982 .957)" stroke="${gold}" stroke-width="1" fill="none"/>
  </svg>`
}
function subject(id) {

  if(id==='piano')return `<g stroke="${gold}" stroke-width="1.5">
    <path d="M103 144h220m-195 5h183m-154 6h73m-116 4h42M62 118H96m-19-4h18m228 0h70m-70 4h42"/>
    <path d="M123 85h17l-9 49-4 5-4-5zm146 7h17l-5 41-5 6-4-6zm-67-10h9l-3 42h-4z"/>
    <path d="M119 72l149-40 7 2v5L124 79Z"/>
    <path d="M253 43l-34 35" stroke-width="4"/>
    <path d="M113 69h164v12h21v17H148q-16 0-23-12h-12Z"/>
    <path fill="currentColor" d="M117 73h155v6H118z"/>
    <path d="M123 82h152m-143 5h117m-113 5h105M89 133h28m-14 4h15"/>
    <path fill="${paper}" d="M260 82h38v6h-38z"/>
    <path stroke="${ink}" stroke-width="2.5" d="M264 82v4m5-4v4m8-4v4m5-4v4m5-4v4m8-4v4"/>
    <path d="M244 108h-16v-9m6 9v17m8-17v17l3 2h-7"/>
    <path d="M301 107q0-5 5-5h29q5 0 5 5v7h-39zm4 7h6l-5 22h-3zm24 0h6l2 22h-3Z"/>
    <path d="M299 137h48m-41-29h28M114 27v19c-9-3-15 5-10 8s11-2 11-5V30l13-3v13c-8-1-11 6-7 8s9-1 9-5V22Z" fill="${gold}"/>
    <path d="M317 38v15c-8-2-13 5-9 7s11-1 11-5V44q5 0 7 5-1-7-9-11" fill="${gold}"/>
  </g>`
  if(id==='ballroom')return `<g stroke="${gold}" stroke-width=".8">
    <path d="M129 158h177m-193 4h212m-154-7h56"/>
    <path d="M189 30q7-9 19-3l4 6-1 3 3 5-3 1-1 5-7-1 1 5 13 13 15 33-19 2 1 20-29 34-17 1 2-3 9-4 15-33-10-21-12 5 11-31-7-14 15-6 3-5Z"/>
    <path d="M206 84l15 15 5 12 35 34 9 3 1 4-16 1-47-33-14-25Z"/>
    <path fill="${paper}" d="M203 48l-2 16 14 14-5-19zm-1 5-12 5-9-8 5-3 6 4Z"/>
    <path d="M223 36q8-7 16-2 13 5 7 18-2 5-13 5l-5 5-8-6 3-5-5-5 2-2-3-2Z"/>
    <path d="M225 50l-10 6-16-4-17-12-12 1-8 3 4 3 10-2 20 14 25 9 14-10Z"/>
    <path d="M229 57q10-4 18 2l15-11 5-8 3-3 4 2-3 12-20 20-15 5Z"/>
    <path fill="currentColor" d="M219 59q8 4 15-5l9 9-6 17q-2 10 11 20 18 11 24 29 6 10 33 8-19 16-54 12l-17-10-14 9-8-3-13 5 8-19 15-35q3-8-1-17l-8-14Z"/>
    <path d="M203 56l8 6 14 9 14 1-2 5-20-1-15-9-8-6Z"/>
    <path fill="none" d="M231 81q-3 38-17 57m21-51q2 32 27 52m-19-37q18 36 47 37m-59-44q2 30 12 39M242 42q-16 1-20-6m13 9 4 7"/>
    <path d="M157 42q14-3 22 4l13 16-4 9-17-19-13-4Z"/>
    <path fill="${paper}" d="M159 44h7l3 4-7 1Z"/>
    <path fill="none" d="M157 54q-42-6-36 15 3 9 41 20m108-29q67-14 45 16-8 12-53 16m6-25q40-9 41 0m-161-7q-31-1 4 18"/>
  </g>`
  if(id==='tram')return `<g stroke="${gold}" stroke-width="1.3">
    <path fill="none" d="M5 23h429M8 28h425M93 23l90 32h8L105 23m55 123H7m427 0H291m38 8h107m-430 0h128"/>
    <path d="M108 65q0-9 16-10h14l5-8h100l6 8h54q21 2 21 13h-6l-3 64h-13v8H114l-4-71z"/>
    <path fill="currentColor" d="M112 68h205v62H113z"/>
    <path d="M119 71h126v29H119zm139 1h53v30h-53zM112 64h211m-211 42h205"/>
    ${repeat(8,i=>`<path fill="${paper}" d="M${123+i*15.5} 74h10v22h-10Z"/>`)}
    <path fill="${paper}" d="M262 75h21v23h-21zm25 0h20v23h-20Z"/>
    <path d="M119 110h126v13H119zm136-53h54v12h-54z"/>
    <path fill="none" stroke="${paper}" stroke-width="1.8" d="M275 61q4-5 6-1 2 2-5 6h6m6-7-4 5h7m-2-6v9"/>
    <circle cx="284" cy="116" r="10"/>
    <circle cx="284" cy="116" r="6" fill="${paper}"/>
    <path d="M267 132h37l7 10h-51zM123 117h119M192 49v6"/>
    <path d="M303 112l131-39v50l-131-4Z" fill="${paper}" opacity=".18" stroke="none"/>
    ${[138,154,207,223].map(x=>`<circle cx="${x}" cy="137" r="7"/>`).join('')}
    <path d="M83 148h277m-280 9h272m-229 5h144"/>
  </g>`
  if(id==='roadster')return `<g stroke="${gold}" stroke-width="1.6">
    <path d="M79 146h290m-248 6h171m-111 4h166m-266 5h73m-74-64h40m-64 4h74"/>
    <path d="M224 91l-19-36 12-3 18 37M140 88q2-26 19-22l12 23 21-2 9-15 8 2-10 19z"/>
    <path fill="currentColor" d="M89 120q4-26 39-34l19-4 26 6h34l12-11 101 7 9 15 25 7 2 21H87Z"/>
    <path d="M107 96q36-23 57 7l15 16h64q11-19 32-21h41q31-3 48 19h-14q-17-16-46-11l-43 9-15 14h-79l-17-19q-10-9-29-4l-25 16H77Z"/>
    <path fill="none" d="M173 94l9 20h28l9-28m6-4 85 6m-59 0h44m-111 11h10"/>
    ${repeat(9,i=>`<path d="M${243+i*5} 89l-3 10"/>`)}
    ${[132,302].map(x=>`<circle cx="${x}" cy="122" r="23"/><circle cx="${x}" cy="122" r="17" stroke="${paper}" stroke-width="4"/>
      ${rays(12,x,122,()=>'<path d="M0 5v9"/>')}<circle cx="${x}" cy="122" r="5" fill="${gold}"/>`).join('')}
    <path d="M317 81v24l11 3V88Z"/>
    <path d="M333 91l100-21v52l-97-21z" fill="${paper}" opacity=".25" stroke="none"/>
    <circle cx="332" cy="96" r="6" fill="${paper}"/>
    <path d="M75 122h28m224 3h40" stroke-width="4"/>
  </g>`
  if(id==='boat')return `<g stroke="${gold}" stroke-width="1.4">
    <path fill="none" d="M85 137h250m-206 7h172m-134 7h64m-34 6h45m-173-7h36m214-11h54M83 86V39l-15 7 15 5"/>
    <path d="M96 101l12-4 69-6 12-22 38-2 26 21 55-4 56-12-29 44-45 14H105l-27-25z"/>
    <path fill="currentColor" d="M84 109l142-5 76-9 54-14-22 31-48 12H104Z"/>
    <path fill="${paper}" d="M185 90l9-17h15v15zm29-2V73h11l17 13Z"/>
    <path d="M184 65h46l5 4h-57zM98 103l141-5 56-6 59-15m-50 6V70l47-9v13m-23-9v14m-171 9v9h-48l-2-11h22l4 5h13Z"/>
    ${repeat(4,i=>`<ellipse cx="${212+i*24}" cy="${113-i*2}" rx="6" ry="3"/>`)}
    <path d="M18 111q63 0 94 12t97 7l-87 8H17m303-13q31-13 73 0m-63 6h75m-70 19h30m-256 10h49m-31-46H85l-65-10" fill="none" stroke="${paper}"/>
    <path fill="${gold}" d="M76 45h9v15h-9zm225 25h5v6h-5z"/>
  </g>`
  if(id==='pier')return `<g stroke="${gold}" stroke-width="1.35">
    <circle cx="220" cy="87" r="69" stroke="${ink}" stroke-width="7" fill="none"/>
    <circle cx="220" cy="87" r="71" fill="none"/>
    <circle cx="220" cy="87" r="67" fill="none"/>
    <circle cx="220" cy="87" r="54" fill="none" stroke="${ink}"/>
    ${rays(28,220,87,()=>`<path fill="none" stroke="${ink}" stroke-width="1.7" d="M0 69V0L15 67"/>`)}
    <path d="M174 166l42-83h8l42 83h-11l-35-72-35 72Z"/>
    ${repeat(28,i=>{
      const a=i*2*Math.PI/28
      const x=220+Math.cos(a)*69,y=87+Math.sin(a)*69
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">
        <path d="M-5 3Q0-3 5 3L4 11H-4Z" fill="currentColor"/>
        <path stroke="${paper}" stroke-width="2.8" d="M-3 5h6"/>
      </g>`
    })}
    <circle cx="220" cy="87" r="10"/>
    <circle cx="220" cy="87" r="4" fill="${gold}"/>
    <path d="M94 167h252m-73-11v-9h33v9h17v9h-50Zm-138 4v-26l-9-12h24l-10 12v26Z"/>
  </g>`
  if(id==='midnight')return clockPlate()
  return ''
}
function clockPlate() {
  return `${[92,338].map(x=>rays(18,x,54,i=>
    `<path stroke="${paper}" stroke-width="1.3" d="M0 6v${i%2?18:28}m0 3v3"/>`)).join('')}
    <circle cx="220" cy="91" r="63" stroke="${ink}" stroke-width="3"/>
    <circle cx="220" cy="91" r="59" stroke="${gold}" stroke-width="2"/>
    <circle cx="220" cy="91" r="39" stroke="${gold}"/>
    ${rays(60,220,91,i=>`<path stroke="${i%5?gold:paper}" stroke-width="${i%5?1:4}" d="M0-54v${i%5?5:11}"/>`)}
    <path fill="${paper}" d="M220 40l3 50-3 18-3-18Z"/>
    <circle cx="220" cy="91" r="5" fill="${gold}"/>
    <path stroke="${gold}" d="M82 150h83l13 10h84l13-10h83m-219 13h163"/>`
}
