import * as THREE from 'three'
import { createInk } from './render/ink.js'
import { createPrint } from './render/print.js'
import { createSight } from './render/sight.js'
import { entryPrints } from './render/entryPrint.js'
import { createAtmosphere } from './render/atmosphere.js'
import { createFixtures } from './render/fixtures.js'
import { createBeams } from './render/beams.js'
import { createShadow } from './render/shadow.js'
import { createSound } from './render/jazz.js'
import { createBench } from './render/bench.js'
import { createMidnight } from './render/midnight.js'
import { createCity } from './city.js'
import { StreetScene } from './people/companyRig.js'
import { createPeople, preloadWardrobe } from './people.js'
import { preloadCompany } from './people/companyWear.js'
import { warmMonarch, preloadMonarch } from './people/monarch.js'
import { warmCast } from './people/tramPortraits.js'
import { rehearsePatrol } from './render/patrolLamp.js'
import { rivergate } from './city/river.js'
import { createWater } from './render/water.js'
import { createRearView } from './render/rearView.js'
import { art } from './render/atelier.js'
import { wayfinding } from './render/wayfinding.js'
import { streetTitle } from './render/engrave.js'
import { padHint, padLookHint } from './play/pad.js'
import { warmStartup, createQuality } from './play/quality.js'
import { places } from './play/places.js'

const byId=id=>document.getElementById(id)
const names=new Map(places.map(place=>[place.id,place.title]))

