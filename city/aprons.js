import * as THREE from 'three'
import { BLUE } from './draft.js'
import { blocks } from './apronPlan.js'

// Work clockwise from east. A corner is [extra x, extra z, radius].
// Stations on E and W run north to south. On S and N they run west to
// east. The tangent of a level bay meets the circular return at its end.
const width=2048, count=7
const sides=['e','s','w','n']
const arcs=['se','sw','nw','ne']
const point=(k,x,z)=>k===0?[x,z]:k===1?[-z,x]:k===2?[-x,-z]:[z,-x]
const turn=(x,z)=>Math.abs(x)>Math.abs(z)?
  (x>0?.5:2.5)+.5*z/x:(z>0?1.5:3.5)-.5*x/z
const index=(i,j)=>(i+3)+7*(j+3)

function outline(plan){
  const vertices=[]
  const bends=arcs.map((key,k)=>{
    const [x,z,r]=plan[key]||[0,0,1.8]
    return {a:17+(k%2?z:x),b:17+(k%2?x:z),r}
  })
  for(let k=0;k<4;k++){
    const before=bends[(k+3)%4],after=bends[k]
    const first=-before.a+before.r,last=after.b-after.r
    const stations=plan[sides[k]]||[-8,0,8,0]
    const knots=[[first,before.b]]
    for(let j=0;j<stations.length;j+=2){
      const p=k===1||k===2?stations.length-2-j:j
      const u=stations[p]*(k===1||k===2?-1:1)
      knots.push([u,17+stations[p+1]])
    }
    knots.push([last,after.a])
    for(let j=1;j<knots.length;j++){
      const [u,h]=knots[j-1],[v,g]=knots[j]
      const n=h===g?1:Math.max(9,Math.ceil((v-u)*3))
      for(let m=0;m<n;m++){
        const f=m/n
        vertices.push(point(k,h+(g-h)*f*f*(3-2*f),u+(v-u)*f))
      }
    }
    const {a,b,r}=after
    const n=r===1.8?8:Math.ceil(r*5)
    for(let j=0;j<n;j++){
      const v=.5*Math.PI*j/n
      vertices.push(point(k,a-r+r*Math.cos(v),b-r+r*Math.sin(v)))
    }
  }
  return vertices
}

const lots=new Map()
const fall=.094, inner=.91
const approaches=new Set()
function makeLot(plan){
  const poly=outline(plan)
  const edges=poly.map(([x,z],i)=>{
    const [u,v]=poly[(i+1)%poly.length]
    const d=Math.hypot(u-x,v-z),a=(v-z)/d,b=(x-u)/d
    return {x,z,a,b,d,c:a*x+b*z,q:turn(x,z)%4}
  })
  let start=0
  for(let j=1;j<edges.length;j++)if(edges[j].q<edges[start].q)start=j
  const sorted=start?edges.slice(start).concat(edges.slice(0,start)):edges
  if(plan.cuts){
    approaches.add(index(plan.i,plan.j))
    for(const e of edges){
      const span=e.z<=-17?plan.cuts.n:e.z>=17?plan.cuts.s:e.x>=17?plan.cuts.e:e.x<=-17?plan.cuts.w:null
      const along=Math.abs(e.z)>=17?e.x:e.z
      if(span&&along>=span[0]&&along<=span[1])e.low=true
    }
  }
  for(let i=0;i<sorted.length;i++)sorted[i].index=i
  return sorted
}
for(const plan of blocks)lots.set(index(plan.i,plan.j),makeLot(plan))

function segment(edges,q){
  let lo=0,hi=edges.length
  while(lo<hi){
    const m=(lo+hi)>>1
    if(q<edges[m].q)hi=m
    else lo=m+1
  }
  return edges[lo?lo-1:edges.length-1]
}

export function apronDistance(x,z,tyre=false) {
  const i=Math.round(x/48),j=Math.round(z/48)
  if(Math.abs(i)>3||Math.abs(j)>3)return null
  const edges=lots.get(index(i,j))
  if(!edges)return null
  const u=x-48*i,v=z-48*j
  if(Math.max(Math.abs(u),Math.abs(v))<14)return -2
  const q=turn(u,v),s=segment(edges,q)
  const side=s.a*u+s.b*v-s.c
  if(!tyre||side<-.25||side>.65)return side
  // The radial intersection gives the correct side of the curb at all
  // times. A tyre climbing an oblique return needs the nearest chord,
  // which can change just before the axle crosses a radial division.
  // A 28 cm contact patch spans under .016 of a side at this radius.
  // Include the chord on either side of each vertex inside that span.
  let lo=s.index,hi=s.index
  for(let left=edges.length;left>0;left--){
    const a=Math.abs(q-edges[lo].q)
    if(a>.016&&a<3.984)break
    lo=lo===0?edges.length-1:lo-1
  }
  for(let right=edges.length;right>0;right--){
    const next=hi===edges.length-1?0:hi+1
    const a=Math.abs(q-edges[next].q)
    if(a>.016&&a<3.984)break
    hi=next
  }
  if(hi<lo)hi+=edges.length
  let best=.28*.28
  for(let n=lo;n<=hi;n++){
    const e=edges[n%edges.length],dx=u-e.x,dz=v-e.z
    const along=Math.min(e.d,Math.max(0,e.a*dz-e.b*dx))
    best=Math.min(best,(dx+along*e.b)**2+(dz-along*e.a)**2)
  }
  return Math.sign(side)*Math.sqrt(best)
}

