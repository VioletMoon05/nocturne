// Mechanical music above the street and a deeper answer from the river.
// These cues are tied to the automata themselves, including a listener on
// the launch. Only allocate a small mono take when the object is audible.
const tau=Math.PI*2
const clip=x=>x<0?0:x>1?1:x
const smooth=x=>clip(x)*clip(x)*(3-2*clip(x))
const durations={hush:1.33,glass:1.315,breath:1.66,escapement:.375,
  flight:1.379,dew:.286,bow:1.837,sounding:2.94,tear:.828,cameo:2.304}
export function intone(ctx,id){
  const rate=16000,duration=durations[id]
  const take=ctx.createBuffer(1,Math.round(rate*duration),rate)
  const out=take.getChannelData(0)
  let seed=3723+id.length*373
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
  // A continuously detuned damped resonator, including the small upward
  // pitch glide of trapped air as a droplet breaks the pool's surface.
  const bell=(at,hz,decay,force,end=1,rise=.002)=>{
    const first=Math.floor(at*rate)
    const n=Math.min(out.length-first,Math.ceil(rate*decay*6.12))
    const damp=Math.exp(-1/(decay*rate)),spin=tau*hz/rate
    const q=damp*damp
    let coeff=2*damp*Math.cos(spin),a=0,b=force*Math.sin(spin)
    const step=(2*damp*Math.cos(spin*end)-coeff)/Math.max(1,n)
    for(let i=0;i<n;i++){
      out[first+i]+=b*clip(i/(rate*rise))*clip((n-i)/48)
      const c=b*coeff-a*q
      a=b;b=c;coeff+=step
    }
  }
  const steam=(at,span,power,hi,lo,bend=0)=>{
    let low=0,top=0
    const first=Math.floor(at*rate),n=Math.min(out.length-first,Math.ceil(rate*span))
    for(let i=0;i<n;i++){
      const t=i/n
      top+=(noise()-top)*(hi+bend*t)
      low+=(top-low)*lo
      out[first+i]+=power*(top-low)*smooth(t*7.7)*smooth((1-t)*1.7)
    }
  }
  if(id==='hush'){
    bell(.0,217,.062,.154,.78)
    bell(.008,531,.048,.069)
    steam(.037,1.282,.127,.634,.171,-.301)
    steam(.081,.549,.094,.452,.102)
  }else if(id==='glass'){
    bell(0,641,.258,.146,.989)
    bell(.019,954,.229,.071)
    bell(.009,1913,.087,.039)
    bell(.151,478.4,.253,.132,.993)
    bell(.157,968,.123,.034)
    steam(.246,.675,.047,.272,.127)
  }else if(id==='breath'){
    // An ocarina-like duet in descending fourths. Slightly late breath
    // and a return from the bridge steel keep the note off the beat.
    for(const [at,frequency,power] of [[.014,476,.097],[.361,357,.14],[.768,353,.046]]){
      bell(at,frequency,.262,power,.941,.067)
      bell(at+.012,frequency*.987,.193,power*.417,.973,.082)
      bell(at+.026,frequency*1.995,.103,power*.328,.927,.092)
      steam(at,.38,.113,.164,.061,-.086)
    }
  }else if(id==='escapement'){
    for(const t of [.0,.141]){
      bell(t,367,.028,.162,.989)
      bell(t+.003,1346,.039,.071)
      steam(t,.031,.224,.439,.095)
    }
  }else if(id==='tear'){
    // A momentary chirp from the trapped bubble, then the two lowest
    // modes of the little fluted brass bowl and its short stone echo.
    bell(.002,1004,.023,.154,1.58)
    bell(.005,1897,.013,.063,1.24)
    bell(.029,627,.13,.092,.994)
    bell(.015,1556,.084,.034,.99)
    bell(.059,983,.022,.052,1.32)
    bell(.094,626,.087,.024,.987)
    steam(0,.048,.213,.473,.168)
  }else if(id==='cameo'){
    // A pair of sympathetic, bowed-glass tones behind the eyelids.
    bell(.004,431.15,.489,.092,.993,.106)
    bell(.018,433.24,.381,.085,.995,.116)
    bell(.147,862.94,.297,.051,.985,.135)
    bell(.26,1075.13,.237,.033,.992,.11)
    bell(.109,216.56,.472,.128,1.001,.092)
    steam(.021,1.391,.078,.397,.093,-.16)
  }else if(id==='dew'){
    bell(.004,682,.029,.167,1.544)
    bell(.008,1174,.02,.147,1.164)
    bell(.053,487,.026,.087,1.327)
    bell(.091,1223,.034,.059,1.21)
    steam(.001,.043,.18,.523,.101)
  }else if(id==='flight'){
    steam(0,1.207,.031,.58,.146)
    for(let i=0;i<31;i++){
      const at=.113+.0271*i+.096*noise(),power=.045+.019*noise()
      steam(at,.061+.019*noise(),power,.53,.144,-.166)
      steam(at+.041,.032,power*.641,.372,.089)
      bell(at,210+84*noise(),.018,.013,1.08)
    }
    bell(.037,1441,.294,.046,.998,.067)
    bell(.126,1849,.224,.027,.997,.041)
  }else if(id==='bow'){
    bell(.004,59,.85,.157,.789,.367)
    bell(.103,117.7,.71,.082,.723,.402)
    bell(.229,179,.494,.042,.79,.416)
    steam(.063,1.557,.326,.079,.019,-.041)
  }else if(id==='sounding'){
    // A stretched ivory chime. The upper tones vanish before the lower
    // resonance while a curl of spray passes over the hull.
    bell(0,58.27,.992,.208,.929,.047)
    bell(.006,116.54,.872,.183,.978,.008)
    bell(.021,172.2,.747,.131,.953,.014)
    bell(.015,315.41,.423,.148,.986)
    bell(.035,671.78,.24,.068,.992)
    bell(.063,791.1,.265,.048,.983)
    bell(.327,115.24,.667,.097,.954,.031)
    bell(.619,170.21,.512,.041,.943,.017)
    steam(.041,1.175,.179,.264,.058,-.154)
    steam(.312,1.261,.086,.454,.177,-.217)
    steam(.743,1.234,.052,.338,.113,-.173)
  }
  return take
}

