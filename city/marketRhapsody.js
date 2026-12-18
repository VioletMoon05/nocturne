import { sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { bend } from './crownWire.js'
import { honey, bronze, straw, milk, pair } from './marketGlass.js'

const garnet=0x7e2438, carmine=0xff5b58, stone=0x132e45, rose=0xff9d78
// The company device bends a heart into the two arms of a lyre. The
// copper edge is a turned lip with an inset of transparent ruby glass.
function heart(d){
  for(const s of pair){
    const path=t=>{
      const q=1.04*t*Math.PI
      return [s*1.89*sin(q)**3,7.489+.135*(13*cos(q)-5*cos(2*q)-2*cos(3*q)-cos(4*q)),.971+.204*sin(t*Math.PI)]
    }
    const pts=Array.from({length:33},(_,j)=>path(j/33))
    const section=(i,k,z)=>{
      const a=pts[Math.max(0,i-1)],b=pts[Math.min(32,i+1)]
      const t=Math.atan2(b[1]-a[1],b[0]-a[0]),p=pts[i]
      return [p[0]+k*sin(t),p[1]-k*cos(t),p[2]+z]
    }
    for(let i=0;i<32;i++){
      const c=d=>section(i,d,-.284),b=d=>section(i+1,d,-.284)
      for(const sign of pair){
        const w=.219*sign,m=.176*sign
        const A=section(i,w,.066),B=section(i+1,w,.066)
        const C=section(i,m,.117),D=section(i+1,m,.117)
        patch(d,[c(w),b(w),B,A],[stone,stone,bronze,straw],'hammered')
        patch(d,[A,B,D,C],[bronze,honey,bronze,straw],'hammered')
        patch(d,[C,D,section(i+1,0,.211),section(i,0,.211)],[garnet,0x551732,0xe5464b,0xb13649],'cloisons')
      }
    }
    for(const k of pair){
      bend(d,pts.map((_,i)=>section(i,k*.161,.147)),.019,rose,'diffuser',6)
    }
    bend(d,pts.map((_,i)=>section(i,0,.213)),.034,carmine,'diffuser',6)
    const beam=(x,y,z)=>[s*x,y,z]
    d.rod(beam(1.392,7.867,1.019),beam(1.392,7.867,.024),.093,bronze,'hammered',8)
    d.rod(beam(.884,6.136,.917),beam(.884,6.136,.024),.083,bronze,'hammered',8)
    // Three graduated airfoils lift the lower bout off the lintel.
    for(let j=0;j<3;j++){
      const A=beam(1.02,6.762-.271*j,.632),B=beam(3.119-.312*j,7.373-.41*j,.511)
      const C=beam(2.526-.3*j,6.928-.338*j,.576),Q=beam(1.409,6.598-.268*j,.774)
      patch(d,[A,B,C,Q],[stone,straw,bronze,0x814135],'hammered')
      d.rod(A,B,.027,j%2?honey:rose,'diffuser',6,.013)
    }
    d.ball(...beam(1.522,8.173,1.334),.129,.139,.097,straw,'hammered',10)
    d.ball(...beam(1.522,8.173,1.41),.072,.079,.048,milk,'diffuser',8)
  }
  d.rod([-1.653,7.934,1.266],[1.653,7.934,1.266],.076,bronze,'hammered',9)
  d.rod([-1.653,7.962,1.347],[1.653,7.962,1.347],.015,honey,'diffuser',5)
  for(let j=-4;j<=4;j++){
    const x=j*.23,y=5.669+.467*Math.abs(x)
    d.rod([x,y,1.237],[x,7.916,1.26],.019,j%2?honey:rose,'diffuser',6)
    d.ball(x,7.934,1.35,.039,.049,.038,straw,'hammered',7)
  }
  d.block(0,5.367,.798,2.287,.241,.936,0x412236,'cloisons',.113)
  d.block(0,5.591,1.13,2.367,.137,.491,bronze,'hammered',.064)
  d.rod([-1.083,5.652,1.383],[1.083,5.652,1.383],.016,honey,'diffuser',5)
}

function measures(d){
  const staff=(t,k)=>{
    const y=6.527+.462*sin(7.79*t-2.062)+.317*t+.159*k
    return [-4.611+15.818*t,y,.739+.145*sin(8.21*t)+.031*k]
  }
  for(let j=-2;j<=2;j++)bend(d,Array.from({length:55},(_,i)=>staff(i/54,j)),j===0?.033:.022,
    j===0?rose:bronze,j===0?'diffuser':'hammered',6)
  for(const [t,k,down]of [[.133,0,1],[.192,-1,1],[.329,1,1],[.518,-1,1],[.591,1,-1],[.791,1,1],[.873,2,-1],[.948,1,-1]]){
    const [x,y,z]=staff(t,k)
    d.ball(x,y,z,.214,.144,.125,0xa24e47,'hammered',12)
    d.ball(x,y,z+.113,.148,.097,.032,honey,'diffuser',9)
    d.rod([x+.174*down,y,z],[x+.174*down,y+.883*down,z],.033,straw,'hammered',7)
  }
  for(const t of [.148,.533,.784,.943]){
    const [x,y,z]=staff(t,0)
    d.rod([x,y,z],[x,y,.071],.047,bronze,'hammered',8)
  }
}

export function heartbeat(ctx,d){
  d.at(-7.341,0,0,0,()=>heart(d))
  measures(d)
  for(const j of pair){
    for(let k=0;k<3;k++){
      const x=(4.511+3.017*k)*j
      const top=4.039-.057*k
      d.block(x,top,.707,2.878,.164,1.29,stone,'metal',.084)
      d.block(x,top-.055,.734,2.711,.081,1.167,0x633832,'marketWalnut',.087)
      d.block(x,top-.068,.784,2.446,.024,.879,0xef9a67,'cloisons',.061)
      d.rod([x-1.387,top+.121,1.359],[x+1.387,top+.121,1.359],.016,rose,'diffuser',6)
      for(let i=-6;i<=6;i++)d.ball(x+.203*i,top+.043,1.357,.031,.029,.021,tint(honey,.983+.081*cos(i)),'diffuser',6)
      for(const sign of pair){
        const u=x+1.239*sign
        d.rod([u,top+.113,1.317],[u,top+.677,.279],.016,bronze,'hammered',6)
      }
      for(let i=-2;i<=2;i++)d.block(x+.416*i,top-.089,.796,.027,.024,.968,bronze,'hammered')
    }
    for(let k=1;k<=3;k++){
      const x=3.017*j*k
      d.block(x,.62,.273,.187,3.34,.089,0x5f3124,'marketWalnut',.033)
      d.column(x,.672,.336,.043,3.041,bronze,'hammered',.043,9)
      for(const y of [.733,1.962,3.298])d.column(x,y,.337,.066,.092,straw,'hammered',.074,8)
    }
    d.rod([j*.716,3.851,2.031],[j*3.778,3.851,2.031],.021,carmine,'diffuser',6)
    d.rod([j*.627,4.117,2.037],[j*3.833,4.117,2.037],.019,rose,'diffuser',6)
    for(let k=0;k<8;k++){
      const y=4.611+k*.142
      d.ball(j*3.869,y,.406,.034,.033,.03,straw,'diffuser',7)
    }
  }
  for(const y of [4.342,5.492])d.rod([-3.649,y,.401],[3.649,y,.401],.021,bronze,'hammered',6)
  const [x,y,z]=d.world(-7.341,7.743,1.33)
  ctx.glow(x,y,z,0xfe4658,5.97,.141,'porch')
  ctx.nav.air(-178.257,5.03,103.347,1.692,4.893,6.746)
  ctx.nav.wall(-178.257,5.03,103.347,1.692,4.893,6.746)
  ctx.nav.wall(-177.913,3.89,96,1.998,.438,7.816)
  ctx.nav.air(-178.516,5.34,92.83,1.198,2.735,16.566)
  ctx.nav.wall(-178.237,3.926,96,1.346,.481,23.917)
}
