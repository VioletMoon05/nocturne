import { angle, clamp, cos, damp, max, min, mix, sin, smooth } from './form.js'
import { rivergate } from '../city/river.js'
import { standList } from '../city/stands.js'
import { streets, sample } from './sidewalkMap.js'
import { accessories } from './streetwear.js'
import { streetTrades } from './streetTrades.js'
import { procession } from './procession.js'
import { streetCloth } from './streetCloth.js'
import { footway,turnBack } from './footway.js'
import { exchange } from './exchange.js'

const sq=(x,z)=>x*x+z*z
const separate=(x,z,a)=>sq(x-a.x,z-a.z)

export function sideStreets(cast,city,fixed,crossings,watch,traffic) {
  const company=cast.house
  const stands=company?.scene.getObjectByName('Street • newsstands')?standList:[]
  const trades=streetTrades(cast,fixed)
  const {blocks,routes}=streets(rivergate,stands,!!city.elevated,trades,city)
  if(city.canWalk(96,.12,-100.72,.25))exchange(cast,city,fixed,routes)
  const hands=accessories(company)
  const horizon=procession(company)
  if(company)company.release.push(horizon.dispose,hands.dispose)
  for(const [i,stand] of stands.entries()){
    const {x,z,yaw}=stand
    const a=cast.add({street:true,role:'walker',variant:i%6,hat:true,overcoat:true,
      carrying:true,build:1.033,size:.973+.014*(i%3),seed:1.32*(114+i*2)},
      x-.126*sin(yaw),.12,z-.126*cos(yaw),yaw)
    a.news=routes.find(q=>q.stand===stand)
    hands.wear(a,'press',i)
  }
  const colours=streetCloth(company)
  const slots=[],available=new Map()
  let number=37
  function group(woman,parcel,count){
    const kind=parcel+(woman?'F':'M'),free=[]
    available.set(kind,free)
    for(let i=0;i<count;i++){
      const n=++number
      const actor=cast.add({
        street:true,role:woman?'flapper':'walker',variant:(n*3+Math.floor(n/4))%6,
        hat:!woman&&(n%7!==0||!!parcel),blonde:woman&&n%4===0,
        carrying:parcel==='umbrella'||parcel==='parcel',overcoat:!woman&&n%3!==0,seed:1.32*n,
        size:1,build:.941+.031*(n%5),item:parcel==='case'?'case':undefined
      },0,.12,0,0)
      hands.wear(actor,parcel,i)
      actor.active=false
      const slot={actor,kind,free,q:null}
      colours.join(slot)
      slots.push(slot)
      free.push(slot)
    }
  }
  for(const woman of [false,true]){
    group(woman,'',woman?14:17)
    group(woman,'umbrella',woman?5:7)
    group(woman,'case',woman?2:3)
    group(woman,'parcel',3)
  }
  for(const q of routes){
    q.free=available.get(q.parcel+(q.woman?'F':'M'))
    q.tag=q.id%7
    // Stagger the palette at each group of routes, so two adjoining
    // blocks with six walkers do not repeat the same coats in order.
    q.dye=(q.id*5+Math.floor(q.id/6)*3+3)%6
    // Break up adjacent strides once. Hold the heel phase across every
    // handoff between a silhouette and a fully dressed pedestrian.
    q.step=(q.id*.1783+.36*sin(q.id))%1
    q.debt=0
    q.warm=false
  }
  const near=[],seen=[],barriers=[],casualties=[]
  const bypass=footway(pass,watch,barriers,near,crossings)
  for(const q of routes)bypass.reset(q)
  const arrivals=routes.filter(q=>!q.block.x&&(!q.block.z||q.block.z===14))
    .map(q=>[q,q.time,q.step])
  function arrival(){
    // Jumping directly to the hotel restores the arrival spacing. A
    // normal stroll through the same corner never resets a pedestrian.
    for(const [q,time,step] of arrivals){
      if(q.slot?.actor.distress)continue
      if(q.slot)withdraw(q.slot)
      q.debt=clock
      q.time=time
      if(q.job==='taxi')q.arriving=true
      q.step=step
      q.sway=0
      q.backwards=false
      bypass.reset(q)
      q.dist=1e5
      q.warm=false
      sample(q)
    }
    refresh=0
  }
  // A fresh guide visit composes a shoulder shot before the first frame.
  // Restore a clear strip for the hero and the lens by advancing a passer
  // to the next open section of the same route. Never restage a live walk.
  function compose(x,z,yaw){
    const sx=-sin(yaw)-.24*cos(yaw),sz=-cos(yaw)+.24*sin(yaw)
    const boom=z>17.35?3.903:3.12
    const blocked=(u,v)=>{
      const dx=u-x,dz=v-z
      const t=clamp((dx*sx+dz*sz)/1.0576,-.35,boom)
      return sq(dx-sx*t,dz-sz*t)<(.943+.044*t)**2
    }
    const local=[]
    for(const b of blocks)if(sq(b.x-x,b.z-z)<(b.reach+10)**2){
      for(const q of b.guests){
        if(q.line.counter||q.slot?.actor.distress)continue
        const t={...q}
        const phase=(q.backwards?-1:1)*(clock-q.debt)
        t.time=(q.time+phase%q.period+q.period)%q.period
        sample(t)
        if(sq(t.x-x,t.z-z)<16**2||blocked(q.x,q.z))local.push({q,t})
      }
    }
    for(const {q,t} of local){
      if(!blocked(t.x,t.z)&&!blocked(q.x,q.z))continue
      // A visitor may spend several seconds hailing a cab at the end
      // of a short errand. Include the walk back to its starting door.
      for(let i=0;i<58&&i*.36<q.period;i++){
        if(i){
          t.time=(t.time+(q.backwards?-.36:.36)+q.period)%q.period
          sample(t)
        }
        if(blocked(t.x,t.z)||!pass(q,t.x,t.z)||
          local.some(h=>h.q!==q&&sq(t.x-h.t.x,t.z-h.t.z)<.667))continue
        if(q.slot)withdraw(q.slot)
        bypass.reset(q)
        q.debt=clock;q.time=t.time;q.sway=0;q.dist=1e5;q.warm=false
        sample(q)
        break
      }
    }
    refresh=0
  }
  function withdraw(slot) {
    if(!slot.q)return
    const a=slot.actor
    a.active=false
    if(a.warning) {
      a.warning.notice=a.warning.brace=a.warning.linger=a.warning.step=0
      a.warning.vx=a.warning.vz=0
    }
    slot.q.step=a.walk%1
    a.promenade=null
    slot.q.slot=null
    slot.q=null
    slot.free.push(slot)
  }
  function issue(q){
    if(!q.free.length)return
    const slot=q.free.pop(),a=slot.actor
    q.slot=slot
    slot.q=q
    colours.issue(slot)
    a.step=q.step
    a.walk=q.step
    a.steps=a.pace=undefined
    a.active=true
    a.greeting=0
    a.speech=0
    a.gesture=a.attention=a.look=a.nod=0
    a.stride=q.speed>.5?1:0
    a.speed=q.speed
    a.mesh.rotation.y=q.yaw
    a.promenade=q
    a.mesh.scale.set(q.scale*a.style.build,q.scale,q.scale)
  }

  function pass(q,x,z,extra=0) {
    // Check projecting trim at head height as well as the edge of the sill.
    if(q.exits&&!q.away&&z< -101.894)return false
    if(q.underpass&&(!q.line.footway(x,z)||!city.cameraClear(x,1.94,z,.227)))return false
    if(city.floor(x,.12,z)<.086||!city.canWalk(x,.12,z,.232+extra))return false
    for(const a of fixed)if(separate(x,z,a.position)<(a.passingRoomSq??.278)+extra)return false
    return true
  }

  // Give way while there is still a pace in hand. Sideways steps follow
  // the pavement and never cut through a wall, a waiting party or a kerb.
  function courtesy(q,dt,x0,z0,player,atFoot,eye) {
    const x=q.tx,z=q.tz,dx=q.dx,dz=q.dz
    // A short jump such as leaving a tram can put the rider exactly
    // where a guest stood on the previous frame. Clear that footprint
    // immediately, while preserving stride for everyone already walking.
    const occupied=atFoot&&separate(x0,z0,player)<.169
    // Along the viaduct keep the current stride even at a close pass.
    // Snapping to the far shoulder could carry a walker across a pillar.
    const warm=q.warm&&dt>0&&(!occupied||q.underpass)
    if(q.warm&&!dt&&!occupied)return
    const side=q.sway
    let need=0,offset=0
    function test(px,pz,r,oncoming=false){
      const u=px-x,v=pz-z
      if(u*u+v*v>5.3)return
      const along=u*dx+v*dz
      if(along<-.612||along>2.14)return
      const cross=u*dz-v*dx
      const n=r-Math.abs(cross)
      if(n<.006)return
      const w=n*smooth((2.14-along)/1.19)*smooth((along+.612)/.494)
      if(w<=need)return
      need=w
      const prefer=Math.abs(cross)<.124?(Math.abs(side)>.077?side>0:!oncoming):cross<0
      offset=w*(prefer?1:-1)
    }
    if(atFoot){
      test(player.x,player.z,.887)
      // An oncoming walker and a runner overtaking from behind see
      // the same opening. Begin moving over several steps before the
      // meeting point, then keep the chosen side as the runner passes.
      const px=player.x-x,pz=player.z-z
      if(px*px+pz*pz<31.36 && vxPlayer*vxPlayer+vzPlayer*vzPlayer>.97) {
        const along=px*dx+pz*dz
        const forward=vxPlayer*dx+vzPlayer*dz
        // When followed closely, leave enough room for a runner to
        // start passing. A flattened speed difference after a brief
        // contact should not pull the walker straight back into him.
        const closeBehind=along<0 && forward>.72 && q.speed>.48
        const rate=closeBehind?max(1.938,forward-q.speed):forward-q.speed
        if(along*rate<0 && Math.abs(rate)>.34) {
          const meet=-along/rate
          const across=px*dz-pz*dx+meet*(vxPlayer*dz-vzPlayer*dx)
          // A curved pavement can carry the projected crossing point
          // from one shoulder to the other halfway through a pass.
          // Keep the first sidestep unless that lane runs out of room.
          const hold=Math.abs(side)>.132 && Math.abs(across)<.61
          const sign=hold?Math.sign(side):Math.abs(across)<.126?(side<-.064?-1:1):Math.sign(-across)
          const gap=(.917+sign*across)*smooth((1.051-meet)/.561)
          if(gap>0 && gap>need-.043) {
            const advance=min(.81,q.speed*meet)
            const rx=x+dx*advance,rz=z+dz*advance
            let drift=sign*gap
            // If the preferred side runs into a shop queue or a
            // post, the far shoulder must cross the entire lane.
            const margin=across+sign*.917
            if(!pass(q,rx+dz*margin,rz-dx*margin) &&
               pass(q,rx+dz*(across-sign*.835),rz-dx*(across-sign*.835)))
              drift=(across-sign*.835)*smooth((1.051-meet)/.561)
            need=Math.abs(drift)
            offset=drift
          }
        }
      }
    }
    if(eye.y<2.44&&eye.y>-.91)test(eye.x,eye.z,.575)
    for(let i=0;i<barriers.length;i+=2)test(barriers[i],barriers[i+1],.697)
    for(const a of crossings)if(a.actor.active)test(a.actor.position.x,a.actor.position.z,.68)
    for(const u of near){
      if(u===q||Math.abs(u.x-x)>2.61||Math.abs(u.z-z)>2.61)continue
      if(q.line.counter&&u.line===q.line)continue
      const along=q.dx*u.dx+q.dz*u.dz
      const space=q.partner===u ? .546 : u.parcel==='umbrella'&&q.parcel==='umbrella'?1.11:.628
      test(u.x,u.z,space,along<-.67)
    }
    const ox=warm?x0:x,oz=warm?z0:z
    let drift=warm?clamp(mix(side,offset,damp(5.89,dt)),side-dt*1.261,side+dt*1.261):offset
    if(Math.abs(drift)>.007&&!pass(q,x+dz*drift,z-dx*drift)){
      if(need>.243&&Math.abs(side)<.16&&pass(q,x-dz*drift,z+dx*drift))drift*=-1
      else drift=side*.77
    }
    const tx=x+dz*drift,tz=z-dx*drift
    // The first choice follows the tangent. If two parties meet in
    // a narrow doorway, test a fan of short steps around that tangent.
    const contact=(px,pz)=>{
      for(let i=0;i<barriers.length;i+=2){
        const x=barriers[i],z=barriers[i+1],d=sq(px-x,pz-z)
        if(d<.207&&(!warm||d<sq(ox-x,oz-z)))return false
      }
      if(atFoot&&separate(px,pz,player)<.349&&(!warm||separate(px,pz,player)<separate(ox,oz,player)))return false
      for(const u of near){
        if(u===q||Math.abs(u.x-px)>.58||Math.abs(u.z-pz)>.58)continue
        const d=separate(px,pz,u)
        if(d<.251&&(!warm||d<separate(ox,oz,u)))return false
      }
      for(const u of crossings){
        if(!u.actor.active)continue
        const c=u.actor.position
        if(separate(px,pz,c)<.271&&(!warm||separate(px,pz,c)<separate(ox,oz,c)))return false
      }
      return true
    }
    let vx=tx-ox,vz=tz-oz
    const d=Math.sqrt(vx*vx+vz*vz)
    const stride=warm?Math.min(d,1.697*dt):d
    if(stride<d){vx*=stride/d;vz*=stride/d}
    let px=ox+vx,pz=oz+vz
    if(!pass(q,px,pz)||!contact(px,pz)){
      const t=warm?min(dt*1.473,max(stride,dt*.797)):.592
      let chose=false,best=-Infinity
      const target=d>.001?Math.atan2(vx,vz):q.yaw
      for(let k=1;k<=(warm?11:18);k++){
        const yaw=target+(k%2===1?1:-1)*((k+1)>>1)*(warm?.486:.346)
        const u=ox+t*sin(yaw),v=oz+t*cos(yaw)
        if(!contact(u,v)||!pass(q,u,v))continue
        const value=-sq(u-tx,v-tz)+.044*t*((u-ox)*dz-(v-oz)*dx)
        if(value>best){best=value;chose=true;px=u;pz=v}
        if(chose&&k%2===0)break
      }
      if(!chose){px=ox;pz=oz}
    }
    q.x=px;q.z=pz
    if(warm){
      const wx=px-ox,wz=pz-oz,step=Math.hypot(wx,wz)
      const behind=(x-px)*dx+(z-pz)*dz
      if(behind>.164&&q.speed>.01)q.time=q.last
      if(behind<-.193&&q.speed>.67)q.time=(q.time+dt*(q.backwards?-.11:.11)+q.period)%q.period
      q.speed=min(1.738,step/dt)
      if(step>.00091&&q.wait<.55){
        const yaw=Math.atan2(wx,wz)
        const swing=clamp(angle(q.yaw,yaw,1)-q.yaw,-.947,.947)
        q.yaw+=swing*.793
      }
    }
    q.sway=drift
  }

  function play(q,dt,player,atFoot) {
    const a=q.slot.actor
    a.position.set(q.x,city.floor(q.x,.12,q.z),q.z)
    a.speed=q.speed
    const alert=a.warning?.notice||0
    const yaw=alert&&q.speed<.18?q.yaw+clamp(angle(q.yaw,a.warning.bearing,1)-q.yaw,-1.24,1.24)*alert:q.yaw
    a.mesh.rotation.y=angle(a.mesh.rotation.y,yaw,damp(q.wait>.02?5.827:10,dt))
    const w=q.time+q.seed
    const browse=smooth((sin(w*.567)-.593)*2.45)
    const toward=q.line.loop?(q.block.x-q.x)*q.dz-(q.block.z-q.z)*q.dx:1
    let look=(toward>0?1:-1)*browse*.317+.103*sin(.781*w)
    let nod=-.117*browse+.037*cos(.519*w)
    if(q.wait>.01) {
      look+=q.wait*.328*sin(w*1.357)
      if(q.job==='porter')nod+=q.wait*.186*sin(q.sign*3.77)
    }
    if(q.job==='taxi'){
      // Follow an actual cab down the avenue. Start calling while it
      // approaches, then let the wrist fall as its rear bumper passes.
      let signal=0,bearing=0
      if(!q.atStart&&q.wait>.02&&traffic?.cars){
        for(const c of traffic.cars){
          if(c.variant!==1||c.bus)continue
          const x=c.position.x-q.x,z=c.position.z-q.z,d=x*x+z*z
          if(d>24*24)continue
          const ahead=-x*c.fx-z*c.fz
          const turn=angle(q.yaw,Math.atan2(x,z),1)-q.yaw
          const strength=smooth((ahead+3)/6)*smooth((576-d)/356)*smooth((1.69-Math.abs(turn))/.61)
          if(strength>signal){signal=strength;bearing=turn}
        }
      }
      q.hail=mix(q.hail||0,signal,damp(signal>0?6.7:3.7,dt))
      look=mix(look,clamp(bearing,-.918,.918),q.hail*q.wait)
    }
    if(q.partner&&!q.partner.slot?.actor.distress) {
      const other=q.partner
      const tick=(q.time+q.banter)%8.736
      const reply=q.id>other.id
      const line=reply?tick-3.043:tick-.518
      const near=1-smooth((sq(other.x-q.x,other.z-q.z)-1.45)/1.61)
      const aside=near*smooth((tick-.193)/.578)*smooth((6.172-tick)/1.03)
      const dx=other.x-q.x,dz=other.z-q.z
      const across=dx*q.dz-dz*q.dx
      const listen=aside*(reply?.457:.416)+.06
      const talk=near*smooth(line/.314)*smooth((2.546-line)/.59)
      look+=listen*(across<0?-1:1)
      nod+=aside*.066*sin(line*5.043)+.041*talk
      a.speech=talk*(.55+.34*cos(line*13.66)+.1*sin(line*4))
    }
    if(atFoot){
      const x=player.x-q.x,z=player.z-q.z,margin=x*x+z*z
      if(margin<6.25&&x*q.dx+z*q.dz>-.1){
        const delta=angle(a.mesh.rotation.y,Math.atan2(x,z),1)-a.mesh.rotation.y
        look=mix(look,clamp(delta,-.619,.619),.794*smooth((6.25-margin)/3))
      }
    }
    if(stumble&&!a.greeting&&!a.gesture&&alert<.11){
      const x=stumble.x-q.x,z=stumble.z-q.z,d=x*x+z*z
      if(d<51){
        const head=angle(q.yaw,Math.atan2(x,z),1)-q.yaw
        const start=1.745+.144*(1+sin(q.id*2.794))+.027*Math.sqrt(d)
        const glance=smooth((stumbleTime-start)/.237)*smooth((2.858-stumbleTime)/.22)
          *smooth((51-d)/26)*smooth((2.47-Math.abs(head))/.67)
        look=mix(look,clamp(head,-.892,.892),glance)
        nod=mix(nod,.091+.138*smooth((26-d)/21),glance)
      }
    }
    // A later passer-by notices the scene even after the first witnesses
    // have run. Let the eyes lead, lower the chin and break off the
    // conversation, without bringing everyone to an identical halt.
    let shock=0
    if(casualties.length){
      let nearest=25,body
      for(const r of casualties){
        if(r.actor.position.y< -1.1)continue
        const p=r.actor.position,d=separate(q.x,q.z,p)
        if(d<nearest){body=p;nearest=d}
      }
      if(body){
        const head=angle(a.mesh.rotation.y,Math.atan2(body.x-q.x,body.z-q.z),1)-a.mesh.rotation.y
        const close=smooth((25-nearest)/14)
        shock=close*smooth((2.432-Math.abs(head))/.96)
        look=mix(look,clamp(head,-.99,.99),shock)
        nod=mix(nod,.21+.324*smooth((11-nearest)/9.6),shock)
        a.speech*=1-shock
      }
    }
    q.alarmed=mix(q.alarmed||0,shock,damp(shock>.2?6.8:3.7,dt))
    a.look=mix(a.look,look,damp(5.23,dt))
    a.nod=mix(a.nod,nod,damp(4.2,dt))
    const hello=q.wait*smooth((q.sign-.384)/.517)*smooth((2.06-q.sign)/.66)
    const reply=a.greeting>0?smooth((1.473-a.greeting)/.523)*smooth(a.greeting/.627):0
    if(a.style.hat)a.gesture=max(reply,q.job==='porter'?hello:0)*(1-smooth(alert*2.36))*(1-q.alarmed)
  }

  let lastX=0,lastZ=0,vxPlayer=0,vzPlayer=0
  let running=false,clock=0,frame=0,refresh=0,priorX=0,priorZ=0
  let stumble=null,stumbleTime=0
  function update(dt,eye,player,car,transfer) {
    stumbleTime=transfer?.pull?.time??0
    stumble=stumbleTime>1.745&&stumbleTime<2.858 ? transfer.move?.position : null
    if(eye.y>28){
      if(running){
        running=false
        near.length=0
        for(const slot of slots)if(!slot.actor.distress)withdraw(slot)
        horizon.start();horizon.finish()
      }
      return
    }
    const atFoot=!car&&player.y<2.64&&player.y> -1.9
    const jump=!running||sq(eye.x-priorX,eye.z-priorZ)>21**2
    const ux=player.x-lastX,uz=player.z-lastZ
    if(!atFoot||jump||dt<=0||ux*ux+uz*uz>dt*dt*28)vxPlayer=vzPlayer=0
    else {
      vxPlayer=mix(vxPlayer,ux/dt,damp(18,dt))
      vzPlayer=mix(vzPlayer,uz/dt,damp(18,dt))
    }
    lastX=player.x;lastZ=player.z
    priorX=eye.x;priorZ=eye.z
    running=true
    clock+=dt
    frame++
    refresh-=dt
    near.length=seen.length=0
    horizon.start()
    for(const block of blocks) {
      if(sq(eye.x-block.x,eye.z-block.z)>(block.reach+99)**2)continue
      for(const q of block.guests) {
        if(q.away&&clock>q.away.until&&!q.slot&&q.dist>47**2&&
          !casualties.some(r=>r.actor.position.y>= -1.1&&separate(block.x,block.z,r.actor.position)<14**2)){
          // Restore the service rhythm between visits only. A customer
          // must never vanish at a window while it is being watched.
          const {line,job,freq,period,phase}=q.away
          q.line=line;q.job=job;q.freq=freq;q.period=period
          q.time=(phase+clock)%period;q.debt=clock;q.backwards=false
          q.away=null
          bypass.reset(q)
        }
        if(q.slot?.actor.distress){
          // Keep the real performer. Do not stamp a second distant copy
          // travelling along the original itinerary while the slot is held.
          q.debt=clock;q.frame=frame
          const a=q.slot.actor
          q.x=a.position.x;q.z=a.position.z;q.speed=a.speed;q.step=a.walk%1
          q.dist=sq(eye.x-q.x,eye.z-q.z)
          if(q.dist<35**2)near.push(q)
          continue
        }
        const elapsed=clock-q.debt
        // On a direct arrival beside the motor, let the woman hailing
        // a cab start at the lobby and reach the kerb after boarding.
        if(q.arriving){
          q.arriving=false
          if(atFoot&&sq(player.x-q.x,player.z-q.z)<10)q.time=0
        }
        q.last=q.time
        // After yielding at a doorway catch up with a companion gradually.
        let pace=1
        if(q.partner&&!q.backwards&&!q.partner.backwards&&q.dist<44**2&&!q.partner.slot?.actor.distress){
          let wait=q.partner.time-q.time+(q.id>q.partner.id?.274:-.274)
          if(wait>q.period*.5)wait-=q.period
          if(wait< -q.period*.5)wait+=q.period
          pace+=clamp(wait*.74,-.26,.182)
        }
        // Shorten two steps when answering a greeting. The other hand
        // remains free for an umbrella, luggage or the counter.
        const hello=q.slot?.actor.greeting??0
        if(hello>0)pace*=1-.82*smooth((1.746-hello)/.427)*smooth(hello/.711)
        q.time=q.line.counter?(q.servicePhase+clock)%q.period:
          (q.time+(q.backwards?-1:1)*elapsed*pace%q.period+q.period)%q.period
        q.debt=clock
        q.frame=frame
        q.oldX=q.x;q.oldZ=q.z
        q.warm=q.dist<36**2&&!jump&&elapsed<.14
        sample(q)
        q.dist=sq(eye.x-q.x,eye.z-q.z)
        if(q.dist>99**2)continue
        seen.push(q)
        if(q.dist<35**2){
          near.push(q)
          q.tx=q.x;q.tz=q.z
          if(q.warm&&q.dist<32**2){q.x=q.oldX;q.z=q.oldZ}
          else q.sway=0
        }
      }
    }
    if(jump||refresh<=0){
      refresh=.153
      for(const slot of slots){
        if(slot.q&&!slot.actor.distress&&(slot.q.frame!==frame||slot.q.dist>30.535**2))withdraw(slot)
      }
      near.sort((a,b)=>a.dist-b.dist)
      for(const q of near)if(!q.slot&&q.dist<27.61**2)issue(q)
    }
    bypass.begin()
    for(const q of seen){
      if(q.dist<32**2) {
        const walking=q.speed>.31
        const diverted=!q.line.counter&&bypass.step(q,dt,atFoot?player:null)
        if(!diverted)courtesy(q,dt,q.oldX,q.oldZ,player,atFoot,eye)
        watch.walk(q,dt)
        if(!diverted)q.stalled=walking&&q.time===q.last?q.stalled+dt:max(0,q.stalled-dt*.67)
      }else q.sway=0
      q.step=(q.step+dt*q.speed/(1.281*q.scale))%1
      if(q.slot)play(q,dt,player,atFoot)
      else horizon.stamp(q,eye,q.underpass?city.floor(q.x,.12,q.z):.12)
    }
    horizon.finish()
  }
  function clear(x,z,r=.26) {
    if(!running)return true
    for(const q of near) {
      if(!q.slot?.actor.down&&sq(x-q.x,z-q.z)<(r+.192)**2)return false
    }
    return true
  }
  // Resume on the nearest reachable part of the same path. The original
  // tangent and courtesy solver handle the last fraction of a stride.
  function resume(q,retire,alarm){
    if(!q?.slot)return
    q.debt=clock
    q.fleeing=false
    bypass.reset(q)
    if(retire){
      withdraw(q.slot)
      q.warm=false;q.dist=1e5;q.sway=0
      return
    }
    const a=q.slot.actor,{x,z}=a.position
    if(q.exits&&!q.away&&alarm){
      q.away={line:q.line,job:q.job,freq:q.freq,period:q.period,
        phase:q.servicePhase,until:clock+39}
      q.line=q.exits;q.job='evacuated';q.till=-1
      q.period=q.line.len/q.pace;q.freq=8*Math.PI/q.line.len
      q.backwards=false
    }
    let t=q.time,best=Infinity
    for(let phase=0;phase<q.period;phase+=.167){
      q.time=phase
      sample(q)
      const d=sq(q.x-x,q.z-z)+.128*(1-cos(a.mesh.rotation.y-q.yaw))
      if(d<best){best=d;t=phase}
    }
    q.time=t
    sample(q)
    if(alarm&&q.line.loop){
      const along=(alarm.alarmX-x)*q.dx+(alarm.alarmZ-z)*q.dz
      if(along>.68){turnBack(q);sample(q)}
    }
    q.rejoin=sq(x-q.x,z-q.z)>.872
    q.sway=clamp((x-q.x)*q.dz-(z-q.z)*q.dx,-1.137,1.137)
    q.x=x;q.z=z;q.step=a.walk%1
  }
  return {update,clear,routes,blocks,slots,arrival,frame:compose,resume,barriers,casualties,get vx(){return vxPlayer},get vz(){return vzPlayer}}
}
