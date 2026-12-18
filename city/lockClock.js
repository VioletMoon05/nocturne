import { Draft, HALF, TAU, sin, cos, tint } from './draft.js'
import { openingTime, hoop, wheel } from './movement.js'
import { glint } from './tidework.js'
import { passageZ } from './lockPlan.js'
import { coal,verdigris,pine,bronze,oldBrass,brass,stone,slate,glow,sea,side,joint,curve,bracket,framed,scrollRail } from './lockIron.js'
import { stamp,bend } from './lockEtch.js'

const towerX=216.77,towerZ=-97.473,axisY=11.188

function opening(ctx,d,n,s){
  // The clock is centred on the boilerhouse, but the public path runs
  // a little to its north. The machinery occupies the broader southern pier.
  const west=s>0,x=west?211.823:221.737
  joint(d,n,x,0,passageZ,-s*HALF,()=>{
    const pt=(i,r=0,z=0)=>[-(1.806+r)*cos(i*Math.PI/25),2.479+(1.404+r)*sin(i*Math.PI/25),z]
    for(let i=0;i<25;i++){
      const a=pt(i),b=pt(i+1)
      d.face([a,b,[b[0],5.47,0],[a[0],5.47,0]],0xb79775,'lockStone')
      d.face([pt(i,0,-.192),pt(i+1,0,-.192),b,a],0x543a2b)
      const j=i+.021,k=i+.977,key=i===12
      const edge=key?.474:.344,face=key?.292:.192
      d.face([pt(j,0,face),pt(k,0,face),pt(k,edge,face),pt(j,edge,face)],
        key?brass: i%3===1?0xba945e:0x906549,'metal')
      d.face([pt(j,0,0),pt(k,0,0),pt(k,0,face),pt(j,0,face)],bronze,'metal')
      n.rod(pt(j,.036,face+.015),pt(k,.036,face+.015),.023,oldBrass,'metal',5)
    }
    for(const a of side){
      const turn=a*s===1
      const span=turn?3.283:1.68,u=(1.806+span*.5)*a
      d.block(u,.107,-.276,span,5.368,.55,0xb79f82,'lockStone')
      d.block(u,.113,.072,span,.511,.144,slate,'stone')
      d.block(u,.573,.101,span+.021,.071,.218,oldBrass,'metal')
      const v=2.027*a
      d.block(v,.186,.132,.422,2.358,.326,0x85634c,'stone',.046)
      d.block(v,.184,.219,.254,2.352,.193,verdigris,'metal',.042)
      for(const h of [.171,.359,.444,2.171,2.317,2.461]){
        const w=h<.31?.657:h<2.2?.489:.549
        d.block(v,h,.182,w,.132,.334,h<2.3?bronze:oldBrass,'metal',.044)
      }
      for(const offset of [-.061,.061])n.panel(v+offset,.513,.321,.017,1.666,brass,'metal')
      d.block(a*2.677,.172,.02,.411,2.391,.309,slate,'stone',.05)
      bracket(ctx,d,2.672*a,1.965,-.156,a*s>0?glow:sea)
      if(turn){
        d.block(a*4.931,.127,.069,.357,5.44,.325,slate,'stone',.061)
        framed(d,n,3.772*a,.886,.048,1.511,3.809,0xb25429,.681)
        d.panel(a*3.772,2.971,.082,1.773,.093,coal)
        stamp(d,'sluice',a*3.772,1.438,.156,.647,.581,0xd2a775)
      }
    }
    const edge=[[2.303,1.977],[3.025,2.777]]
    bend(d,edge,0,2.479,.214,tint(0xffe5b3,1.278))
    for(const [u,v] of edge){
      const band=curve(35,t=>[-u*cos(.34+t*2.46159),2.479+v*sin(.34+t*2.46159),.233])
      d.chain(band,.039,oldBrass,'metal',5)
    }
    for(const i of side)for(let k=0;k<3;k++){
      const a=.086+.086*k
      d.ball(i*2.641*cos(a),2.469+2.337*sin(a),.242,.043,.064,.049,brass,'metal',5)
    }
    d.block(.814*s,5.352,.006,8.976,.173,.411,bronze,'metal',.042)
    d.block(.814*s,5.49,.053,9.07,.098,.472,stone,'stone')
    d.block(.061*s,5.584,.114,5.119,.841,.186,pine,'metal',.038)
    stamp(d,'name',.061*s,5.624,.218,4.96,.753,tint(0xffd7ad,1.027))
    for(const a of side)for(let j=0;j<3;j++){
      const w=.737-.18*Math.abs(1-j)
      d.block(.061*s+2.478*a+w*a*.44,5.797+j*.178,.144,w,.053,.167,oldBrass,'metal')
    }
    glint(ctx,d,.061*s,5.989,.226,glow,.672,3.586,.128)
  })
}

