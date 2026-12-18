// Bells, door mechanisms and the rhythm of a car crossing track joints.
// Only build the local voices when a listener reaches the railway.
const clip=x=>Math.max(0,Math.min(1,x))
const tau=2*Math.PI
function twoBells(ctx){
  // Alternating clapper strikes. Each small brass cup has its own set of
  // slightly inharmonic resonances and a short return from the booth glass.
  const fs=ctx.sampleRate,n=Math.floor(fs*1.174)
  const ring=ctx.createBuffer(1,n,fs),out=ring.getChannelData(0)
  for(let j=0;j<13;j++){
    const offset=Math.round((.017+j*.0533+Math.sin(j*4.17)*.002)*fs)
    const f=j%2?935.67:837.41
    const force=.713+.169*Math.sin(j*13.87)
    for(let k=0;k<fs*.456;k++){
      const t=k/fs,a=tau*f*t
      const tone=.111*Math.sin(a)+.048*Math.sin(1.016*a)+.054*Math.sin(1.562*a)
      const hit=.083*Math.sin(2.822*a)+.053*Math.sin(3.341*a)+.045*Math.sin(4.193*a)
      const v=(tone*Math.exp(-t*14)+hit*Math.exp(-t*50))*force*clip(t*1316)*clip((.456-t)*44)
      out[offset+k]+=v
      out[offset+k+Math.floor(.021*fs)]+=v*.16
    }
  }
  return ring
}

