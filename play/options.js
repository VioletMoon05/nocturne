import './options.css'
import { padGlyph } from './pad.js'

const settings = [
  {
    title: 'Display', rows: [
      {
        key: 'quality', name: 'Picture quality', choices: ['Auto', 'Light', 'High', 'Ultra', 'Cinematic'],
        notes: [
          'Adjusts resolution as you play to keep movement smooth.',
          'Lowers resolution and simplifies the lighting for slower devices.',
          'Renders the city in high detail at up to 1440p.',
          'Adds live lamp shadows and raises the resolution limit to 4K.',
          'Refines shadows, light and reflections. Best on a fast graphics card.'
        ]
      },
      {
        key: 'limit', name: 'Frame rate', choices: [0, 30, 60, 120],
        format: n => n ? n + ' FPS' : 'Display',
        note: 'Choose a frame rate limit or follow the refresh rate of your display.'
      },
      { key: 'hints', name: 'Control hints', note: 'Show control prompts while exploring the city.' },
      { key: 'motion', name: 'Reduce motion', note: 'Reduce camera bob, shake and movement in menus.' }
    ]
  },
  {
    title: 'Sound', rows: [
      { key: 'master', name: 'Master volume', min: 0, max: 100, home: 90, note: 'Set the overall volume of the game.' },
      { key: 'music', name: 'Music', min: 0, max: 100, home: 80, note: 'Adjust the music, including the band in the Opal Room.' },
      { key: 'effects', name: 'Sound effects', min: 0, max: 100, home: 100, note: 'Adjust footsteps, engines, rainfall and the sounds of the street.' }
    ]
  },
  {
    title: 'Input', rows: [
      { key: 'mouse', name: 'Mouse sensitivity', min: 25, max: 200, home: 100, note: 'Set how quickly the camera turns as you move the mouse.' },
      { key: 'stick', name: 'Stick sensitivity', min: 25, max: 200, home: 100, note: 'Set how quickly the camera turns with the right stick.' },
      { key: 'invert', name: 'Invert vertical look', note: 'Reverse the up and down directions of the camera.' },
      { key: 'deadzone', name: 'Stick dead zone', min: 5, max: 35, step: 1, home: 16, note: 'Increase this if a stick drifts when you let go.' },
      { key: 'vibration', name: 'Vibration', note: 'Enable vibration on controllers that support it.' }
    ]
  }
]

const devices = ['keys', 'pad', 'touch']
const deviceLabels = ['Keyboard & mouse', 'Controller', 'Touch']

