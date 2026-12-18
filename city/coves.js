import { HALF, sin, cos } from './draft.js'

const black=0x050914, shade=0x080f20, iron=0x111932, slate=0x1c2a44
const ink=0x131d34, bronze=0x744736, nickel=0x9b6647
const ruby=0x4c1928

// The three thin brackets fan out of a single stone jamb. Each strip
// tapers, then divides into two flat planes under the oriel's window seat.
export function brackets(w,width,depth,style) {
  const n=style===2?3:2
  for(let i=0;i<n;i++){
    const side=(i/(n-1)-.5)*2
    const foot=6.181+(i===1&&n===3?-.287:0)
    const u=.371*side,v=width*.248*side
    const a=.147,b=.181
    const pair=(x,y,z,s)=>[w.point(x-s,y,z),w.point(x+s,y,z)]
    const [l,r]=pair(u,foot-.052,-.303,a)
    const [p,q]=pair(u,foot,.127,a)
    const [h,j]=pair(u*.693+v*.307,6.68,depth*.487,b*.85)
    const [f,g]=pair(v,6.971,depth*.948,b)
    const [m,k]=pair(v,7.157,.127,b)
    w.plane(q,j,h,p,ink,3,1,28)
    w.plane(j,g,f,h,slate,3,1,28)
    const [a0,b0]=pair(u*.693+v*.307,6.68,-.25,b*.85)
    w.plane(p,h,a0,l,shade)
    w.plane(r,b0,j,q,black)
    w.plane(h,f,m,a0,shade)
    w.plane(j,b0,k,g,black)
    w.plane(f,g,k,m,slate)
    w.plane(l,r,q,p,shade)
  }
}

// The lead channels follow the outline of the glass. A separate heel,
// shoulder and bronze crown preserve the lamp silhouette in profile.
export function sconce(ctx,w,y,base) {
  const detail=base+.201
  const frame=(height,radius,projection)=>Array.from({length:6},(_,i)=>{
    const a=(i/5-.5)*2.842
    // Return both edge facets into the bronze plate. There is no
    // daylight between the facet and the plate seen in sharp profile.
    return w.point(radius*sin(a),y+height,i===0||i===5?base+.104:detail+projection*cos(a))
  })
  let p=frame(-.691,.017,-.011)
  const band=(h,r,d,c,f)=>{
    const q=frame(h,r,d)
    for(let i=0;i<5;i++)w.plane(p[i+1],q[i+1],q[i],p[i],c,1,1,f,.19*i)
    p=q
  }
  band(-.623,.047,.016,bronze,39)
  band(.105,.232,.211,bronze,37)
  band(.139,.257,.233,iron,36)
  band(.225,.232,.212,black,24)
  band(.748,.041,.048,bronze,45)
  band(.837,.016,.004,slate,40)
  const center=w.point(0,y+.028,detail+.327)
  ctx.glow(...center,0xffae59,2.786,.383,'sconce')
}

function strut(w,left,depth,rise,width) {
  const p=w.point(left-width*.5,7.214,.227),q=w.point(left+width*.5,7.214,.227)
  const r=w.point(left+width*.5,7.214+rise,depth),s=w.point(left-width*.5,7.214+rise,depth)
  const a=w.point(left-width*.5,7.214+rise,.179),b=w.point(left+width*.5,7.214+rise,.179)
  w.plane(q,r,s,p,iron,3,1,28)
  w.plane(p,s,a,w.point(left-width*.5,7.214,.179),slate)
  w.plane(q,w.point(left+width*.5,7.214,.179),b,r,shade)
}

// Span of the awning in plan. The corner is a fan of narrow sheets,
// with a box beam at the edge and one fascia that returns to the wall.
function cove(w,width,depth,radius,bays,accent) {
  const half=width/2,shoulder=half-radius
  const lo=7.686,edge=8.057,top=8.343
  const points=[[-half,.013],[-half,depth-radius]]
  for(let i=1;i<=4;i++){
    const q=i*.25*HALF
    points.push([-shoulder-radius*cos(q),depth-radius+radius*sin(q)])
  }
  for(let i=4;i>=0;i--){
    const q=i*.25*HALF
    points.push([shoulder+radius*cos(q),depth-radius+radius*sin(q)])
  }
  points.push([half,.013])
  const course=(y,scale=0)=>points.map(([x,z])=>w.point(x+Math.sign(x)*scale,y,z+scale))
  const foot=course(lo),belt=course(edge),rim=course(edge+.081,.077),lip=course(top,.077)
  for(let j=0;j+1<points.length;j++){
    const k=j+1
    const face=j===5
    const beam=face?Math.round(shoulder*2/.54):2
    w.plane(foot[k],belt[k],belt[j],foot[j],iron,beam,1,29,.174*j)
    w.plane(belt[k],rim[k],rim[j],belt[j],shade)
    w.plane(rim[k],lip[k],lip[j],rim[j],accent?ruby:slate,beam,1,40,j*.713)
  }
  for(let j=1;j<=5;j++) {
    const k=points.length-j-1
    w.plane(foot[j-1],foot[k+1],foot[k],foot[j],shade,1,1,24)
    w.plane(lip[j],lip[k],lip[k+1],lip[j-1],slate,1,1,22)
  }
  // Coffering over the door, viewed from directly beneath the balcony.
  const a=w.point(-shoulder,lo-.011,.213),b=w.point(shoulder,lo-.011,.213)
  const c=w.point(shoulder,lo-.011,depth-.193),d=w.point(-shoulder,lo-.011,depth-.193)
  w.plane(a,b,c,d,iron,1,bays,accent?42:41)
  for(const sign of [-1,1]){
    const x=sign*(shoulder-.341)
    strut(w,x,depth-.361,lo-7.18,.329)
    w.pier(x,7.116,.354,.661,.594,iron,28,4,.091,true)
  }
}

