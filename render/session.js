import { createAccompanist } from './accompanist.js'

const limit=x=>Math.min(1,Math.max(0,x))
const now=()=>performance.now()*.001

// One explicitly gated performance strip and a shared note state for the
// instrument, horn and hands. The ordinary club set continues underneath
// at zero gain, so leaving the bench never restarts the opening phrase.
export function createSession(graph,{gain,stereo,hold,playNote}) {
  const band=createAccompanist()
  const levels=new Float32Array(128)
  const lastHit=new Float64Array(128)
  const pressed=new Set(),voices=new Map()
  const hands={keys:levels,leftKey:53,rightKey:64,left:0,right:0,beat:0,reed:64,breath:0}
  let active=false,pedal=false,strip=null,horn=null,answering=null,lastTime=0
  const history=[]

  function openStrip() {
    const {ctx,bus,live}=graph()
    if(strip||!live)return
    strip=gain(ctx,bus.acoustics)
    horn=gain(ctx,stereo(ctx,strip,-.29))
    bus.music.gain.setTargetAtTime(0,ctx.currentTime,.057)
  }
  function closeStrip() {
    if(!strip)return
    const t=strip.context.currentTime
    if(strip.context.state==='running') {
      hold(strip.gain,t)
      strip.gain.linearRampToValueAtTime(0,t+.079)
    } else strip.disconnect()
    strip=horn=null
  }
  function damp(key,instant=false) {
    const voice=voices.get(key)
    if(!voice)return
    const {src,volume,start}=voice
    const t=src.context.currentTime
    const finish=instant?t:Math.max(t,start+.107)
    if(instant)hold(volume.gain,t)
    volume.gain.setTargetAtTime(.00001,finish,instant?.017:.084)
    src.stop(finish+(instant?.094:.48))
    voices.delete(key)
  }
  function piano(key,velocity) {
    const {ctx,bank,live}=graph()
    if(!live||!strip)return
    damp(key,true)
    if(voices.size>=24)damp(voices.keys().next().value,true)
    const sample=bank.get('piano',key)
    const src=ctx.createBufferSource()
    src.buffer=sample.buffer
    src.playbackRate.value=2**((key-sample.key)/12)
    const pan=stereo(ctx,strip,.55*(limit((key-44)/44)-.5))
    const volume=gain(ctx,pan,0)
    src.connect(volume)
    const start=ctx.currentTime+.002
    const amount=sample.volume*(.106+.117*velocity)/Math.sqrt(1+.094*voices.size)
    volume.gain.setValueAtTime(0,start)
    volume.gain.linearRampToValueAtTime(amount,start+.003)
    src.onended=()=>{
      if(voices.get(key)?.src===src)voices.delete(key)
      src.disconnect()
      volume.disconnect()
      pan.disconnect()
    }
    voices.set(key,{src,volume,start})
    src.start(start,sample.offset)
  }
  function play(event) {
    const {ctx,bank,live}=graph()
    const sax=event.voice==='tenor'
    if(live&&strip) {
      const t=ctx.currentTime+Math.max(.003,event.at-now())
      if(sax)horn.gain.setTargetAtTime(1,t,.032)
      playNote(ctx,sax?horn:strip,bank,event,t)
    }
    if(sax)answering=event
    if(sax || event.voice==='bass') {
      history.push({key:event.key,voice:event.voice,time:+event.at.toFixed(3)})
      if(history.length>12)history.shift()
    }
  }
  function down(key,velocity=.76) {
    if(!active||!Number.isInteger(key)||key<21||key>108)return
    openStrip()
    const t=now()
    pressed.add(key)
    lastHit[key]=t
    levels[key]=1
    if(horn) {
      const at=horn.context.currentTime
      // The horn lays back under a new entry. The next answer takes
      // precedence only once the player leaves room to finish the phrase.
      hold(horn.gain,at)
      horn.gain.setTargetAtTime(.27,at,.068)
    }
    band.strike(key,t,velocity)
    piano(key,velocity)
  }
  function up(key) {
    if(!pressed.delete(key))return
    if(!pedal)damp(key)
  }
  function sustain(on) {
    pedal=!!on&&active
    if(!pedal)for(const key of voices.keys())if(!pressed.has(key))damp(key)
  }
  function quiet() {
    pressed.clear()
    for(const k of voices.keys())damp(k,true)
    levels.fill(0)
    lastHit.fill(-Infinity)
    pedal=false
    answering=null
    hands.left=hands.right=hands.breath=0
    closeStrip()
  }
  function start() {
    if(active)return
    active=true
    lastTime=now()
    history.length=0
    lastHit.fill(-Infinity)
    band.reset(lastTime)
    openStrip()
  }
  function stop() {
    if(!active)return
    quiet()
    active=false
    const {ctx,bus}=graph()
    if(ctx)bus.music.gain.setTargetAtTime(.81,ctx.currentTime,.16)
  }
  function update() {
    if(!active)return
    openStrip()
    const t=now(),dt=t-lastTime
    lastTime=t
    for(let i=21;i<=108;i++) {
      if(levels[i]&&!pressed.has(i)&&t-lastHit[i]>.085)
        levels[i]=Math.max(0,levels[i]-dt*15)
    }
    band.pulse(t,pressed.size,play)
  }
  function players() {
    const t=now()
    hands.beat=band.beatAt(t)
    hands.left=hands.right=hands.breath=0
    for(let key=21;key<=108;key++)if(levels[key]>.01) {
      const strike=levels[key]*(.42+.58*limit(1-(t-lastHit[key])*4))
      if(key<60&&strike>=hands.left){hands.left=strike;hands.leftKey=key}
      if(key>=60&&strike>=hands.right){hands.right=strike;hands.rightKey=key}
    }
    if(answering) {
      const age=t-answering.at
      hands.breath=limit((age+.052)*9)*limit((answering.length+.16-age)*5)
      hands.reed=answering.key
    }
    return hands
  }
  function reset() {
    if(!active)return
    quiet()
    band.reset(now())
    history.length=0
  }
  return {start,stop,reset,players,update,down,up,sustain,levels,guides:band.guides,
    get active(){return active},get pedal(){return pedal},get chord(){return band.chord},
    get answering(){return !!answering&&now()-answering.at<answering.length},
    report:()=>({active,pedal,held:[...pressed],voices:voices.size,chord:band.chord,
      strikes:band.strikes,responses:band.responses,history:history.slice()})
  }
}
