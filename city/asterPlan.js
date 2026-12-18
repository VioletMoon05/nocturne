import { HALF } from './draft.js'
import { WALK } from './navigation.js'

// The three openings run out to Lexington, Park and Belmont respectively.
// Plan coordinates are in world metres, including the chamfered street
// corners. Both tunnel faces and contact normals come from these edges.
export const apron=.132
export const roses=[
  [[-12.07,35],[12.07,35],[13,35.93],[13,48.52],[9.1,48.52],[7.48,46.9],[-13,46.9],[-13,35.93]],
  [[-13,55.30],[-9.69,55.30],[-6.4,58.59],[-6.4,61],[-12.07,61],[-13,60.07]],
  [[2.4,61],[2.4,59.54],[4.74,57.2],[13,57.2],[13,60.07],[12.07,61]]
]
const [row,west,east]=roses
export const entrances=[
  {x:-13,z:51.1,a:-HALF,half:4.2,offset:3.1,reach:4.46,street:'LEXINGTON'},
  {x:13,z:52.86,a:HALF,half:4.34,offset:-4.86,reach:4,street:'PARK'},
  {x:-2,z:61,a:0,half:4.4,offset:-2,reach:4,street:'BELMONT'}
]
export const returns=[row.slice(3,7),west.slice(0,4),east.slice(0,4)]
export const terrace={x:-.95,z:47.99,edge:49.08,span:6.86,tread:.33,riser:.124,steps:6}
const abs=Math.abs
const clamp=t=>Math.min(1,Math.max(0,t))
const kerb=roses.map(poly=>poly.map(([x,z],j)=>{
  const [u,v]=poly[(j+1)%poly.length],length=Math.hypot(u-x,v-z)
  return {x,z,length,tx:(u-x)/length,tz:(v-z)/length}
}))

// Signed distance to the nearest piece of wall. Project to the segment,
// including the two exposed ends at each entrance. The odd/even test
// works at the inward turn where the florist's back wall changes depth.
function clearance(x,z,hit){
  let best=Infinity,dx=0,dz=0,inside=false
  for(const walls of kerb){
    for(const e of walls){
      const u=x-e.x,v=z-e.z,t=Math.max(0,Math.min(e.length,u*e.tx+v*e.tz))
      const a=u-t*e.tx,b=v-t*e.tz,sq=a*a+b*b
      if(sq<best){
        best=sq
        if(hit){dx=sq?a:e.tz;dz=sq?b:-e.tx}
      }
      if((v>=0)!==(v>=e.length*e.tz)&&(u*e.tz-v*e.tx)*e.tz<0)inside=!inside
    }
  }
  const d=(inside?-1:1)*Math.sqrt(best)
  if(hit){hit.nx=dx/(d||1);hit.nz=dz/(d||1)}
  return d-.121
}

// The rises are eased over the toe of a shoe. Their actual ends and centres
// are also used for the treads, risers and sloping handrails in the mesh.
function tread(u,count){
  if(u<=-.5)return 0
  if(u>=count-.5)return count
  const n=Math.floor(u+.5)
  return n+clamp((u-n)*1.731+.5)
}
function courtRise(x,z){
  if(z<46.9)return 0
  const {x:mid,edge,span,riser,steps,tread:depth}=terrace
  return apron-WALK+(z<=edge?riser*tread((span-abs(x-mid))/depth,steps):0)
}
function courtOpen(x,z,r,y,walk){
  if(z<46.88||y+r>6.33||clearance(x,z)<r)return false
  if(walk)return abs(y-WALK-courtRise(x,z))<.43
  const {x:mid,z:level,edge,span}=terrace
  if(abs(z-edge+.05)<r+.086&&abs(x-mid)<span+r+.03&&y-r<WALK+courtRise(x,level)+.976)return false
  return z>edge+r||z<2*level-edge-r||abs(x-mid)>span+r||y>WALK+courtRise(x,z)+r+.042
}
export function courtPlan(ctx){
  ctx.nav.passage(0,48,courtRise,courtOpen,true,clearance)
  const {x,span,edge}=terrace
  // The front balustrade and cheeks enclose the raised walk. Each end
  // is approached on foot via an unobstructed short flight.
  ctx.nav.wall(x,.129,edge-.05,span*2+.06,.911,.172)
  ctx.nav.wall(x,.136,47.97,span*2+.036,.155,2.11)
}

// Lantern Passage, behind the hotel. Two return stairs meet on a balcony.
// The same ground floor is accessible below it, behind the rolling model.
export const stairs={left:-8.68,right:6.13,half:1.165,nose:-6.3,tread:.302,steps:17,riser:.166}
export const upper=apron+stairs.steps*stairs.riser,landing=stairs.nose+stairs.steps*stairs.tread
export const ends=[
  {x:-13,z:-8.2,a:-HALF,half:1.9,offset:-8.2,street:'LEXINGTON'},
  {x:-1,z:-13,a:Math.PI,half:2.05,offset:1,street:'CROWN'}
]
export const stage={x:-1.24,z:-4.333,r:2.024}
export const left=stairs.left-stairs.half,right=stairs.right+stairs.half
const flank=x=>x<stairs.left+stairs.half||x>stairs.right-stairs.half
function lanternRise(x,z,tyre,y){
  if(z>1.38)return 0
  if(x<left||x>right)return apron-WALK
  if(z>=landing)return y>upper-.47||flank(x)?upper-WALK:apron-WALK
  if(!flank(x))return apron-WALK
  return apron-WALK+stairs.riser*tread((z-stairs.nose)/stairs.tread,stairs.steps)
}
function lanternOpen(x,z,r,y,walk){
  if(z>1.38-r||x>right-r||y+r>6.34)return false
  const west=abs(z+8.2)<1.9-r
  if(x<left+r&&!west)return false
  if(z< -10.1+r&&abs(x+1)>2.05-r)return false
  // Both handrails follow the treads. The view across the lower stairs
  // remains open above the wood, even from a third-person camera boom.
  const {left:l,right:u,half,nose,riser,tread:depth,steps}=stairs
  if(z>nose-r-.042&&z<landing+r+.042&&
      (abs(x-l-half)<r+.067||abs(x-u+half)<r+.067)){
    if(walk||y-r<apron+1.079+riser*tread((z-nose)/depth,steps))return false
  }
  const h=WALK+lanternRise(x,z,false,y)
  if(walk)return abs(h-y)<.395
  if(y<h+r+.046)return false
  // The underside of the balcony stops an upward camera boom. The
  // upper side of the slab also guards an eye looking over the rail.
  return z<landing-r||y<upper-r-.303||y>upper+r+.018
}
export function lanternPlan(ctx){
  ctx.nav.passage(0,0,lanternRise,lanternOpen,true,null,upper+.43)
  const {left:l,right:r,half:w}=stairs
  for(const x of [l+w,r-w]){
    ctx.nav.wall(x,.12,(landing+1.38)*.5,.133,upper-.23,1.38-landing)
  }
  const centre=(l+r)*.5
  ctx.nav.wall(centre,upper,landing+.066,r-l-2*w,.973,.131)
  ctx.nav.wall(stage.x,apron,stage.z,2*stage.r,4.856,2*stage.r,true)
}
