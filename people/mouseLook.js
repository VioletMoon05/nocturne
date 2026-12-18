// Only a mouse click can begin capture. Without pointer lock, follow
// unlocked movement while the cursor is over the canvas.
export function mouseLook(canvas,listen,look,enabled,escape) {
  const doc=canvas.ownerDocument
  let pending=false, free=false, captured=false, fallbackPoint=false
  let px=0,py=0,sensitivity=1,vertical=1
  function configure({mouse,invert}={}) {
    if(Number.isFinite(mouse))sensitivity=Math.min(5,Math.max(.05,mouse/100))
    if(typeof invert==='boolean')vertical=invert?-1:1
  }
  const turn=(x,y)=>look(x*sensitivity,y*sensitivity*vertical)
  const locked=()=>doc?.pointerLockElement===canvas
  function unlock() {
    free=pending=captured=fallbackPoint=false
    if(locked())doc.exitPointerLock?.()
  }
  function failed() {
    if(!pending||locked())return
    free=enabled()
    pending=false
  }
  function engage(event){
    if(!event?.isTrusted || !['mousedown','click','pointerdown'].includes(event.type) ||
      (event.type!=='mousedown'&&event.pointerType!=='mouse') || event.sourceCapabilities?.firesTouchEvents)return
    if(!doc||doc.hidden||!doc.hasFocus()||!enabled()||pending||locked()||free)return
    // A denied request may either reject or dispatch pointerlockerror.
    pending=true
    if(!canvas.requestPointerLock){failed();return}
    try{canvas.requestPointerLock()?.catch?.(failed)}catch{failed()}
  }
  if(doc) {
    listen(doc,'pointerlockchange',()=>{
      if(locked()) {
        if(!pending||!enabled()){unlock();return}
        captured=true
        pending=free=fallbackPoint=false
      }else if(captured) {
        // Escape can be consumed by the browser with no keydown event.
        captured=false
        if(enabled()&&doc.hasFocus()&&!doc.hidden)escape?.()
      }
    })
    listen(doc,'pointerlockerror',failed)
    listen(doc,'mousemove',e=>{
      if(!enabled())return
      if(locked()) {
        if(!captured)return
        const x=e.movementX,y=e.movementY
        if(!(x||y)||!Number.isFinite(x+y))return
        turn(x*.61,y*.708)
      } else if(free){
        if(e.target!==canvas){fallbackPoint=false;return}
        if(fallbackPoint)turn((e.clientX-px)*.79,(e.clientY-py)*.86)
        px=e.clientX;py=e.clientY
        fallbackPoint=true
      }
    })
    listen(canvas,'mouseleave',()=>{fallbackPoint=false})
    listen(doc,'visibilitychange',()=>{if(doc.hidden)unlock()})
    listen(window,'blur',unlock)
    listen(window,'pagehide',unlock)
  }
  return {engage,unlock,configure,get active(){return captured||free},get loose(){return free}}
}
