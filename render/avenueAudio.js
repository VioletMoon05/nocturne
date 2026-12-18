import { cityLegends } from './legends.js'
import { motorBed } from './motorBed.js'
import { cabinFoley } from './cabinFoley.js'
import { createBath } from './nacre.js'
import { createRubyMusic } from './rubyMusic.js'
import { createAddresses } from './addresses.js'
import { frontKind } from '../city/display.js'
import { signPosition } from './lightboxes.js'

const sounds=import.meta.glob(['../assets/arcade/*.mp3','!../assets/arcade/soles.mp3','!../assets/arcade/stride.mp3','../assets/coupe.mp3','../assets/crystal.mp3'],
  {eager:true,query:'?url',import:'default'})
const clip=x=>Math.min(1,Math.max(0,x))
const fade=x=>clip(x)*clip(x)*(3-2*clip(x))

// Each shop plays a narrow-band take of the musicians currently performing
// upstairs. The piano and brushes come forward on a shellac disc. The tenor
// is closer on a table radio. Both stay in time with the rest of the city.
export function createAvenueAudio(camera,{stereo,gain,footsteps}){
  const addresses=createAddresses(camera,{gain,stereo})
  const stage=createRubyMusic(camera,{gain,stereo})
  const bath=createBath(camera,{gain,stereo})
  const legends=cityLegends(camera,{gain,stereo})
  const rooms=[
    {x:0,z:39.1,role:'café',span:13.7,crowd:1,music:.67},
    {x:-3.32,z:10.15,role:'hotel',span:12.55,crowd:.81,music:.56},
    {x:48,z:36.48,role:'theatre',span:10.947,crowd:.96,music:0},
    {x:48,z:9.3,role:'barber',span:10.448,crowd:.62,music:.487},
    {x:-48,z:9.76,role:'showroom',span:10.884,crowd:.57,music:.253}
  ]
  // Two working radio cabinets sit off-centre in their display bays.
  // Their needles and the music use the same performance clock.
  rooms.push(
    {x:13.06,z:7.5425,normal:1,front:0,role:'radio',span:10.31,crowd:.231,music:1},
    {x:34.94,z:40.4575,normal:-1,front:0,role:'radio',span:10.31,crowd:.231,music:1})
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(let k=0;k<4;k++){
    if((i===0||i===1||i===-1)&&j===0&&k===0)continue
    if((i===0||i===1)&&j===1&&k===2)continue
    if(i===0&&j===0&&k===1||i===1&&j===1&&k===3)continue
    const kind=frontKind(i,j,k)
    if(kind!==2&&kind!==4)continue
    const normal=[0,1,0,-1][k],front=[1,0,-1,0][k]
    const sign=signPosition(i,j,k)
    const dx=sign??((i+j+k)&1?6.29:-6.29)
    const x=i*48+normal*12.86+front*dx
    const z=j*48+front*12.86-normal*dx
    rooms.push({x,z,normal,front,role:kind===4?'radio':'phonograph',span:10.31,crowd:.231,music:1})
  }
  let ctx,bus,level,broadcast,shower,chatter,diamond,radio,salon,bright,dull,power,cathedral,venues
  let last=-20,clink=0,ordinal=0,name='',distance=0,roomLevel=0,errors=0
  let live=false,playing=false,closed=false
  const stopped=new AbortController()
  const voices=new Set(),sources=new Map()
  function keep(source){
    voices.add(source)
    source.onended=()=>{voices.delete(source);source.disconnect()}
    return source
  }
  // The mixer and the first street gesture share each pending decode.
  // Never start the loops or connect a source during preparation.
  const pending=new Map()
  async function decode(context,id,arcade){
    const link=sounds['../assets/'+(arcade?'arcade/':'')+id+'.mp3']
    const response=await fetch(link,{signal:stopped.signal})
    if(!response.ok)throw new Error('No take')
    return context.decodeAudioData(await response.arrayBuffer())
  }
  function take(context,id,arcade) {
    if(sources.has(id))return sources.get(id)
    if(!pending.has(id))pending.set(id,decode(context,id,arcade).then(pcm=>{
      if(!closed)sources.set(id,pcm)
      return pcm
    }).finally(()=>pending.delete(id)))
    return pending.get(id)
  }
  function attach(city){
    if(venues||!city?.group||camera.position.y>=9)return
    addresses.attach(city.group)
    legends.attach(city.group)
    venues=rooms.concat(addresses.points)
  }
  function prepare(context,city){
    attach(city)
    if(!venues||!context||ctx||closed)return
    const names=['coach','chorus','report','murmur','shellac','shower','coupe','crystal']
    if(addresses.counter)names.push('drawer')
    if(addresses.wharf)names.push('hoist')
    async function next(){
      while(names.length&&!closed&&!ctx){
        const id=names.shift()
        try{await take(context,id,id!=='coupe'&&id!=='crystal')}
        catch{ /* Retry at the first gesture. */ }
      }
    }
    next()
    next()
  }
  async function read(id,loop,arcade=false){
    try{
      const pcm=await take(ctx,id,loop||arcade)
      if(closed)return
      if(loop) {
        const stem=keep(ctx.createBufferSource())
        stem.buffer=pcm
        stem.loop=true
        stem.connect(loop)
        if(id==='shower'){
          stem.loopStart=.31
          stem.loopEnd=14.81
        }
        stem.start(0,id==='shower'?.31:.19)
      }
    }catch{if(!closed)errors++}
  }
  const bed=motorBed({keep,gain,read,sources})
  const cabin=cabinFoley({keep,gain,sources,stereo})
  // Early returns from each side of the street. There is no feedback path.
  // Reflections cross to the opposite ear with distance-dependent losses.
  let returns
  function echoes(){
    const input=ctx.createGain(),pairs=[]
    for(const sign of [-1,1]){
      const pan=stereo(ctx,level,sign*.64)
      const filter=eq('lowpass',1970,-2.4,pan)
      const tap=gain(ctx,filter,0),delay=ctx.createDelay(.2)
      input.connect(delay).connect(tap)
      pairs.push({sign,delay,tap,filter,pan})
    }
    return {input,pairs}
  }
  let engine=0
  function eq(type,f,q,out){
    const node=ctx.createBiquadFilter()
    node.type=type;node.frequency.value=f;node.Q.value=q
    node.connect(out)
    return node
  }
  function open(context,group){
    ctx=context;bus=group
    level=gain(ctx,bus.effects,0)
    returns=echoes()
    salon=stereo(ctx,level)
    chatter=gain(ctx,eq('lowpass',1831,-2,salon),0)
    // The shop radios and the Ruby Room are live feeds from the band.
    // Keep the same doorway fade as the crowd, with independent volume.
    broadcast=gain(ctx,bus.musicBus,0)
    radio=stereo(ctx,broadcast)
    const grille=eq('highpass',257,-1,radio)
    const baffle=eq('lowpass',2430,-1,grille)
    baffle.channelCount=1
    baffle.channelCountMode='explicit'
    power=gain(ctx,baffle,0)
    bright=gain(ctx,power,.738)
    dull=gain(ctx,power,.469)
    diamond=gain(ctx,baffle,0)
    // Behind the booksellers' glass, a small wood-cabinet radio catches
    // only the piano side of the same broadcast heard in the record shop.
    cathedral=gain(ctx,eq('bandpass',906,.654,baffle),0)
    bus.balance.piano.connect(cathedral)
    bus.balance.vibes.connect(gain(ctx,cathedral,.671))
    for(const id of ['piano','vibes','brush'])bus.balance[id].connect(bright)
    for(const id of ['tenor','ride','bass'])bus.balance[id].connect(dull)
    shower=gain(ctx,level,0)
    read('shower',shower)

    read('coach',null,true)
    read('chorus',null,true)
    read('report',null,true)
    if(addresses.counter)read('drawer',null,true)
    if(addresses.wharf)read('hoist',null,true)
    for(const [id,loop] of [['murmur',chatter],['shellac',diamond],['coupe',null],['crystal',null]])read(id,loop)
  }
  function shoot(source,pan,level,rate,t){
    const bell=keep(ctx.createBufferSource())
    bell.buffer=source
    bell.playbackRate.value=rate
    const ring=stereo(ctx,salon,pan)
    bell.connect(gain(ctx,ring,level))
    bell.start(t)
  }
  function update(context,group,state,quiet,city,time){
    const {x,y,z}=camera.position
    const now=context.currentTime
    const track=(param,value,s=.214)=>param.setTargetAtTime(value,now,s)
    if(reportsInAir.size)moveReports(x,y,z,now)
    if(!venues)attach(city)
    legends.update(context,group,quiet,state)
    const pier=addresses.wharf?fade((x-199)/6)*fade((237-x)/16)*fade((z+1)/5)*fade((41-z)/8):0
    const vault=addresses.pump?fade((x-202)/5)*fade((241-x)/6)*fade((z+108)/5)*fade((-89-z)/4):0
    const entry=fade((9-y)/5)*Math.max(pier,vault,fade((198-Math.abs(z))/29)*fade((196-Math.abs(x))/26))
    const mooring=Math.max(pier,vault)>.41&&(state.boat?.boarding||state.boat?.moored||Math.abs(state.boat?.speed??99)<1.17)
    const onFoot=!state.driving&&!state.tramRide&&!state.elevated&&(!state.boating||mooring)&&!state.flying
    live=onFoot&&entry>.31&&quiet>.635
    if(!ctx&&state.driving)open(context,group)
    if(ctx){
      engine=bed.update(ctx,bus,state)
      const roof=Math.max(fade((3.6-Math.abs(x+24))/1.55)*fade((177-Math.abs(z))/3),
        fade((2.9-Math.abs(z-33))/1.3)*fade((10-Math.abs(x-48))/2))
      cabin.update(ctx,bus,state,bed.gear,roof)
    }
    if(!live&&(!ctx||!playing))return
    if(!ctx){
      if(!live)return
      open(context,group)
    }
    addresses.update(ctx,level,live,time,sources)
    const roomSound=addresses.ruby
    stage.update(ctx,bus,broadcast,roomSound)
    if(live&&addresses.baths)bath.update(ctx,level,addresses.bath)
    else bath.stop()
    let gainMusic=0,gainCrowd=0,speaker,house
    if(live)for(const room of venues||rooms){
      const dx=x-room.x,dz=z-room.z
      const r2=dx*dx+dz*dz
      if(r2>room.span*room.span)continue
      const dist=Math.sqrt(r2)
      const wall=room.normal===undefined?addresses.wall(room.role,x,z):fade((room.normal*dx+room.front*dz+.146)/.721)
      const reach=fade((room.span-dist)/(room.span*.822))*wall
      if(reach*room.music>gainMusic){speaker=room;gainMusic=reach*room.music}
      if(reach*room.crowd>gainCrowd){house=room;gainCrowd=reach*room.crowd}
    }
    const amount=Math.max(gainCrowd,gainMusic)
    const axis=camera.matrixWorld.elements
    function pan(room){
      if(!room)return 0
      const dx=room.x-x,dz=room.z-z
      return ((axis[0]*dx)+(axis[2]*dz))/Math.max(3.4,Math.sqrt(dx*dx+dz*dz))
    }
    const disc=speaker?.role==='phonograph',table=speaker?.role==='radio'
    const books=speaker?.role==='books',club=speaker?.role==='club'
    const focal=amount===gainMusic?speaker:house
    name=addresses.bath>.05?'baths':addresses.vault>.05?'pump house':focal?.role||''
    distance=Math.hypot(x-(focal?.x??x),z-(focal?.z??z))
    roomLevel=amount
    playing=live
    track(level.gain,live?quiet*entry:0,.107)
    track(broadcast.gain,live?.83*quiet*entry:0,.107)

    const gate=fade((Math.abs(x+24)-1.36)/2)
    const cover=1-.925*addresses.shelter
    const u=x-48*Math.round(x/48),v=z-48*Math.round(z/48)
    const across=Math.abs(u)>Math.abs(v)
    const streetAxis=across?u:v
    const gap=Math.max(0,Math.abs(streetAxis)-12.96)
    const corner=fade((Math.min(Math.abs(u),Math.abs(v))-12.5)/5)
    const inner=gap<.14
    for(const {sign,delay,tap,filter,pan} of returns.pairs){
      const wall=inner?3.11+sign*.91:sign*streetAxis>0?22.08-gap:gap
      const d=Math.min(24,Math.max(.71,wall))
      track(delay.delayTime,.012+2*d/343,.112)
      track(filter.frequency,inner?3200:2700-41*d,.15)
      track(tap.gain,(inner?.148:.177)*(1-.85*corner)/(1+.106*d),.09)
      track(pan.pan,sign*(across?axis[0]:axis[2])*.788,.16)
    }
    track(shower.gain,.103*cover*(.49+.51*gate)*(.93+.069*Math.sin(.598*time)),.362)
    track(chatter.gain,.106*gainCrowd*(1+roomSound.mix*.219))
    track(salon.pan,.657*pan(house),.155)
    track(radio.pan,.811*pan(speaker),.148)
    // The crack at the jamb carries a narrow, quieter mix. Opening the
    // actual doors admits the brighter stage and the moving room image.
    const aperture=roomSound.enabled ? .683+.334*roomSound.open : 1
    const throughDoor=.844*aperture*(1-roomSound.mix)
    track(power.gain,(books ? 0 : club ? throughDoor : (disc||table) ? .582 : .72)*gainMusic,club?.118:.231)
    track(cathedral.gain,books?2.836*gainMusic:0,.171)
    track(diamond.gain,(disc ? .078 : table ? .026 : books?.031 : .006)*gainMusic*(1-roomSound.mix))
    track(bright.gain,disc ? 1.53 : table ? .667 : 1.04)
    track(dull.gain,disc ? .67 : table ? 1.46 : club?1.192 : .915)
    if(house?.role==='café'||house?.role==='hotel'||house?.role==='kitchen'||house?.role==='oyster'||(club&&roomSound.mix>.42)){
      if(last<now-.56)clink=now+1.476+.62*Math.sin(13.13*now)
      last=now
      if(now>clink&&gainCrowd>.239&&sources.has('coupe')&&sources.has('crystal')){
        const rate=.887+.285*Math.sin(10.18*now)
        const at=now+.024
        const volume=gainCrowd*(club?.51:1.)
        shoot(sources.get(ordinal%2===0?'coupe':'crystal'),.291*Math.sin(now),.164*volume,rate,at)
        if(ordinal%3===1)shoot(sources.get('crystal'),-.384,.082*volume,rate*1.355,at+.227)
        ordinal++
        clink=now+5.697+2.318*Math.sin(4.173*ordinal)
      }
    }
  }
  // The four short recordings share a file and start with their original
  // transients. They go to the vehicle bus, outside the shop crossfade.
  // Eight short nonverbal recordings in one-second cells. A bystander
  // answers from their own place on the pavement, after a reaction beat.
  // Let the clatter of a landing carry repeated jumps.
  let exertion=0,reply=0,vaults=0,voiceTime=-5
  function gesture(id,level,side){
    const bank=sources.get('chorus')
    if(!bank||!ctx||closed||level<.18)return
    const at=ctx.currentTime
    if(at<voiceTime)return
    let i,amount,delay,rate
    if(id==='tug'){
      i=exertion++%2
      amount=.276;delay=.129;rate=.957
    }else if(id==='rail'){
      if(vaults++%3===1)return
      i=2+(vaults%2)
      amount=.132;delay=.026;rate=.943
    }else{
      i=id==='gasp'?5+reply++%3:4
      amount=.201;delay=.182+.11*Math.random();rate=.974
    }
    voiceTime=at+.719
    const pitch=rate+Math.random()*.071
    const start=at+delay
    const source=keep(ctx.createBufferSource())
    source.buffer=bank
    source.playbackRate.value=pitch
    const pan=stereo(ctx,bus.effects,Math.min(1,Math.max(-1,side*.886)))
    const dry=gain(ctx,pan,level*amount)
    source.connect(dry)
    const send=ctx.createDelay(.3)
    send.delayTime.value=.073
    const reflection=stereo(ctx,bus.effects,-side*.496)
    dry.connect(send)
    send.connect(gain(ctx,reflection,.127))
    source.start(start,i+.013,.826)
  }
  // Each cell has its own edited attack and reflection tail. The street
  // carries the reply towards the opposite side, outside the shop buses.
  const reports={
    shot:[0,1.19,1.36],patrolShot:[1,1.06,1.29],cabinGlass:[2,1.17,.98],
    fleck:[3,.56,.79],coachHit:[4,.74,.92],wound:[5,.49,1.01],
    nearMiss:[6,.46,.74],coatFall:[7,.61,.94],tubeShort:[8,.92,1.14],waterStrike:[9,.74,.96]
  }
  // The source stays on the street while the listener turns or drives past.
  // Follow just the direct reports. The reflected returns and the brief
  // pass of a near miss have their own trajectories.
  const reportsInAir=new Set()
  function moveReports(x,y,z,now){
    const r=camera.matrixWorld.elements
    for(const q of reportsInAir){
      const dx=q.x-x,dy=q.y-y,dz=q.z-z
      const d=Math.hypot(dx,dy,dz)
      const angle=.92*(dx*r[0]+dz*r[2])/Math.max(3,d)
      const level=q.power/(1+.117*d)
      if(Math.abs(q.angle-angle)>.006){
        q.pan.setTargetAtTime(angle,now,.029)
        q.angle=angle
      }
      if(Math.abs(q.level-level)>.006){
        q.gain.setTargetAtTime(level,now,.046)
        q.level=level
      }
    }
  }
  let voiceOrdinal=0
  function reportSound(id,level,side,force=1,x,y,z,distance){
    const take=sources.get('report')
    if(!take||!ctx||closed)return false
    const [cell,duration,volume]=reports[id]
    const t=ctx.currentTime+.002
    const jitter=Math.sin(++voiceOrdinal*2.138)
    const pitch=1+jitter*(cell<2?.048:.107)
    const strength=volume*level*Math.min(1.24,Math.max(.18,force))
    function play(lag,g,angle,rate){
      const node=keep(ctx.createBufferSource())
      node.buffer=take
      node.playbackRate.value=pitch*rate
      const pan=stereo(ctx,bus.effects,Math.min(1,Math.max(-1,angle)))
      const amp=gain(ctx,pan,g*strength)
      if(id==='nearMiss'){
        const start=(angle<0?-1:1)*Math.min(.93,.44+Math.abs(angle)*.62)
        pan.pan.setValueAtTime(start,t)
        pan.pan.linearRampToValueAtTime(-start*.84,t+.198)
      }else if(!lag&&(cell<5||cell>=8)&&Number.isFinite(x+y+z+distance)){
        const q={x,y,z,pan:pan.pan,gain:amp.gain,angle,level:strength,power:strength*(1+.117*distance)}
        reportsInAir.add(q)
        node.addEventListener('ended',()=>reportsInAir.delete(q),{once:true})
      }
      if(lag){
        const wall=ctx.createBiquadFilter()
        wall.type='lowpass'
        wall.frequency.value=lag<.17?4720:2860
        wall.Q.value=-3
        node.connect(wall).connect(amp)
      }else node.connect(amp)
      node.start(t+lag,cell*1.25,duration)
    }
    play(0,1,side*.92,1)
    if(cell<3){
      play(.124+jitter*.015,.186,-side*.78+jitter*.17,.866)
      if(cell<2)play(.218-jitter*.023,.087,jitter*.69,.737)
    }
    return true
  }
  function coachSound(id,level,side) {
    const take=sources.get('coach')
    if(!take||!ctx||closed)return false
    const at=ctx.currentTime+.005
    function hit(start,span,amount,rate,lag=0,angle=side) {
      const v=keep(ctx.createBufferSource())
      v.buffer=take
      v.playbackRate.value=rate
      const pan=stereo(ctx,bus.effects,Math.max(-1,Math.min(1,angle*.77)))
      const amp=gain(ctx,pan,amount*level)
      v.connect(amp)
      const stop=at+lag+span/rate
      amp.gain.setValueAtTime(amount*level,stop-Math.min(.12,span*.28))
      amp.gain.linearRampToValueAtTime(0,stop)
      v.start(at+lag,start,span)
    }
    const rate=.968+.065*Math.random()
    switch(id){
      case 'latch': hit(.002,.69,.355,rate*.914);break
      case 'shut': hit(.902,.69,.431,rate*.917);break
      case 'crash':
        hit(1.808,2.408,.78,rate*.924)
        hit(4.352,1.391,.291,rate,.047,-side)
        break
      case 'scrape': hit(4.788,.613,.182,rate*.743);break
      default:return false
    }
    return true
  }
  function dispose(){
    cabin.dispose()
    closed=true;stopped.abort();addresses.dispose();stage.dispose();bath.dispose();legends.dispose()
    for(const voice of voices)try{voice.stop()}catch{}
    sources.clear();voices.clear();reportsInAir.clear()
  }
  function report(){return ctx?{gear:bed.gear,motorLayers:bed.layers,cabin:{...cabin.events},room:name,distance,level:roomLevel,playing,steps:footsteps.foley.steps,foley:{...footsteps.foley},glass:ordinal,takes:sources.size,errors,events:addresses.report(),encounters:legends.count}:venues?{playing:false,events:addresses.report(),encounters:legends.count}:null}
  return {prepare,update,coachSound,reportSound,gesture,dispose,report,get engine(){return engine},get shelter(){return addresses.shelter},
    get vault(){return addresses.vault},get marble(){return bath.floor}}
}
