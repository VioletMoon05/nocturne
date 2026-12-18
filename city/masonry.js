import { rectangle, tint, cos, sin, HALF, BLUE } from './draft.js'

// Facade mouldings have returns and soffits. Their projecting planes catch
// the edge of the winter sky even to a visitor standing directly beneath.
const slate=0x18213b, graphite=0x080f1e, basalt=0x11182d, iron=0x0d172e
const edge=0x29365a, crest=0x343d61, shadow=0x040916, dusk=0x232c46
const cold=0x132141, ledge=0x1d2a44

function quad(b,a,c,d,e,color,columns,stories,role,seed) {
  const m=b.positions.length/3
  const t=typeof color==='number'?tint(color,1):color
  b.vertex(a[0],a[1],a[2],0,0,t,columns,stories,role,seed)
  b.vertex(c[0],c[1],c[2],0,1,t,columns,stories,role,seed)
  b.vertex(d[0],d[1],d[2],1,1,t,columns,stories,role,seed)
  b.vertex(e[0],e[1],e[2],1,0,t,columns,stories,role,seed)
  b.index.push(m,m+1,m+2,m,m+2,m+3)
}

function ring(b,x,z,lo,hi,w,d,cut,foot,brow,tone,form,seed,spacing,angle=0) {
  const u=cos(angle),v=sin(angle)
  const lift=x===0&&z===0&&angle===0&&cut>0&&w>25
  const rim=(y,over)=>{
    const corners=rectangle(w+over*2,d+over*2,cut+over*.45)
    // Return the hotel cornice into the fixed uprights, clear of the
    // glass car. The plain wall behind the well continues uninterrupted.
    if(lift){
      const side=2.092,front=d*.5+over,back=d*.5-.064
      corners.splice(5,0,[side,front],[side,back],[-side,back],[-side,front])
    }
    return corners.map(([a,r])=>[x+u*a+v*r,y,z+u*r-v*a])
  }
  const low=rim(lo,foot),high=rim(hi,brow)
  for(let k=0;k<low.length;k++) {
    const n=(k+1)%low.length
    const X=low[n][0]-low[k][0],Z=low[n][2]-low[k][2]
    const l=Math.hypot(X,Z),exposure=.793+.278*Z/l+.161*X/l
    quad(b,low[k],high[k],high[n],low[n],tint(tone,exposure),Math.max(1,Math.round(l/spacing)),1,form,seed+k)
  }
}

// A horizontal profile tied to the actual change in plane. The deep cut
// under the projecting course is visible from the pavement and the lift.
export function frieze(b,x,z,y,w,d,cut,seed,style=0,k=1,angle=0) {
  const skin=style===0?slate:style===1?iron:basalt
  const last={foot:-.021,height:y-k*.718}
  const ledgeTo=(v,u,h,c=skin,step=.346)=>{
    const hi=y+v*k,brow=u*k
    ring(b,x,z,last.height,hi,w,d,cut,last.foot,brow,c,h,seed,step,angle)
    last.height=hi
    last.foot=brow
  }
  ledgeTo(-.563,.171,24,graphite)
  ledgeTo(-.427,.19,21,dusk)
  ledgeTo(-.337,.318,24,shadow)
  if(style===0) {
    ledgeTo(-.152,.324,21,slate)
    ledgeTo(-.117,.387,22,edge)
  }
  ledgeTo(-.023,.373,21,ledge)
  ledgeTo(.009,-.037,22,crest)
}