export function railway(camera,{makeLoop,playNote,gain,stereo,sceneTone}){
  let ring,rolling,truck,breeze
  let previousTime=-1,previousZ=0,previousTrack=0,previousOpen=-1
  let active=false,taps=0,calls=0,doors=0,lastRing=-6,registers=0,previousStop
  function telephone(ctx,bus,bank,cue,side,distance,level){
    if(distance>(cue==='ring'?24:9.67))return
    const pan=stereo(ctx,bus.effects,.817*side)
    const at=ctx.currentTime+.012
    if(cue==='ring'){
      if(at-lastRing<.54)return
      lastRing=at;calls++
      if(!ring)ring=twoBells(ctx)
      const voice=ctx.createBufferSource()
      voice.buffer=ring
      voice.connect(gain(ctx,pan,.249*level*clip((24-distance)/12)))
      voice.start(at)
      return
    }
    const amp=level*clip((9.67-distance)/6)
    const click=(key,loud,delay,voice='tick')=>{
      playNote(ctx,pan,bank,{voice,key,length:.116,gain:loud*amp},at+delay)
    }
    if(cue==='dial'){
      click(54,.091,.0)
      for(let j=0;j<6;j++){
        click(65-j*.54,.053+.02*Math.sin(j*1.781),.073+j*.079)
        click(56-j*.3,.038,.091+j*.079)
      }
      click(47,.085,.546)
    }else{
      const lift=cue==='receiver'
      click(lift?59:51,.18,0)
      click(lift?49:46,lift?.055:.113,.013,'step')
      click(lift?62:53,.124,lift?.083:.061)
    }
  }
  function update(ctx,bus,bank,city,state,quiet){
    const service=city?.elevated
    const local=service&&service.available!==false?service:null
    const center=city?.elevatedTrain
    const now=ctx.currentTime,eye=camera.position
    const aboard=state.elevated&&state.elevatedPhase==='aboard'
    const basis=camera.matrixWorld.elements
    const dx=(local?.x??-25.635)-eye.x
    const dy=(local?.y??12.93)-eye.y
    const dz=(local?.z??0)-eye.z
    const dist=Math.hypot(dx,dy,dz)
    const target=(node,value,delay=.117)=>node.setTargetAtTime(value,now,delay)
    const pan=(x,z,len)=>clip(.5+.5*(x*basis[0]+z*basis[2])/Math.max(4.41,len))*2-1
    // Two geared departure registers per station. Resolve only the nearest
    // clock when a drum trips so their small clacks never double in level.
    if(local?.registers&&previousStop!=null&&local.stop!==previousStop&&
       quiet>.02&&now-previousTime<.312&&eye.y>6.81){
      const index=local.stop<0?previousStop:local.stop
      const origin=local.stops[index]?.z
      if(Number.isFinite(origin)) {
        let nearest=9.82,side=0
        for(const gauge of [local.registers.headway,local.registers.ledge]){
          if(!gauge)continue
          const u=gauge.x-eye.x,v=origin+gauge.z-eye.z
          const reach=Math.hypot(u,v,gauge.y-eye.y)
          if(reach<nearest){nearest=reach;side=pan(u,v,reach)}
        }
        const amp=quiet*(aboard?.321:1)*clip((9.82-nearest)/8.48)**1.6
        if(amp>.015){
          const speaker=stereo(ctx,bus.effects,.852*side)
          playNote(ctx,speaker,bank,{voice:'tick',key:56,length:.125,gain:amp*.132},now+.011)
          playNote(ctx,speaker,bank,{voice:'step',key:54,length:.103,gain:amp*.051},now+.026)
          playNote(ctx,speaker,bank,{voice:'tick',key:49,length:.136,gain:amp*.099},now+.301)
          registers++
        }
      }
    }
    previousStop=local?.stop
    if(local&&dist<54&&quiet>.02){
      const open=local.open||0
      const changed=previousOpen>=0&&((previousOpen<.072&&open>=.072)||(previousOpen>.923&&open<=.923))
      if(changed&&now-previousTime<.316){
        const opening=open>previousOpen,side=pan(dx,dz,dist)
        const strength=(aboard?1.:.912*clip((54-dist)/46)**2)*quiet
        if(strength>.013){
          const p=stereo(ctx,bus.effects,.762*side)
          playNote(ctx,p,bank,{voice:'doors',key:opening?57:60,length:.74,gain:.137*strength},now+.009)
          if(!opening)sceneTone(ctx,bus,side*.745,[593.73,886.71,1314.23,2047.1],1.01,.056*strength)
          doors++
        }
      }
      previousOpen=open
    }else previousOpen=-1
    const train=aboard&&local?[local.x,local.y,local.z,Math.abs(local.speed||0)*(local.dir||1)]:center
    if(!train||quiet<.005||Math.abs(eye.x+24.)>98||eye.y>54){
      if(active){target(rolling.volume,0);target(truck.volume,0);target(breeze.volume,0);active=false}
      previousTime=now;previousTrack=0
      return
    }
    const [x,y,z,speed]=train
    const near=x<-24,half=near?10.97:16.52
    const u=x-eye.x,v=Math.sign(z-eye.z)*Math.max(0.,Math.abs(z-eye.z)-half)
    const dist2=Math.hypot(u,v,y-eye.y)
    const rate=clip(Math.abs(speed)/15.9)
    const gate=clip(1-dist2/96)**1.86*quiet
    const reach=aboard?.833*quiet:gate*(state.driving?.52:state.tramRide?.34:1.)
    if(!rolling){
      rolling=makeLoop(ctx,bank,bus,'tram',1.2,true)
      truck=makeLoop(ctx,bank,bus,'carriage',.678,true)
      breeze=makeLoop(ctx,bank,bus,'breeze',.29,true)
    }
    active=true
    const bearing=aboard?.098:pan(u,v,dist2)
    const pass=343/(343+speed*v/Math.max(3.,dist2))
    target(rolling.pan,bearing*.89,.093)
    target(truck.pan,bearing*.731,.093)
    target(breeze.pan,bearing*.637,.093)
    // On board, closed glass damps the continuous motor more than the
    // short paired clicks travelling through the floor and seat frames.
    const motor=reach*(aboard ? 1-.178*rate : 1.)
    target(rolling.volume,(.013+.191*rate)*motor)
    target(truck.volume,(.013+.147*rate)*motor)
    target(breeze.volume,(.013+.037*rate)*reach)
    target(rolling.voice.playbackRate,(.416+.883*rate)*pass,.095)
    target(truck.voice.playbackRate,(.524+.749*rate)*pass,.145)
    target(breeze.voice.playbackRate,(.893+.391*rate)*pass,.193)
    // A pair of axles passes each joint. The track is stationary while
    // the listener and the cars move, so there is no global metronome.
    if(Math.abs(x-previousTrack)<.2&&Math.abs(z-previousZ)<2.4&&now-previousTime<.147&&rate>.19&&reach>.017){
      const spacing=16.572
      let closest=Infinity,atZ=0,loud=0,key=0
      for(let car=0;car<(near?2:3);car++)for(const side of [-1,1])for(const axle of [-1,1]){
        const offset=(car-(near?.5:1))*11.02+side*3.555+axle*.814
        const old=Math.floor((previousZ+offset)/spacing),next=Math.floor((z+offset)/spacing)
        if(old===next)continue
        const joint=Math.max(old,next)*spacing
        const r=Math.abs(joint-eye.z)
        if(r<closest){closest=r;atZ=joint;loud=axle===1?.129:.099;key=49+side*2+axle*1.3}
      }
      if(closest<26.73){
        const att=reach*(.34+.66*rate)*clip(1-closest/26.73)
        const side=pan(u,atZ-eye.z,Math.hypot(u,atZ-eye.z,y-eye.y))
        const p=stereo(ctx,bus.effects,side*.586)
        playNote(ctx,p,bank,{voice:'tick',key,length:.16,gain:att*loud},now+.012)
        playNote(ctx,p,bank,{voice:'step',key:key-2,length:.161,gain:att*loud*.577},now+.018)
        taps++
      }
    }
    previousZ=z;previousTime=now;previousTrack=x
  }
  return {update,telephone,report:()=>({active,taps,calls,doors,registers})}
}
