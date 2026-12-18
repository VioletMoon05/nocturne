import * as THREE from 'three'
import { Form, sin, cos, smooth } from './form.js'
import { pair } from './social.js'
import { reach } from './reach.js'

const cue=(t,start,end,inTime=.45,outTime=.61)=>
  smooth(1+(t-start)/inTime)*smooth(1+(end-t)/outTime)

// The stubs and the wristwatch move with the hand. Reuse the existing
// newsprint material and suppress the small fittings at silhouette LOD.
function wear(house,a,side,form,name) {
  const detail=new THREE.Mesh(form.surface(),house.ink(0xffffff,{
    vertexColors:true,emissive:.37,lit:.49,rim:.19,side:THREE.DoubleSide}))
  detail.name='Royale • '+name
  a.bones[a.rig.arms[side].hand].add(detail)
  house.release.push(()=>{detail.removeFromParent();detail.geometry.dispose()})
  return detail
}

function stubs(house,a) {
  const paper=new Form()
  for(const s of [-1,1]) {
    // Two ten-cent leaves fanned from the thumb, with a tear-off strip.
    const p=(u,v,d=0)=>[.026+.002*s+d,-.108-v,.021+u+s*(.003+.242*v)]
    const w=.0275
    paper.patch([p(-w,0),p(-w,.128),p(w,.128),p(w,0)],s<0?0xfdad50:0xffebbf)
    for(const side of [-1,1]){
      const d=side*.00068
      const line=(u,v,b,h)=>paper.patch([p(u,v,d),p(u+b,v,d),
        p(u+b,v+h,d),p(u,v+h,d)],0x86282c)
      line(-.023,.019,.046,.002)
      line(-.023,.121,.046,.0026)
      // Ten cents in condensed block type, printed on both faces.
      const mark=(u,v,b,h)=>line(u,side<0?v:.132-v-h,b,h)
      mark(-.014,.054,.028,.005)
      mark(-.014,.049,.004,.015)
      mark(.009,.051,.004,.006)
      for(const u of [-.014,.01])mark(u,.068,.004,.017)
      for(const v of [.067,.082])mark(-.011,v,.022,.004)
      for(const u of [-.024,.022])line(u,.041,.002,.049)
      for(let j=-3;j<=3;j++)line(j*.006-.001,.093,.003,.002)
      paper.patch([p(0,.097,d),p(.014,.107,d),p(0,.117,d),p(-.014,.107,d)],0x86282c)
    }
  }
  return wear(house,a,-1,paper,'two for the late show')
}

function timepiece(house,a) {
  const f=new Form()
  f.loft([[-.018,.036,.039],[.005,.036,.04]],0x371724,10)
  f.sweep([[.032,-.006,0],[.039,-.006,0]],.021,0xf8b957,12)
  f.sweep([[.039,-.006,0],[.04,-.006,0]],.015,0xffdfaf,12)
  f.sweep([[.041,.005,-.004],[.041,-.006,0],[.041,-.001,.011]],.0015,0x341327,4)
  return wear(house,a,1,f,'eight minutes to curtain')
}

// Two guests keep their place under the east posters while checking the
// row on their tickets. The first to look down also looks up first.
function companions(house,a,b) {
  pair(a,b)
  const tickets=stubs(house,a)
  a.afterPose=(a,time)=>{
    const t=(time+2.47)%14.82
    const show=cue(t,2.61,4.38,.87,.94)
    const read=cue(t,1.78,3.48,.66,.57)
    const sign=cue(t,10.23,11.64,.85,.64)
    const {bones,rig}=a
    const head=bones[rig.head]
    head.rotation.x+=.389*read-.168*sign
    head.rotation.y-=.187*read-.37*sign
    bones[rig.chest].rotation.x+=.066*read
    tickets.visible=a.mesh.geometry!==a.far
    reach(a,-1,[-.109-.029*show,1.036+.246*show+.011*cos(1.82*time),.239+.129*show],
      [-.205,-1,-.12],[-1.56-.62*show,.39-.21*show,.092-.18*read],1,.72)
    reach(a,1,[.202,.913,.088],[.255,-.74,-.83],[-.32,.01,-.31],.88,.532)
  }
  b.afterPose=(a,time)=>{
    const t=(time+2.47)%14.82
    const peek=cue(t,2.84,4.09,.64,.48)
    const smile=cue(t,4.6,5.42,.44,.49)
    const glance=cue(t,10.78,12.74,.64,.53)
    const {bones,rig}=a
    bones[rig.chest].rotation.x+=.097*peek
    const head=bones[rig.head]
    head.rotation.x+=.282*peek-.07*smile-.177*glance
    head.rotation.y+=.24*peek-.501*glance
    head.rotation.z+=.08*smile
    // A brief touch at the collar, then both hands rest at the waist.
    const collar=cue(t,5.29,6.48,.92,.88)
    reach(a,1,[.058,1.046,.203],[.638,-1,-.34],[-1.22,-1.174,.02],1,.37)
    reach(a,-1,[-.113+.063*collar,1.126+.29*collar,.187-.05*collar],
      [-.611,-1,-.18],[-1.12-1.196*collar,.757,.26],1,.326)
  }
}

