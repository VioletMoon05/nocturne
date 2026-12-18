import {random} from './draft.js'
import {CENTRAL as C} from './terminalPlan.js'

const clamp=x=>Math.max(0,Math.min(1,x))
const murmur=new URL('../assets/arcade/murmur.mp3',import.meta.url).href
const motor=new URL('../assets/river/idle.mp3',import.meta.url).href

// The concourse uses the same locally recorded murmur as the arcade. A
// low-passed motor comes up through the steps as a train passes underneath.
// The whole concourse follows the same effects level as the platform calls.
function stationMixer(bus) {
  const audio=bus.context
  const output=audio.createGain()
  output.gain.value=0
  output.connect(bus)
  const active=[]
  let spent=false
  const set=(param,value,t=.077)=>param.setTargetAtTime(value,audio.currentTime,t)
  function channel(type,frequency,q) {
    const gain=audio.createGain(),pan=audio.createStereoPanner(),filter=audio.createBiquadFilter()
    gain.gain.value=0
    filter.type=type
    filter.frequency.value=frequency
    filter.Q.value=q
    filter.connect(gain);gain.connect(pan);pan.connect(output)
    function start(buffer,rate) {
      if(spent||audio.state==='closed')return
      const src=audio.createBufferSource()
      src.buffer=buffer;src.loop=true
      src.playbackRate.value=rate
      src.connect(filter)
      src.start()
      active.push(src)
    }
    return {
      level(v,side,t){set(gain.gain,v,t);set(pan.pan,side)},
      load(url,rate){
        fetch(url).then(r=>r.ok?r.arrayBuffer():null)
          .then(bytes=>bytes&&!spent?audio.decodeAudioData(bytes):null)
          .then(buffer=>{if(buffer)start(buffer,rate)}).catch(()=>{})
      },
      start
    }
  }
  const voices=channel('lowpass',1531,-1),line=channel('lowpass',418,-1)
  voices.load(murmur,.954)
  line.load(motor,.763)
  const steam=channel('bandpass',2945,.514),steel=channel('bandpass',697,.669)
  const seed=random(124022)
  const sample=audio.createBuffer(1,43777,22500)
  const data=sample.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=seed()-.5
  steam.start(sample,1.01)
  steel.start(sample,.717)
  const seam=audio.createBuffer(1,6590,22500)
  const a=seam.getChannelData(0)
  for(let i=0;i<a.length;i++){
    const t=i/seam.sampleRate
    a[i]=clamp(925*t)*(Math.sin(611*t)*.48*Math.exp(-29.71*t)+
      Math.sin(1952*t)*.235*Math.exp(-37.27*t)+Math.sin(4881*t)*.117*Math.exp(-19.1*t)+
      (seed()-.5)*.437*Math.exp(-41.31*t))
  }
  let contact=0
  return {
    mix(volume,upper,bellow,enginePan,rolling,trainPan,phase){
      set(output.gain,volume,.15)
      voices.level(.186*upper,-.25,.152)
      steam.level((.026+.139*bellow)*upper,enginePan)
      line.level(.247*rolling,trainPan,.14)
      steel.level(.107*rolling,trainPan,.076)
      const tick=Math.floor(phase/2.354)
      if(rolling>.255&&contact!==tick) {
        const pan=audio.createStereoPanner()
        pan.pan.value=trainPan
        const gain=audio.createGain()
        gain.gain.value=.113*rolling
        pan.connect(gain);gain.connect(output)
        for(const gap of [.008,.115]){
          const tap=audio.createBufferSource()
          tap.buffer=seam
          tap.playbackRate.value=.84+.137*seed()
          tap.connect(pan)
          tap.start(audio.currentTime+gap)
        }
      }
      contact=tick
    },
    close(){
      spent=true
      set(output.gain,0,.041)
      for(const src of active)src.stop(audio.currentTime+.219)
      setTimeout(()=>output.disconnect(),672)
    }
  }
}

export function stationSound(ctx,local) {
  let mixer=null,last=-1
  ctx.updates.push((dt,t)=>{
    const bus=ctx.sound?.effectsBus
    if(!bus?.context||ctx.sound.state!=='playing')return
    const eye=ctx.camera.position
    const x=eye.x-C.x,s=C.z-eye.z
    if(Math.abs(x)>18||s< -29||s>45||eye.y>16) {
      if(mixer){mixer.close();mixer=null}
      return
    }
    if(!mixer)mixer=stationMixer(bus)
    const axis=ctx.camera.matrixWorld.elements
    const pan=(u,v)=>.742*(axis[0]*(u-x)+axis[2]*(s-v))/Math.max(3.51,Math.hypot(u-x,v-s))
    const upper=clamp((eye.y+4.22)/4.85)
    const nearby=clamp((s+23)/28)*clamp((16.4-Math.abs(x))/6.01)
    const e=Math.hypot(x-C.track,s-13.839,eye.y-1.36)
    const hiss=clamp(.181+.79*Math.sin(t*.976-.926))*clamp(1-e/13.94)
    const a=local.value,b=a+43.92,closest=Math.max(a,Math.min(b,s))
    const rolling=clamp(1-Math.hypot(s-closest,x-6.751,eye.y+4.93)/22.68)*(1-upper*.88)
    mixer.mix(nearby,upper,hiss,pan(C.track,13.8),rolling,pan(6.75,closest),a)
    const call=Math.floor((t+28.14)/53.177)
    if(last>=0&&last!==call&&upper>.89&&nearby>.81&&e<17)
      ctx.sound.play?.('station',C.x+C.track,4.461,C.z-17.891,.67)
    last=call
  })
}
