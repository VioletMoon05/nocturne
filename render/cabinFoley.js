// Each bus is downstream of the master pause/mute, including the recorded
// output. Reuse the existing shower take. One channel is heard through the
// glass, the other through the resonant panel above the passengers.
const clip=x=>Math.min(1,Math.max(0,x))
export function cabinFoley({gain,keep,sources,stereo}){
  let rig, active=false, car, gear=0, lastBump=-10, lastShift=-10, lastSweep=0
  const events={changes:0,kerbs:0,wipes:0}
  function open(ctx,bus) {
    const src=keep(ctx.createBufferSource())
    src.buffer=sources.get('shower')
    src.loop=true
    src.loopStart=.31
    src.loopEnd=14.81
    const floor=gain(ctx,bus.effects,0)
    const channel=(type,hz,q,pan,delay)=>{
      const filter=ctx.createBiquadFilter(), amp=gain(ctx,stereo(ctx,floor,pan),0)
      filter.type=type;filter.frequency.value=hz;filter.Q.value=q
      const lag=ctx.createDelay(.25)
      lag.delayTime.value=delay
      src.connect(lag).connect(filter).connect(amp)
      return {level:amp.gain,hz:filter.frequency}
    }
    const roof=channel('bandpass',664,1.32,-.34,.144)
    const pane=channel('lowpass',2020,-1.5,.28,.016)
    const rubber=channel('bandpass',1170,2.32,-.07,.053)
    const box=channel('bandpass',191,2.47,.08,.2)
    src.start(0,4.619)
    return {ctx,src,floor,roof,pane,rubber,box}
  }
  // A short excitation of the frame, the latch and finally the casework.
  // Keep the two contact sounds just apart, with no gratuitous engine loop.
  function tick(ctx,at,side,amount,rate) {
    const out=stereo(ctx,rig.floor,side)
    for(const [f,t,life,g] of [[102,0,.12,.66],[237,.006,.054,.31],[720,.014,.023,.13]]){
      const start=at+t,osc=keep(ctx.createOscillator()),v=gain(ctx,out,0)
      osc.type='sine'
      osc.frequency.setValueAtTime(f*rate,start)
      osc.frequency.exponentialRampToValueAtTime(f*rate*.73,start+life)
      v.gain.setValueAtTime(0,start)
      v.gain.linearRampToValueAtTime(g*amount,start+.002)
      v.gain.exponentialRampToValueAtTime(.00001,start+life)
      osc.connect(v)
      osc.start(start);osc.stop(start+life+.006)
    }
  }
  function close(){
    if(rig){rig.src.stop();rig.src.disconnect();rig.floor.disconnect();rig=null}
    car=null;active=false;gear=0;lastSweep=0
  }
  function update(ctx,bus,state,ratio,cover){
    if(!state.driving) {
      if(active){rig.floor.gain.setTargetAtTime(0,ctx.currentTime,.058);rig.until=ctx.currentTime+.48;active=false}
      else if(rig && ctx.currentTime>rig.until)close()
      return
    }
    if(!sources.has('shower'))return
    rig??=open(ctx,bus)
    const now=ctx.currentTime, s=state.motor?.chassis, model=state.motor?.model
    const cab=state.firstPerson, speed=clip(state.speed/22), openTop=model===2
    const blend=(prop,n,t=.066)=>prop.setTargetAtTime(n,now,t)
    if(!active||s!==car){car=s;gear=ratio;active=true;lastSweep=0}
    blend(rig.floor.gain,cab?1:.21,.091)
    const rain=clip(1-cover*.91)
    blend(rig.roof.level,openTop?0:rain*(.14+.045*speed),.176)
    blend(rig.pane.level,rain*((openTop?.087:.043)+.039*speed),.19)
    blend(rig.pane.hz,(openTop?4800:1570)+570*speed,.19)
    if(gear!==ratio&&now-lastShift>.165){
      tick(ctx,now+.003,-.32,.048,ratio>gear?.93:1.27)
      lastShift=now;events.changes++
    }
    gear=ratio
    const w=s?.sweep||0, run=Math.abs(w)
    blend(rig.rubber.level,.247*run,.024)
    blend(rig.rubber.hz,(w>0?1080:780)+680*run,.036)
    blend(rig.box.level,.253*(s?.stroke||0)+.042*speed,.057)
    if(Math.abs(lastSweep)>.06 && (run<=.06 || lastSweep*w<0)) {
      tick(ctx,now+.004,.14,.023,lastSweep<0?1.74:2.11)
      events.wipes++
    }
    lastSweep=w
    if(s?.strike>.23&&now>lastBump+.122) {
      tick(ctx,now+.004,-.61*s.side,.086*s.strike,.77+.11*speed)
      lastBump=now;events.kerbs++
    }
  }
  return {update,dispose:close,events}
}