function latecomer(house,a) {
  const watch=timepiece(house,a)
  a.afterPose=(a,time)=>{
    const t=(time+5.33)%18.741
    const check=cue(t,5.48,6.878,.767,.735)
    const read=cue(t,5.648,6.58,.863,.562)
    const search=cue(t,8.164,10.105,.81,.84)
    const head=a.bones[a.rig.head]
    head.rotation.x+=.443*read-.127*search
    head.rotation.y+=.167*read-.79*search+.195*sin(.56*time)
    a.bones[a.rig.chest].rotation.x+=.086*read
    watch.visible=a.mesh.geometry!==a.far
    reach(a,1,[.076,1.277,.291],[.874,-1,-.12],[-.229,3.69,1.633],check,.61)
    reach(a,-1,[-.19,.909,.081],[-.723,-.57,-.68],[-.349,.151,.294],.864,.474)
  }
}

function cashier(a,time) {
  const t=time%12.24, {bones,rig}=a
  const turn=cue(t,1.91,3.36,.914,.636)
  const key=cue(t,2.26,3.64,.83,.86)
  const press=cue(t,2.65,2.872,.175,.212)
  const hand=cue(t,6.711,8.09,.95,.99)
  const reply=cue(t,8.712,9.667,.372,.42)
  const head=bones[rig.head],chest=bones[rig.chest]
  head.rotation.y+=.66*turn+.111*sin(.88*time)
  head.rotation.x+=.296*turn+.27*hand-.052*reply
  chest.rotation.y+=.337*turn
  chest.rotation.x+=.127*hand
  a.speech=reply*(.53+.287*sin(15*time))
  // Lift the fingers over the brass lip on the way to the outer key.
  reach(a,1,[.173+.332*key,1.194+.098*key+.231*key*(1-key)-.017*press,.283-.18*key-.586*key*(1-key)],
    [.46,-1,-.19-.25*key],[-1.14+.015*key,-.344+2.517*key,.18+.031*key],1,.368-.148*key)
  reach(a,-1,[-.169+.033*hand,1.181-.05*hand,.242+.252*hand],
    [-.57,-1,-.26],[-1.117-.205*hand,.531-.691*hand,-.161],1,.38)
}

// The cashier and customer use the same clock. The metal slot is only
// 21 cm tall, so the wrist approaches horizontally at counter height.
function booking(a,time) {
  const t=time%12.24
  const order=cue(t,.64,1.81,.49,.43)
  const pay=cue(t,5.17,6.08,.92,.69)
  const take=cue(t,7.32,8.12,.66,.73)
  const lean=pay+.93*take
  const nod=cue(t,9.62,9.69,.25,.31)
  const read=cue(t,10.29,11.21,.52,.71)
  const {bones,rig}=a
  const chest=bones[rig.chest],head=bones[rig.head]
  chest.rotation.x+=.119*lean+.051*order
  chest.rotation.y-=.119*lean
  head.rotation.x+=.284*lean+.18*nod+.42*read-.053*order
  head.rotation.y+=.41*cue(t,2.33,3.61,.71,.62)-.154*take
  a.speech=order*(.58+.3*sin(18*time))
  bones[rig.face.lip].position.y=.048-.006*a.speech
  reach(a,1,[.161-.076*lean,1.037+.062*lean+.148*read,.213+.209*lean+.043*read],
    [.613,-1,-.34],[-1.391-.19*lean,-.34-.212*read,.11],1,.37)
  reach(a,-1,[-.095,1.074+.075*read,.188+.054*read],
    [-.58,-1,-.38],[-1.341,.692,.132],1,.43)
}

function boxOfficeLine(house,worker) {
  // Offset each shoulder for a view through the grille. Keep the carpet
  // and the aisle between the stanchions completely open.
  worker('gent',3,41.137,.147,40.291,.008,273,{hat:true}).afterPose=booking
  const waiting=worker('gown',4,41.481,.147,39.352,-.109,274,{size:.962})
  waiting.afterPose=(a,time)=>{
    const t=(time+1.6)%16.4
    const peek=cue(t,6.26,7.85,.76,.95)
    const listen=cue(t,10.15,12.86,.95,.76)
    const {bones,rig}=a
    bones[rig.head].rotation.y+=.25*peek+.931*listen
    bones[rig.head].rotation.x-=.231*listen
    bones[rig.chest].rotation.z-=.138*peek
    bones[rig.chest].rotation.y+=.294*listen
    reach(a,-1,[-.083,1.006,.206],[-.6,-1,-.27],[-1.219,.687,.116],1,.44)
    reach(a,1,[.083,1.092+.309*listen,.207-.075*listen],
      [.646,-1,-.21],[-1.28-1.072*listen,-.72,.11],1,.51)
  }
  const date=worker('supper',1,40.937,.147,38.336,.952,277,{hat:false,size:1.027})
  const guest=worker('gown',2,41.869,.147,38.519,-1.341,281,{size:.988})
  pair(date,guest,1)
  latecomer(house,worker('walker',4,41.251,.147,37.245,.24,283,{hat:true,overcoat:true}))
}

export function lateShow(house,worker) {
  // Clear of both pavement circuits (z 32.488 and 33.673), leaving the
  // whole centre approach, including the turn from the tram, unobstructed.
  const friend=worker('gown',1,51.242,.12,34.346,2.16,261,{size:.965})
  const patron=worker('gent',2,52.123,.12,34.329,-1.897,263,{size:1.035,build:.977})
  companions(house,patron,friend)
  const last=worker('supper',2,53.309,.12,34.316,-2.351,268,{size:.991,hat:true})
  latecomer(house,last)
  // Leave space for sleeves and upturned wrists when someone overtakes.
  for(const a of [friend,patron,last])a.passingRoomSq=.62*.62
  if(house.scene.getObjectByName('Street level • cinema • royaleInlay')){
    worker('waitress',3,41.192,.166,41.472,Math.PI,271,{}).afterPose=cashier
    boxOfficeLine(house,worker)
  }
}