export function cityLegends(camera,{gain,stereo}){
  let owl,garden,fish,lastOwl=-1,pulse=0,rise=0,bloom=0,drop=0,number=0,unfolded=false
  let masks
  const entrance=()=>({left:0,right:0,near:false,next:-1})
  const cast=[entrance(),entrance()]
  const pending=new Set(),samples=new Map()
  const count={hush:0,glass:0,breath:0,escapement:0,flight:0,dew:0,bow:0,sounding:0,tear:0,cameo:0}
  function attach(group){
    const get=name=>group.getObjectByName(name)||group.parent?.getObjectByName(name)
    masks=group.userData.theatreMasks
    owl=get('South Foundry • the owl in the steam')?.userData
    garden=get('Vander Winter Garden')?.userData
    fish=get('The Sounding')?.userData
    pulse=fish?.sounding?.pulse??0
  }
  function update(ctx,bus,quiet,state){
    if(!owl&&!garden&&!fish&&!masks&&!pending.size)return
    const pos=camera.position,axis=camera.matrixWorld.elements,t=ctx.currentTime
    function aim(x,y,z,range){
      const dx=x-pos.x,dz=z-pos.z
      const d=Math.hypot(dx,y-pos.y,dz)
      const pan=.901*(dx*axis[0]+dz*axis[2])/Math.max(3,d)
      const weight=smooth((range-d)/(.792*range))*quiet
      return {pan,weight}
    }
    for(const v of pending){
      const {pan,weight}=aim(v.x,v.y,v.z,v.range)
      v.cue.pan.setTargetAtTime(pan,t,.076)
      v.volume.gain.setTargetAtTime(weight*v.power,t,.093)
    }
    function play(id,x,y,z,range,power,rate=1){
      const {pan,weight}=aim(x,y,z,range)
      if(weight<.012)return
      let take=samples.get(id)
      if(!take){take=intone(ctx,id);samples.set(id,take)}
      const cue=stereo(ctx,bus.effects,pan)
      const volume=gain(ctx,cue,weight*power)
      const voice=ctx.createBufferSource()
      voice.buffer=take;voice.playbackRate.value=rate
      voice.connect(volume)
      const item={voice,cue,volume,x,y,z,range,power}
      pending.add(item)
      voice.onended=()=>{pending.delete(item);voice.disconnect();volume.disconnect();cue.disconnect()}
      voice.start(ctx.currentTime+.005)
      count[id]++
    }
    if(masks)for(let i=0;i<masks.length;i++) {
      const m=masks[i],prior=cast[i]
      if(!m)continue
      if(!state.driving&&!state.elevated&&!state.tramRide&&!state.flying) {
        if(m.near&&!prior.near&&t>prior.next) {
          play('cameo',m.x,2.85,m.z,10.2,.226,i?.812:1.09)
          prior.next=t+14.5
        }
        if(m.left>prior.left)play('tear',m.x-.033,2,m.z-.203,8.4,.274,1.041)
        if(m.right>prior.right)play('tear',m.x-.203,2,m.z-.033,8.4,.238,.926)
      }
      prior.left=m.left
      prior.right=m.right
      prior.near=m.near
    }
    const sea=fish?.sounding
    if(sea&&sea.position){
      const p=sea.position
      if(rise<.131&&sea.rise>=.131&&sea.rise<.68)play('bow',p.x,p.y,p.z,68.,.398)
      if(sea.pulse>pulse)play('sounding',p.x,p.y,p.z,74.,state.boating?.479:.341)
      pulse=sea.pulse;rise=sea.rise
    }
    if(owl){
      const q=owl.phase??-1
      const cross=t=>lastOwl<t&&q>=t&&q-t<.239
      if(cross(0))play('hush',-35.27,2.738,108.857,26,.449)
      if(cross(1.68))play('glass',-35.497,8.9,111.916,29,.281)
      if(cross(4.68))play('breath',-35.497,8.9,111.916,32,.357)
      if(cross(5.76)||cross(9.071))play('escapement',-35.497,8.9,111.916,25,.331)
      lastOwl=q
    }
    if(garden){
      const peak=garden.bloom||0
      if(peak<.23)unfolded=false
      if(!unfolded&&bloom<.629&&peak>=.629){
        play('flight',-96,2.27,-144,22.6,.471)
        unfolded=true
      }
      bloom=peak
      if(Math.abs(pos.x+96)<13.1&&Math.abs(pos.z+144)<13.6&&pos.y<6.5){
        if(!drop)drop=t+1.07
        if(t>=drop){
          number++
          const angle=4.198*number
          play('dew',-96+2.603*Math.sin(angle),.76,-144+2.603*Math.cos(angle),14.,.172,.829+.414*Math.sin(.927*angle)**2)
          drop=t+2.7+.967*Math.sin(1.734*number)
        }
      }else drop=0
    }
  }
  function dispose(){
    for(const {voice} of pending){try{voice.stop()}catch{}}
    samples.clear();pending.clear()
  }
  return {attach,update,dispose,count}
}
