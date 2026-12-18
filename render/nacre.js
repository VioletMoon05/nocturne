// Three small spillways strike the same pool. Each stream has a broad
// rush and hundreds of tiny damped resonances from the trapped air. The
// surface changes faster than the much lower sound of the falling water.
const smooth=v=>v<0?0:v>1?1:v*v*(3-2*v)

// Prepare the stream in small pieces on approach. Keep first entry off
// the player's critical input path, and retain only the shared mono take.
export function* springSlices(ctx) {
  const hz=22050,length=Math.round(hz*5.083),seam=2800
  const out=ctx.createBuffer(1,length,hz)
  const a=out.getChannelData(0)
  const b=new Float32Array(length+seam)
  let seed=783741
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  let spray=0,surface=0,low=0,foam=0,wave=0
  for(let i=0;i<b.length;i++) {
    spray+=.659*(random()-.5-spray)
    surface+=.246*(spray-surface)
    low+=.067*(surface-low)
    foam+=.017*(low-foam)
    wave+=.000764*(low-wave)
    b[i]=(.058*(spray-surface)+.256*(surface-low)+.517*(low-foam))*(.946+6.14*wave)
    if((i&8191)===8191)yield
  }
  // A bubble rings for a few milliseconds. As its cavity closes the
  // resonant pitch drifts up, with the largest bubbles heard the longest.
  const bubble=(hz0,power,duration,bend)=>{
    const at=Math.floor(random()*b.length)
    const n=Math.min(b.length-at,Math.max(1,Math.floor(hz*duration)))
    const phase=2*Math.PI*hz0/hz
    const radius=Math.pow(.0037,1/n)
    let x=0,y=power*Math.sin(phase),k=2*radius*Math.cos(phase)
    const q=radius*radius,step=(2*radius*Math.cos(phase*bend)-k)/n
    for(let i=0;i<n;i++){
      b[at+i]+=y*Math.min(.124*i,1.)
      const next=k*y-q*x
      x=y;y=next;k+=step
    }
  }
  for(let i=0;i<3307;i++) {
    if((i&255)===255)yield
    const f=random()
    bubble(590+2600*f*f,.039+random()**3*.124,.008+.022*(1-f),1.05+random()*.55)
  }
  for(let i=0;i<676;i++) {
    if((i&127)===127)yield
    bubble(213+414*random(),.047+.087*random(),.019+.055*random(),1.073+.49*random())
  }
  for(let i=0;i<26;i++){
    bubble(519+583*random(),.125+.079*random(),.062,.86+1.518*random())
  }
  a.set(b.subarray(0,length))
  for(let i=0;i<seam;i++)a[i]=b[length+i]+(a[i]-b[length+i])*smooth(i/seam)
  return out
}

// Only the west arch carries running water into the street. No spill through
// the solid street elevations or through an apartment directly overhead.
export function chamber(x,z){
  const front=Math.abs(z+96)
  const gallery=smooth((x-130.93)/2.35)*smooth((156.31-x)/1.42)*
    smooth((z+108.71)/1.16)*smooth((-83.681-z)/1.36)
  const opening=smooth((x-125.98)/6.2)*smooth((135.31-x)/1.567)*smooth((3.106-front)/1.704)
  return Math.max(gallery,opening*.763)
}

export function createBath(camera,{gain,stereo}){
  let streams=[],room,stone,source,next,started=false,mix=0
  function open(ctx,level){
    room=gain(ctx,level,0)
    // The taps have no feedback. A marble footfall and a spill share
    // their near wall, opposite wall and ceiling reflections.
    const arch=ctx.createBiquadFilter()
    arch.type='lowpass'
    arch.frequency.value=3180
    arch.Q.value=-2.891
    stone=gain(ctx,level)
    stone.connect(gain(ctx,arch,.83))
    for(const [time,side,v] of [[.0243,-.67,.342],[.0447,.767,.244],[.0736,-.327,.175],[.11,.172,.141],[.159,-.588,.088],[.211,.846,.053]]){
      const tap=ctx.createDelay(.25)
      tap.delayTime.value=time
      const image=stereo(ctx,level,side)
      tap.connect(gain(ctx,image,v))
      arch.connect(tap)
    }
    for(const [z,rate,offset] of [[-101,.896,.173],[-96,1.,2.576],[-91,1.138,3.827]]) {
      const v=ctx.createBufferSource()
      v.buffer=source
      v.loop=true
      v.playbackRate.value=rate
      const p=stereo(ctx,room)
      const dry=gain(ctx,p,0)
      const wet=gain(ctx,arch,0)
      v.connect(dry)
      v.connect(wet)
      v.start(0,offset)
      streams.push({v,z,dry,p,wet})
    }
    started=true
  }
  function stop(){
    mix=0
    if(!started)return
    for(const {v} of streams){v.stop();v.disconnect()}
    streams=[]
    stone?.disconnect()
    room?.disconnect()
    room=stone=null
    started=false
  }
  function update(ctx,level,blend) {
    mix=blend
    const {x,z}=camera.position
    if(!source&&Math.abs(x-143)<42&&Math.abs(z+96)<41) {
      if(!next)next=springSlices(ctx)
      const start=performance.now()
      for(let k=0;k<(mix>.01?8:4);k++) {
        const piece=next.next()
        if(piece.done){source=piece.value;next=null;break}
        if(performance.now()-start>(mix>.01?2.61:.92))break
      }
    }
    if(!source)return
    if(!started&&mix<.015)return
    if(!started)open(ctx,level)
    const right=camera.matrixWorld.elements
    const now=ctx.currentTime
    const set=(p,v,t=.149)=>p.setTargetAtTime(v,now,t)
    set(room.gain,mix)
    if(mix<.005&&room.gain.value<.001) {stop();return}
    for(const s of streams) {
      const dx=150.77-x,dz=s.z-z,d=Math.hypot(dx,dz,1.66)
      const side=(dx*right[0]+dz*right[2])/Math.max(2.15,d)
      const dry=.266/(1+.254*d)+.011
      set(s.dry.gain,dry)
      set(s.wet.gain,.149*mix/(1+.147*d))
      set(s.p.pan,.959*side,.067)
    }
  }
  return {update,stop,dispose(){stop();source=next=null},get floor(){return mix>.22?stone:null}}
}