export class Wall {
  constructor(b,x,z,y,u,angle,shade,seed) {
    this.b=b;this.x=x;this.z=z;this.y=y;this.u=u
    this.sin=sin(angle);this.cos=cos(angle)
    this.key=shade;this.seed=seed
  }
  point(x,y,z) {
    return [this.x+x*this.cos+(this.u+z)*this.sin,this.y+y,this.z+(this.u+z)*this.cos-x*this.sin]
  }
  plane(a,c,d,e,paint,columns=1,stories=1,role=22,salt=0) {
    quad(this.b,a,c,d,e,tint(paint,this.key),columns,stories,role,this.seed+salt)
  }
  wall(x,y,z,W,H,tone,n,m,role,salt) {
    const a=x-.5*W,d=x+.5*W
    this.plane(this.point(d,y,z),this.point(d,y+H,z),this.point(a,y+H,z),
      this.point(a,y,z),tone,n,m,role,salt)
  }
  // One jamb may be part of a wider pilaster. Keep the recessed half of
  // the block unmeshed, except where a shadowed soffit can actually be seen.
  pier(x,y,depth,width,height,color,role=20,flutes=3,start=-.014,cap=false) {
    if(height<=.009||width<=.009||depth-start<.003)return
    const lo=x-.5*width,hi=x+.5*width,h=y+height
    const a=this.point(lo,y,depth),b=this.point(lo,h,depth)
    const c=this.point(hi,h,depth),d=this.point(hi,y,depth)
    const e=this.point(lo,y,start),f=this.point(lo,h,start)
    const g=this.point(hi,h,start),j=this.point(hi,y,start)
    this.plane(d,c,b,a,color,flutes,1,role,x*.619)
    this.plane(a,b,f,e,basalt)
    this.plane(j,g,c,d,graphite)
    if(cap){
      this.plane(b,c,g,f,edge)
      this.plane(e,j,d,a,shadow)
    }
  }
  rib(x,y,w,h,depth,profile) {
    const tone=profile===2?slate:profile===1?basalt:iron
    // A moulded pier has an overhanging head and foot. Only a plain
    // shaft needs its own top and soffit at those elevations.
    this.pier(x,y,depth,w,h,tone,20,2+profile,-.026,profile<1)
    if(profile<1)return
    const a=Math.min(.419,h*.094)
    const overhang=profile>1?.081:.041
    this.pier(x,y,a*.17+depth,w+.081,a,ledge,21,3,-.046,true)
    this.pier(x,y+h-a,overhang+depth,w+.137,a,slate,21,5,-.037,true)
    if(profile>1){
      this.pier(x,y+a,depth+.052,w*.347,h-2*a,edge,22,1,depth-.018)
      this.pier(x,y+h-a*2.94,depth+.061,w*.672,a*1.93,cold,20,3,depth+.014,true)
    }
  }
}

// The two entrance arches face south. Between each pair of dark jambs the
// rooms recede in two half-steps, then return to the tall vertical flutes.
function opal(wall,y,H,B,role) {
  const lower=y<10
  wall.wall(0,0,0,2*B,H,graphite,1,1,24,2)
  const surface=(x,a,b,z,width,n,m,form,color=iron)=>{
    wall.wall(x,a,z,width,b-a,color,n,m,form,x*5.817)
  }
  for(const side of [-1,1]){
    const x=side*5.49
    const left=2.72*side,right=8.285*side
    const flank=(B+8.285)*.5*side
    if(lower){
      surface(flank,0,3.159,.019,B-8.293,1,1,3)
      surface(x,3.013,7.337,.041,5.476,3,1,3,slate)
      surface(x,7.328,H,.041,5.476,3,2,4,basalt)
      surface(flank,3.148,H,.019,B-8.293,2,3,2)
      wall.pier(x,3.017,.294,5.571,.243,edge,21,15,-.031,true)
      wall.pier(x,7.201,.208,5.561,.191,cold,21,14,-.031,true)
      wall.pier(flank,3.029,.251,B-8.321,.247,slate,21,11,-.031,true)
      for(const u of [-.916,.916])wall.rib(x+u,3.214,.191,9.689,.159,0)
      for(const a of [left,right])wall.rib(a,3.013,.687,H-2.596,.434,2)
    } else if(role<7.5) {
      const m=Math.max(1,Math.round(H/3.362))
      surface(x,0,H,.023,5.569,3,m,1,iron)
      surface(flank,0,H,.039,B-8.285,2,m,4,basalt)
      for(const u of [-.928,.928])wall.rib(x+u,0,.194,H,.184,0)
      for(const a of [left,right])wall.rib(a,0,.578,H+.092,.421,2)
    } else {
      surface(x,0,H,.031,5.612,6,1,9,basalt)
      surface(flank,0,H,.042,B-8.279,4,1,9,iron)
      for(const a of [left,right])wall.rib(a,0,.581,H,.437,1)
    }
    wall.rib(side*(B-.17),0,.34,H,.269,1)
  }
}

