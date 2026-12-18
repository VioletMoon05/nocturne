import { arcadeAmbience, arcadeLengths, cutArcadeSound } from './arcadeAmbience.js'
import { chamber } from './nacre.js'
import { createPump, pumpReach, makePumpTake, pumpDurations } from './pumpSound.js'
import { createPress, pressReach, makePressTake, pressDurations } from './pressSound.js'

// Details heard close to a doorway or service counter. A mechanical cue
// has one physical source even when the listener turns, boards, or leaves.
const clip=x=>Math.min(1,Math.max(0,x))
const ramp=x=>clip(x)*clip(x)*(3-2*clip(x))
const inside=(x,a,b,length=1)=>ramp((x-a)/length)*ramp((b-x)/length)
const tau=2*Math.PI

// Short mono effects for local fixtures. Each is rendered once on first
// approach, including the tiny unvoiced attacks of pen, spring and paper.
function impression(ctx,key){
  const rate=18000
  const length={paper:.773,lock:.352,latch:1.088,till:1.24,close:.348,kettle:2.49,
    pour:1.413,chain:1.651,creak:1.465}[key]??pressDurations[key]??pumpDurations[key]??arcadeLengths[key]
  const pcm=ctx.createBuffer(1,Math.ceil(rate*length),rate)
  const a=pcm.getChannelData(0)
  let seed=12387+key.length*113
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
  const strike=(start,frequency,decay,strength,bend=0)=>{
    const startAt=Math.floor(start*rate)
    const duration=Math.min(a.length-startAt,Math.floor(rate*decay*6))
    let wave=0
    for(let i=0;i<duration;i++){
      const t=i/rate
      wave+=tau*frequency*(1.+bend*(1.-Math.exp(-t*25.)))/rate
      const env=clip(t*1471)*Math.exp(-t/decay)*clip((duration-i)/33)
      a[startAt+i]+=strength*Math.sin(wave)*env
    }
  }
  const cloth=(at,duration,loud,coarseness=1,pitch=.63)=>{
    const startAt=Math.floor(at*rate)
    const stop=Math.min(a.length-startAt,Math.floor(duration*rate))
    let low=0,hi=0
    for(let i=0;i<stop;i++){
      const t=i/stop
      const v=random()
      hi+=pitch*(v-hi)
      low+=.134*(hi-low)
      const rub=1.+coarseness*(.193*Math.sin(t*27.)+.291*Math.sin(t*48.3)+.174*Math.sin(t*32.8))
      a[startAt+i]+=loud*rub*(hi-low)*Math.pow(Math.max(0.,Math.sin(Math.PI*t)),.71)
    }
  }
  const bell=(f,t,k,tail=1)=>{
    for(const [r,e,p] of [[1.,.204,.158],[1.014,.137,.079],[1.691,.089,.117],[2.733,.036,.087],[3.155,.054,.044]])
      strike(t,f*r,e*tail,p*k)
  }
  if(key==='lock'){
    cloth(.002,.037,.128,.72)
    strike(.005,251,.031,.191,-.08)
    strike(.008,609,.023,.118)
    strike(.013,1817,.041,.082)
    cloth(.037,.141,.068,.92,.481)
    strike(.099,179,.05,.148,-.021)
    strike(.128,923,.027,.094)
  }else if(key==='latch'){
    cloth(.006,.058,.138)
    strike(.012,336,.036,.142,-.06)
    bell(1231,.029,.761,.93)
    bell(1613,.123,.568,.8)
    bell(1219,.256,.203,.66)
  }else if(key==='till'){
    cloth(.002,.184,.107,.9,.437)
    strike(.007,249,.031,.196,-.13)
    strike(.041,823,.044,.098)
    bell(1453,.084,.97,1.23)
    strike(.176,419,.029,.129,-.06)
  }else if(key==='close'){
    strike(.003,114,.033,.237,-.19)
    strike(.006,283,.028,.139,-.06)
    cloth(.002,.058,.191)
    strike(.043,773,.016,.092)
    strike(.108,291,.014,.079)
  }else if(key==='paper'){
    cloth(.005,.105,.109,.7)
    cloth(.092,.278,.117,.671,.569)
    cloth(.281,.236,.113,.858,.796)
    cloth(.463,.142,.144,.719,.392)
    cloth(.556,.089,.182,1.25,.594)
    strike(.559,198,.036,.092,-.147)
    strike(.594,443,.018,.051,-.091)
    strike(.223,296,.053,.036,.318)
    strike(.368,327,.061,.026,-.568)
    cloth(.512,.049,.213,.431,.452)
    cloth(.588,.032,.257,.721,.512)
    for(let j=0;j<19;j++)cloth(.194+.019*j+.008*random(),.013,.088+random()*.026)
  }else if(key==='chain'){
    for(let j=0;j<5;j++){
      const t=.156*j+.04+.027*random()
      strike(t,1517+random()*136,.072,.093)
      strike(t+.002,603,.097,.052)
      cloth(t,.051,.097)
    }
    bell(937,.786,.592,.914)
  }else if(key==='creak'){
    cloth(.0,.549,.061,1,.227)
    cloth(.801,.526,.027,1,.257)
    let phase=0,rough=0
    for(let k=0;k<a.length;k++){
      const t=k/rate,glide=Math.sin(3.49*t),slip=Math.sin(31.1*t+2.*glide)
      const env=inside(t,.033,.689,.182)*(.78+.21*slip)
              +.401*inside(t,.698,1.417,.221)*(.69+.217*slip)
      rough+=.14*(random()-rough)
      phase+=tau*(276+88*glide+13*slip+67*rough)/rate
      a[k]+=(.126*Math.sin(phase)+.053*Math.sin(2.08*phase)+.031*Math.sin(4.276*phase))*env
    }
    strike(.516,142,.049,.136,-.14)
    for(let j=0;j<13;j++)cloth(.111+.087*j+.039*random(),.101,.053,.7,.243)
  }else if(key==='pour'){
    cloth(.007,.347,.078,1,.231)
    cloth(.117,1.106,.106,.33,.514)
    for(let j=0;j<64;j++){
      const s=clip(.5+.5*random()),t=.082+1.13*j/64+.015*s
      const base=511+284*t+411*s
      strike(t,base,.007+s*.004,(.069+.036*s)*inside(t,0,1.26,.19),1.331)
    }
    for(const t of [1.184,1.278]){
      strike(t,704,.033,.164,.412)
      strike(t+.003,1584,.026,.091)
    }
    strike(.044,1439,.067,.071)
    strike(.977,1791,.107,.047)
  }else if(key==='kettle'){
    cloth(0,2.479,.067,.496,.711)
    let phase=0,rough=0
    for(let k=0;k<a.length;k++){
      const t=k/rate,g=inside(t,.213,2.366,.634)
      rough+=.11*(random()-rough)
      phase+=tau*(803+133*g+8.3*Math.sin(t*12.7)+51*rough)/rate
      a[k]+=g*(.025*Math.sin(phase)+.011*Math.sin(2.011*phase))
    }
  }else if(pressDurations[key])makePressTake(key,{strike,cloth,bell,a,rate,random})
  else if(pumpDurations[key])makePumpTake(key,{strike,cloth,a,rate,random})
  else if(arcadeLengths[key])cutArcadeSound(key,{strike,cloth,bell,a,rate})
  return pcm
}