// A blank binding omits the action on devices that cannot perform it.
const controls = [
  {
    title: 'On foot',
    rows: [
      ['Move', 'W A S D / Arrows', 'ls', 'Thumb pad'],
      ['Look around', 'Click to look', 'rs', 'Drag'],
      ['Zoom', 'Wheel', 'up down'],
      ['Change view', 'C', 'top', 'Camera'],
      ['Run or vault', 'Shift', 'lb', 'Hold Run'],
      ['Jump', 'Space', 'bottom', 'Jump'],
      ['Interact', 'E', 'left', 'Action button'],
      ['Aim', 'Q / Right click', 'lt', 'Aim'],
      ['Fire', 'X / Left click', 'rt', 'Fire'],
      ['Lower weapon', 'E', 'right', 'Lower']
    ]
  },
  {
    title: 'Travel',
    rows: [
      ['Board or leave', 'E', 'left', 'Action button'],
      ['Steer', 'A D', 'ls', 'Thumb pad'],
      ['Accelerate', 'W', 'rt', 'Push up'],
      ['Reverse', 'S', 'lt', 'Pull down'],
      ['Brake', 'Space', 'bottom', 'Brake'],
      ['Horn', 'F', 'right', 'Horn'],
      ['Opal folding roof', 'U', 'rb'],
      ['Boat boost', 'Shift', 'lb'],
      ['Balloon altitude', 'W S', 'ls', 'Thumb pad'],
      ['Hover or fly', 'Space', 'bottom', 'Hover / Fly']
    ]
  },
  {
    title: 'Music',
    rows: [
      ['Sit at the piano', 'Enter', 'left', 'Sit in'],
      ['White keys', 'A S D F G H J K', '', 'Tap white keys'],
      ['Black keys', 'W E T Y U', '', 'Tap black keys'],
      ['C · D · E · F', '', 'dleft up dright down'],
      ['G · A · B · C', '', 'left top bottom rb'],
      ['Hold for sharps', '', 'lt'],
      ['Sustain', 'Space', 'rt', 'Sustain'],
      ['Leave the piano', 'Esc', 'right', 'Leave'],
      ['Dance turn', 'E', 'left', 'Turn'],
      ['Leave the dance', 'C', 'top', 'Leave']
    ]
  },
  {
    title: 'Map',
    rows: [
      ['Pause', 'Esc', 'start', 'Menu'],
      ['Open map', 'M', 'select', 'Map icon'],
      ['Journal', 'J', 'dleft', 'Book icon'],
      ['Select a stop', 'W S', 'dpad ls', 'Map or directory'],
      ['Change section', 'Q E', 'lb rb'],
      ['Pan map', 'Drag', 'rs', 'Drag'],
      ['Zoom', 'Wheel / + −', 'lt rt', 'Pinch'],
      ['Recenter', 'Home', 'top', 'You'],
      ['Mark route', 'Space', 'left', 'Set route'],
      ['Fast travel', 'Enter', 'bottom', 'Travel'],
      ['Back', 'Esc', 'right', 'Resume']
    ]
  }
]

// Typeset in short sections so every credit can be read at the player's pace.
const credits = [
  {
    title: 'Studio',
    rows: [
      ['A game by', 'blendi'],
      ['Made with', 'OpenAI Codex'],
      ['The Royale presents', 'Eldermere'],
      ['Engine & type', 'Three.js · Fontsource', 'Cormorant Garamond · Josefin Sans'],
      ['Platform', 'Patch', '© 2026 blendi']
    ]
  },
  {
    title: 'Picture',
    rows: [
      ['Visual studies', 'Out of Sync · Justin Nesbit · Shikhar', 'Morg City concept art for Shadows of Evil'],
      ['Art & modelling', 'Nano Banana 3 via fal · Meshy 7.5', 'Blender · glTF Transform · Sharp'],
      ['Materials', 'Poly Haven · ambientCG', 'Jenelle van Heerden · Rob Tuytel · colormass · Rico Cilliers'],
      ['Performance', 'Adobe Mixamo · CMU Graphics Lab', 'Howcast dance studies · BVH conversion by Bruce Hahne'],
      ['', '', 'The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.']
    ]
  },
  {
    title: 'Score',
    rows: [
      ['The Opal Room', 'After the Last Tram'],
      ['The ballroom', 'Midnight Turn'],
      ['The observatory', 'Twelve on the Meridian'],
      ['Musical instrument samples', 'Lawrence Fritts · University of Iowa']
    ]
  },
  {
    title: 'Sound',
    rows: [
      ['GameAudioGDC · Sonniss', 'Tovusound · The Sound Pack Tree', 'Gamemaster Audio · Gregor Quendel · Rock The Speakerbox · Game Audio Factory'],
      ['Freesound · Street voices', '', 'Klangkobold · DanJFilms · kanyonwyvern · ranman22 · esperar · HenKonen · craigsmith'],
      ['Freesound · Around town', '', 'smowens · wlabarron · ragamuffin · ralph.whitehead · evsecrets · mincedbeats · squareal · magnuswaker · RyanKingArt · Sheyvan · peridactyloptrix · Kalomina · Eightmate · unfa · dazza007 · Vrymaa · T.I.B · kyles'],
      ['Engine loops', 'domasx2 · OpenGameArt']
    ]
  }
]

