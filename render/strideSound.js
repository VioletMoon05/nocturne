// A shoe lands once per real support change. The eight groups in the score
// have independent histories so a surface transition doesn't restart a loop.
const url=new URL('../assets/arcade/stride.mp3',import.meta.url).href
const walk=0,run=1,tile=2,carpet=3,timber=4,rain=5,heel=6,metal=7
const clip=n=>Math.min(1,Math.max(0,n))
const levels=[1,1.025,.82,.66,.86,.81,.73,.71]
const cutoffs=[3910,3510,4110,2280,3290,3970,4110,2910]

function surface(place,x,y,z){
  if(place==='lift')return metal
  if(place==='lounge')return carpet
  if(place==='ballroom'||place==='midnight')return timber
  if(x>201&&x<225&&z>1&&z<48)return timber
  if(y>4)return tile
  const u=Math.abs(x-48*Math.round(x/48)),v=Math.abs(z-48*Math.round(z/48))
  return Math.max(u,v)<12.96?tile:walk
}

export function strideSound(){
  const recent=Array.from({length:8},()=>[])
  const stop=new AbortController()
  const foley={contacts:0,tiles:0,puddles:0,steps:0,ready:false}
  let buffer,pending,place,occupied,covered=false,feet=-5,crowd=-5,k=0,lastFast=0
  function prepare(ctx){
    if(!ctx||buffer||pending||stop.signal.aborted)return
    pending=fetch(url,{signal:stop.signal}).then(r=>{
      if(!r.ok)throw Error('Missing step score')
      return r.arrayBuffer()
    }).then(bytes=>ctx.decodeAudioData(bytes)).then(pcm=>{
      if(!stop.signal.aborted){buffer=pcm;foley.ready=true}
    }).catch(()=>{}).finally(()=>{pending=null})
  }
  function update(state,shelter){
    place=state.place
    occupied=state.driving||state.tramRide
    covered=shelter||0
  }
  function emit(ctx,out,group,pressure,pan,speed,delay=0){
    const memory=recent[group]
    // Pick from the five least recent takes with no possibility of a retry loop.
    let cell=Math.floor(Math.random()*(8-memory.length))
    for(const used of [...memory].sort((a,b)=>a-b))if(cell>=used)cell++
    memory.push(cell)
    if(memory.length>3)memory.shift()
    const src=ctx.createBufferSource(),soft=ctx.createBiquadFilter()
    const ear=ctx.createStereoPanner(),amp=ctx.createGain()
    const t=ctx.currentTime+.003+delay
    const rate=.95+.061*speed+.087*(Math.random()-.5)
    const volume=levels[group]*pressure*(.91+Math.random()*.16)
    src.buffer=buffer
    src.playbackRate.value=rate
    soft.frequency.value=cutoffs[group]*(.89+.17*Math.random())
    soft.Q.value=-2
    ear.pan.value=Math.max(-.9,Math.min(.9,pan))
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(volume,t+.012)
    amp.gain.setValueAtTime(volume,t+.148)
    amp.gain.linearRampToValueAtTime(0,t+.265-.052*speed)
    src.connect(soft).connect(amp).connect(ear).connect(out)
    src.onended=()=>{src.disconnect();soft.disconnect();amp.disconnect();ear.disconnect()}
    src.start(t,.4*(group*8+cell)+.048,.274)
  }
  function play(ctx,out,id,x,y,z,d,side,force,velocity){
    if(!buffer||occupied||d>10)return
    const now=ctx.currentTime
    const npc=id==='heels'||id==='oxfords'
    const base=surface(npc?'':place,x,y,z)
    if(npc){
      if(d>6.6||now-crowd<.244||now-feet<.122||y>12)return
      crowd=now
      const pressure=.024*clip((6.6-d)/4.8)**1.5
      emit(ctx,out,id==='heels'?heel:base,pressure,.78*side,0)
      foley.steps++
      return
    }
    const speed=clip((velocity-1.65)/2.75)
    if(now-feet<.218-.063*Math.max(speed,lastFast))return
    feet=now
    lastFast=speed
    const right=(k++%2?1:-1)
    const pan=.24*side+.059*right
    const pressure=.094*(1+.12*speed)*(.99+.026*right)*Math.min(1.26,force)/(1+.058*d)
    const body=base===walk&&speed>.53?run:base
    emit(ctx,out,body,pressure,pan,speed)
    if(base===tile)foley.tiles++
    if(base===walk){
      const wet=clip((.35+.34*Math.cos(.784*x+.193*z)*Math.sin(.931*z+.264*x)+(y<.05?.21:0))*(1-.93*covered))
      if(wet>.27){
        emit(ctx,out,rain,.45*pressure*wet,pan,speed,.009+Math.random()*.017)
        foley.puddles++
      }
    }
    foley.contacts++
  }
  return {prepare,update,play,foley,dispose(){stop.abort();buffer=null}}
}
