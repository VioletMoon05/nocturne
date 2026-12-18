// Standard layout. The same positional marks work on pads with different
// printed legends, including those with the face buttons in reverse order.
const faces=['bottom','right','left','top']
const directions=['up','down','dleft','dright']
const shoulders=['lb','rb','lt','rt']
const captions={
  bottom:'Bottom button',right:'Right button',left:'Left button',top:'Top button',
  up:'D-pad up',down:'D-pad down',dleft:'D-pad left',dright:'D-pad right',dpad:'D-pad',
  ls:'Left stick',rs:'Right stick',lb:'Left shoulder',rb:'Right shoulder',
  lt:'Left trigger',rt:'Right trigger',start:'Start',select:'Select'
}
function symbol(id) {
  const face=faces.indexOf(id),direction=directions.indexOf(id)
  let path=''
  if(face>=0){
    path=[[12,19],[19,12],[5,12],[12,5]].map(([x,y],i)=>
      '<circle cx="'+x+'" cy="'+y+'" r="'+(i===face?3.8:3)+'" '+
      (i===face?'fill="currentColor"':'opacity=".72"')+'/>').join('')
  }else if(direction>=0||id==='dpad'){
    path='<path d="M8 2h8v6h6v8h-6v6H8v-6H2V8h6Z"/>'
    if(direction>=0)path+='<path fill="currentColor" stroke="none" d="M9 3h6v6l-3 2-3-2Z" transform="rotate('+[0,180,-90,90][direction]+' 12 12)"/>'
  }else if(shoulders.includes(id)){
    // Both rows stay visible. Short shoulders sit above the long triggers.
    path=shoulders.map((key,i)=>{
      const shape=i<2?'M1 9V8q0-5 5-5h4v6Z':'M2 12h8v4l-3 5H4q-2 0-2-2Z'
      return '<path d="'+shape+'" '+(i%2?'transform="translate(24 0) scale(-1 1)" ':'')+
        (key===id?'fill="currentColor"':'opacity=".61" stroke-width="1.3"')+'/>'
    }).join('')
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">'+path+'</svg>'
}
const glyphs=new Map()
for(const [id,name] of Object.entries(captions)){
  const icon=faces.includes(id)||directions.includes(id)||shoulders.includes(id)||id==='dpad'
  glyphs.set(id,'<span class="pad-glyph '+(icon?'pad-icon':'pad-word')+'" role="img" aria-label="'+name+'" title="'+name+'">'+(icon?symbol(id):name)+'</span>')
}
export function padGlyph(id){return glyphs.get(id)??''}

const prompts={
  WASD:'ls','W S':'ls','Shift + W':'lb',Shift:'lb',Space:'bottom',C:'top',
  E:'left',Enter:'left',Esc:'right',F:'right',U:'rb','Click / X':'rt',X:'rt',Q:'lt'
}
export function padHint(key,state) {
  if(key==='E'&&state?.aiming)return padGlyph('right')
  if(key==='WASD'&&(state?.driving||state?.boating))return padGlyph('rt')
  return padGlyph(prompts[key])
}
export function padLookHint(state) {
  if(state.railStart)return 'Left shoulder · Run to vault'
  if(state.boating&&state.boat?.automatic)return 'Left stick · Steer'
  if(state.driving||state.boating)return 'Right trigger · Throttle'
  if(state.aiming)return 'Right stick · Aim'
  if(state.canAim)return 'Left trigger · Aim'
  return 'Right stick · Look'
}

// Each note is latched to its physical button until release. The accidental
// modifier changes subsequent notes without re-striking an existing chord.
const notes=[
  [14,'dleft','KeyA','KeyW'],[12,'up','KeyS','KeyE'],[15,'dright','KeyD'],
  [13,'down','KeyF','KeyT'],[2,'left','KeyG','KeyY'],[3,'top','KeyH','KeyU'],
  [0,'bottom','KeyJ'],[5,'rb','KeyK']
]
function benchLabels() {
  const added=[],letters=document.getElementById('key-letters')
  function add(target,html) {
    if(!target)return
    const hint=document.createElement('span')
    hint.className='pad-bench'
    hint.innerHTML=html
    target.before(hint)
    added.push(hint)
  }
  add(document.querySelector('#sit-in kbd'),padGlyph('left'))
  add(document.querySelector('#pedal kbd'),padGlyph('rt'))
  add(document.querySelector('#stand-up kbd'),padGlyph('right'))
  add(document.querySelector('#bench .playing .keyboard'),padGlyph('lt')+' Sharps')
  if(letters)for(const label of letters.children) {
    const key=label.dataset.code
    const note=notes.find(([,,white,black])=>white===key||black===key)
    if(!note)continue
    const mark=document.createElement('i')
    mark.className=note[3]&&note[2]===key?'pad-bench pad-natural':'pad-bench'
    mark.innerHTML=symbol(note[1])
    label.append(mark)
    added.push(mark)
  }
  return {
    sharp(value){letters?.classList.toggle('pad-sharp',value)},
    dispose(){letters?.classList.remove('pad-sharp');for(const mark of added)mark.remove()}
  }
}

const clamp=(value,low,high)=>Math.min(high,Math.max(low,value))
const bit=i=>1<<i
function stick(axis,index,dead,previous) {
  const x=axis[index]||0,y=axis[index+1]||0,r=Math.hypot(x,y)
  const length=r<=dead?0:(Math.min(r,1)-dead)/(1-dead)
  previous.x=length?x*length/r:0
  previous.y=length?y*length/r:0
  previous.length=length
  previous.engaged=r>(previous.engaged ? .35 : .50)
  if(!length)previous.blocked=false
}
function trigger(button){
  const value=button?.value??Number(!!button?.pressed)
  return value>.04?Math.min(value,1):0
}
function sample(slot,pad,dead){
  const {left,right}=slot
  const moved=left.engaged,looked=right.engaged
  stick(pad.axes,0,dead,left)
  stick(pad.axes,2,dead,right)
  slot.pad=pad
  slot.lt=trigger(pad.buttons[6])
  slot.rt=trigger(pad.buttons[7])
  let down=0
  for(let i=0;i<16;i++){
    const pressed=i===6?slot.lt>(slot.down&bit(i) ? .1 : .18):
      i===7?slot.rt>(slot.down&bit(i) ? .14 : .24):pad.buttons[i]?.pressed
    if(pressed)down|=bit(i)
  }
  // Analog triggers remain blocked until fully released, even if they
  // briefly cross back below the digital firing threshold.
  slot.live=down|(slot.lt?bit(6):0)|(slot.rt?bit(7):0)
  slot.blocked&=slot.live
  slot.edge=down&~slot.down&~slot.blocked
  slot.down=down
  slot.used=!!slot.edge||(!moved&&left.engaged)||(!looked&&right.engaged)
}
function block(slot){
  slot.blocked=slot.live
  slot.edge=0
  slot.left.blocked=!!slot.left.length
  slot.right.blocked=!!slot.right.length
}
function direction(down,stick,latched){
  for(let i=0;i<4;i++)if(down&bit(12+i))return ['up','down','left','right'][i]
  if(stick.blocked||stick.length<(latched ? .29 : .48))return ''
  // Don't alternate rows and tabs as small fluctuations cross a diagonal.
  const horizontal=latched==='left'||latched==='right'
  const vertical=latched==='up'||latched==='down'
  const slope=horizontal ? .8 : vertical ? 1.25 : 1
  if(Math.abs(stick.x)>Math.abs(stick.y)*slope)return stick.x<0?'left':'right'
  return stick.y<0?'up':'down'
}
function feedback(state,prefs){
  let health,impact,shots,hits,airborne,motor
  function stop(){
    try{motor?.reset?.()?.catch?.(()=>{})}catch{}
    motor=null
  }
  function update(pad){
    const landing=state.airborne||state.vaulting
    let strength=0,buzz=0,duration=0
    if(state.health<health){
      strength=.66;buzz=.39;duration=122
    }else if(state.impact!==impact&&state.impact?.power>1.2){
      strength=clamp(state.impact.power/11,.2,.92);buzz=.32;duration=128
    }else if(state.hits>hits||state.shots>shots){
      strength=state.hits>hits ? .54 : .24;buzz=.59;duration=68
    }else if(airborne&&!landing&&!state.outcome){
      strength=.29;buzz=.1;duration=80
    }
    health=state.health
    impact=state.impact
    shots=state.shots
    hits=state.hits
    airborne=landing
    if(!pad||!prefs.vibration){stop();return}
    if(!duration)return
    // A pad may disconnect between reading a frame and issuing a pulse.
    try{
      motor=pad.vibrationActuator
      motor?.playEffect?.('dual-rumble',{duration,strongMagnitude:strength,weakMagnitude:buzz})?.catch?.(()=>{})
    }catch{}
  }
  return update
}

export function createPad({controls,state,command,mode,prefs,device,piano,roof}){
  const game=controls.pad
  const labels=benchLabels()
  const slots=new Map(),playing=new Map()
  const rumble=feedback(state,prefs)
  let active=null,screen=mode(),repeat='',delay=0
  let sleeping=document.hidden,rearm=false,disposed=false

  function release(){
    game.clear()
    for(const code of playing.values())piano(code,false)
    playing.clear()
    labels.sharp(false)
    repeat=''
    delay=0
    rumble(null)
  }
  function reset(){
    release()
    for(const slot of slots.values())block(slot)
  }
  function lost(index){
    const slot=slots.get(index)
    if(!slot)return
    if(active===slot){
      const wasPlaying=document.body.dataset.input==='pad'
      reset()
      active=null
      if(wasPlaying)command('disconnect')
    }
    slots.delete(index)
  }
  function unplug(e){lost(e.gamepad.index)}
  function blur(){sleeping=true;rearm=true;reset()}
  function focus(){sleeping=document.hidden}
  function visibility(){if(document.hidden)blur();else focus()}
  window.addEventListener('gamepaddisconnected',unplug)
  window.addEventListener('blur',blur)
  window.addEventListener('focus',focus)
  window.addEventListener('pagehide',blur)
  window.addEventListener('pageshow',focus)
  document.addEventListener('visibilitychange',visibility)

  function bench(down,edge){
    if(edge&bit(1)){piano('Escape',true);return}
    const sharp=!!(down&bit(6))
    labels.sharp(sharp)
    for(const [index,code] of playing)if(!(down&bit(index))){
      playing.delete(index)
      piano(code,false)
    }
    if(edge&bit(7)){playing.set(7,'Space');piano('Space',true)}
    for(const [index,,white,black] of notes)if(edge&bit(index)){
      const code=sharp&&black?black:white
      playing.set(index,code)
      piano(code,true)
    }
  }
  function navigate(down,edge,dt){
    if(edge&bit(1))return command('back')
    if(edge&bit(0))return command('accept')
    if(edge&bit(4))return command('prev')
    if(edge&bit(5))return command('next')
    if(edge&bit(2)&&(screen==='map'||screen==='journal'))return command('mark')
    const {left,right}=active
    let action=direction(down,left,repeat)
    if(screen==='map'){
      if(edge&bit(3))return command('center')
      if(!right.blocked&&right.length)command('pan',right.x*dt*610,right.y*dt*610)
      if(down&bit(6))action='zoomOut'
      if(down&bit(7))action='zoomIn'
    }
    if(action!==repeat){
      repeat=action
      delay=.34
      if(action)command(action)
    }else if(action&&(delay-=dt)<=0){
      delay=.105
      command(action)
    }
  }
  function play(down,edge,dt){
    if(edge&bit(14))return command('journal')
    if(state.outcome){game.clear();block(active);return}
    const {left,right,blocked,lt,rt}=active
    const vehicle=state.driving||state.boating
    const drive=(blocked&bit(7)?0:rt)-(blocked&bit(6)?0:lt)
    const x=left.blocked?0:left.x
    game.move(x,vehicle?drive:left.blocked?0:-left.y)
    if(!right.blocked&&right.length){
      // lens.look uses .0046 rad per horizontal unit and .0037 vertically.
      // Squaring the radial response leaves room for small corrections.
      const k=right.length*dt*clamp(prefs.stick/100,.05,5)
      game.look(right.x*k*790,right.y*k*634*(prefs.invert?-1:1))
    }
    if(down&bit(12))game.zoom(-dt*540-(edge&bit(12)?42:0))
    if(down&bit(13))game.zoom(dt*540+(edge&bit(13)?42:0))
    const lowering=(edge&(bit(1)|bit(2)))&&(state.aiming||controls.aiming)
    if(edge&bit(2)){
      if(piano('Enter',true))return
      game.press('KeyE')
    }
    if(!(down&bit(2)))game.release('KeyE')
    if(edge&bit(1)){
      if(vehicle)game.press('KeyF')
      else if(lowering)game.press('KeyE')
    }
    if(!(down&bit(1)))game.release('KeyF')
    if(edge&bit(5)&&state.driving)roof()
    if(edge&bit(3))game.press('KeyC')
    if(!(down&bit(3)))game.release('KeyC')
    if(edge&bit(4))game.press('ShiftLeft')
    if(!(down&bit(4)))game.release('ShiftLeft')
    if(edge&bit(0))game.press('Space')
    if(!(down&bit(0)))game.release('Space')
    // Fire only on a fresh pull while on foot. Holding the throttle through
    // a vehicle exit must never turn it into a shot.
    const armed=!vehicle&&state.canAim&&!lowering
    if(armed&&(edge&bit(6)))game.press('Mouse2')
    if(!armed||!(down&bit(6)))game.release('Mouse2')
    if(armed&&(edge&bit(7)))game.press('KeyX')
    if(!armed||!(down&bit(7)))game.release('KeyX')
  }
  function poll(dt){
    if(disposed)return
    let pads
    try{pads=navigator.getGamepads?.()}catch{}
    for(const [index,slot] of slots){
      const pad=pads?.[index]
      if(!pad?.connected||pad.mapping!=='standard'||pad.id!==slot.pad.id)lost(index)
    }
    if(screen!==mode()){reset();screen=mode()}
    if(!pads||sleeping)return
    const dead=clamp(prefs.deadzone/100,0,.65)
    let next=null,priority=0
    for(const pad of pads){
      if(!pad?.connected||pad.mapping!=='standard')continue
      let slot=slots.get(pad.index)
      if(!slot){
        slot={left:{},right:{},down:0,blocked:0}
        slots.set(pad.index,slot)
      }
      sample(slot,pad,dead)
      if(rearm){block(slot);continue}
      // A resting pad with some drift mustn't eat the first button press
      // from a second pad. Prefer buttons, then large, then fine movements.
      const analog=slot.left.length||slot.right.length||slot.lt||slot.rt
      const intent=slot.edge?3:slot.used?2:!active&&analog?1:0
      if(intent>priority||(intent&&intent===priority&&slot===active)){
        next=slot
        priority=intent
      }
    }
    rearm=false
    if(next&&next!==active){
      if(active){
        release()
        block(active)
      }
      active=next
    }
    if(!active)return
    const {edge}=active,down=active.down&~active.blocked
    if(active.used)device('pad')
    dt=clamp(dt,0,.1)
    rumble(screen==='game'&&document.body.dataset.input==='pad'?active.pad:null)
    if(edge&bit(9))command(screen==='title'?'accept':'pause')
    else if(screen==='piano')bench(down,edge)
    else if(edge&bit(8)&&(screen==='game'||screen==='map'||screen==='pause'))command('map')
    else if(screen==='game')play(down,edge,dt)
    else navigate(down,edge,dt)
    if(screen!==mode()){reset();screen=mode()}
  }
  function dispose(){
    if(disposed)return
    disposed=true
    reset()
    slots.clear()
    labels.dispose()
    window.removeEventListener('gamepaddisconnected',unplug)
    window.removeEventListener('blur',blur)
    window.removeEventListener('focus',focus)
    window.removeEventListener('pagehide',blur)
    window.removeEventListener('pageshow',focus)
    document.removeEventListener('visibilitychange',visibility)
  }
  return {poll,reset,dispose}
}
