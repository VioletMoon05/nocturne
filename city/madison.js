import { Draft, HALF, sin, cos } from './draft.js'
import { WALK } from './navigation.js'
import { houseFinishes, Masonry } from './madisonGlass.js'
import { buildHouse } from './madisonHouse.js'
import { conservatory } from './madisonConservatory.js'

// The west side of Madison and the south side of Monroe. Local +Z faces
// the pavement. Positive hand places the stair to the right of the bay.
const terraces=[
  {i:-3,j:3,k:1,addresses:[0,1,2,3],hands:[-1,1,-1,1]},
  {i:-2,j:3,k:2,addresses:[4,5,6],hands:[1,1,-1]}
]
const stair={nose:12.887,run:.282,rise:.137,count:6,back:9.88}
const treads=stair.count*stair.rise

function landings(ctx,homes,x,z,s,c) {
  const u=(X,Z)=>(X-x)*c-(Z-z)*s
  const v=(X,Z)=>(Z-z)*c+(X-x)*s
  function onPorch(X,Z,r) {
    const V=v(X,Z)
    if(V<stair.back+r || V>13+r)return false
    const U=u(X,Z)
    return homes.some(h=>Math.abs(U-h.entry)<.793-r)
  }
  function rise(X,Z) {
    if(!onPorch(X,Z,0))return 0
    const depth=stair.nose-v(X,Z)
    if(depth>stair.count*stair.run)return treads
    let steps=0
    for(let n=0;n<stair.count;n++)
      steps+=Math.min(1,Math.max(0,(depth-stair.run*n+.084)/.168))
    return stair.rise*steps
  }
  ctx.nav.passage(x,z,rise,(X,Z,r,Y)=>Y+r<3.321 && onPorch(X,Z,r),true)
  const wall=(a,b,w,d,y,h)=>{
    ctx.nav.wall(x+a*c+b*s,y,z+b*c-a*s,s?d:w,h,s?w:d)
  }
  for(const {entry,bay,w,hand,id} of homes) {
    // Leave both sidewalk lanes open, including the arc at each corner.
    wall(bay,12.769,w-2.635,1.55,0,3.67)
    wall(entry,9.835,2.231,.311,0,3.61)
    wall(entry,11.546,2.399,3.517,3.322,.719)
    for(const sign of [-1,1]){
      wall(entry+sign*.877,11.59,.138,3.33,0,1.852)
      wall(entry+sign*.866,13.067,.323,.36,0,1.29)
      wall(entry+sign*1.023,12.409,.192,.237,.019,3.55)
    }
    wall(entry+(id===2||id===5?-hand:hand)*.866,13.097,.316,.336,0,2.48)
  }
  wall(0,13.946,24.14,2.816,3.924,10.429)
}

export function buildMadison(ctx) {
  const faces=ctx.openFronts??=new Set()
  // Garlands, planters and the curved Riverside balconies project over
  // the original iron blade brackets. Hang each case beyond the railing.
  const projections=ctx.bladeProjections??=new Map()
  projections.set('-3,3,2',1.786)
  projections.set('-2,2,0',1.674)
  projections.set('-2,3,3',1.674)
  const finishes=houseFinishes(ctx)
  for(const {i,j,k,addresses,hands} of terraces){
    faces.add(i+','+j+','+k)
    const x=i*48,z=j*48,a=k*HALF,s=Math.round(sin(a)),c=Math.round(cos(a))
    const w=24.14/addresses.length
    const homes=addresses.map((id,n)=>{
      const hand=hands[n],center=w*(n+.5-addresses.length*.5)
      return {id,hand,w,center,entry:center+hand*(w*.5-1.324),bay:center-hand*1.218}
    })
    landings(ctx,homes,x,z,s,c)
    const name=(s?'Madison':'Monroe')+' • '
    const d=new Masonry(finishes,name+'brownstones')
    const aerial=new Draft(ctx.materials,name+'terrace')
    d.at(x,WALK,z,a,()=>{
      // These narrow returns close the recess against the chamfered
      // diagonal wall on both sides of each group of houses.
      for(const side of [-1,1])d.block(side*12.042,0,11.35,.121,6.682,3.315,0x443035)
      for(const home of homes)d.at(home.center,0,0,0,()=>buildHouse(ctx,d,home,stair))
      if(s)conservatory(ctx,d)
    })
    aerial.at(x,0,z,a,()=>{
      aerial.panel(0,0,12.987,24.14,6.82,0x29171b)
      for(const {id,bay,w,entry} of homes) {
        aerial.panel(bay,1.18,13.08,w-3.471,2.168,id%3?0xbd703e:0x865132,'lamp')
        aerial.panel(entry,.54,13.047,1.544,2.714,0x0f1421)
        aerial.panel(entry,2.411,13.082,.88,.717,0xbb763f,'lamp')
        aerial.panel(bay,4.24,13.086,w-3.287,1.868,id%2?0x513c3d:0x9d5e3c,'lamp')
      }
    })
    const terrace=d.finish(ctx.scene),far=aerial.finish(ctx.scene)
    ctx.reflectionLimits.push({mesh:terrace,x:x+13*s,z:z+13*c,range:34})
    ctx.reflectionLimits.push({mesh:far})
    ctx.updates.push(()=>{
      const eye=ctx.camera.position
      const X=eye.x-x,Z=eye.z-z
      const V=X*s+Z*c,U=X*c-Z*s
      terrace.visible=eye.y<48&&V>6.76&&V<104&&Math.abs(U)<99
      far.visible=!terrace.visible&&V>8
    })
  }
}