function southWall(d,n){
  for(const s of side)joint(d,n,towerX,0,s>0?-93.212:-101.679,s>0?0:Math.PI,()=>{
    d.block(0,-.622,-.217,9.891,6.064,.447,0x98866d,'lockStone')
    for(let i=-1;i<=1;i++){
      const x=i*2.896
      framed(d,n,x,.636,.013,2.147,3.817,i===0?0x894122:0x473433,.799)
      for(const k of side)n.block(x+k*1.246,.271,.068,.243,4.361,.298,slate,'stone',.061)
    }
    for(const h of [.136,.481,4.573,5.112])d.block(0,h,.112,9.92,.158,.427,hewn(h),'stone')
  })
}
const hewn=h=>h>4?0x775640:slate

function upper(ctx,d,n){
  d.block(towerX,4.526,towerZ,9.871,4.295,8.496,0xb29b82,'lockStone',.062)
  for(const [y,w,h,c] of [[5.346,.213,.132,oldBrass],[6.464,.281,.125,bronze],[8.369,.186,.209,stone],[8.548,.317,.241,pine],[8.767,.503,.114,oldBrass]]){
    d.block(towerX,y,towerZ,9.938+w,h,8.612+w,c,'metal',.096)
  }
  for(let k=0;k<4;k++){
    const a=k*HALF,u=k%2===1?4.94:4.256,w=k%2===1?8.461:9.865
    joint(d,n,towerX+u*sin(a),0,towerZ+u*cos(a),a,()=>{
      for(let j=-2;j<=2;j++){
        const x=j*(w-1.196)/5
        framed(d,n,x,6.811,.047,(w-1.96)/5,1.423,j%2===0?0xf39a45:0x81472c,.469)
      }
      for(const s of side){
        const x=w*.464*s
        d.block(x,5.57,.133,.568,2.846,.314,slate,'stone',.061)
        d.panel(x,5.783,.312,.279,2.15,verdigris,'metal')
        d.panel(x,5.871,.327,.041,1.986,brass,'metal')
      }
      if(k%2===0){
        stamp(d,'year',0,5.691,.019,2.316,.609,0xc8ad88)
        for(const s of side)d.panel(2.532*s,5.944,.061,2.143,.053,oldBrass,'metal')
      }
      if(k===1||k===2)scrollRail(d,n,-w*.432,w*.432,8.877,.143)
    })
  }
  for(const s of side){
    const x=towerX+3.954*s,z=towerZ+2.939*s
    d.block(x,8.795,z,1.112,.62,1.112,bronze,'stone',.158)
    d.column(x,9.319,z,.472,s>0?2.116:3.45,0xaa7151,'lockStone',.311,10)
    const y=s>0?11.214:12.553
    for(const offset of [.01,.193])d.column(x,y+offset,z,.438,.114,coal,'metal',.441,9)
    d.column(x,y+.063,z,.485,.083,oldBrass,'metal',.48,9)
  }
}

// All four dials use the hotel escapement. A shared vertex buffer makes
// the twelve moving hands one draw even at very close range.
function pointers(ctx,parent){
  const h=new Draft(ctx.materials,'Blackwater • clock hands')
  const arms=[]
  for(let k=0;k<4;k++){
    const a=k*HALF,u=sin(a),v=cos(a)
    for(const [period,len,thickness,depth,c] of [[43200,.84,.097,2.381,0x1c1518],[3600,1.179,.063,2.396,0x21181e],[60,1.263,.022,2.411,0x823027]]){
      const start=h.batch('shade').p.length
      const profile=[[-thickness,-.193],[thickness,-.193],[thickness*.73,len*.772],[0,len],[-thickness*.73,len*.772]]
      h.at(towerX+depth*u,axisY,towerZ+depth*v,a,()=>h.face(profile.map(([x,y])=>[x,y,0]),c,'shade'))
      arms.push({u,v,depth,start,period,profile})
    }
  }
  const group=h.finish(parent),g=group.children[0].geometry
  g.boundingSphere.radius+=2
  const attr=g.attributes.position,p=attr.array
  ctx.updates.push(()=>{
    if(!parent.visible)return
    for(const arm of arms){
      const {period,start,profile,depth,u,v}=arm
      const a=TAU*(openingTime+(period===60?ctx.clock.tick:ctx.clock.elapsed))/period
      for(let j=0;j<profile.length;j++){
        const [x,y]=profile[j],s=x*cos(a)+y*sin(a),i=start+j*3
        p[i]=towerX+depth*u+s*v
        p[i+1]=axisY+y*cos(a)-x*sin(a)
        p[i+2]=towerZ+depth*v-s*u
      }
    }
    attr.needsUpdate=true
  })
}