const pages = { settings, controls, credits }
const wrap = (n, size) => (n + size) % size
const chevron = direction => `<svg aria-hidden="true" class="opt-arrow opt-${direction}" viewBox="0 0 16 24"><path d="m12 3-9 9 9 9"/></svg>`
const keycap = text => `<kbd>${text}</kbd>`
const binding = (device, text) => {
  if (device === 'pad') return text.split(' ').map(padGlyph).join('')
  if (device === 'touch') return text
  return text.split(' / ').map(group => /^[A-Z]( [A-Z])+$/.test(group)
    ? group.split(' ').map(keycap).join('') : keycap(group)).join('<i>or</i>')
}

// An engraving of the towers, seen from the balloon berth.
const skyline = `<svg viewBox="0 0 320 202" class="opt-city" aria-hidden="true">
  <defs>
    <linearGradient id="opt-sky" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#3e536c" stop-opacity="0"/>
      <stop offset=".8" stop-color="#785e75" stop-opacity=".38"/>
      <stop offset="1" stop-color="#c48963" stop-opacity=".18"/>
    </linearGradient>
    <pattern id="opt-glass" width="6" height="9" patternUnits="userSpaceOnUse">
      <path d="M2 1v4" stroke-width="2.1"/>
    </pattern>
  </defs>
  <path d="M41 170a119 119 0 0 1 238 0" fill="url(#opt-sky)" stroke-opacity=".58"/>
  <path d="M35 170a125 125 0 0 1 250 0" stroke-dasharray="1 6" stroke-opacity=".7"/>
  <g stroke-opacity=".55"><path d="M127 88H56m46 5H17m44 5H31m213 20h65m-59 5h44M92 118H7m73 5H34M188 86h79m-26-5h44m-60 10h36"/></g>
  <path d="M196 27a22 22 0 1 1 0 38 20 20 0 0 0 0-38Z" transform="rotate(27 207 46)" fill="currentColor" stroke="none"/>
  <g fill="currentColor" stroke="none">
    <path d="M116 29l1.4 7 5 1-5 1-1.4 7-1.4-7-5-1 5-1ZM256 52l1 5 4 1-4 1-1 5-1-5-4-1 4-1ZM70 47l1 4 3 1-3 1-1 4-1-4-3-1 3-1Zm145 48 1 4 3 1-3 1-1 4-1-4-3-1 3-1Z"/>
    <circle cx="97" cy="55" r="1"/><circle cx="136" cy="67" r="1.3"/><circle cx="233" cy="34" r="1.1"/><circle cx="109" cy="78" r="1.3"/>
  </g>
  <g transform="translate(74 57)" fill="#101729">
    <path d="M0 14a13 13 0 0 1 26 0c0 7-5 13-10 19h-6C5 27 0 21 0 14Z"/>
    <path d="M12 1C1 8 7 26 12 33m2-32c11 7 5 25 0 32m-1 0V1M2 9h22M6 27h14M10 33l1 5h4l1-5"/>
    <path d="M11 37h4v4h-4z" fill="currentColor"/>
  </g>
  <g fill="#0c1323">
    <path d="M27 171v-19h15v-12h11v-15h15v14h9v-28h11v-9h14v38h11v-21h20v-12h61v22h9v-11h18v-12h14v31h13v-10h17v20h17v11h12v13Z" stroke-opacity=".38"/>
    <path d="M48 171v-18h19v-10h16v28m9 0v-42h6v-8h7v-9h6v9h7v8h5v42m83 0v-25h8v-10h8v35m31 0v-19h16v19" stroke-opacity=".73"/>
    <path d="M126 171v-65h9V84h8V63h7V46l10-18 10 18v17h7v21h8v22h9v65ZM226 171v-53h5v-11h5V93l5-8 5 8v14h5v11h5v53Z"/>
    <path d="M160 5v24m0 5v137m-5-123v123m10-123v123m-16-97v97m22-97v97m-29-84v84m36-84v84m-43-61v61m50-61v61M150 57h20m-27 13h34m-42 20h50m-59 22h68m-86-13v13m-10 19h20m123-59v14m0 6v79m-10-61h20m-25 12h30"/>
    <path fill="url(#opt-glass)" stroke="none" d="M96 135h23v36H96zm136-10h6v46h-6zm12 0h8v46h-8zm-94-77h20v9h-20z"/>
  </g>
  <path d="M4 171h312M60 176h200m-161 5h122m-96 5h70" stroke-opacity=".8"/>
  <path d="M148 171l12 14 12-14-12-14Z" fill="#0c1323"/>
  <path d="M155 171l5 8 5-8-5-8Z" fill="currentColor"/>
</svg>`

