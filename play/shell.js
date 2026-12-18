import './pad.css'
import {createPad, padGlyph} from './pad.js'
import {createMap,restriction} from './map.js'
import {createJournal} from './journal.js'
import {createOptions} from './options.js'
import {persist} from './preferences.js'

const el=id=>document.getElementById(id)
const nav={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',
  KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',KeyQ:'prev',KeyE:'next',PageUp:'prev',PageDown:'next',
  NumpadAdd:'zoomIn',Equal:'zoomIn',Minus:'zoomOut',NumpadSubtract:'zoomOut',Home:'center',
  Escape:'back',Backspace:'back',Enter:'accept',NumpadEnter:'accept',Space:'mark'}
const fronts=new Set(['title','pause','confirm','waiting'])
const entries={
  waiting:[['waitback','Back to menu']],
  title:[['begin','Enter the city'],['settings','Settings'],['controls','Controls'],['credits','Credits']],
  pause:[['begin','Resume'],['map','City map'],['journal','A Night Out'],['settings','Settings'],['controls','Controls'],['confirm','Restart']],
  confirm:[['cancel','Keep playing'],['restart','Return to Brass View']]
}

export function createShell({canvas,hud,prefs}){
  const root=el('play'),front=el('front'),list=el('front-list'),note=el('front-note'),help=el('front-nav'),caption=el('front-place')
  let p,people,city,sound,bench,quality,bearing,midnight,suspend,relocate,redraw,journal
  let ready=false,gesture=false,intro=10
  let screen='title',cursor=0,open=true,pad,stack=[],lastKey=0,keyboardTab=false
  const mode=()=>screen==='game'&&sound.jam.active?'piano':screen
  function unlock(){gesture=true;if(sound?.state==='locked'&&ready)sound.activate()}
  function sfx(kind){if(ready)sound.chime(kind)}
  function preferences(k){
    if(!k||k==='hints')document.body.dataset.hints=prefs.hints?'on':'off'
    if(!k||k==='motion'){
      document.body.dataset.motion=prefs.motion?'off':'on'
      people?.reduceMotion(prefs.motion)
    }
    if(!k||k==='mouse'||k==='invert')people?.controls.configure(prefs)
    if(!k||['master','effects','music'].includes(k))sound?.levels(prefs)
    if(quality&&(k==='quality'||k==='limit')){quality.apply();redraw()}
  }
  preferences()
  function change(k,v){persist(prefs,k,v);preferences(k)}
  const options=createOptions({root:el('options'),prefs,change,close:back,sfx})
  const screens={settings:options,credits:options,controls:options}
  function legend(){
    if(!fronts.has(screen))return
    const padOn=document.body.dataset.input==='pad'
    const key=(label,id)=>padOn?padGlyph(id):'<kbd>'+label+'</kbd>'
    help.innerHTML='<span>'+key('↑ ↓','dpad')+'Move</span><span>'+key('Enter','bottom')+'Select</span>'+
      (screen==='title'?'':'<span>'+key('Esc','right')+'Back</span>')
  }
  function device(type){
    if(type==='pad')unlock()
    if(document.body.dataset.input===type)return
    document.body.dataset.input=type
    legend()
  }
  function select(n,focus=true,cue=true){
    const length=list.children.length
    if(!length)return
    n=(n+length)%length
    if(cue&&cursor!==n)sfx('move')
    cursor=n
    for(const b of list.children){
      const selected=b===list.children[cursor]
      b.classList.toggle('is-current',selected)
      b.tabIndex=selected?0:-1
      if(selected&&focus)b.focus({preventScroll:true})
    }
  }
  function drawFront(n){
    list.replaceChildren()
    for(const [id,label] of entries[screen]){
      const button=document.createElement('button')
      button.dataset.action=id
      button.className='front-choice'
      button.innerHTML='<i aria-hidden="true"></i><span>'+label+'</span><i aria-hidden="true"></i>'
      if(id==='journal'&&journal.count)button.querySelector('span').append(' · '+journal.count+'/'+journal.total)
      list.append(button)
    }
    list.hidden=help.hidden=false
    note.hidden=screen!=='confirm'
    note.textContent=screen==='confirm'?'Reset the city and start again? Your stamps and settings will stay.':''
    caption.hidden=screen!=='pause'
    caption.textContent=el('place').textContent
    legend()
    select(n,true,false)
  }
  function display(next,id,n=0){
    const wasPlaying=screen==='game',playing=next==='game'
    screens[screen]?.hide()
    for(const panel of root.children)panel.hidden=true
    screen=next
    root.dataset.screen=next
    root.hidden=playing
    front.hidden=!fronts.has(screen)
    canvas.inert=!playing
    if(wasPlaying!==playing)suspend(!playing)
    pad?.reset()
    keyboardTab=false
    if(wasPlaying)intro=0
    hud.classList.toggle('arriving',playing&&intro>0)
    if(playing){
      canvas.focus({preventScroll:true})
      stack=[]
    }else if(!front.hidden)drawFront(n)
    else {
      const page=screen==='map'?el('atlas'):screen==='journal'?el('journal'):el('options')
      page.hidden=false
      page.tabIndex=-1
      page.focus({preventScroll:true})
      screens[screen].show(screen==='map'?id:screen)
    }
  }
  function push(next,id){
    if(next===screen)return
    stack.push([screen,cursor])
    display(next,id)
  }
  function back(){
    const [previous,n]=stack.pop()||['game',0]
    display(previous,undefined,n)
  }
  function travel(name){
    if(restriction(p)){sfx('back');return}
    display('game')
    relocate(name,true)
  }
  function choose(action){
    sfx(action==='cancel'?'back':'pick')
    if(action==='waitback'){back();return}
    if(action==='begin'&&!ready){push('waiting');return}
    if(action==='begin'||action==='cancel'){ display('game'); return }
    if(action==='restart'){display('game');relocate('rail',false);return}
    push(action)
  }
  function pause(){
    if(open&&screen==='game')push('pause')
  }
  function command(action,...args){
    if(!open)return
    if(action==='disconnect'){pause();device('keys');return}
    if(action==='pause'){
      if(screen==='game')pause()
      else if(screen==='waiting')back()
      else if(screen!=='title'&&!stack.some(item=>item[0]==='title'))display('game')
      return
    }
    if(action==='map'||action==='journal'){
      if(screen===action){sfx('back');back();return}
      if(screen==='game'||screen==='pause'){sfx('pick');push(action)}
      return
    }
    if(screen==='game')return
    if(fronts.has(screen)){
      if(['up','left','prev'].includes(action))select(cursor-1)
      if(['down','right','next'].includes(action))select(cursor+1)
      if(action==='accept'||action==='mark')choose(list.children[cursor].dataset.action)
      else if(action==='back'&&screen!=='title'){sfx('back');back()}
      return
    }
    if(screens[screen].command(action,...args)===false&&action==='back'){sfx('back');back()}
  }
  list.addEventListener('click',e=>{
    const button=e.target.closest('button')
    if(button)choose(button.dataset.action)
  })
  list.addEventListener('pointermove',e=>{
    const button=e.target.closest('button')
    if(button&&e.pointerType==='mouse'&&(e.movementX||e.movementY))select(Array.from(list.children).indexOf(button))
  })
  // Name the two guides for the first few seconds in the city. Keep the
  // keyboard and controller bindings in step with the active input.
  for(const [id,name,key,glyph] of [['open-journal','A Night Out','J','dleft'],['open-map','City map','M','select']]){
    const label=document.createElement('span')
    label.className='guide-caption'
    label.ariaHidden='true'
    label.innerHTML=name+'<kbd>'+key+'</kbd>'+padGlyph(glyph)
    el(id).append(label)
  }
  for(const [id,op] of [['menu','pause'],['open-map','map'],['open-journal','journal']]){
    el(id).onclick=()=>command(op)
  }
  function consume(e){e.preventDefault();e.stopImmediatePropagation()}
  function key(e){
    if(!open||e.ctrlKey||e.altKey||e.metaKey)return
    device('keys')
    unlock()
    const code=e.code
    if(code==='Tab'&&screen!=='game'){
      if(fronts.has(screen)){
        consume(e)
        select(cursor+(e.shiftKey?-1:1))
      }else keyboardTab=true
      return
    }
    if((code==='Enter'||code==='Space')&&e.target?.closest?.('button')&&(screen==='game'||keyboardTab))return
    keyboardTab=false
    if(screen==='game'){
      if(bench.key(e)){consume(e);return}
      if(code==='Escape'){consume(e);if(!e.repeat)pause();return}
      if(sound.jam.active)return
    }
    const action=code==='KeyM'?'map':code==='KeyJ'?'journal':screen!=='game'?nav[code]:null
    if(!action)return
    consume(e)
    if(e.repeat&&(!['up','down','left','right','zoomIn','zoomOut'].includes(action)||performance.now()-lastKey<65))return
    lastKey=performance.now()
    command(action)
  }
  window.addEventListener('keydown',key,true)
  window.addEventListener('pointerdown',e=>{
    keyboardTab=false
    device(e.pointerType==='mouse'?'keys':'touch')
    unlock()
  },true)
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'&&(e.movementX||e.movementY)&&document.body.dataset.input==='pad')device('keys')
  },true)
  window.addEventListener('blur',pause)
  if(matchMedia('(pointer:coarse), (hover:none)').matches)device('touch')
  // The user can open settings and choose to play while the 3D module loads.
  // A single queued arrival survives loading, but never a blur or an Escape.
  const leaveQueue=()=>{if(screen==='waiting')back()}
  window.addEventListener('blur',leaveQueue)
  pad=createPad({controls:{pad:{clear(){}}},state:{},command,mode,prefs,device})
  display('title')
  return {
    connect(session){
      ;({people,city,bench,bearing,sound,midnight,quality,suspend,relocate,redraw}=session)
      p=people.state
      preferences()
      const atlas=createMap({root:el('atlas'),people,city,bearing,travel,close:back,sfx,preferences:prefs})
      journal=createJournal({restriction,root:el('journal'),hud,people,city,prefs,close:()=>{sfx('back');back()},
        sfx,map:id=>push('map',id),travel,jam:sound.jam,midnight})
      Object.assign(screens,{map:atlas,journal})
      pad.dispose()
      pad=createPad({controls:people.controls,state:p,command,mode,prefs,device,piano:bench.pad,roof:()=>people.roof()})
    },
    ready(){
      ready=true
      el('opening')?.remove()
      window.removeEventListener('blur',leaveQueue)
      document.body.dataset.ready='true'
      suspend(true)
      if(gesture)unlock()
      if(screen==='waiting')display('game')
    },
    pause,
    poll(dt){if(open)pad.poll(dt)},
    tick(dt){
      if(intro>0&&(intro-=dt)<=0)hud.classList.remove('arriving')
      journal.tick(dt)
    },
    dispose(){open=false;pad.dispose()}
  }
}
