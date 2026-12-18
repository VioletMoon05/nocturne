import { lateShow } from './lateShow.js'
import { pressDesk } from './deadline.js'
import { bookstore, seller } from './counter.js'
import { polish } from './shoe.js'
import { caller } from './call.js'
import * as THREE from 'three'
import { art } from '../render/atelier.js'
import { Form, cos, sin, smooth } from './form.js'
import { pair } from './social.js'
import { reach } from './reach.js'

const half=Math.PI*.5
const gesture=(time,start,end,lead=.58,rest=.65)=>
  smooth(1+(time-start)/lead)*smooth(1+(end-time)/rest)

// The cart and the market use real brass fittings. Convert the dimensions
// of each fitting to the seller's own armature, including footwear height.
function point(a,x,y,z) {
  const u=x-a.position.x,v=z-a.position.z,w=a.mesh.rotation.y
  const size=a.mesh.scale
  return [(cos(w)*u-sin(w)*v)/size.x,(y-a.position.y)/size.y,(sin(w)*u+cos(w)*v)/size.z]
}

function coffee(a) {
  const key=point(a,53.62,1.17,16.35)
  const tap=point(a,53.48,1.34,16.56)
  a.afterPose=(a,time)=>{
    // The cashier glances at the key before pressing it. He looks
    // down at the cup a moment before his other hand opens the tap.
    const t=time%13.6,{bones,rig}=a
    const bow=gesture(t,2,3.36,.91,.59)
    const press=gesture(t,2.24,3.17,.52,.55)
    const dip=gesture(t,2.443,2.79,.16,.23)
    const watch=gesture(t,7.72,9.59,.94,.92)
    const pour=gesture(t,8.17,9.46,.83,.73)
    const twist=gesture(t,8.4,9.23,.215,.23)
    const head=bones[rig.head],chest=bones[rig.chest]
    const see=1-Math.max(watch,bow)
    const nod=smooth(1-Math.abs(t-5.245)/.566)
    head.rotation.set(.081+.405*bow+.343*watch+.091*nod,
      .31*watch-.079*bow+see*(-.33+.2*sin(.875*t)),-.033*watch+.041*sin(.923*t))
    chest.rotation.x=.027+.096*bow+.074*watch
    chest.rotation.y=-.061*watch+.078*press+.043*cos(t*1.385)
    a.speech=gesture(t,4.5,5.12,.24,.41)*(.51+.43*sin(16.63*time))
    // Both hands have tasks, leaving room for the raised cup on the left.
    reach(a,-1,[-.209+.037*sin(.9*t),1.159,.149+.013*cos(time)],
      [-.335,-1,-.1],[-.67,.32,-.13],1,.526)
    reach(a,1,[.215+.031*cos(.462*t),1.207,.087+.014*sin(time)],
      [.37,-1,-.18],[-.71,-.321,.19],1,.582)
    reach(a,-1,[key[0]-.054,key[1]+.128-.027*dip,key[2]-.139],
      [-.566,-1,-.13],[-1.067,.366,-.125],press,.286)
    reach(a,1,[tap[0]+.019,tap[1]+.028,tap[2]-.142-.124*pour*(1-pour)],
      [.758,-1,-.283],[-1.498,-.426,-.169+.27*twist],pour,.949)
  }
}


// A package of sole. The fishmonger nudges it over the marble to let
// a customer inspect the seal. She turns it by the string, then slides it
// back. The same easing drives the parcel and the two different reaches.
function parcel(house) {
  const f=new Form()
  const paper=0xdeb584,twine=0x7d4833,shadow=0x884e36
  const corner=z=>[
    [-.149,.002,z],[.149,.002,z],[.162,.076,z],[.105,.118,z],
    [-.119,.118,z],[-.165,.061,z]
  ]
  const rear=corner(-.101),front=corner(.101)
  f.patch(front,0xb88760)
  f.patch(rear,0x95654c,true)
  for(let i=0;i<6;i++){
    const next=(i+1)%6
    f.patch([rear[i],rear[next],front[next],front[i]],[shadow,0xb48153,paper,0xffe4b7,paper,0xc38554][i])
  }
  for(const s of [-1,1]){
    const z=s*.102
    f.patch([[-.155,.041,z],[.148,.022,z],[.104,.12,z],[-.113,.117,z]],0xd3a477,s<0)
    f.patch([[-.122,.118,z+s*.001],[-.061,.048,z+s*.001],[.102,.118,z+s*.001]],paper,s<0)
    const x=s*.063
    f.sweep([[x,.006,-.105],[x,.117,-.104],[x,.123,-.077],[x,.123,.095],[x,.116,.105],[x,.003,.105]],.0023,twine,6)
    f.sweep([[.058,.126,0],[.073,.143,s*.029],[.09,.146,s*.018],[.06,.125,0],[.036,.124,-.038*s]],.003,twine,6)
  }
  f.sweep([[-.157,.006,0],[-.167,.06,0],[-.114,.122,0],[.108,.122,0],[.165,.074,0],[.152,.005,0]],.0024,twine,6)
  f.oval(-.091,.121,.054,.019,.0024,.024,0x8c2331,14,4)
  f.oval(-.091,.122,.054,.016,.0025,.019,0xb03838,14,4)
  f.oval(-.092,.125,.054,.008,.002,.004,0xe6ad74,8,4)
  f.patch([[-.087,.125,.054],[-.081,.125,.058],[-.081,.125,.05]],0xe6ad74)
  const geo=f.surface()
  const bundle=new THREE.Mesh(geo,house.ink(0xffffff,{
    vertexColors:true,emissive:.113,lit:.7,rim:.086,side:THREE.DoubleSide}))
  bundle.name='Lanternfish • wrapped sole'
  house.scene.add(bundle)
  house.release.push(()=>{geo.dispose();bundle.removeFromParent()})
  const place=(t)=>{
    const phase=gesture(t,5.48,6.88,1.62,1.69)
    bundle.position.set(206.556+phase*.268,1.02,20.064-.113*phase)
    bundle.rotation.y=-.041-.197*phase+.103*gesture(t,6.08,6.38,.46,.52)
  }
  place(0)
  return place
}