// Each vehicle apron falls from the level walk to a thin granite lip.
// The taper triangles share their diagonals with the pavement below.
export function apronDrop(x,z){
  const i=Math.round(x/48),j=Math.round(z/48),id=index(i,j)
  if(Math.abs(i)>3||Math.abs(j)>3||!approaches.has(id))return 0
  const u=x-48*i,v=z-48*j
  if(Math.max(Math.abs(u),Math.abs(v))<15.4)return 0
  const edges=lots.get(id)
  const a=segment(edges,turn(u,v)),b=edges[(a.index+1)%edges.length]
  if(!a.low&&!b.low)return 0
  const t=(a.a*u+a.b*v)/a.c
  if(t<=inner)return 0
  const outer=Math.min(1,(t-inner)/(1-inner))
  if(a.low&&b.low)return outer*fall
  const along=(a.a*(v-t*a.z)-a.b*(u-t*a.x))/(a.d*t)
  return fall*Math.max(0,outer-Math.min(t,1)*(a.low?along:1-along))
}

// One-time placement of the drains uses the closest point on the
// actual cut stone, with the positive local z axis facing the gutter.
export function apronFrame(x,z){
  const i=Math.round(x/48),j=Math.round(z/48)
  if(Math.abs(i)>3||Math.abs(j)>3)return null
  const edges=lots.get(index(i,j))
  if(!edges)return null
  const u=x-48*i,v=z-48*j
  let best=Infinity,hit=null
  for(const e of edges){
    const t=Math.min(e.d,Math.max(0,e.a*(v-e.z)-e.b*(u-e.x)))
    const px=e.x-e.b*t,pz=e.z+e.a*t
    const d=(px-u)**2+(pz-v)**2
    if(d>=best)continue
    best=d
    hit={x:px+48*i,z:pz+48*j,nx:e.a,nz:e.b}
  }
  hit.yaw=Math.atan2(hit.nx,hit.nz)
  return hit
}

// The coping and the top are part of the existing wet pavement draw.
// A fan from the block centre also handles re-entrant loading bays.
export function layApron(d,i,j,dress){
  if(Math.abs(i)>3||Math.abs(j)>3)return false
  const edges=lots.get(index(i,j))
  if(!edges)return false
  d.at(i*48,0,j*48,0,()=>{
    if(dress)return dress(d,edges,inner,fall)
    const y=.12
    for(let n=0;n<edges.length;n++){
      const a=edges[n],b=edges[(n+1)%edges.length]
      const p=[a.x,y-(a.low?fall:0),a.z],q=[b.x,y-(b.low?fall:0),b.z]
      if(a.low||b.low){
        const u=[a.x*inner,y,a.z*inner],v=[b.x*inner,y,b.z*inner]
        d.face([[0,y,0],v,u],BLUE,'road')
        d.face(a.low?[u,v,q,p]:[p,u,v,q],BLUE,'road')
      }else d.face([[0,y,0],q,p],BLUE,'road')
      d.face([[a.x,-.011,a.z],p,q,[b.x,-.011,b.z]],BLUE,'road')
    }
  })
  return true
}

// Store one turn of the curb per block. A single bilinear lookup places
// water, jointing and road paint around every bend. Red and green encode
// the radial length at submillimetre precision, blue and alpha the normal.
export function apronUniforms(ctx){
  const pixels=new Uint8Array(width*count*count*4)
  if(ctx?.art!==false)for(const [id,edges]of lots){
    for(let j=0;j<width;j++){
      const q=4*(j+.5)/width,k=Math.floor(q)
      const [x,z]=point(k,1,2*(q-k)-1)
      const e=segment(edges,q)
      const r=Math.hypot(x,z)*e.c/(x*e.a+z*e.b)
      const code=Math.round((r-15)*4096)
      const start=(id*width+j)*4
      pixels[start]=code>>8
      pixels[start+1]=code&255
      pixels[start+2]=Math.round((e.a+1)*127.5)
      pixels[start+3]=Math.round((e.b+1)*127.5)
    }
  }
  const map=new THREE.DataTexture(pixels,width,count*count)
  map.name='Wet pavement • curb lines'
  map.minFilter=THREE.LinearFilter
  map.magFilter=THREE.LinearFilter
  map.wrapS=THREE.RepeatWrapping
  map.needsUpdate=true
  return {curbLines:{value:map}}
}

export const apronGLSL=/* glsl */`
  uniform sampler2D curbLines;
  vec3 apronEdgeInfo(vec2 p,vec2 k){
    vec2 block=floor((p+24.)/48.);
    vec2 v=p-48.*block;
    float extent=max(k.x,k.y);
    vec2 corner=max(vec2(0.),k-15.2);
    float cornerRadius=length(corner);
    vec2 normal=cornerRadius>.001?corner*sign(v)/max(.001,cornerRadius):
      (k.x>k.y?vec2(sign(v.x),0.):vec2(0.,sign(v.y)));
    vec3 edge=vec3(1.8-cornerRadius,normal);
    if(extent>15.15 && extent<20.45 && max(abs(block.x),abs(block.y))<3.5){
      float q=k.x>k.y ? (v.x>0.?.5:2.5)+.5*v.y/v.x : (v.y>0.?1.5:3.5)-.5*v.x/v.y;
      vec4 chart=texture2D(curbLines,vec2(q*.25,(24.5+block.x+7.*block.y)/49.));
      if(chart.r>0.){
        vec2 outward=normalize(chart.ba*2.-1.);
        float reach=15.+dot(chart.rg,vec2(256.,1.))*(255./4096.);
        float r=length(v);
        edge=vec3((reach-r)*dot(v/r,outward),outward);
      }
    }
    return edge;
  }
  float apronEdge(vec2 p,vec2 k){return apronEdgeInfo(p,k).x;}
`