function lantern(ctx,d,n,parent){
  const x=towerX,z=towerZ
  d.block(x,8.778,z,4.546,4.592,4.546,0x976c49,'lockStone',.523)
  for(let k=0;k<4;k++){
    const a=k*HALF
    joint(d,n,x,axisY,z,a,()=>{
      const s=1.699
      stamp(d,'clock',0,-s,2.291,s*2,s*2,tint(0xffddb0,1.619))
      hoop(d,0,0,2.303,1.842,.193,oldBrass,'metal',40)
      hoop(d,0,0,2.317,1.749,.082,coal,'metal',40)
      hoop(d,0,0,2.334,1.684,.035,brass,'metal',40)
      wheel(d,0,0,2.459,.097,.144,bronze,'metal',12)
      wheel(d,0,0,2.473,.053,.023,brass,'metal',10)
      for(let i=0;i<12;i++){
        const b=TAU*i/12
        wheel(n,1.796*cos(b),1.796*sin(b),2.323,.032,.033,brass,'metal',6)
      }
      for(const f of side){
        d.block(f*1.781,-2.19,2.209,.21,4.364,.382,coal,'metal',.06)
        d.panel(f*1.781,-2.183,2.409,.084,4.314,oldBrass,'metal')
      }
      glint(ctx,d,0,0,2.426,glow,.427,5.114,.192)
    })
  }
  pointers(ctx,parent)
  for(const [y,w,h,c] of [[8.866,4.835,.192,bronze],[9.047,4.677,.127,brass],[13.136,4.877,.191,oldBrass],[13.267,5.016,.259,coal],[13.477,5.183,.128,brass]]){
    d.block(x,y,z,w,h,w,c,'metal',.432)
  }
  const profile=[[13.583,2.769],[13.837,2.508],[14.271,2.139],[14.936,1.694],[15.557,1.391],[16.13,1.185],[16.604,1.113]]
  for(let j=0;j<profile.length-1;j++){
    const [y,r]=profile[j],[h,q]=profile[j+1]
    d.column(x,y,z,r,h-y,j%2?0x1b494a:0x215053,'metal',q,12,Math.PI/12,false)
    for(let i=0;i<12;i++){
      const a=(i+.5)*TAU/12
      d.rod([x+r*cos(a),y,z+r*sin(a)],[x+q*cos(a),h,z+q*sin(a)],.042,bronze,'metal',4)
    }
  }
  d.column(x,16.557,z,1.253,.207,oldBrass,'metal',1.199,9)
  d.column(x,16.729,z,.899,1.147,tint(0xffba5e,1.153),'lamp',.865,9)
  for(let i=0;i<9;i++){
    const a=TAU*i/9
    d.column(x+.913*cos(a),16.696,z+.913*sin(a),.068,1.221,coal,'metal',.074,6)
  }
  d.column(x,17.857,z,1.183,.143,bronze,'metal',1.129,9)
  d.column(x,17.98,z,1.117,1.467,verdigris,'metal',.143,9)
  d.column(x,19.36,z,.107,1.029,brass,'metal',.038,6)
  d.ball(x,19.542,z,.174,.191,.174,oldBrass,'metal',7)
  d.ball(x,20.337,z,.111,.131,.111,tint(0xef4d1a,1.882),'lamp',6)
  glint(ctx,d,x,17.272,z,glow,.763,4.071,.37)
  glint(ctx,d,x,20.353,z,0xff4a27,.138,1.771,.392)
}

export function pumpHouse(ctx,d,n,parent){
  for(const s of side)opening(ctx,d,n,s)
  southWall(d,n)
  upper(ctx,d,n)
  lantern(ctx,d,n,parent)
  ctx.nav.air(towerX,0,towerZ,10.419,9.81,9.081)
  ctx.nav.air(towerX,8.795,towerZ,5.332,11.756,5.332)
}