// Continuous scrolls of wrought iron. The silhouette is open all the way
// to the room beyond. Narrow bars turn back around both ends of the loggia.
function ironwork(w,span,projection,count,leaf) {
  const z=projection-.101,base=8.337,rise=.956
  const gap=span/count
  const x0=-span*.5
  const nail=.055
  for(let i=0;i<=count;i++){
    const x=x0+i*gap
    w.pier(x,base,z,i%2?.051:.088,rise,black,24,1,z-nail)
    if(i===count)continue
    const center=x+gap*.5
    const path=(u,v)=>[center+gap*u,base+v]
    // Mitre the bends of a single ribbon. The same pair of vertices ends
    // one segment and starts its neighbour, even at the diamond's point.
    const points=[]
    if(leaf){
      const sign=i%2?-1:1
      points.push(path(-.5*sign,.046))
      for(let j=0;j<=9;j++){
        const angle=(j/9)*5.249-.98
        const radius=.381-.023*j
        points.push(path(sign*radius*cos(angle),.553+radius*sin(angle)))
      }
    }else{
      points.push(path(0,.046),path(.324,.417),path(0,.868),path(-.324,.417))
    }
    const n=points.length
    const normals=points.map(([a,b],j)=>{
      const [c,d]=points[(j+1)%n],dx=c-a,dy=d-b
      const length=Math.hypot(dx,dy)
      return [dy/length,-dx/length]
    })
    const pairs=points.map(([u,v],j)=>{
      const [a,b]=normals[leaf&&j===0?0:(j+n-1)%n]
      const [c,d]=normals[leaf&&j===n-1?n-2:j]
      const scale=.017/Math.max(.36,1+a*c+b*d)
      const dx=(a+c)*scale,dy=(b+d)*scale
      return [w.point(u+dx,v+dy,z-.014),w.point(u-dx,v-dy,z-.014)]
    })
    for(let j=0;j<(leaf?n-1:n);j++){
      const [a,b]=pairs[j],[c,d]=pairs[(j+1)%n]
      w.plane(a,c,d,b,black,1,1,24)
    }
  }
  w.pier(0,base+rise-.077,z+.033,span+.167,.123,ink,40,3,z-.143,true)
  w.pier(0,base+.048,z+.019,span+.107,.074,black,24,3,z-.087,true)
  for(const sign of [-1,1]) {
    const x=sign*.5*span
    w.pier(x,base+rise-.068,z,.129,.104,shade,22,1,.081,true)
    w.pier(x,base+.049,z,.078,.072,black,24,1,.094,true)
    for(let j=1;j<=3;j++)w.pier(x,base,(z-.11)*j/4+.12,.071,rise,ink,24,1,(z-.11)*j/4+.059)
  }
}

// A projecting winged medallion over the centre. The brass lining is
// typically in shadow and picks up only the last light on the feather tips.
function wing(w,depth,kind) {
  const y=7.881
  const plate=(span,h,z,material,role)=>w.pier(0,y-h*.5,z,span,h,material,role,1,depth-.061,true)
  for(let i=0;i<3;i++){
    const span=4.44-.721*i
    w.pier(0,y+.239-.196*i,depth+.047+i*.013,span,.081,bronze,40,3,depth-.046,true)
  }
  plate(1.331,.792,depth+.109,iron,39)
  plate(1.086,1.074,depth+.157,nickel,kind)
}

// Selected addresses on the three crossing avenues and at the turn into
// each of the quieter residential streets. Types denote ironwork, central
// arcade and the two company medallions. Keep tram and hotel spans clear.
const addresses=new Map([
  ['-3,0,0',1],['-2,0,0',3],['-1,0,0',4],['1,0,0',2],['2,0,0',3],['3,0,0',1],
  ['-3,1,2',2],['-1,1,2',1],['0,1,2',4],['1,1,2',3],['3,1,2',4],
  ['0,0,3',1],['0,0,1',2],['-1,-1,1',1],['0,-1,3',4],['0,1,3',2],['-1,2,1',3],
  ['0,-2,1',1],['0,-3,1',3],['0,2,1',1],['1,2,3',4],['1,3,3',2],['1,-2,3',2],
  ['-3,-1,0',3],['-2,-2,0',2],['1,-1,0',1],['2,-1,0',4],['3,-1,0',2],
  ['0,2,2',4],['-2,2,2',3],['2,2,2',1],['3,2,2',2],
])

export function dressCove(w,data,side,pos,arch) {
  const {i,j,top}=data
  const mark=addresses.get(i+','+j+','+side)
  // A few of the upper galleries overlook quiet corners away from the
  // theatre district. They do not stand shoulder to shoulder.
  const local=(Math.imul(i+51,9157)^Math.imul(j+14,37931)^Math.imul(107+side,4813))>>>0
  const kind=mark||(local%11===0?1+local%3:0)
  if(!kind||top<12.71)return
  const accent=kind===2||kind===4
  const match=arch===0||arch===2||arch===4
  const deck=(kind===1||kind===2)&&match
  const width=pos!==null?9.416:kind===3?12.286:kind===4?10.073:11.514
  const depth=kind===1?1.723:kind===2?2.069:2.316
  const bays=Math.max(5,Math.round(width/1.618))
  cove(w,width,depth,1.168,bays,accent)
  if(deck)ironwork(w,width-2.421,depth,bays*2,accent)
  if(kind>=3)wing(w,depth+.09,kind===3?43:44)
}