function panelled(wall,y,h,w,n,unit,quality,order,foot,code) {
  const half=w/2
  const rich=quality===2
  const depth=foot?.329:rich?.298:.212
  const regular=code%3===0
  const ends=foot?.472:.381
  // A continuous corner is visible in long views, where a single room
  // would be subpixel. Shorter piers only appear in the foreground blocks.
  for(const sign of [-1,1]) {
    const center=sign*(half-.43*ends)
    wall.rib(center,0,ends,h+(foot?.19:.23),depth,rich?1:0)
  }
  if(quality<1&&!foot||w<6.5||n<3)return
  for(let j=1;j<n;j++) {
    const e=Math.min(j,n-j)
    const center=j*unit-half
    const spine=Math.abs(center)<.0001
    const lit=e===1&&n>6
    const wing=e===2&&n>=7
    if(!rich&&!wing&&!(spine&&regular))continue
    if(rich&&order!==0&&!wing&&!spine&&j%2===0)continue
    const broad=regular?wing:spine||lit
    const high=broad?(foot?.511:.327):0
    if(!quality&&!wing)continue
    const width=broad?Math.min(.643,.379*unit):Math.min(.317,.189*unit)
    const depth2=depth*(broad?1.227:.661)
    wall.rib(center,.031,width,h-.19+high,depth2,rich&&broad?1:0)
    if(quality&&broad&&h>10.34) {
      const foot=Math.min(2.27,h*.121)
      const cap=Math.min(1.572,h*.091)
      wall.pier(center,h-cap,depth2*.99+.094,width*.618,cap,edge,20,2,depth2-.02,true)
      wall.pier(center,.19,depth2+.115,width*.877,foot,slate,20,3,depth2-.037,true)
    }
  }
}


// A stepped spandrel connects pairs of the lower jambs into one vertical
// figure. It is attached to a grid division rather than an arbitrary span,
// so every underlying suite keeps its pair of narrow windows.
function counterfort(w,width,count,height,order,grade) {
  if(height<5.228||count<6)return
  const bay=width/count
  const bars=order===0?1:order===3?2:order===2?3:order===5?1:2
  const rib=Math.min(.91,bay*(order===1?.437:.347))
  const depth=order===4?.782:.631
  const small=grade<1
  for(const sign of [-1,1]) {
    const x=sign*(width*.5-bars*bay)
    if(x===0&&sign===1)continue
    const rise=Math.min(height-.51,2.199+.147*height)
    w.pier(x,.0,depth,rib,height-.213,iron,28,5,-.071,true)
    if(small)continue
    w.pier(x,-.031,depth+.217,rib*.697,rise+.31,slate,28,3,depth-.031,true)
    w.pier(x,rise-.172,depth+.234,rib*.419,.622,cold,30,1,depth-.144,true)
    if(order===4||order===1){
      w.pier(x,.021,depth+.33,rib*.178,rise-.42,cold,36,1,depth+.138,true)
      w.pier(x,height-1.753,depth+.14,rib*.69,1.486,slate,30,1,depth-.04,true)
    }
  }
}

export function dressTier(b,{x,z,y,h,w,d,cut,role,angle,seed,bay,grade,hotel}) {
  if(h<2.78||role>8&&!hotel)return
  const base=y<10
  const air=base?.542:.511
  const r=Math.abs(cos(angle)),s=Math.abs(sin(angle))
  b.nav.air(x,y,z,r*w+s*d+2*air,h+.483,r*d+s*w+2*air)
  const family=Math.floor(seed*.643)%5
  for(let side=0;side<4;side++){
    const theta=angle+side*HALF
    const span=(side%2?d:w)-2*cut
    const depth=side%2?w:d
    const key=.817+.258*sin(theta)-.131*cos(theta)
    const wall=new Wall(b,x,z,y,depth/2,theta,key,seed+side*1.712)
    if(hotel&&side===0){
      opal(wall,y,h,span*.5,role)
      continue
    }
    if(base&&b.podium&&b.podium.top>=10.32) {
      const dy=Math.min(h,b.podium.top-y+.027)
      wall.y+=dy
      if(h-dy>4.38) {
        const columns=Math.max(1,Math.round(span/bay))
        panelled(wall,y+dy,h-dy,span,columns,span/columns,grade,family,false,family+side%2)
        if(grade>0||side%2===family%2)counterfort(wall,span,columns,h-dy,b.podium.scheme,grade)
      }
      continue
    }
    const n=Math.max(1,Math.round(span/bay))
    if(span>2&&h>6.45&&role<=7&&grade+Number(base)>0)
      panelled(wall,y,h,span,n,span/n,grade,family,base,family+side%2)
    if(grade===2&&base){
      const m=Math.max(1,Math.round(h/3.49))
      for(let j=1;j<m;j++){
        if(family!==1&&j>1&&j<m-1)continue
        const a=h*j/m
        wall.pier(0,a-.191,.087,span,.192,slate,21,Math.max(1,Math.round(span/.571)),-.014,true)
      }
    }
  }
}