function fishmonger(a,b,house) {
  const place=parcel(house)
  const pass=point(a,206.531,1.116,20.084)
  const take=point(b,206.909,1.129,19.958)
  a.afterPose=(a,time)=>{
    const t=time%11.57
    place(t)
    const push=gesture(t,5.48,6.88,1.62,1.69)
    const hand=Math.max(gesture(t,3.55,5.43,.883,.73),gesture(t,8.24,8.79,.88,.715))
    const check=gesture(t,2.517,5.058,1.013,.92)
    const chest=a.bones[a.rig.chest],head=a.bones[a.rig.head]
    chest.rotation.x=.057+hand*(.184+.044*push)
    head.rotation.y=.146+.391*(1-check)+.088*sin(time*1.53)
    head.rotation.x=.014+.393*check-.05*sin(3.83*time)
    reach(a,1,[.235,.972,.326],[.48,-1,-.27],[-.875,-.16,.113],1,.47)
    reach(a,-1,[-.197,.943,.174+.027*cos(time)],[-.72,-1,-.308],[-.781,.39,-.136],1,.674)
    reach(a,1,[pass[0]+.023*push,pass[1]+.1,pass[2]-.208+.177*push],
      [.512,-1,-.203],[-.952,-.21,.061],hand,.314)
    a.speech=gesture(t,.658,1.91,.36,.581)*(.54+.41*sin(16.26*time))
  }
  b.afterPose=(b,time)=>{
    const t=time%11.57
    const check=gesture(t,3.75,7.526,.921,.74)
    const takeIt=gesture(t,5.46,7.56,.59,.76)
    const push=gesture(t,5.48,6.88,1.62,1.69)
    const head=b.bones[b.rig.head],chest=b.bones[b.rig.chest]
    chest.rotation.x=.051+.214*takeIt
    head.rotation.x=.316*check+.099*sin(4.753*t)*gesture(t,8.1,8.68)
    head.rotation.y=.523-.236*check
    reach(b,1,[.236,1.063,.218],[.511,-1,-.14],[-.961,-.376,.097],1,.714)
    reach(b,-1,[-.141,1.15,.191],[-.3,-1,.01],[-.691,.617,-.14],1,.509)
    reach(b,1,[take[0]+.014,take[1]+.091,take[2]-.185+.077*(1-push)],
      [.48,-1,-.34],[-.995,-.147,.061],takeIt,.317)
    b.speech=gesture(t,8.9,9.83,.19,.358)*(.58+.36*sin(time*19.763))
  }
}

export function streetTrades(cast,fixed) {
  const scene=cast.house?.scene
  if(!scene)return {}
  const stall=scene.getObjectByName('Night service • coffee')
  const market=scene.getObjectByName('Lanternfish Market')
  const start=fixed.length
  function worker(role,variant,x,y,z,yaw,seed,options) {
    const a=cast.add({role,variant,street:true,social:true,
      hat:false,seed:seed*1.32,...options},x,y,z,yaw)
    fixed.push(a)
    return a
  }
  if(stall)coffee(worker('gent',3,53.86,.12,16.5,-2.08,169,{hat:true,size:.967}))
  if(market){
    const a=worker('supper',2,205.92,.131,20.25,half,171,{size:1.016,hat:true})
    const b=worker('gown',1,207.58,.132,19.75,-half,175,{size:.973})
    fishmonger(a,b,cast.house)
    const him=worker('gent',0,207.4,.132,29.29,-.623,180,{hat:true})
    const her=worker('gown',4,207.13,.132,30.2,-2.88,182,{size:.958})
    if(art)pair(him,her,1)
  }
  const lots=scene.getObjectByName('Street • trades')?.lots??[]
  for(const spot of lots){
    if(spot.kind==='phone')caller(cast,spot,worker)
    else if(spot.kind==='shine')polish(spot,worker)
    else seller(spot,worker,cast.house)
  }
  bookstore(cast,worker)
  pressDesk(cast,worker)
  lateShow(cast.house,worker)
  // A nod back for a tipped hat, even when both hands are occupied.
  // The caller turns before the receiver is fitted to the ear instead.
  for(let i=start;i<fixed.length;i++){
    const a=fixed[i],perform=a.afterPose
    if(!perform||a.style.seat||a.calling)continue
    a.afterPose=(a,t,dt)=>{
      perform(a,t,dt)
      if(a.greeting<=0)return
      const r=a.greeting
      const k=smooth((1.81-r)/.414)*smooth(r/.61)
      const head=a.bones[a.rig.head],chest=a.bones[a.rig.chest]
      const bow=.23*smooth(1-Math.abs(r-.911)/.456)
      head.rotation.y+=.842*k*(a.attention-head.rotation.y-chest.rotation.y)
      head.rotation.x+=k*(.045-head.rotation.x)+bow
      head.rotation.z*=1-.69*k
      a.speech=Math.max(a.speech||0,k*.27*(1+.62*cos(t*14.761)))
    }
  }
  return {market,lots}
}
