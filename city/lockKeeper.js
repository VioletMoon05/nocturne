import * as THREE from 'three'
import { TAU, HALF, cos, sin, tint } from './draft.js'
import { bridgeZ } from './river.js'
import { chart } from './lockWorksType.js'
import { stamp } from './lockEtch.js'
import { Works, ink, steel, pine, blue, brass, bronze, amber, bone, sea, sides } from './lockWorksSkin.js'

const oak=0x764529,signalRed=0xff5b31
const x=211.991,y=5.257
const armOrigin=1.433,armY=1.847

// The keeper reads two repeaters driven by the same angle as the full
// bascule. Pivot locally so the hinges cannot slip when the bridge stops
// part-way for a passing launch. Both halves share a single set of beams.
function repeater(ctx,parent,coat){
  const root=new THREE.Group()
  root.name='Blackwater • mechanical bridge indicator'
  root.position.set(x,y,bridgeZ)
  root.rotation.y=HALF
  parent.add(root)
  const d=new Works(coat,'indicator leaf')
  d.bar(.704,.009,0,1.423,.061,.162,bronze,'copper')
  d.bar(.705,.049,.021,1.414,.034,.153,amber,'opal')
  d.rod([0,-.206,.041],[1.401,-.024,.041],.036,brass,'brass',7)
  for(let j=0;j<7;j++){
    const x=j*.199,v=j*.026-.195
    d.rod([x,.008,.047],[x+.015,v,.047],.019,blue,'enamel',6)
    d.rod([x+.015,v,.047],[x+.199,.008,.047],.016,brass,'brass',6)
    d.pin(x,.012,.08,.024,brass,'brass',.027)
  }
  d.column(1.344,.024,.002,.017,.097,ink,'iron',.014,6)
  d.ball(1.344,.143,.002,.039,.041,.038,signalRed,'hot',7)
  const west=d.finish(root),east=west.clone()
  east.scale.x=-1
  west.position.set(-armOrigin,armY,-.019)
  east.position.set(armOrigin,armY,-.019)
  root.add(east)
  function sample(){
    const angle=ctx.nav.bridgeAngle??0
    west.rotation.z=angle
    east.rotation.z=-angle
  }
  sample()
  ctx.updates.push(()=>{
    const eye=ctx.camera.position
    root.visible=eye.x>211.18&&(eye.x-x)**2+(eye.y-y)**2+(eye.z-bridgeZ)**2<54**2
    if(root.visible)sample()
  })
}

function scale(d){
  d.mould(0,2.39,-.726,3.391,1.721,.214,ink,'iron',.093)
  d.mould(0,2.407,-.642,3.214,1.617,.137,pine,'enamel',.083)
  for(const s of sides){
    const q=(a,r,z)=>[s*(armOrigin-r*cos(a)),armY+r*sin(a),z]
    for(let k=0;k<=20;k++){
      const a=k*.0593412
      const h=k%5===0
      d.rod(q(a,h?.911:1.03,-.534),q(a,1.147,-.534),h?.019:.011,
        h?bone:brass,h?'opal':'brass',5)
      if(k!==20)d.rod(q(a,1.208,-.546),q(a+.0593412,1.208,-.546),.016,bronze,'copper',6)
    }
    d.mould(s*armOrigin,1.727,-.196,.278,.511,.493,steel,'iron',.041)
    d.pin(s*armOrigin,armY,-.232,.15,ink,'iron',.128,12)
    d.pin(s*armOrigin,armY,-.112,.072,bronze,'copper',.258,10)
    d.rim(s*armOrigin,armY,.153,.129,.05,.056,brass,'brass',14)
    d.pin(s*armOrigin,armY,.137,.061,sea,'pane',.047,8)
  }
  // The mark at the end of each arc is sixty-eight degrees, the fully
  // raised position. The central diamond is the clear-channel light.
  for(const s of sides){
    d.rod([0,2.962,-.527],[s*.111,2.847,-.527],.019,brass,'brass')
    d.rod([s*.111,2.847,-.527],[0,2.733,-.527],.019,brass,'brass')
  }
  d.pin(0,2.847,-.625,.066,amber,'opal',.092,8)
  d.mould(0,2.382,-.552,.481,.27,.111,steel,'iron',.074)
  chart(d,'serial',0,2.264,-.533,.411,.233)
  for(let j=-5;j<=5;j++)d.mould(j*.296,3.248,-.458,.277,.078,.251,bronze,'copper',.038)
}

