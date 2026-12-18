import { byId, directory, placeIcon } from './places.js'
import { padGlyph } from './pad.js'
import './map.css'

const plate = new URL('./atlas.svg', import.meta.url).href
const width = 508, height = 412, middle = 34
const bound = (x,lo,hi) => Math.max(lo,Math.min(hi,x))
const wrap = (i,n) => (i+n)%n
const symbol = path => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`
const hint = (key,pad) => `<kbd class="guide-key">${key}</kbd><span class="guide-pad">${padGlyph(pad)}</span>`
const prev = symbol('M15 5 8 12l7 7'), next = symbol('m9 5 7 7-7 7')
const down = symbol('m6 9 6 6 6-6')
const arrow = symbol('M12 2 21 22 12 18 3 22Z')
const diamond = symbol('M12 2 20 12 12 22 4 12ZM12 9l2 3-2 3-2-3Z')
// Clear the clock and the hotel nameplate. The fish market already has
// a strip of open quay on the illustrated plan.
const offsetsOnPlate = {
  terminal:[-1.2,-1.21], hotel:[-1.07,-1.25], bridgewalk:[.08,-.92], nightmarket:[0,0]
}

export function restriction(s) {
  if (s.outcome) return 'Wait until you recover to travel.'
  if (s.wanted || s.police) return 'Lose the police to travel.'
  if (s.riding) return 'Wait for the lift to stop.'
  if (s.transfer || s.boat?.boarding ||
      ['boarding','alighting'].includes(s.flight) ||
      ['stepping in','stepping out'].includes(s.elevatedPhase) ||
      ['enter','turn','leave','exit'].includes(s.wheelPhase)) return 'Finish boarding or stepping out to travel.'
  return ''
}

function markup() {
  return `
    <div class="guide-chart">
      <div class="guide-viewport" role="group" aria-label="Street map. Drag to move, scroll or pinch to zoom.">
        <img src="${plate}" alt="Nocturne, looking north. Line 24 crosses Star Avenue. The Lark runs along Lexington." draggable="false">
        <svg class="guide-course" aria-hidden="true"><polyline/><polyline/><circle r="0"/></svg>
        <div class="guide-pins"></div>
        <div class="guide-player" role="img" aria-label="You are here">${arrow}</div>
        <div class="guide-tooltip" hidden></div>
      </div>
      <div class="guide-compass">
        <button data-do="close" aria-label="Close map">${hint('Esc','right')}<span>Back</span></button>
        <button data-do="center" title="Centre on your position" aria-label="Centre on your position">${arrow}<span>You</span>${hint('Home','top')}</button>
        <div>
          <button data-do="zoomOut" title="Zoom out" aria-label="Zoom out">${hint('−','lt')}</button>
          <button data-do="fit" title="Show the whole city" aria-label="Show the whole city">${symbol('M9 4H4v5m11-5h5v5m-16 6v5h5m11-5v5h-5M12 9l3 3-3 3-3-3Z')}</button>
          <button data-do="zoomIn" title="Zoom in" aria-label="Zoom in">${hint('+','rt')}</button>
        </div>
      </div>
    </div>
    <div class="guide-panel">
      <div class="guide-title">
        <i></i><h2>City guide</h2><i></i>
      </div>
      <div class="guide-chapter">
        <button data-do="prev" title="Previous section" aria-label="Previous section">${hint('Q','lb')}${prev}</button>
        <button data-do="sections" title="Browse sections" aria-controls="guide-drawer" aria-expanded="false"><span></span>${down}</button>
        <button data-do="next" title="Next section" aria-label="Next section">${next}${hint('E','rb')}</button>
      </div>
      <div class="guide-list" role="group" aria-label="Places"></div>
      <div class="guide-summary">
        <div class="guide-ornament"><i></i>${diamond}<i></i></div>
        <div class="guide-heading" aria-live="polite" aria-atomic="true">
          <button data-do="up" title="Previous place" aria-label="Previous place">${prev}</button>
          <button data-do="focus" title="Show place on map"><span></span></button>
          <button data-do="down" title="Next place" aria-label="Next place">${next}</button>
        </div>
        <div class="guide-address"><span></span> · <span></span></div>
        <p class="guide-story"></p>
        <div class="guide-actions">
          <button data-do="mark">${hint('Space','left')}<span></span></button>
          <button data-do="accept">${hint('Enter','bottom')}<span>Travel</span></button>
        </div>
        <p class="guide-warning" role="status" hidden></p>
      </div>
      <div id="guide-drawer" hidden>
        <button data-do="sections">${prev} <span>Directory</span></button>
        <div role="group"></div>
      </div>
    </div>`
}

export function createMap({root,people,city,bearing,travel,close,sfx,preferences}) {
  const sections = directory(city)
  const all = sections.at(-1).rows
  let chapter = 0, selected = sections[0].rows[0], opened = false, timer
  let player, zoom = 1, cx = middle, cz = 0, widthPx, heightPx, scale, follows = false
  let cursor = 0, details = false
  const pointers = new Map()
  let gesture = null
  const locate = p => [(p.x-cx)*scale + widthPx/2, (p.z-cz)*scale + heightPx/2]
  const rows = () => sections[chapter].rows
  root.innerHTML = markup()
  const el = selector => root.querySelector(selector)
  const button = action => el('[data-do="'+action+'"]')
  const viewport = el('.guide-viewport'), print = viewport.querySelector('img')
  const list = el('.guide-list'), drawer = el('#guide-drawer')
  const panel = drawer.querySelector('div'), playerPin = el('.guide-player')
  const tooltip = el('.guide-tooltip'), lines = el('.guide-course').children
  const destination = button('focus').querySelector('span'), mark = button('mark')
  const warning = el('.guide-warning'), chapterButton = button('sections')
  const pins = new Map()
  for (const place of all) {
    const node = document.createElement('button')
    node.type = 'button'
    node.dataset.pin = place.id
    node.className = 'guide-pin'
    node.innerHTML = '<i></i><span>'+placeIcon(place.icon)+'</span>'
    node.setAttribute('aria-label',place.title)
    node.tabIndex = -1
    el('.guide-pins').append(node)
    pins.set(place,node)
  }

  function row(place) {
    return `<button data-place="${place.id}">${placeIcon(place.icon)}<span>${place.title}</span>${diamond}</button>`
  }

  function populate() {
    chapterButton.querySelector('span').textContent = sections[chapter].title
    list.innerHTML = rows().map(row).join('')
    list.scrollTop = 0
  }

  function indicate(area) {
    for (const node of area.children) {
      const current = node.dataset.place === selected.id
      node.tabIndex = current ? 0 : -1
      node.setAttribute('aria-current',current ? 'location' : 'false')
      node.classList.toggle('guide-marked',node.dataset.place === bearing.selected)
    }
  }

  function scroll(area,node) {
    const a = area.getBoundingClientRect(), b = node.getBoundingClientRect()
    if (b.bottom > a.bottom) area.scrollTop += Math.ceil(b.bottom - a.bottom)
    else if (b.top < a.top) area.scrollTop -= Math.ceil(a.top - b.top)
  }

  function liftBetween() {
    return (player.y >= city.roofY - .5) !== (selected.level === 'roof')
  }

  function describe() {
    destination.textContent = selected.title
    destination.classList.toggle('guide-long',selected.title.length >= 16)
    const via = liftBetween() && !player.offMap && !player.flying
    // Report the distance to the landmark on the plate. The composed
    // arrival view is often across the avenue looking back at the building.
    const dx = selected.x-player.x, dz = selected.z-player.z
    const metres = Math.round(Math.hypot(dx,dz))
    const detail = via ? 'Via glass lift' : selected.level === 'platform' ? 'Platform' :
      metres < 2 ? 'Here' : metres+'\u00a0m'
    el('.guide-address span').textContent = selected.address
    const extra = el('.guide-address span:last-child')
    extra.textContent = detail
    extra.classList.toggle('guide-distance',!via && selected.level !== 'platform' && metres >= 2)
    el('.guide-story').textContent = selected.text
    const pinned = bearing.selected === selected.id
    mark.lastElementChild.textContent = pinned ? 'Clear route' : 'Set route'
    mark.setAttribute('aria-pressed',String(pinned))
    mark.setAttribute('aria-label',(pinned ? 'Clear route to ' : 'Set route to ')+selected.title)
    button('accept').setAttribute('aria-label','Travel to '+selected.title)
    indicate(list)
    if (!drawer.hidden && details) indicate(panel)
  }

  function readPlayer() {
    const view = people.view()
    const [x,y,z] = view.position
    const offMap = x < -217 || x > 285 || Math.abs(z) > 203
    player = {x,y,z,offMap,yaw:view.yaw,flying:view.flying}
    playerPin.style.setProperty('--bearing',(Math.PI-view.yaw)+'rad')
    playerPin.classList.toggle('off-chart',offMap)
    playerPin.setAttribute('aria-label',offMap ? 'You are beyond the map' : 'You are here')
    button('center').querySelector('span').textContent = offMap ? 'Off map' : 'You'
    const locked = restriction(people.state)
    warning.textContent = locked
    warning.hidden = !locked
    button('accept').disabled = !!locked
  }

  function setView(x,z,amount) {
    if (!widthPx || !heightPx) return
    zoom = bound(amount,1,6)
    scale = zoom * Math.min(widthPx/width,heightPx/height)
    // Keep ink beneath the cursor as the reader pans out to the wharves.
    // Explicitly centring the player is the one exception at the edges.
    const spanX = follows ? width/2 : Math.max(0,(width-widthPx/scale)/2)
    const spanZ = follows ? height/2 : Math.max(0,(height-heightPx/scale)/2)
    cx = bound(x,middle-spanX,middle+spanX)
    cz = bound(z,-spanZ,spanZ)
    const [left,top] = locate({x:-220,z:-206})
    print.style.cssText = `width:${width*scale}px;height:${height*scale}px;left:${left}px;top:${top}px`
    button('zoomOut').disabled = zoom <= 1
    button('zoomIn').disabled = zoom >= 6
    tooltip.hidden = true
    const [px,py] = locate(player)
    const x1 = bound(px,18,widthPx-18), y1 = bound(py,18,heightPx-18)
    playerPin.style.transform = `translate(${x1}px,${y1}px)`
    const outside = px !== x1 || py !== y1
    playerPin.classList.toggle('guide-edge',outside)
    playerPin.style.setProperty('--direction',Math.atan2(px-x1,y1-py)+'rad')
    const reserved = [[x1,y1]]
    // Use separate screen-space targets at every scale. Always give the
    // selection and a pinned route first choice, then the guide's index.
    const overview = sections[0].rows
    const priority = new Set([selected,byId.get(bearing.selected),...(rows() === all ? overview : rows())])
    if (zoom > 1.6) for (const place of overview) priority.add(place)
    if (zoom > 2.7 || (zoom > 1.6 && rows() === all)) for (const place of all) priority.add(place)
    const budget = bound(Math.round(widthPx*heightPx/44000),6,14)
    const visible = new Set()
    for (const place of priority) {
      if (visible.size >= budget) break
      const node = pins.get(place)
      if (!node || !place) continue
      const active = place === selected, marked = place.id === bearing.selected
      const [u,v] = locate(place)
      if (u < -8 || u > widthPx+8 || v < -8 || v > heightPx+8) continue
      const reach = bound(13.6*scale,20,33)
      const offsets = [offsetsOnPlate[place.id] || [-.81,-.59]]
      if (active || marked) offsets.push([1.7,0],[-1.7,0],[0,-1.7],[0,1.7],[1.3,-1.3],[-1.3,1.3])
      let x,y,free = false
      for (const [dx,dz] of offsets) {
        x = u + dx*reach
        y = v + dz*reach
        if (!active && !marked && (x < 16 || y < 16 || x > widthPx-16 || y > heightPx-16)) continue
        x = bound(x,17,widthPx-17)
        y = bound(y,17,heightPx-17)
        if (reserved.every(([a,b]) => Math.hypot(a-x,b-y) >= (active ? 30 : 43))) {free=true;break}
      }
      if (!free && !active) continue
      visible.add(place)
      reserved.push([x,y])
      node.hidden = false
      node.setAttribute('aria-pressed',String(active))
      node.classList.toggle('guide-marked',marked)
      node.style.transform = `translate(${x}px,${y}px)`
      const stem = node.firstElementChild
      stem.style.width = Math.hypot(u-x,v-y)+'px'
      stem.style.transform = 'rotate('+Math.atan2(v-y,u-x)+'rad)'
    }
    for (const [place,node] of pins) if (!visible.has(place)) node.hidden = true
    const course = bearing.path?.() || []
    const points = course.length ? [player,...course].map(p => locate(p).join(',')).join(' ') : ''
    lines[0].setAttribute('points',points)
    lines[1].setAttribute('points',points)
    const [endX,endY] = locate(course.at(-1) || player)
    lines[2].setAttribute('cx',endX)
    lines[2].setAttribute('cy',endY)
    lines[2].setAttribute('r',course.length ? '4' : '0')
  }

  function resize() {
    if (!opened) return
    widthPx = viewport.clientWidth
    heightPx = viewport.clientHeight
    setView(cx,cz,zoom)
    button('focus').title = list.offsetHeight ? 'Show place on map' : 'Choose a place'
    const line = widthPx < 700 ? 42 : bound(.051 * root.clientHeight,35,74)
    list.style.setProperty('--lines',Math.max(1,Math.round(list.clientHeight / line)))
    scroll(list,list.children[rows().indexOf(selected)])
  }

  function moveTo(place,amount = zoom) {
    if (place === player && player.offMap) amount = 1
    follows = place === player && amount > 1
    setView(place.x,place.z,amount)
  }

  function select(place,{focus=false,sound='move',keyboard=false} = {}) {
    if (!rows().includes(place)) {
      chapter = sections.findIndex(s => s.title === place.section)
      populate()
    }
    if (sound) sfx(sound)
    selected = place
    describe()
    const node = list.children[rows().indexOf(place)]
    scroll(list,node)
    if (keyboard && list.offsetHeight) node.focus({preventScroll:true})
    const [x,y] = locate(place)
    const visible = x > 35 && x < widthPx-35 && y > 35 && y < heightPx-35
    if (focus) moveTo(place,Math.max(zoom,2.3))
    else if (zoom > 1 && (!visible || keyboard)) moveTo(place)
    else setView(cx,cz,zoom)
  }

  function step(index) {
    const items = rows()
    select(items[wrap(index,items.length)],{keyboard:true})
  }

  function changeChapter(index) {
    chapter = wrap(index,sections.length)
    populate()
    step(0)
  }

  function hideDrawer() {
    drawer.hidden = true
    for (const part of drawer.parentElement.children) part.inert = false
    chapterButton.setAttribute('aria-expanded','false')
    chapterButton.focus({preventScroll:true})
  }

  function moveCursor(index) {
    cursor = wrap(index,panel.children.length)
    const node = panel.children[cursor]
    for (const child of panel.children) child.tabIndex = child === node ? 0 : -1
    node.focus({preventScroll:true})
    scroll(panel,node)
  }

  function showDrawer(places) {
    details = places
    drawer.hidden = false
    for (const part of drawer.parentElement.children) part.inert = part !== drawer
    chapterButton.setAttribute('aria-expanded','true')
    drawer.querySelector('button span').textContent = places ? sections[chapter].title : 'Directory'
    panel.innerHTML = places ? rows().map(row).join('') : sections.map(({title,rows},i) =>
      `<button data-section="${i}" aria-current="${i===chapter}"><span>${title}</span><small>${rows.length}</small></button>`).join('')
    panel.scrollTop = 0
    if (places) indicate(panel)
    moveCursor(places ? rows().indexOf(selected) : chapter)
  }

  function show(id) {
    root.hidden = false
    root.classList.toggle('guide-still',!!preferences?.motion)
    opened = true
    readPlayer()
    const place = byId.get(id) || byId.get(bearing.selected)
    if (pins.has(place)) {
      selected = place
      chapter = sections.findIndex(s => s.title === selected.section)
    }
    populate()
    describe()
    follows = false
    cx = middle
    cz = 0
    zoom = 1
    resize()
    if (pins.has(place) && id) moveTo(place,2.3)
    const node = list.offsetHeight ? list.children[rows().indexOf(selected)] : chapterButton
    node.focus({preventScroll:true})
    clearInterval(timer)
    timer = setInterval(() => {
      const p = player, disabled = button('accept').disabled
      readPlayer()
      if (player.x !== p.x || player.y !== p.y || player.z !== p.z || button('accept').disabled !== disabled) {
        describe()
        if (follows) moveTo(player)
        else setView(cx,cz,zoom)
      }
    },180)
  }

  function hide() {
    root.hidden = true
    opened = false
    clearInterval(timer)
    drawer.hidden = true
    for (const part of drawer.parentElement.children) part.inert = false
    chapterButton.setAttribute('aria-expanded','false')
    pointers.clear()
    gesture = null
  }

  function scaleAt(amount,x = widthPx/2,y = heightPx/2) {
    const factor = 1 - zoom / bound(amount,1,6)
    follows = false
    setView(cx+(x-widthPx/2)*factor/scale,cz+(y-heightPx/2)*factor/scale,amount)
  }

  function command(action,dx,dy) {
    if (!opened) return false
    if (!drawer.hidden) {
      if (action === 'back' || action === 'sections' || action === 'close') {
        sfx('back')
        if (details) showDrawer(false)
        else hideDrawer()
      } else if (action === 'accept') panel.children[cursor].click()
      else if (['up','down','left','right','prev','next'].includes(action)) {
        sfx('move')
        moveCursor(cursor + (['up','left','prev'].includes(action) ? -1 : 1))
      }
      return true
    }
    switch (action) {
      case 'left': case 'prev': changeChapter(chapter-1); break
      case 'right': case 'next': changeChapter(chapter+1); break
      case 'up': step(rows().indexOf(selected)-1); break
      case 'down': step(rows().indexOf(selected)+1); break
      case 'accept':
        if (restriction(people.state)) {
          readPlayer()
          sfx('back')
          return true
        }
        sfx('pick')
        travel(selected.id)
        break
      case 'mark':
        sfx(bearing.selected === selected.id ? 'back' : 'pick')
        bearing.pin(selected.id,selected.title)
        describe()
        if (bearing.selected && zoom > 1) {
          const [x,y] = locate(player)
          if (x < 0 || y < 0 || x > widthPx || y > heightPx) moveTo(player,1)
        }
        setView(cx,cz,zoom)
        break
      case 'sections': sfx('pick'); showDrawer(false); break
      case 'focus':
        if (list.offsetHeight) { sfx('move'); moveTo(selected,Math.max(2.3,zoom)) }
        else { sfx('pick'); showDrawer(true) }
        break
      case 'zoomIn': scaleAt(zoom*1.33); break
      case 'zoomOut': scaleAt(zoom/1.33); break
      case 'pan':
        follows = false
        if (zoom === 1) moveTo(player,1.7)
        setView(cx+dx/scale,cz+dy/scale,zoom)
        break
      case 'center':
        sfx('move')
        moveTo(player,follows ? 1 : Math.max(zoom,2.3))
        break
      case 'fit': sfx('move'); moveTo(player,1); break
      case 'close': sfx('back'); close(); break
      default: return false
    }
    return true
  }

  root.addEventListener('click',event => {
    const target = event.target.closest('button')
    if (!opened || !target || target.disabled) return
    const {do:action,section,place,pin} = target.dataset
    if (action) command(action)
    else if (section !== undefined) {
      hideDrawer()
      changeChapter(+section)
      if (!list.offsetHeight) showDrawer(true)
    } else if (place || pin) {
      if (!drawer.hidden) hideDrawer()
      select(byId.get(place || pin),{focus:place === selected.id,sound:'pick'})
    }
  })

  viewport.addEventListener('pointerover',event => {
    const node = event.target.closest('[data-pin]')
    if (!node || gesture || event.pointerType !== 'mouse') return
    const rect = node.getBoundingClientRect(), area = viewport.getBoundingClientRect()
    const x = rect.left + rect.width/2 - area.left, y = rect.top + rect.height/2 - area.top
    tooltip.textContent = byId.get(node.dataset.pin).title
    tooltip.hidden = false
    const half = tooltip.offsetWidth/2
    tooltip.style.left = bound(x,half+3,widthPx-half-3)+'px'
    tooltip.style.top = (y>55 ? y-51 : y+21)+'px'
  })
  viewport.addEventListener('pointerout',() => { tooltip.hidden = true })
  viewport.addEventListener('wheel',event => {
    event.preventDefault()
    const r = viewport.getBoundingClientRect()
    scaleAt(zoom * Math.exp(-event.deltaY*(event.deltaMode ? .04 : .0019)),event.clientX-r.left,event.clientY-r.top)
  },{passive:false})

  function grip() {
    const [one,two=one] = pointers.values()
    const r = viewport.getBoundingClientRect()
    const x = (one.x+two.x)/2-r.left-widthPx/2, y = (one.y+two.y)/2-r.top-heightPx/2
    const d = Math.max(1,Math.hypot(one.x-two.x,one.y-two.y))
    return {x,y,d,zoom,cx,cz,scale}
  }
  viewport.addEventListener('pointerdown',event => {
    if (event.button !== 0) return
    if (!drawer.hidden) hideDrawer()
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY})
    gesture = grip()
    if (pointers.size > 1 || !event.target.closest('[data-pin]')) viewport.setPointerCapture(event.pointerId)
    tooltip.hidden = true
  })
  viewport.addEventListener('pointermove',event => {
    if (!gesture || !pointers.has(event.pointerId)) return
    pointers.set(event.pointerId,{x:event.clientX,y:event.clientY})
    const {x,y,d} = grip()
    const g = gesture
    if (!g.drag && pointers.size === 1 && Math.hypot(g.x-x,g.y-y)<4) return
    viewport.setPointerCapture(event.pointerId)
    follows = false
    // A drag on the fully framed plate unfolds it around the held point.
    const amount = g.zoom === 1 && pointers.size === 1 ? 1.24 : bound(g.zoom*d/g.d,1,6)
    const ratio = g.zoom/amount
    g.drag = true
    setView(g.cx + (g.x-x*ratio)/g.scale,g.cz + (g.y-y*ratio)/g.scale,amount)
  })
  function release(event) {
    if (!pointers.delete(event.pointerId)) return
    gesture = pointers.size ? grip() : null
  }
  viewport.addEventListener('pointerup',release)
  viewport.addEventListener('pointercancel',release)
  const observer = new ResizeObserver(resize)
  observer.observe(viewport)
  observer.observe(list)
  return {show,hide,command,get selected(){ return selected.id }}
}
