// Independent dry takes, with distance roll-off and a quiet reflection from
// the opposite frontage. The city mixer owns muting and the listener basis.
const files=import.meta.glob('../assets/voices/*.mp3',{query:'?url',import:'default',eager:true})
const takes={
  alarm:  ['ab',.198,.94],
  gasp:   ['abc',.326,1],
  protest:['ab',.31,1],
  horn:   ['a',.173,.98],
  short:  ['b',.153,1.02],
  door:   ['a',.264,1.08],
  clack:  ['a',.139,.95],
  bell:   ['a',.145,.79]
}
export function streetVoices(){
  const buffers=new Map(),last={},counts={},abort=new AbortController()
  let pending=false,disposed=false,voiceTime=-1,hornTime=-1
  async function prepare(ctx){
    if(!ctx||pending||disposed)return
    pending=true
    const paths=Object.keys(files).filter(path=>!buffers.has(path.split('/').pop().slice(0,-4)))
    async function next(){
      while(paths.length&&!disposed){
        const path=paths.shift(), key=path.split('/').pop().slice(0,-4)
        try{
          const response=await fetch(files[path],{signal:abort.signal})
          if(!response.ok)continue
          const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
          if(!disposed)buffers.set(key,buffer)
        }catch{ /* A cancelled standby context can retry on activation. */ }
      }
    }
    await Promise.all([next(),next()])
    pending=false
  }
  function play(ctx,out,id,level,side,distance,force=1,delay=0){
    const now=ctx.currentTime,voice=['alarm','gasp','protest'].includes(id)
    if(voice&&(now<voiceTime||distance>35))return true
    if(id==='horn'&&distance>5)id='short'
    const horn=id==='short'||id==='horn'
    if(horn&&(now<hornTime||distance>62))return true
    const [variants,volume,rate]=takes[id],base=id==='short'?'horn':id
    const available=variants.split('').filter(v=>buffers.has(base+'-'+v))
    if(!available.length)return false
    const pick=available.filter(v=>v!==last[id])
    const variant=pick[Math.floor(Math.random()*pick.length)]||available[0]
    last[id]=variant
    if(voice)voiceTime=now+.45
    if(horn)hornTime=now+.29
    counts[id]=(counts[id]||0)+1
    const start=now+.009+distance/343+delay
    const speed=rate*(1+(Math.random()-.5)*(voice?.115:.041))
    const gain=volume*level*Math.min(1.13,Math.max(.4,force))
    const pan=Math.max(-.94,Math.min(.94,side))
    const cutoff=voice?7800:10500
    function emit(offset,where,relative,hz){
      const sound=ctx.createBufferSource(),tone=ctx.createBiquadFilter()
      const amp=ctx.createGain(),ear=ctx.createStereoPanner()
      sound.buffer=buffers.get(base+'-'+variant)
      sound.playbackRate.value=speed
      tone.frequency.value=hz
      tone.Q.value=-3
      amp.gain.value=gain*relative
      ear.pan.value=where
      sound.connect(tone).connect(amp).connect(ear).connect(out)
      sound.onended=()=>{sound.disconnect();tone.disconnect();amp.disconnect();ear.disconnect()}
      sound.start(start+offset)
    }
    emit(0,pan,1,cutoff/(1+.072*distance))
    emit(voice||horn?.079+.018*pan:.032,-pan*.76,voice?.185:.127,1920)
    return true
  }
  return {prepare,play,report:()=>({loaded:buffers.size,counts:{...counts}}),dispose(){disposed=true;abort.abort();buffers.clear()}}
}