function settingRow(row, i) {
  const id = 'opt-' + row.key
  const slider = row.min !== undefined
  const control = slider
    ? `<input type="range" min="${row.min}" max="${row.max}" step="1" id="${id}" aria-labelledby="${id}-name">
       <button type="button" class="opt-restore" tabindex="-1" aria-label="Reset ${row.name} to ${row.home}%" title="Reset to ${row.home}%"></button>`
    : `<button type="button" id="${id}" class="opt-choice" ${row.choices ? '' : 'role="switch"'}></button>`
  return `<div class="opt-row" data-row="${i}">
    <span id="${id}-name">${row.name}</span>
    <div class="opt-adjust">
      <button type="button" data-step="-1" tabindex="-1" aria-label="Previous value for ${row.name}">${chevron('left')}</button>
      ${control}
      <button type="button" data-step="1" tabindex="-1" aria-label="Next value for ${row.name}">${chevron('right')}</button>
    </div>
  </div>`
}

function creditRow([role, title, text]) {
  return `<div class="opt-credit">
    ${role ? `<h3>${role}</h3>` : ''}
    ${title ? `<p>${title}</p>` : ''}
    ${text ? `<div>${text}</div>` : ''}
  </div>`
}

function guideRow([name, ...keys], device) {
  const value = keys[device]
  return value ? `<div class="opt-pair">
    <dt>${name}</dt><dd>${binding(devices[device], value)}</dd>
  </div>` : ''
}

const prompt = (keys, pad) => `<span class="opt-keys">${keycap(keys)}</span><span class="opt-pad">${binding('pad', pad)}</span>`

