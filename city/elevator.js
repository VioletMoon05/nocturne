import { arrivalCourt } from './porte.js'
import { cabinFinishes, handrail, sunburst } from './liftCabin.js'
import { shaftTiles } from './opalShaft.js'
import * as THREE from 'three'
import { Draft, HALF, BLACK, BLUE, COBALT, BRONZE, BRASS, CREAM, sin, cos } from './draft.js'
import { lamp, rose } from './ornament.js'
import { label } from './finishes.js'
import { ROOF, WALK } from './navigation.js'

function door(ctx,parent,sign,side,landing=false) {
  const d=new Draft(ctx.materials,'Concertina glass')
  const edge=landing ? 1.985 : 1.885
  const y=landing ? (sign===1 ? WALK : ROOF) : 0
  const z=sign*(landing ? 1.985 : 1.864)
  d.at(side*edge*.5,y,z,0,()=>{
    const left=edge*.5
    d.panel(0,.09,0,edge-.057,3.08,0x304985,'glass')
    for (const i of [-1,1]) {
      d.block(i*(left-.04),.043,0,.068,3.238,.063,landing?BLACK:0x694046,'metal')
      d.block(i*(left-.127),.187,0,.018,2.889,.028,0x81534c,'metal')
      d.block(0,i===1 ? 3.207 : .041,0,edge,.072,.062,BLUE,'metal')
      d.block(0,i===1 ? 3.077 : .164,0,edge-.16,.026,.024,BRONZE,'metal')
    }
    if (!landing) {
      d.block(0,.811,0,edge,.051,.092,BRONZE,'metal')
      d.block(0,.88,0,edge,.018,.053,BRONZE,'metal')
      d.block(0,2.696,0,edge,.027,.051,BRONZE,'metal')
    }
  })
  const group=d.finish(parent)
  return open=>{
    group.visible=open<.999
    group.position.x=side*edge*open
    group.scale.x=Math.max(.001,1-open)
  }
}

function shaft(ctx) {
  const d=new Draft(ctx.materials,'Avenue façade • lift rails')
  if(ctx.art)shaftTiles(d)
  for (const s of [-1,1]) {
    const x=s*2.092
    d.block(x,0,15,.273,100.02,.371,0x0c1123,'metal')
    d.block(x,0,15.193,.077,100,.041,BRONZE,'metal')
    for (const z of [13.185,16.866]) {
      d.block(x,0,z,.17,100,.195,0x171e37,'metal')
      d.block(x,0,z+.101,.038,100,.043,0x745058,'metal')
    }
    d.block(x,0,14.861,.359,.639,4.29,0x1e2e52,'marble')
    d.block(x,3.24,14.861,.359,.3,4.29,0x1e2e52,'marble')
    d.at(x,.619,14.966,-s*HALF,()=>{
      d.panel(0,0,0,4.07,2.638,0x283a6d,'glass')
      for(const u of [-1.64,-1.39,1.39,1.64]) d.block(u,0,0,.059,2.611,.081,BRONZE,'metal')
      for(const h of [.361,2.127,2.356]) d.block(0,h,0,4.077,.037,.081,BRONZE,'metal')
    })
    d.block(x,0,17.034,.447,.227,.483,0x293958,'marble')
    d.block(x,.227,17.023,.328,3.384,.323,BLACK,'metal')
    d.block(x,.249,17.194,.052,3.29,.045,BRASS,'metal')
    d.block(x,0,13,.434,95,1.23,0x162541,'stone')
    d.block(s*2.31,0,13.224,.046,95,.453,0x2a395e,'metal')
    for(let j=0;j<26;j++) {
      const y=3.54+j*3.663
      d.block(x,y,14.949,.264,.153,4.15,COBALT,'metal')
      d.block(x,y+.134,16.952,.197,.066,.098,0xc77655,'lamp')
      d.rod([x,y+.13,13.301],[x,y+1.04,14.325],.056,0x1f2b4a,'metal',4)
    }
    for(const z of [14.35,14.46,15.66,15.77]) {
      d.block(s*2.019,0,z,.027,100.03,.03,BLACK,'metal')
    }
    d.at(s*2.279,96.18,14.949,-s*HALF,()=>{
      d.panel(0,0,0,3.994,3.537,0x344679,'glass')
      d.block(0,3.24,0,4.061,.323,.223,BLUE,'metal')
      for(const u of [-1.91,-1.76,1.76,1.91]) d.block(u,0,0,.056,3.259,.097,BRONZE,'metal')
      for(const h of [.311,2.719,2.871]) d.block(0,h,0,4.041,.033,.051,BRONZE,'metal')
    })
    d.block(s*2.243,96.01,14.983,.323,.17,4.083,BRONZE,'metal')
    ctx.nav.wall(s*2.17,0,14.827,.67,4.02,4.936)
    ctx.nav.wall(s*2.17,96,15,.67,4.02,4.21)
  }
  d.block(0,3.41,17.173,4.599,.19,.287,BLUE,'metal')
  d.block(0,99.68,15,4.798,.399,4.599,BLUE,'marble',.162)
  d.block(0,100.079,15,4.867,.052,4.669,BRONZE,'metal',.164)
  d.block(0,100.131,15,4.716,.244,4.427,BLACK,'metal',.184)
  for (const s of [-1,1]) {
    d.block(s*1.467,100.38,15,.184,1.26,3.888,0x1a243b,'metal')
    d.block(s*1.467,101.641,15,.28,.042,3.963,0x704140,'metal')
  }
  d.block(0,100.381,15,2.833,1.83,3.407,0x17213a,'marble',.43)
  d.block(0,102.211,15,2.855,.067,3.417,0xc17454,'metal',.43)
  d.block(0,102.278,15,2.433,.334,3.102,BLUE,'stone',.5)
  arrivalCourt(ctx,d)
  d.finish(ctx.scene)
}

