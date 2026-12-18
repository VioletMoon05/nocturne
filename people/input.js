import { clamp } from './form.js'
import { mouseLook } from './mouseLook.js'

const moveCodes = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'])
const actionCodes = new Set(['KeyE','KeyC','KeyF','KeyU','KeyQ','KeyX','Mouse2','Mouse0','Space','ShiftLeft','ShiftRight'])

export function createInput(canvas, actions) {
  // A released trigger must never lift a physical mouse button. Keep each
  // source independent until the game asks for the combined action.
  const keys=new Set(),touch=new Set(),buttons=new Set(),registered=[]
  const held=code=>keys.has(code)||touch.has(code)||buttons.has(code)
  const enabled=()=>!paused&&!actions.blocked?.()
  let pointer=null, px=0, py=0, paused=false, tx=0, tz=0, sx=0, sz=0
  let latched=false
  const aiming=()=>latched||held('Mouse2')
  function disarm() {
    latched=false
    for(const set of [keys,touch,buttons])for(const key of ['KeyX','Mouse0','Mouse2'])set.delete(key)
  }
  const oldTouch = canvas.style.touchAction
  canvas.style.touchAction='none'
  function listen(target,event,handler,opts) {
    target.addEventListener(event,handler,opts)
    registered.push(()=>target.removeEventListener(event,handler,opts))
  }
  function press(code, source=touch) {
    if (!enabled() || source.has(code)) return
    if (held(code)) {source.add(code);return}
    if(code==='KeyQ'||code==='KeyX'||code==='Mouse2'||code==='Mouse0'){
      if(!actions.available?.())return
      if(code==='KeyQ')latched=!latched
    }
    source.add(code)
    if (moveCodes.has(code)) actions.cancel()
    else if (actionCodes.has(code)) actions.act(code)
  }
  function move(x,z,pad=false) {
    if(!enabled())return
    x=clamp(x,-1,1)
    z=clamp(z,-1,1)
    if(pad){sx=x;sz=z}
    else {tx=x;tz=z}
    if (Math.hypot(x,z)>.085) actions.cancel()
  }
  function look(dx,dy) {
    if (!enabled() || !(dx || dy)) return
    actions.cancel(true)
    actions.look(dx,dy)
  }
  function zoom(amount) {
    if(!enabled()||!amount)return
    actions.cancel(true)
    actions.zoom(clamp(amount,-150,150))
  }
  const pad={
    move:(x,z)=>move(x,z,true),look,zoom,
    press:code=>press(code,buttons),
    release:code=>buttons.delete(code),
    clear(){buttons.clear();sx=sz=0}
  }
  function endPointer() {
    if (pointer!==null && canvas.hasPointerCapture?.(pointer)) canvas.releasePointerCapture(pointer)
    pointer=null
  }
  function clear() {
    latched=false
    actions.clear?.()
    keys.clear()
    touch.clear()
    pad.clear()
    endPointer()
    tx=tz=0
  }
  const mouse=mouseLook(canvas,listen,look,enabled,actions.escape)
  listen(window,'keydown',e=>{
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || paused) return
    if (!moveCodes.has(e.code) && !actionCodes.has(e.code)) return
    if (e.target?.closest?.('input,textarea,select,[contenteditable="true"]')) return
    e.preventDefault()
    press(e.code,keys)
  })
  listen(window,'keyup',e=>keys.delete(e.code))
  listen(window,'blur',clear)
  listen(window,'pagehide',clear)
  listen(canvas.ownerDocument,'visibilitychange',()=>{if(canvas.ownerDocument.hidden)clear()})
  // A pointerdown only reports the first button. Use the matching mouse
  // events for chords so the right button can stay down through several taps.
  listen(canvas,'mousedown',e=>{
    if(!enabled()||e.sourceCapabilities?.firesTouchEvents||pointer!==null)return
    if(e.button===2){
      if(!mouse.active)mouse.engage(e)
      press('Mouse2',keys)
    }else if(e.button===0) {
      if(!mouse.active)mouse.engage(e)
      else if(mouse.loose&&!aiming())mouse.unlock()
      else press('Mouse0',keys)
    }
  })
  listen(window,'mouseup',e=>{
    if(e.button===0||e.button===2)keys.delete('Mouse'+e.button)
  })
  listen(canvas,'pointerdown',e=>{
    if (!enabled() || pointer!==null || (e.button!==0 && e.button!==2)) return
    if(e.pointerType==='mouse'||mouse.active)return
    e.preventDefault()
    px=e.clientX
    py=e.clientY
    pointer=e.pointerId
    canvas.setPointerCapture?.(pointer)
  })
  listen(canvas,'pointermove',e=>{
    if (pointer!==e.pointerId || paused) return
    look(e.clientX-px,e.clientY-py)
    px=e.clientX
    py=e.clientY
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture']) {
    listen(canvas,event,e=>{if (pointer===e.pointerId) endPointer()})
  }
  listen(canvas,'contextmenu',e=>e.preventDefault())
  listen(canvas,'wheel',e=>{
    if (!enabled() || e.ctrlKey) return
    e.preventDefault()
    zoom(e.deltaY)
  },{passive:false})
  function axis(pos,alt,neg,other,analog) {
    return clamp(Number(held(pos)||held(alt))-Number(held(neg)||held(other))+analog,-1,1)
  }
  return {
    move,look,press,release:code=>touch.delete(code),pad,clear,disarm,
    configure:mouse.configure,freeLook:mouse.engage,releaseMouse:mouse.unlock,
    get aiming(){return aiming()},
    get firing(){return held('KeyX')||held('Mouse0')},
    get locked(){return mouse.active},
    get loose(){return mouse.loose},
    get x() {return axis('KeyD','ArrowRight','KeyA','ArrowLeft',tx+sx)},
    get z() {return axis('KeyW','ArrowUp','KeyS','ArrowDown',tz+sz)},
    get run() {return held('ShiftLeft')||held('ShiftRight')},
    get brake() {return held('Space')},
    setPaused(value) {paused=value;if(paused)mouse.unlock();clear()},
    dispose() {
      mouse.unlock()
      clear()
      for(const off of registered) off()
      canvas.style.touchAction=oldTouch
    }
  }
}