export function createAddresses(camera,{gain,stereo}){
  const points=[],cache=new Map(),voices=new Set()
  const arcades=arcadeAmbience()
  const ruby={enabled:false,mix:0,open:0}
  let door=0,catchTime=-10
  const stops={paper:0,lock:0,latch:0,till:0,close:0,kettle:0,pour:0,chain:0,creak:0,sheet:0,cylinder:0,typing:0,returnKey:0,wire:0,ram:0,vent:0,drip:0,swift:0,tramlet:0,wheelset:0}
  let press,pressLevel=0,pump,pumpLevel=0,bath,bathLevel=0
  let root,market,store,alley,coffee,visitor,previous=-1,lastX,lastZ,bookAt=0,turn=-1
  let previousTill=-1,occlusion=0,atSea=0,shipEvent=0,leaf=0,active=false
  function attach(group){
    if(!group||group===root)return
    root=group
    arcades.attach(group)
    const mesh=name=>group.getObjectByName(name)
    store=mesh('Arcadia • books by night')
    market=mesh('Lanternfish Market')
    coffee=mesh('Night service • coffee')
    alley=mesh('The Ruby • Brindle Lane')
    const edition='Herald • the late edition'
    if(mesh(edition)||group.parent?.getObjectByName(edition))press=createPress()
    const vault='Blackwater Pump House'
    if(mesh(vault)||group.parent?.getObjectByName(vault))pump=createPump()
    const pool='Nacre • mineral baths'
    bath=mesh(pool)||group.parent?.getObjectByName(pool)
    if(store||alley)visitor=group.parent?.getObjectByName('Nocturne • hero')?.position
    points.length=0
    if(alley)points.push(
      {x:-7.13,z:-48.6,role:'club',span:14.5,crowd:.68,music:.94},
      {x:7.1,z:-47.7,role:'kitchen',span:10.2,crowd:.67,music:0})
    if(store)points.push({x:43,z:-9.3,role:'books',span:19.44,crowd:.028,music:.537})
    if(market)points.push(
      {x:205.9,z:29,role:'oyster',span:15.53,crowd:.893,music:.277},
      {x:207,z:21,role:'market',span:14.03,crowd:.83,music:0})
    if(press)points.push({x:-95.24,z:4.1,role:'newsroom',span:20.06,crowd:.371,music:0})
    if(coffee)points.push({x:53.36,z:16.36,role:'coffee',span:6.3,crowd:.322,music:0})
  }
  const wall=(key,x,z)=>{
    if(key==='club'&&ruby.enabled) {
      const lounge=inside(x,-12.84,-7.06,.907)*inside(z,-54.55,-41.99,1.03)
      const court=inside(x,-8.07,8.1,1.06)*inside(z,-58.86,-37.0,5.06)
      return Math.max(lounge,court)
    }
    if(key==='club'||key==='kitchen')return inside(x,-8.1,8.1,1.12)*inside(z,-58.86,-37.0,5.06)
    if(key==='newsroom')return pressLevel
    if(key==='books')return inside(x,31.13,60.14,4.42)*inside(z,-12.88,2.14,1.92)
    return 1
  }
  function update(ctx,level,enabled,time,sources) {
    const now=ctx.currentTime,{x,y,z}=camera.position
    const step=now-previous<.214&&enabled&&active
    const px=visitor?.x??x,pz=visitor?.z??z
    active=enabled;previous=now
    const axis=camera.matrixWorld.elements
    const aim=(u,v)=>.858*(u*axis[0]+v*axis[2])/Math.max(2.13,Math.hypot(u,v))
    const volume=(r,rear)=>ramp((rear-r)/(rear*.763))
    if(press)pressLevel=enabled?pressReach(x,z):0
    if(pump)pumpLevel=enabled?pumpReach(x,z):0
    if(bath)bathLevel=enabled?chamber(x,z):0
    for(const item of voices){
      const {sx,sy,sz,node,panner,reach,g}=item
      const left=aim(sx-x,sz-z)
      const distance=Math.hypot(x-sx,y-sy,z-sz)
      panner.pan.setTargetAtTime(left,now,.064)
      node.gain.setTargetAtTime(g*volume(distance,reach)*(item.press?pressLevel:item.pump?pumpLevel:1),now,.051)
    }
    function sound(key,sx,sy,sz,reach,g,rate=1,delay=0){
      const printing=!!pressDurations[key],pumping=!!pumpDurations[key]
      const duration=pressDurations[key]??pumpDurations[key]
      const trim=key==='close'&&sources?.has('drawer') ? .051 : 0
      const offset=duration ? Math.max(0,-delay*rate) : trim
      if(duration&&offset>=duration-.009)return
      const f=volume(Math.hypot(x-sx,y-sy,z-sz),reach)
      if(f<.026)return
      const natural=key==='creak' ? sources?.get('hoist') : key==='close' ? sources?.get('drawer') : null
      if(!natural&&!cache.has(key))cache.set(key,impression(ctx,key))
      const voice=ctx.createBufferSource()
      voice.buffer=natural||cache.get(key)
      voice.playbackRate.value=rate
      const panner=stereo(ctx,level,aim(sx-x,sz-z))
      const node=gain(ctx,panner,g*f*(printing?pressLevel:pumping?pumpLevel:1))
      voice.connect(node)
      const item={voice,node,panner,sx,sy,sz,reach,g,press:printing,pump:pumping}
      voices.add(item)
      voice.onended=()=>{voices.delete(item);voice.disconnect();node.disconnect();panner.disconnect()}
      voice.start(now+Math.max(.007,delay),offset)
      stops[key]++
    }
    press?.update(time||0,pressLevel>.029?sound:null)
    pump?.update(time||0,pumpLevel>.026?sound:null)
    const passageCover=arcades.update(time,camera.position,enabled,sound)
    occlusion=Math.max(pressLevel*.853,pumpLevel*.857,bathLevel*.921,passageCover)
    ruby.mix=0
    ruby.enabled=Number.isFinite(alley?.userData?.open)
    if(!enabled){previousTill=turn=-1;bookAt=atSea=0;return}
    if(alley)occlusion=Math.max(occlusion,.644*inside(x,-8.1,8.1,1.5)*inside(z,-59.,-37.,5.6))
    if(ruby.enabled) {
      const open=ruby.open=clip(alley.userData.open)
      const opening=door<.079&&open>=.079
      const shutting=door>=.079&&open<.079
      if(step&&(opening||shutting)&&now-catchTime>.37&&Math.abs(open-door)<.725){
        sound('lock',-7.46,1.694,-48.6,6.678,opening?.132:.166,opening?1.024:.798)
        catchTime=now
      }
      door=open
      const interior=(u,v)=>inside(u,-12.821,-7.02,.984)*inside(v,-54.52,-42.01,.91)
      const ear=interior(x,z),feet=interior(px,pz)
      // Crossfade at the sill, including in third person with the eye
      // outside but the listener already through the opening.
      const passage=inside(z,-50.5,-46.84,1.15)*inside(x,-9.35,-5.52,1.14)
      ruby.mix=Math.max(.67*ear+.33*feet,.346*passage*open)
      occlusion=Math.max(occlusion,.931*ruby.mix)
    }
    if(store){
      const room=inside(x,34.3,60.3,1.918)*inside(z,-12.46,1.91,1.079)
      occlusion=Math.max(occlusion,.857*room)
      // Crossing the actual door triggers the bell. Teleports into the
      // middle of the shop and walking past the glass remain silent.
      if(step&&px>=35&&lastX<35&&px-lastX<1.68&&Math.abs(pz+5.3)<1.713&&Math.abs(lastZ+5.3)<1.901)
        sound('latch',35.65,3.13,-6.88,8.03,.191)
      // In the rear, one heavy leaf of the astronomy volume curls forward
      // on its own clock. The readers turn thinner pages by the window.
      const shelf=(time||0)%11.8
      if(step&&turn>=0&&turn<2.14&&shelf>=2.14&&shelf-turn<.244){
        sound('paper',57.52,1.34,-5.3,8.31,.23,.564)
        bookAt=Math.max(bookAt,now+2.31)
      }
      turn=shelf
      if(!step||!bookAt)bookAt=now+1.041
      if(room>.27&&now>=bookAt&&(shelf<1.15||shelf>3.97)){
        const rate=1+.089*Math.sin(1.963*leaf)
        sound('paper',51,1.01,-2,10.56,.191,rate)
        bookAt=now+3.917+1.4*Math.sin(1.663*leaf++)
      }
      if(room<.1)bookAt=0
    }
    if(coffee){
      const v=coffee.userData.till??((time||0)%13.6)
      const crossed=t=>step&&previousTill>=0&&previousTill<t&&v>=t&&v-previousTill<.221
      if(crossed(2.33))sound('till',53.6,1.14,16.35,6.95,.149)
      if(crossed(3.24))sound('close',53.6,1.14,16.35,5.95,.137)
      if(crossed(4.546))sound('kettle',53.28,1.54,16.34,6.21,.268)
      if(crossed(8.17))sound('pour',53.48,1.29,16.56,5.42,.218)
      previousTill=v
    }
    if(market){
      const quay=inside(x,201.,231.,6.1)*inside(z,0,36.,6.83)
      if(!step||!atSea)atSea=now+1.341
      if(quay>.09&&now>=atSea){
        const tackle=shipEvent%4===1||shipEvent%4===2
        const rate=.94+.133*Math.cos(4.67*shipEvent)
        if(tackle)sound('chain',217.44,2.47,11.55,21.33,.151,rate)
        else sound('creak',218,1.87,11,21.44,.236,rate)
        atSea=now+(tackle?4.28:2.909)+.764*Math.cos(1.138*shipEvent++)
      }
      if(quay<.067)atSea=0
    }
    lastX=px;lastZ=pz
  }
  function dispose(){
    for(const {voice} of voices)try{voice.stop()}catch{}
    cache.clear();voices.clear()
  }
  return {
    attach,points,update,dispose,wall,ruby,
    get wharf(){return !!market},
    get pump(){return !!pump},
    get vault(){return pumpLevel},
    get bath(){return bathLevel},
    get baths(){return !!bath},
    get counter(){return !!coffee},
    get shelter(){return occlusion},
    report(){return {shelter:occlusion,active:voices.size,rooms:points.length,press:pressLevel,vault:pumpLevel,bath:bathLevel,...stops,ruby:{...ruby}}}
  }
}
