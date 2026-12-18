// The two sweeps spring from opposite corbels at Star Avenue. Dimensions
// are in world space. The fixed centreline is shared with the running deck.
const axis=-24
const bezier=(t,a,b,c,d)=>{
  const u=1-t
  return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d
}
function sections(count,at) {
  const path=Array.from({length:count+1},(_,i)=>at(i/count))
  return path.map(([x,y,z],i)=>{
    const a=path[Math.max(0,i-1)],b=path[Math.min(count,i+1)]
    const dx=b[0]-a[0],dz=b[2]-a[2],r=Math.hypot(dx,dz)
    return (u=0,h=0)=>[x+u*dz/r,y+h,z-u*dx/r]
  })
}
const gallery=(s,z,run)=>sections(20,t=>{
  // The west side returns inboard around the Parliament pilaster.
  const u=(t-.369)/.188
  const x=s<0?bezier(t,7.91,7.776,5.634,5.79)+2.714*Math.exp(-u*u):
    bezier(t,9.018,9.636,5.352,5.79)
  const y=12.026-(s<0?2.124:1.011)*4*t*(1-t)
  return [axis+s*x,y,z-s*bezier(t,0,run*(s<0?.65:.692),run*(s<0?.355:.244),run)]
})
const arch=(s,z,a,b,span,rise)=>sections(20,t=>{
  const curve=4*t*(1-t)
  return [axis+s*(a+b*curve),12.166+rise*curve,z+span*t]
})
export const crossing={
  west:gallery(-1,9.5,29),
  east:gallery(1,38.5,29),
  upper:arch(1,9.5,3.896,.313,29,6.456),
  lower:arch(-1,9.5,3.896,.344,29,.952)
}

// The two skew braces keep the diagonal load paths clear of the stair
// end of each station. Their crests pass below the centre bearer.
export const diagonals=[-36.58,84.58].map((z,k)=>sections(16,t=>{
  const x=bezier(t,8.214,6.849,-5.873,-8.306)
  return [axis+x,11.686-(k?1.966:2.108)*4*t*(1-t),z+(k?-1:1)*27.08*t]
}))

// Both the overhead camera and the balloon use the envelope of each
// group of panels. Keep the air below the hanging lamps navigable.
const bounds=[]
function cover(points,r,low,high){
  const x=points.map(p=>p[0]),z=points.map(p=>p[2])
  bounds.push({
    left:Math.min(...x)-r,right:Math.max(...x)+r,bottom:low,top:high,
    near:Math.min(...z)-r,far:Math.max(...z)+r
  })
}
function coverStar(c){
  for(const path of [c.upper,c.lower]){
    for(let i=0;i<20;i+=2){
      const p=path.slice(i,i+3).map(q=>q())
      const y=Math.max(...p.map(v=>v[1]))
      cover(p,.539,11.235,Math.max(12.249,y+.147))
    }
  }
  for(const path of [c.west,c.east]){
    const s=path===c.west?-1:1
    const mast=path[0]()
    cover([mast],.757,11.573,16.011)
    for(let i=0;i<20;i+=2){
      const p=path.slice(i,i+3),h=p.map(q=>q()[1])
      const lo=Math.min(...h),hi=Math.max(...h)
      const edge=p.flatMap(q=>[q(-1.132),q(1.132)])
      cover(edge,.164,lo-1.263,i<6?15.099:hi+1.164)
    }
    for(const i of [4,10,16]){
      const p=path[i]()
      cover([p],.262,p[1]-1.721,p[1]-1.18)
    }
    for(const n of [5,9,13,17]){
      const p=path[n](),q=path[n+2]()
      const tie=[axis+s*2.967,11.478,p[2]+(n<11?-1:1)*1.872*s]
      cover([p,q,tie],.378,Math.min(p[1]-.981,q[1]-.818)-.232,11.777)
    }
  }
}
coverStar(crossing)
for(const p of diagonals){
  for(let i=0;i<16;i+=2){
    const bay=p.slice(i,i+3),rise=bay.map(q=>q()[1])
    const edge=bay.flatMap(q=>[q(-.671),q(.671)])
    cover(edge,.214,Math.min(...rise)-1.387,Math.max(11.773,...rise)+.161)
  }
}
export function spanAir(nav){
  for(const b of bounds)nav.air((b.right+b.left)/2,b.bottom,(b.far+b.near)/2,
    b.right-b.left,b.top-b.bottom,b.far-b.near)
}
export function spanClear(x,y,z,r){
  if(y<8.094-r||y>18.79+r||x< -35.31-r||x> -13.53+r||z< -37.36-r||z>85.36+r)return true
  for(const b of bounds){
    if(y<b.bottom-r||y>b.top+r||z<b.near-r||z>b.far+r)continue
    if(x>b.left-r&&x<b.right+r)return false
  }
  return true
}