export async function boot(shell,prefs){
  let ready=false, paused=false, running=true, idle=false
  let now=0, previous=0, lastPaint=0, lastPoll=0
  const canvas=byId('city')
  const renderer=new THREE.WebGLRenderer({
    canvas, alpha:false, antialias:false, powerPreference:'high-performance'
  })
  const warmImages=warmStartup(renderer,prefs)
  preloadWardrobe(warmImages?renderer:null)
  renderer.info.autoReset=false
  renderer.setClearColor(0x070d1a)
  renderer.toneMapping=THREE.NoToneMapping
  renderer.outputColorSpace=THREE.SRGBColorSpace
  const scene=new StreetScene()
  const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.04,1450)
  camera.position.set(-2,97.36,-6.25)
  camera.lookAt(-2.3,97.41,-9)
  const seed=193706
  const colors=createInk()
  if(art)void preloadCompany(scene,colors.ink,warmImages?renderer:null)
  const streamliner=warmImages?preloadMonarch(renderer):null
  const atmosphere=createAtmosphere(scene,seed)
  const midnight=createMidnight({scene,camera,atmosphere})
  colors.celebrate(midnight)
  const print=createPrint(renderer,atmosphere)
  const preheat=renderer.extensions.has('KHR_parallel_shader_compile')
  const postReady=preheat ? print.preparePasses(scene) : null
  const wardrobe=preheat ? colors.warmWardrobe() : null
  if(wardrobe){
    warmCast(wardrobe,colors.ink)
    warmMonarch(wardrobe,colors.ink)
  }
  const castReady=wardrobe ? print.prepare(wardrobe,camera) : null
  const fixtures=createFixtures(scene,colors.ink,atmosphere,colors.lights,camera)
  const beams=createBeams(scene,atmosphere)
  const sound=createSound(camera,midnight)
  sound.levels(prefs)
  sound.prime()
  const pauseListeners=new Set()
  const rearView=createRearView(renderer,scene)
  const context={
    rearView, streamliner, renderer, scene, camera, canvas, seed, sound, midnight, steam:atmosphere.steam, beam:beams.beam, balloon:fixtures.balloon,
    onPause:callback=>pauseListeners.add(callback),
    escape:()=>{if(ready&&!paused)shell.pause()},
    ink:colors.ink, lights:colors.lights, palette:colors.palette, glow:atmosphere.glow, lightPoints:atmosphere.points
  }
  // The opening rule advances with completed build stages so the player
  // can see where a cold start is spending its time.
  function stage(name,step) {
    const card=byId('opening')
    if(!card)return
    card.querySelector('.opening-note').textContent=name
    card.style.setProperty('--ready',String(step/7))
  }
  stage('Building the arcades',1)
  // Yield to browser input, image decodes and ordinary network completion
  // callbacks. Prioritised scheduler continuations alone can starve fetch.
  let tasks=0
  const nextTask=()=>++tasks%3&&globalThis.scheduler?.yield
    ?globalThis.scheduler.yield():new Promise(done=>setTimeout(done,0))
  await nextTask()
  const water=rivergate?createWater(context):null
  if(water)context.water=water
  // Link the masonry and storefront shaders while the rest of the city
  // is being built. The final pass reuses these same meshes and programs.
  let skylineReady
  const onSkyline=()=>{if(preheat)skylineReady=print.prepare(scene,camera)}
  const city=await createCity({...context,onSkyline},(label,fraction)=>{
    stage(label,1+fraction*3.8)
    return nextTask()
  })
  stage('Dressing the cast',5)
  const stageReady=preheat ? print.prepare(scene,camera) : null
  const riverReady=preheat ? water?.prepare(print.prepare) : null
  await nextTask()
  const people=createPeople({...context,city})
  print.setCompany?.(people,city)
  const shadow=createShadow(renderer,scene,people.hero,colors.lights,camera,colors.ink.danceShadow,city.floor)
  stage('Lighting the city',6)
  const p=people.state
  const hud=byId('hud')
  const bench=createBench({...context,people,hud,canStart:()=>!paused&&people.view().focus==='piano'})
  const bearing=wayfinding({hud,camera,people,city,arrival:false})
  const quality=createQuality({renderer,camera,canvas,print,water,prefs})
  function redraw(){
    idle=false
    previous=lastPoll=lastPaint=0
    quality.reset()
  }
  function suspend(flag){
    if(flag)bench.end()
    paused=flag
    people.setPaused(paused)
    for(const listener of pauseListeners)listener(paused)
    sound.setPaused(paused||document.hidden,document.hidden)
    hud.hidden=paused
    redraw()
  }
  let fade
  function relocate(id,keep=true){
    if(p.outcome&&keep)return
    fade?.cancel()
    bearing.clear()
    bench.end()
    people.teleport(id,keep)
    if(!prefs.motion)fade=canvas.animate([{opacity:0},{opacity:0,offset:.09},{opacity:1}],{duration:430,easing:'ease-out'})
    redraw()
  }
  people.teleport('rail',false)
  shell.connect({people,city,bench,bearing,sound,midnight,quality,suspend,relocate,redraw})
  if(import.meta.env.DEV && new URLSearchParams(location.search).has('qa')){
    window.nocturneTest={get ready(){return ready},people,city,camera,sound,quality,prefs,bench,midnight,renderer,scene,bearing}
  }
  function resize(){quality.resize();redraw()}
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)shell.pause()
    sound.setPaused(document.hidden||paused,document.hidden)
    redraw()
  })
  window.addEventListener('pagehide',event=>{
    if(event.persisted){shell.pause();sound.setPaused(true,true);return}
    running=false
    renderer.setAnimationLoop(null)
    shell.dispose()
    quality.dispose()
    water?.dispose()
    rearView.dispose()
    sound.dispose()
  })
  window.addEventListener('pageshow',event=>{
    if(event.persisted){resize();sound.setPaused(document.hidden||paused)}
  })
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();shell.pause();running=false})
  canvas.addEventListener('webglcontextrestored',()=>{running=true;resize()})
  window.addEventListener('resize',resize)
  touchInputs(people.controls)
  function currentPlace() {
    const {position,focus}=people.view()
    const [x,,z]=position
    if (p.midnightView||p.place==='midnight')return 'midnight'
    if(p.dancing)return 'ballroom'
    if(p.boating)return 'boat'
    if (p.flying) return 'balloon'
    if (p.flight && x< -12.47 && z< -9.5) return 'dock'
    if (p.elevated) return 'elevated'
    if (p.tramRide) return 'tram'
    if (p.railStart) return 'rail'
    if (names.has(focus)) return focus
    if (p.place==='rooftop') {
      if (x>=34.76 && z>=35.36) return 'clock'
      if (x>=34.76 && z>12.56) return 'bridge'
      if (x>=34.76) return 'meridian'
      if (x>=12.54) return 'bridge'
    }
    if (p.place==='lounge' && (focus==='window' || (x< -7.1 && z>2.3 && z<8.6))) return 'window'
    if (p.place==='street' && !p.driving && (z>21 && z<27 || x>4.51 && x<14.71 && z>14.09 && z<17.31)) return 'avenue'
    return p.place
  }
  let lastTip='', lastPlace='', lastDriving=false, lastInput=null, lastRide=null, lastFlight='',lastHover=false
  let lastBoarding=false
  const sight=byId('sight'), aim=byId('aim'), fire=byId('fire')
  const paintSight=createSight(sight)
  const mouseHint=byId('mouse-hint')
  const tip=byId('prompt'), action=byId('act')
  const response=byId('response'), pursuit=byId('pursuit'), health=byId('health')
  const bearingFlash=byId('impact-bearing'), ending=byId('ending'), curtain=byId('curtain')
  let lastRank='',lastHealth=-1,lastOutcome='',returnLight=0
  function updateResponse(dt) {
    if(lastOutcome!==p.outcome){
      if(!p.outcome)returnLight=1
      lastOutcome=p.outcome
      hud.classList.toggle('ending',!!p.outcome)
      ending.hidden=!p.outcome
      ending.textContent=p.outcome==='arrested'?'In custody':p.outcome?'Down':''
    }
    if(p.outcome||returnLight>0){
      const t=p.outcomeTime
      ending.style.opacity=String(Math.min(1,Math.max(0,(t-.38)*2.1),Math.max(0,(3.31-t)*2.4)))
      const dim=p.outcome?Math.max(0,Math.min(1,(t-2.5)/.84)):returnLight
      curtain.hidden=dim<=0
      curtain.style.opacity=String(dim)
      returnLight=Math.max(0,returnLight-2.5*dt)
    }else if(!curtain.hidden)curtain.hidden=true
    if(hud.hidden||p.outcome)return
    const rank=p.wanted?(p.police||'Police'):''
    const label=rank+p.wanted
    const hp=Math.ceil(p.health)
    if(label!==lastRank||hp!==lastHealth){
      lastRank=label
      lastHealth=hp
      response.hidden=!p.wanted&&hp>=100
      pursuit.hidden=!p.wanted
      pursuit.textContent=rank
      pursuit.dataset.rank='◆'.repeat(p.wanted||0)
      health.setAttribute('aria-valuenow',hp)
      health.toggleAttribute('data-low',hp<30)
      health.firstElementChild.style.transform='scaleX('+hp/100+')'
    }
    if(p.hurt>0){
      bearingFlash.hidden=false
      bearingFlash.style.opacity=String(p.hurt)
      bearingFlash.firstElementChild.style.transform='translate(-50%,-50%) rotate('+p.hurtAngle+'rad)'
    }else if(!bearingFlash.hidden)bearingFlash.hidden=true
  }
  function updateHUD() {
    bearing.tick()
    bench.update()
    if (hud.hidden) return
    const looking=people.controls.locked,loose=people.controls.loose
    const active=!!p.aiming
    if(sight.hidden===active){
      sight.hidden=fire.hidden=!active
      hud.classList.toggle('aiming',active)
      aim.setAttribute('aria-pressed',String(active))
      aim.textContent=active?'Lower':'Aim'
      aim.dataset.code=active?'KeyE':'KeyQ'
    }
    if(aim.hidden===!!p.canAim)aim.hidden=!p.canAim
    const device=document.body.dataset.input
    const hint=device==='pad'?padLookHint(p):loose&&!active?'Click to release':p.canAim&&!active?(looking?'Right click to aim':'Click to look · Q to aim'):looking?'Esc for menu':'Click to look'
    if(mouseHint.textContent!==hint)mouseHint.textContent=hint
    hud.classList.toggle('basket',p.flying&&p.flightView==='basket')
    const express=!!p.elevated
    const address= (p.place==='street'||p.place==='marina'||p.place==='rooftop'&&!p.flying)
      ?streetTitle(people.hero.position,rivergate,p.driving):''
    const place=p.onWheel?'The Empress'+(p.wheelCar?' · '+p.wheelCar:''):express?'The Lark'+(p.station?' · '+p.station:''):p.boating?'Rivergate':p.midnightView?'Twelve on the Meridian':p.place==='midnight'?'The observatory':p.dancing?'Midnight Turn':p.place==='ballroom'?'The ballroom':
      p.tramRide?'Line 24'+(p.station?' · '+p.station:''):p.railStart?'Brass View':address||names.get(currentPlace())||'Nocturne'
    hud.classList.toggle('turn-queued',!!p.dancing&&!!p.turnQueued)
    const boarding=!!p.boat?.boarding||!!p.transfer
    tip.hidden=!!p.transfer&&!p.hint
    if (lastPlace!==place || p.driving!==lastDriving || p.tramRide!==lastRide || boarding!==lastBoarding ||
        p.flight!==lastFlight || p.hover!==lastHover) {
      const flying=!!p.flying, cruise=p.flight==='cruise'
      hud.classList.toggle('aloft',flying)
      hud.classList.toggle('motoring',!!p.driving)
      hud.classList.toggle('dancing',!!p.dancing)
      byId('angle').setAttribute('aria-label',p.dancing?'Leave the dance':'Change view')
      byId('place').textContent=place
      byId('speed').hidden=boarding || (!p.driving && !flying && !p.boating)
      byId('horn').hidden=boarding || (!p.driving && !p.boating)
      byId('run').hidden=boarding || express || !!p.tramRide || (flying&&!cruise)
      byId('stick').hidden=express || !!p.tramRide || (flying&&!cruise&&p.flight!=='ascent')
      byId('stick').setAttribute('aria-label',flying?'Change height or turn':p.boating?'Steer the boat':p.driving?'Drive':'Move')
      byId('run').textContent=flying?(p.hover?'Fly':'Hover'):p.driving||p.boating?'Brake':'Run'
      byId('run').dataset.code=p.driving||p.boating||flying?'Space':'ShiftLeft'
      lastFlight=p.flight
      lastHover=p.hover
      lastBoarding=boarding
      lastPlace=place
      lastDriving=p.driving
      lastRide=p.tramRide
    }
    if (p.driving) byId('speed').textContent=Math.round(p.speed*2.237)+' mph'
    if (p.boating) byId('speed').textContent=Math.round(Math.abs(p.boat.speed)*1.944)+' kn'
    else if (p.flying) byId('speed').textContent=Math.round(p.altitude)+' m'
    byId('jump').hidden=!!(p.transfer||p.onWheel||p.riding||p.tramRide||p.boating||p.driving||p.flying||p.dancing||p.elevated)
    let message=p.hint || (p.driving?'WASD  ·  Drive':'WASD  ·  Move')
    if(((p.transfer||p.onWheel)&&!p.hint)||p.vaulting||p.airborne)message=''
    else if(p.riding&&!p.touring)message='WASD  ·  Walk in lift'
    else if(!p.touring&&!p.flying&&!p.dancing&&!p.boating&&!p.elevated&&!p.onWheel&&!p.tramRide&&!p.aiming&&!p.transfer&&innerWidth>=1040){
      if(!p.hint&&!p.driving&&!p.railStart)message+='      Space  ·  Jump'
      message+='      C  ·  '+(p.firstPerson?'Third person':'First person')
    }
    if (p.flight==='cruise' || p.flight==='ascent') {
      message='E  ·  Return      C  ·  View      W S  ·  Altitude'
      if(p.flight==='cruise')message+='      Space  ·  '+(p.hover?'Fly':'Hover')
    }
    if (message!==lastTip || lastInput!==device) {
      lastInput=device
      lastTip=message
      const hints=message.split(/\s{4,}/)
      tip.replaceChildren()
      let verb=message
      let primary=''
      for (const text of hints) {
        const parts=text.split(/\s*·\s*/)
        if (parts.length===2) {
          const key=document.createElement('kbd')
          const glyph=device==='pad'&&padHint(parts[0],p)
          if(glyph)key.innerHTML=glyph
          else key.textContent=parts[0]
          tip.append(key)
          if (!primary || (p.boating && parts[0]==='E')) {primary=parts[0];verb=parts[1]}
        }
        tip.append(parts.at(-1))
      }
      tip.classList.toggle('emphasis',primary==='E')
      action.textContent=verb
      action.dataset.code=primary==='C'?'KeyC':'KeyE'
      action.hidden=(!['E','C'].includes(primary)) || !!p.riding || (express&&p.elevatedPhase?.startsWith("stepping")) || !p.hint || primary==='Space' || (p.driving&&!primary) || ((p.flying||p.dancing)&&primary!=='E')
    }
  }
  function frame(t){
    if(!running||document.hidden)return
    if(ready)shell.poll(lastPoll?Math.min(.08,(t-lastPoll)*.001):0)
    lastPoll=t
    if(paused&&idle)return
    if(!paused&&ready&&!quality.allow(t))return
    const dt=previous?Math.max(0,Math.min(.075,(t-previous)*.001)):0
    previous=t
    renderer.info.reset()
    if(!paused){
      now+=dt
      midnight.update(dt)
      people.update(dt,now)
      updateResponse(dt)
      city.update(dt,now,people)
      water?.update(p,dt,now)
      fixtures.update(now)
      atmosphere.update(now,p.fingertip,camera,sound,p)
      beams.update(camera)
      colors.update(camera,dt,now)
      shadow.update(dt,p.firstPerson && !p.driving && !p.tramRide && !p.elevated && !p.touring && !p.flying && !p.dancing && !p.onWheel)
      sound.update(p,now,city.clockTime,city)
      if(ready){quality.measure(t);shell.tick(dt)}
    }
    const plate=approach&&p.transfer&&p.transfer!=='exiting'&&approach(people.roadCast.boarding,now)
    if(plate)plate.frustumCulled=false
    try { print.render(scene,camera,now,0,city.bridgeAngle) }
    finally { if(plate)plate.frustumCulled=true }
    rearView.render(now,quality.tier,quality.autoScale,city.group,camera)
    if (paused) idle=true
    if (t-lastPaint>60 || !lastPaint || (!hud.hidden && sight.hidden===!!p.aiming)) {
      updateHUD()
      lastPaint=t
    }
    if (!hud.hidden && !sight.hidden)paintSight(p.flash,p.hit>0)
    if(!ready){
      byId('opening')?.style.setProperty('--ready','1')
      ready=true
      shell.ready()
      people.appear()
      idle=paused
    }
  }
  sound.prepareStreet(city)
  // Select the close cast after the arrival shot has positioned the eye.
  // The rest of the district can dress while the first scene plays.
  let deadline
  const actors=Promise.race([
    people.readyNear.then(()=>true),
    new Promise(done=>{deadline=setTimeout(()=>done(false),6000)})
  ]).finally(()=>clearTimeout(deadline))
  if (preheat) {
    // Program linking can run on another thread while we construct the
    // skyline and characters. A slow driver can still fall back to drawing.
    const pending=Promise.all([postReady,castReady,skylineReady,stageReady,riverReady,print.prepare(scene,camera),shadow.prepare()])
    await Promise.race([
      pending,
      new Promise(done=>setTimeout(done,2400))
    ])
  }
  stage('Tuning the orchestra',6.5)
  await actors
  // Link completion and first use are separate steps. In the pinned
  // Three.js build the first uniform lookup also validates the shader and
  // fetches its attribute locations. Do it here before a scene change
  // would force the driver to flush a queue full of new geometry.
  if(preheat)for(const shader of renderer.info.programs||[]) {
    if(shader.program&&shader.isReady?.())shader.getUniforms?.()
  }
  stage('Raising the curtain',6.83)
  await nextTask()
  const firstPass=warmImages?prepareEngravings(renderer,scene):[]
  const approach=warmImages?null:entryPrints(scene,renderer,camera)
  for(const mesh of firstPass)mesh.frustumCulled=false
  const removeProbe=rehearsePatrol(scene,wardrobe)
  try { frame(performance.now()) }
  finally {
    removeProbe?.()
    for(const mesh of firstPass)mesh.frustumCulled=true
  }
  previous=0
  renderer.setAnimationLoop(frame)
}