// A mechanical repeater over the glass doors. The endpoints match the two
// stops and the intermediate marks track the moving car through the shaft.
function floorDial(ctx,d,lift) {
  const y=2.637,z=1.754,span=1.354
  const pos=(a,r,h)=>[r*sin(a),r*cos(a),h]
  d.at(0,y,z,Math.PI,()=>{
    const arc=(inside,outside,depth,color,kind='metal')=>{
      for(let i=0;i<32;i++) {
        const a=(i/16-1)*HALF,b=((i+1)/16-1)*HALF
        const A=pos(a,inside,depth),B=pos(b,inside,depth)
        const C=pos(b,outside,depth),D=pos(a,outside,depth)
        d.face(inside>0?[A,B,C,D]:[A,C,D],color,kind)
        if(inside===0) {
          d.face([D,C,pos(b,outside,-.064),pos(a,outside,-.064)],BRONZE,'metal')
          d.face([[0,0,-.064],pos(a,outside,-.064),pos(b,outside,-.064)],BLUE,'metal')
        }
      }
    }
    for(const s of [-1,1]) {
      d.block(.289*s,.191,-.023,.051,.473,.067,BRONZE,'metal')
      d.block(.648*s,-.026,-.032,.498,.155,.056,0x101731,'metal',.019)
      for(let i=0;i<3;i++) {
        d.block((.614-.052*i)*s,.127+i*.027,-.022,.551-.104*i,.012,.034,i===0?BRASS:BRONZE,'metal')
      }
      label(d,s<0?40:41,.652*s,-.009,.001,.47,.119,0xffcc83)
    }
    d.block(0,-.052,-.027,1.739,.032,.061,BRASS,'metal',.01)
    d.block(0,-.026,-.021,.874,.081,.061,0x172344,'metal')
    arc(0,.447,.012,0x11192b)
    arc(.415,.438,.016,BRASS)
    arc(.273,.403,.017,0xffbf69,'shade')
    arc(.259,.267,.017,BRASS)
    arc(.246,.25,.018,0xeac395)
    arc(.085,.095,.02,BRASS)
    for(let i=-6;i<=6;i++){
      const a=i*.212
      d.face([pos(a-.095,.098,.019),pos(a+.095,.098,.019),pos(a,.213,.02)],0xac6f48,'shade')
    }
    for(const s of [-1,1]){
      for(const h of [-.021,.117])d.block(s*.663,h,.001,.456,.006,.009,BRASS,'metal')
      for(const j of [0,1,2])d.block(s*(.914+j*.02),-.038,.002,.013,.177-j*.033,.017,BRASS,'metal')
    }
    for(let i=0;i<32;i++) {
      const a=(i/15.5-1)*span
      const principal=i===0 || (i+1)%8===0
      d.rod(pos(a,principal?.286:.321,.023),pos(a,.397,.023),principal?.012:.006,0x161020,'dark',5)
      if(principal) d.ball(...pos(a,.234,.021),.014,.014,.014,0xffb669,'lamp',7)
    }
    d.rod([0,0,.014],[0,0,.069],.051,BRASS,'metal',16,.043,true)
    d.rod([0,0,.068],[0,0,.074],.024,0x51152c,'metal',12,.019,true)
  })
  const axle=new THREE.Group()
  axle.position.set(0,y,z-.044)
  axle.rotation.y=Math.PI
  lift.add(axle)
  const hand=new Draft(ctx.materials,'Grand lift • travelling hand')
  hand.face([[-.023,0,0],[.023,0,0],[.015,.248,0],[0,.366,0],[-.015,.248,0]],0xae2521,'shade')
  hand.face([[-.006,0,.002],[.006,0,.002],[0,.228,.002]],0xffdf99,'shade')
  const pointer=hand.finish(axle)
  return fraction=>{pointer.rotation.z=span*(1-2*fraction)}
}