export function createOptions({ root, prefs, change, close, sfx }) {
  let page = null, tab = 0, at = 0, device = 0, lastTick = 0
  const previous = { settings: 0, credits: 0, controls: 0 }
  const group = () => pages[page][tab]
  const selected = () => group().rows[at]

  root.hidden = true
  root.tabIndex = -1
  root.setAttribute('aria-labelledby', 'opt-title')
  root.innerHTML = `
    <div class="opt-stage">
      <div class="opt-mast">
        ${skyline}
        <div class="opt-wordmark">Nocturne</div>
        <h2 id="opt-title"></h2>
        <button type="button" class="opt-device" data-act="accept">
          <span></span>${chevron('right')}
        </button>
      </div>
      <div class="opt-book">
        <div class="opt-tabs" role="group" aria-label="Sections">
          <button type="button" data-act="prev" aria-label="Previous section">${prompt('Q', 'lb')}${chevron('left')}</button>
          <div class="opt-sections"></div>
          <button type="button" data-act="next" aria-label="Next section">${prompt('E', 'rb')}${chevron('right')}</button>
        </div>
        <div class="opt-scroll" role="region" aria-labelledby="opt-section"></div>
        <p class="opt-note" id="opt-note" aria-live="polite"></p>
      </div>
    </div>
    <div class="opt-foot">
      <button type="button" data-act="back">${prompt('Esc', 'right')}${chevron('left')}Back</button>
      <div class="opt-hints">
        <span class="opt-scroll-hint">${prompt('↑ ↓', 'up down')}Scroll</span>
        <span class="opt-edit-hint">${prompt('↑ ↓', 'up down')}Select</span>
        <span class="opt-edit-hint">${prompt('← →', 'dleft dright')}Adjust</span>
        <span class="opt-read-hint">${prompt('← →', 'dleft dright')}Section</span>
        <button type="button" data-act="accept">${prompt('Enter', 'bottom')}<span></span></button>
      </div>
    </div>`

  const get = selector => root.querySelector(selector)
  const scroll = get('.opt-scroll')
  const note = get('.opt-note')
  const accept = get('.opt-hints [data-act="accept"]')
  const deviceButton = get('.opt-device')
  const sections = get('.opt-sections')
  const entries = () => scroll.querySelectorAll('.opt-row')

  function overflow() {
    const extra = scroll.scrollHeight - scroll.clientHeight
    root.classList.toggle('opt-overflow', extra > 2)
    scroll.classList.toggle('opt-above', scroll.scrollTop > 2)
    scroll.classList.toggle('opt-below', extra - scroll.scrollTop > 2)
  }

  const observer = new ResizeObserver(overflow)
  scroll.addEventListener('scroll', overflow, { passive: true })

  function syncRow(element, row) {
    const value = prefs[row.key]
    if (row.min !== undefined) {
      const input = element.querySelector('input')
      input.value = value
      input.setAttribute('aria-valuetext', value + '%')
      input.style.setProperty('--fill', (value - row.min) / (row.max - row.min) * 100 + '%')
      input.style.setProperty('--home', (row.home - row.min) / (row.max - row.min) * 100 + '%')
      element.querySelector('.opt-restore').textContent = value + '%'
      element.querySelector('[data-step="-1"]').disabled = value <= row.min
      element.querySelector('[data-step="1"]').disabled = value >= row.max
    } else {
      const control = element.querySelector('.opt-choice')
      const text = row.format ? row.format(value) : row.choices ? value : value ? 'On' : 'Off'
      control.textContent = text
      control.setAttribute('aria-label', row.choices ? row.name + ', ' + text : row.name)
      if (!row.choices) control.setAttribute('aria-checked', String(value))
    }
  }

  function describe() {
    const row = selected()
    const text = row.notes ? row.notes[row.choices.indexOf(prefs[row.key])] : row.note
    if (note.textContent !== text) note.textContent = text
    accept.hidden = row.home === undefined
    if (!accept.hidden) {
      accept.lastElementChild.textContent = 'Reset value'
      accept.setAttribute('aria-label', 'Reset ' + row.name + ' to ' + row.home + '%')
    }
  }

  function render() {
    observer.disconnect()
    const { rows } = group()
    for (const button of sections.children) {
      const current = Number(button.dataset.tab) === tab
      button.setAttribute('aria-pressed', String(current))
      if (current) button.id = 'opt-section'
      else button.removeAttribute('id')
    }
    if (page === 'settings') {
      scroll.innerHTML = `<div class="opt-list">${rows.map(settingRow).join('')}</div>`
      entries().forEach((el, i) => {
        syncRow(el, rows[i])
        el.classList.toggle('opt-active', i === at)
      })
      describe()
    } else {
      deviceButton.firstElementChild.textContent = deviceLabels[device]
      deviceButton.setAttribute('aria-label', deviceLabels[device] + '. Change input guide')
      scroll.innerHTML = page === 'controls'
        ? `<dl class="opt-list">${rows.map(row => guideRow(row, device)).join('')}</dl>`
        : `<div class="opt-list">${rows.map(creditRow).join('')}</div>`
      accept.hidden = false
      accept.removeAttribute('aria-label')
      accept.lastElementChild.textContent = page === 'controls' ? 'Input guide' : 'Next section'
    }
    scroll.scrollTop = 0
    observer.observe(scroll)
    observer.observe(scroll.firstElementChild)
    overflow()
  }

  function show(name) {
    page = name
    tab = previous[page]
    at = 0
    device = Math.max(0, devices.indexOf(document.body.dataset.input))
    root.dataset.page = page
    root.classList.toggle('opt-still', prefs.motion)
    get('#opt-title').textContent = page[0].toUpperCase() + page.slice(1)
    deviceButton.hidden = page !== 'controls'
    note.hidden = page !== 'settings'
    sections.innerHTML = pages[page].map(({ title }, i) =>
      `<button type="button" data-tab="${i}">${title}</button>`).join('')
    root.hidden = false
    render()
    root.focus({ preventScroll: true })
  }

  function hide() {
    observer.disconnect()
    root.hidden = true
    page = null
  }

  function section(i) {
    if (i === tab) return
    previous[page] = tab = i
    at = 0
    render()
    sfx('move')
  }

  function select(i, focus = false) {
    const items = entries()
    if (i !== at) {
      items[at].classList.remove('opt-active')
      at = i
      items[at].classList.add('opt-active')
      describe()
      sfx('move')
    }
    if (focus) {
      items[i].querySelector('.opt-choice, input').focus({ preventScroll: true })
      // Scroll only this list. A host page may have its own scroll position.
      const row = items[i].getBoundingClientRect()
      const view = scroll.getBoundingClientRect()
      if (row.top < view.top + 14) scroll.scrollTop += row.top - view.top - 14
      else if (row.bottom > view.bottom - 14) scroll.scrollTop += row.bottom - view.bottom + 14
    }
  }

  function set(value, sliding = false) {
    const row = selected()
    if (value === prefs[row.key]) return
    change(row.key, value)
    root.classList.toggle('opt-still', prefs.motion)
    syncRow(entries()[at], row)
    describe()
    if (!sliding) sfx('pick')
    else if (performance.now() - lastTick >= 70) {
      lastTick = performance.now()
      sfx('move')
    }
  }

  function adjust(step) {
    const row = selected()
    const value = prefs[row.key]
    if (row.choices) set(row.choices[wrap(row.choices.indexOf(value) + step, row.choices.length)])
    else if (row.min !== undefined) set(Math.max(row.min, Math.min(row.max, value + step * (row.step ?? 5))), true)
    else set(!value)
  }

  function command(action) {
    if (!page) return false
    const step = ['up', 'left', 'prev'].includes(action) ? -1 : 1
    if (action === 'back') {
      sfx('back')
      close()
    } else if (action === 'prev' || action === 'next') {
      section(wrap(tab + step, pages[page].length))
    } else if (action === 'up' || action === 'down') {
      if (page === 'settings') select(wrap(at + step, group().rows.length), true)
      else scroll.scrollTop += step * Math.max(42, scroll.clientHeight / 3)
    } else if (action === 'left' || action === 'right') {
      if (page === 'settings') adjust(step)
      else section(wrap(tab + step, pages[page].length))
    } else if (action === 'accept') {
      if (page === 'controls') {
        device = wrap(device + 1, devices.length)
        render()
        sfx('pick')
      } else if (page === 'credits') section(wrap(tab + 1, credits.length))
      else if (selected().home !== undefined) set(selected().home)
      else adjust(1)
    } else return false
    return true
  }

  function point(event) {
    const row = event.target.closest('[data-row]')
    if (page === 'settings' && row) select(Number(row.dataset.row))
  }
  root.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && !event.buttons && (event.movementX || event.movementY)) point(event)
  })
  root.addEventListener('pointerdown', point)
  root.addEventListener('focusin', point)
  root.addEventListener('input', event => {
    if (page !== 'settings' || !event.target.matches('input[type="range"]')) return
    point(event)
    set(event.target.valueAsNumber, true)
  })
  root.addEventListener('click', event => {
    if (!page) return
    const button = event.target.closest('button')
    if (button?.dataset.act) return command(button.dataset.act)
    if (button?.hasAttribute('data-tab')) return section(Number(button.dataset.tab))
    const row = event.target.closest('[data-row]')
    if (page !== 'settings' || !row) return
    point(event)
    if (button?.matches('.opt-restore')) set(selected().home)
    else if (button?.dataset.step) adjust(Number(button.dataset.step))
    else if (selected().min === undefined) adjust(1)
  })

  return { show, hide, command }
}