// Preflight the large photo sheets and selected street artwork. A turn off
// Star Avenue can expose the Lark dials, foundry plate and bus adverts.
// Keep the other signs demand-loaded.
function prepareEngravings(renderer,scene) {
  const done=new Set(),firstPass=[]
  function check(t,mesh) {
    if(!t||!t.isTexture||done.has(t))return
    done.add(t)
    // ANGLE can defer native shader work until the first draw with
    // the actual vertex layout. Submit one mesh per marked plate on
    // the opening frame, even beyond the frustum. GPU clipping applies.
    if(t.userData?.streetPrint&&mesh?.frustumCulled)firstPass.push(mesh)
    const a=t.image
    if(t.userData?.streetPrint||a instanceof HTMLImageElement&&a.complete&&a.naturalWidth*a.naturalHeight>=1024*1024){
      renderer.initTexture(t)
    }
  }
  scene.traverse(n=>{
    const m=n.material
    if(!m)return
    check(m.map,m.defines?.INK_SCAN?n:null)
    check(m.uniforms?.map?.value)
    check(m.uniforms?.paper?.value)
    check(m.uniforms?.plate?.value,n)
    check(m.uniforms?.grain?.value)
    check(m.uniforms?.apartments?.value)
  })
  return firstPass
}

function touchInputs(controls) {
  const stick=byId('stick'), knob=stick.firstElementChild
  let id=null, cx=0, cy=0
  function move(e) {
    if (e.pointerId!==id) return
    const x=e.clientX-cx, y=e.clientY-cy
    const r=Math.max(34,Math.hypot(x,y))
    controls.move(x/r,-y/r)
    knob.style.transform='translate('+x*34/r+'px,'+y*34/r+'px)'
  }
  stick.onpointerdown=e=>{
    if (id!==null) return
    id=e.pointerId
    stick.setPointerCapture(id)
    const box=stick.getBoundingClientRect()
    cx=box.left+box.width/2;cy=box.top+box.height/2
    move(e)
  }
  stick.onpointermove=move
  stick.onlostpointercapture=()=>{
    controls.move(0,0)
    knob.style.transform=''
    id=null
  }
  for (const button of document.querySelectorAll('#touch button')) {
    let key
    button.onpointerdown=e=>{
      key=button.dataset.code
      button.setPointerCapture(e.pointerId)
      controls.press(key)
    }
    button.onlostpointercapture=()=>controls.release(key)
  }
}
