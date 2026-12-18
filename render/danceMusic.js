import { beat } from './score.js'
import { foxtrotBar, turnOrnament } from './foxtrot.js'

const clamp=t=>Math.max(0,Math.min(1,t))
const bar=beat*4
const pans={piano:.29,bass:-.04,tenor:-.17,bow:.035,vibes:-.35,brush:.22,kick:0,ride:.16}

export function ballroomLevel(position,state) {
  if(!Number.isFinite(state.danceTime)||state.flying)return 0
  if(state.dancing)return 1
  // The music first reaches the open northern bridge. Its level follows
  // the listener's position, with no discontinuity on taking the floor.
  const {x,y,z}=position
  return clamp((17-Math.abs(x-48))/5)*clamp((7-Math.abs(y-97))/4)*
    clamp((-z-18.5)/21)*clamp((65+z)/6)
}

// One local ensemble for the audience and the two dancers. Their feet
// provide the clock. The audio graph schedules slightly ahead, retaining
// phase through camera changes, pauses and a turn requested in mid-bar.
export function danceMusic({gain,stereo,playNote,hold}) {
  const cache=new Map()
  let ensemble=null, channels=null, lastTime=-1, lastLevel=-1
  let phrase=[], number=0, index=0, turn=null, notes=[], flourish=0
  let plays=0, flourishes=0
  function score(i) {
    const n=i%96
    if(!cache.has(n))cache.set(n,foxtrotBar(n))
    return cache.get(n)
  }
  function close(hard=false) {
    if(!ensemble)return
    const ctx=ensemble.context, now=ctx.currentTime
    if(hard || ctx.state!=='running')ensemble.disconnect()
    else {
      hold(ensemble.gain,now)
      ensemble.gain.linearRampToValueAtTime(0,now+.139)
    }
    ensemble=channels=turn=null
    lastTime=lastLevel=-1
    phrase=notes=[]
  }
  function open(ctx,bus,t) {
    close()
    ensemble=gain(ctx,bus.acoustics,0)
    channels={}
    for(const [key,pan] of Object.entries(pans))channels[key]=stereo(ctx,ensemble,pan)
    number=Math.floor(t/bar)
    phrase=score(number)
    index=flourish=plays=flourishes=0
  }
  function update(ctx,bus,bank,state,level) {
    if(level<=.001){close();return}
    if(ctx.state!=='running')return
    const t=state.danceTime
    const now=ctx.currentTime
    const fresh=!ensemble || t<lastTime-.065 || t>lastTime+.76
    if(fresh)open(ctx,bus,t)
    if(Math.abs(lastLevel-level)>.003) {
      ensemble.gain.setTargetAtTime(1.07*level,now,fresh?.071:.163)
      lastLevel=level
    }
    lastTime=t
    // The long notes still sounding as a visitor enters the room fade
    // in under the incoming phrase. A short note already past is skipped.
    function play(event,at,ornament) {
      const late=Math.max(0,t-at)
      if(late>.079 && (!fresh||event.length-late<.39))return
      const note=late>.079?{...event,length:event.length-late,gain:event.gain*.85}:event
      const start=now+Math.max(.003,at-t-(ctx.outputLatency||.015)*.68)
      playNote(ctx,channels[note.voice],bank,note,start)
      if(ornament)flourishes++
      else plays++
    }
    const horizon=t+.193
    for(;;) {
      if(index===phrase.length){phrase=score(++number);index=0}
      const at=number*bar+phrase[index].start
      if(at>horizon)break
      play(phrase[index++],at,false)
    }
    if(turn!==state.turnBeat) {
      turn=state.turnBeat
      notes=Number.isFinite(turn)&&turn>=0?turnOrnament(turn):[]
      flourish=0
    }
    while(flourish<notes.length) {
      const at=turn*beat+notes[flourish].start
      if(at>horizon)break
      play(notes[flourish++],at,true)
    }
  }
  function report() {
    if(!ensemble)return null
    return {bar:1+Math.floor(lastTime/bar)%32,turn,plays,flourishes,level:+lastLevel.toFixed(2)}
  }
  return {update,close,report}
}