export function buildLift(ctx) {
  shaft(ctx)
  const lift=new THREE.Group()
  lift.name='Avenue • glass elevator'
  lift.position.set(0,ROOF,15)
  ctx.scene.add(lift)
  const cabin=cabinFinishes(ctx)
  const d=new Draft(cabin.materials,'Brass cage')
  d.block(0,-.228,0,3.952,.226,3.883,0x1c2747,'marble',.088)
  d.block(0,-.306,0,3.839,.086,3.804,BLACK,'metal',.088)
  d.block(0,-.54,0,3.288,.234,3.445,BLUE,'metal',.28)
  d.block(0,.002,0,3.739,.009,3.71,0x333d62,'marble',.059)
  rose(d,0,.019,0,1.223,.32,24,0xbd845e)
  d.block(0,3.293,0,3.926,.209,3.914,0x222541,'metal',.08)
  d.block(0,3.256,0,3.442,.041,3.443,BRONZE,'metal',.34)
  d.block(0,3.221,0,3.318,.037,3.314,BLUE,'marble',.333)
  d.column(0,3.164,0,.973,.061,BLACK,'metal',1.077,12)
  d.column(0,3.142,0,.805,.031,0xffd297,'lamp',.805,12)
  d.column(0,3.104,0,.476,.046,0x664247,'metal',.578,12)
  sunburst(d)
  for (const s of [-1,1]) {
    d.at(s*1.89,0,0,-s*HALF,()=>{
      d.panel(0,.042,0,3.748,3.206,0x416294,'glass')
      d.block(0,.013,0,3.791,.139,.229,0x49313c,'metal')
      d.block(0,3.102,0,3.799,.181,.173,0x5a3c41,'metal')
      d.block(0,3.009,0,3.799,.035,.142,BRASS,'metal')
      d.block(0,.79,.018,3.672,.035,.092,BRONZE,'metal')
      handrail(d)
      for(const f of [-1,1]) {
        d.block(f*1.818,.117,0,.142,3.144,.141,0x483242,'metal')
        d.block(f*1.819,.126,.082,.038,3.108,.058,BRASS,'metal')
        d.block(f*1.473,.143,0,.037,2.966,.06,BRONZE,'metal')
      }
    })
  }
  const indicate=floorDial(ctx,d,lift)
  d.finish(lift)
  const landing=new THREE.Group()
  landing.position.z=15
  ctx.scene.add(landing)
  const upper=[],lower=[]
  for(const sign of [-1,1]) for(const side of [-1,1]) {
    const pair=sign===1 ? lower : upper
    pair.push(door(ctx,lift,sign,side),door(ctx,landing,sign,side,true))
  }
  const bulb={x:0,y:ROOF+3.09,z:15,color:0xffb87b,radius:4.3,strength:.61}
  ctx.lights.push(bulb)
  const setLift=y=>{
    ctx.nav.setLift(y)
    const floor=ctx.nav.liftY
    bulb.y=floor+3.09
    lift.position.y=floor
    indicate((floor-WALK)/(ROOF-WALK))
    cabin.indicate((floor-WALK)/(ROOF-WALK))
    for(const move of upper) move(THREE.MathUtils.smoothstep(floor,ROOF-.34,ROOF-.021))
    for(const move of lower) move(1-THREE.MathUtils.smoothstep(floor,WALK+.021,WALK+.34))
  }
  setLift(ROOF)
  return setLift
}