function cabinet(d,s){
  d.at(2.611*s,0,0,0,()=>{
    d.mould(0,2.427,-.459,1.877,1.768,.441,ink,'iron',.081)
    chart(d,'glow',0,1.623,-.42,1.723,1.574,s>0?0xa3683c:0x90694c)
    for(let j=-4;j<=4;j++)d.bar(.181*j,2.411,-.391,.024,1.638,.039,steel,'iron')
    for(const f of sides){
      d.bar(.832*f,2.399,-.12,.121,1.793,.623,oak,'copper')
      for(const u of [.217,.321])d.column(f*(u+.391),1.476,-.108,.034,1.526,bronze,'copper',.038,7)
    }
    const u=-s*.482
    d.pin(u,2.571,-.366,.39,steel,'iron',.334,20)
    stamp(d,'gauge',u,2.236,-.014,.677,.677,bone)
    d.rim(u,2.571,.043,.393,.066,.137,brass,'brass',28)
    d.rod([u,2.571,.022],[u+.189*s,2.714,.023],.016,0x862c1a,'rust',6)
    d.pin(u,2.571,.02,.034,bronze,'copper',.033)
    for(let j=0;j<12;j++){
      const a=TAU*j/12
      d.pin(u+.364*sin(a),2.571+.364*cos(a),.036,.015,ink,'iron',.021)
    }
    for(let j=0;j<4;j++){
      const v=u+.16*j-.239
      d.rod([v,1.713,-.06],[v,1.971,j%2?.089:.037],.024,brass,'brass',6)
      d.ball(v,1.981,j%2?.089:.037,.049,.067,.061,j%2?pine:0xa03227,'enamel',7)
    }
    d.mould(.391*s,2.383,-.036,.571,1.537,.219,pine,'verdigris',.062)
    chart(d,'stock',.39*s,1.737,-.023,.412,1.293)
    d.bar(.39*s,s>0?2.387:2.719,.004,.433,.034,.052,signalRed,'opal')
    d.mould(0,1.669,.196,1.832,.114,.43,bronze,'copper',.037)
    d.mould(0,3.198,.178,1.784,.105,.552,ink,'iron',.052)
    d.mould(0,3.129,.116,1.197,.061,.25,amber,'opal',.027)
  })
}

function endLight(d,s){
  d.at(3.761*s,0,0,0,()=>{
    d.mould(0,2.039,.094,.592,3.908,.466,steel,'iron',.121)
    d.mould(0,2.418,.166,.36,2.862,.368,pine,'enamel')
    for(const v of [1.181,1.362,2.889,3.191,3.728,3.887]){
      d.mould(0,v,.226,.674,.134,.344,bronze,'copper',.054)
      for(const j of sides)d.pin(j*.237,v,.197,.043,brass,'brass',.057)
    }
    d.column(0,1.37,.183,.117,1.532,amber,'opal',.117,14)
    for(let i=0;i<5;i++)d.column(0,1.548+.302*i,.183,.134,.029,ink,'iron',.138,9)
    for(const j of sides)d.column(j*.089,1.384,.272,.014,1.543,ink,'iron',.017,6)
  })
}

function house(d){
  // Masonry abutment and the enameled bridge-house cabinets sit behind
  // the public guardrail. Only the mechanical repeaters extend above it.
  d.block(0,0,-2.503,8.369,4.003,2.998,0x5d5851,'stone',.213)
  d.block(0,0,-.492,8.369,1.541,1.025,blue,'enamel',.124)
  d.block(0,3.25,-.507,8.369,.739,1.416,steel,'iron',.127)
  scale(d)
  for(const s of sides){
    cabinet(d,s)
    endLight(d,s)
    d.mould(s*1.608,2.401,.177,.147,1.671,.497,bronze,'copper',.041)
    for(const h of [1.682,2.097,2.712,3.119])
      d.pin(s*1.61,h,.168,.033,brass,'brass',.032)
    d.at(s*4.168,0,-2.052,s*HALF,()=>{
      chart(d,'glow',0,1.623,.028,3.414,1.521,0x885832)
      for(const u of [-1.579,-.829,0,.829,1.579])d.bar(u,2.386,.083,.043,1.599,.107,steel,'iron')
      for(const h of [1.591,2.476,3.143])d.bar(0,h,.123,3.341,.053,.099,bronze,'copper')
    })
  }
  d.mould(0,3.614,.231,3.181,.623,.421,pine,'enamel',.077)
  chart(d,'bank',0,3.383,.247,2.877,.487)
  for(const s of sides)for(let k=-1;k<=1;k++)
    d.mould(s*2.523,3.629+.117*k,.223,1.681-.318*Math.abs(k),.061,.173,k?bronze:brass,'brass',.03)
  for(const [h,w,r,c,k] of [[3.963,8.451,.086,bronze,'copper'],[4.044,8.513,.131,blue,'enamel'],
    [4.158,8.722,.096,brass,'brass'],[4.236,8.814,.133,pine,'verdigris'],[4.347,8.869,.083,ink,'iron']])
    d.block(0,h,-1.978,w,r,4.688+(w-8.71)*.051,c,k,.182)
  for(let j=-13;j<=13;j++)d.pin(.299*j,4.278,.346,.032,j%2?brass:amber,j%2?'brass':'opal',.047)
  for(let j=0;j<3;j++)d.block(0,4.389+j*.146,-2.028,8.167-.554*j,.161,3.811-.481*j,pine,'verdigris',.313)
  d.column(0,4.824,-2.062,.749,.249,bronze,'copper',.771,16)
  d.column(0,5.044,-2.062,.571,.458,amber,'pane',.569,20)
  d.column(0,5.483,-2.062,.687,.136,brass,'brass',.693,16)
  d.column(0,5.591,-2.062,.691,.343,pine,'verdigris',.211,16)
  for(let j=0;j<12;j++)d.column(.584*cos(j*TAU/12),5.011,-2.062+.584*sin(j*TAU/12),.035,.52,ink,'iron',.038,6)
  d.column(0,5.936,-2.062,.061,.733,brass,'brass',.031,8)
  d.ball(0,6.679,-2.062,.06,.084,.06,tint(signalRed,1.53),'hot',8)
}

export function keeper(ctx,parent,coat,d){
  d.at(x,y,bridgeZ,HALF,()=>house(d))
  repeater(ctx,parent,coat)
  ctx.glow(x+.013,y+2.914,bridgeZ,0xff9d48,4.28,.154)
  ctx.nav.air(209.981,5.243,bridgeZ,4.823,5.932,8.886)
}
