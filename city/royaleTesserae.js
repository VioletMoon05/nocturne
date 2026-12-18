import { TAU, sin, cos, tint, random } from './draft.js'

// Reserved samples in the unused corner of the oval Bijou print. Each
// tessera gets a contact sheen from the same wet pavement as the shop
// thresholds, without allocating another road texture or light pass.
const stones=['#34232b','#d99050','#e9c075','#3a5961','#58c8bd','#a92c38','#e37559','#f2e1ad']
const chip=i=>[20+24*(i%4),20+24*Math.floor(i/4)]
export function markChips(g){
  stones.forEach((c,i)=>{
    const [x,y]=chip(i)
    g.fillStyle=c
    g.fillRect(x-11,y-11,22,22)
  })
}

// The ellipse is laid along the curve of the original footway. Two
// alternating tapered courses make a star and a chevron of brass chips.
// All faces occupy separate patches. Gaps expose the old stone grout.
function inlay(d,brooch){
  const n=48,seed=random(brooch?78914:58671)
  const a=brooch?1.465:1.364,b=brooch?.655:.612
  const point=(i,r)=>[a*r*sin(i*TAU/n),0,b*r*cos(i*TAU/n)]
  const cut=(i,points)=>{
    const [x,y]=chip(i),uv=[x/2048,1-y/2048]
    d.face(points,tint(0xffffff,.73+.36*seed()),'floor',points.map(()=>uv))
  }
  const sector=(i,j,l,r,c)=>cut(c,[point(i,l),point(i,r),point(j,r),point(j,l)])
  const cold=brooch?3:5,light=brooch?4:6
  for(let i=0;i<n;i++){
    const lo=i+.015,hi=i+.985
    const p=(t,r)=>point(lo+(hi-lo)*t,r)
    sector(lo,hi,.957,1,i%3?1:2)
    sector(lo,hi,.895,.948,0)
    sector(lo,hi,.862,.887,i%4===2?7:2)
    const r=i%2?.528:.834,s=i%2?.834:.528
    cut(i%2?cold:light,[p(0,r),p(0,.85),p(1,.85),p(1,s)])
    cut(i%2?1:2,[p(0,r-.052),p(0,r-.011),p(1,s-.011),p(1,s-.052)])
    cut(i%4===0?2:0,[p(0,.397),p(0,r-.065),p(1,s-.065),p(1,.397)])
    sector(lo,hi,.353,.384,i%3?1:2)
    sector(lo,hi,.302,.341,cold)
  }
  for(let i=0;i<16;i++){
    const p=(j,r)=>point(3*(i+j),r)
    const a=i%2?.137:.295,b=i%2?.295:.137
    cut(0,i%2?[p(0,a),p(0,.295),p(1,.295)]:[p(0,.295),p(1,.295),p(1,b)])
    cut(i%2?2:7,[p(0,.079),p(0,a-.014),p(1,b-.014),p(1,.079)])
    cut(i%2?5:6,[[0,0,0],p(0,.073),p(1,.073)])
  }
}

export function avenueInlays(d,y){
  d.at(80.68,y,31.66,.873,()=>inlay(d,true))
  d.at(61.041,y,16.975,-.211,()=>inlay(d,false))
}