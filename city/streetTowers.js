import { rectangle, tint } from './draft.js'
import { Wall } from './masonry.js'
import { serviceRoof } from './roofs.js'

// Street sections, surveyed from the pavement. The first cornice has to
// carry each existing shop/gallery and all of its signs, tanks and stairs.
// The bearings turn the long faces toward the view along an avenue.
const sections = new Map([
  // shape, quarter-turns, top of the public frontage, highest occupied floor
  ['-3,-3', [cleft,   0,16.44,94]],
  ['-3,-2', [prow,    1,14.11,121]],
  ['-3,-1', [solarium,2,12.58,23.82]],
  ['-3,0',  [arc,     0,12.86,34.93]],
  ['-3,1',  [mill,    2,27.373,71,2]],
  ['-2,-1', [mill,    1,28.395,95,0]],
  ['-2,1',  [wireless,0,18.919,48.996]],
  ['-2,2',  [prow,    2,23.42,91]],
  ['-3,2',  [cleft,   1,17.79,122]],
  ['-1,3',  [solarium,1,13.47,24.41]],
  ['0,3',   [mill,    3,32.425,163,0]],
  ['1,3',   [arc,     2,15.44,41.17]],
  ['2,3',   [prow,    3,12.77,142]],
  ['3,3',   [cleft,   2,13.86,115]],
  ['2,2',   [arc,     3,18.979,37.21]],
  ['2,-2',  [solarium,0,14.47,31.55]],
  ['2,-3',  [mill,    1,17.84,109,2]],
  ['0,2',   [prow,    3,33.018,94]],
  // Outer corners form a second, discontinuous silhouette across the road.
  ['-4,2',  [arc,     1,15.74,53.86]],
  ['-4,3',  [prow,    2,19.22,138]],
  ['-3,4',  [cleft,   3,16.13,86]],
  ['-2,4',  [prow,    2,14.29,111]],
  ['0,4',   [cleft,   0,21.8,165]],
  ['2,4',   [cleft,   1,14.62,131]],
  ['3,4',   [arc,     2,16.19,51.79]],
  ['-2,-4', [prow,    0,16.7,89]],
  ['-4,-4', [cleft,   2,18.32,119]],
  ['2,-4',  [arc,     0,13.43,51.8]],
])

const ink=0x060d1b, seam=0x090f1c, stone=0x101b31, brick=0x1a1b31
const ledge=0x223357, rim=0x35496a, zinc=0x31405c, copper=0x906045
const ribbon=tint(0xffa957,.492), gold=tint(0xffc876,1.77)
const directions=[-1,1]
const offset=(ring,x,z)=>ring.map(([u,v])=>[u+x,v+z])
const slab=(x,z,w,d,cut=.31)=>offset(rectangle(w,d,cut),x,z)
const scaled=(ring,x,z,s,t=s)=>ring.map(([u,v])=>[x+(u-x)*s,z+(v-z)*t])

// Each convex ring has its own run of stone over the facade. Move the
// intersections of neighbouring offset edges instead of inflating about
// the building's centre, so the moulding stays even at an acute corner.
function edge(a,b) {
  const x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z)
  return [z/length,-x/length]
}
function outset(ring,distance) {
  const n=ring.length
  return ring.map(([x,z],i)=>{
    const [u,v]=edge(ring[(n+i-1)%n],ring[i])
    const [w,l]=edge(ring[i],ring[(i+1)%n])
    const d=distance/(1+u*w+v*l)
    return [x+(u+w)*d,z+(v+l)*d]
  })
}

class Block {
  constructor(ctx,b,roofs,i,j,seed,turn) {
    this.ctx=ctx
    this.b=b
    this.roofs=roofs
    this.x=i*48
    this.z=j*48
    this.seed=seed
    this.co=[1,0,-1,0][turn]
    this.si=[0,1,0,-1][turn]
    this.near=Math.max(Math.abs(i),Math.abs(j))<4
  }
  world(x,z) { return [this.x+x*this.co+z*this.si,this.z+z*this.co-x*this.si] }

  // Centring each setback separately keeps both the camera collision and
  // the balloon's airspace audit tight around asymmetric wings.
  layer(ring,y,top,role,paint=stone,bay=2.12,story=3.53,body=false) {
    const path=ring.map(([x,z])=>this.world(x,z))
    let l=Infinity,r=-Infinity,a=Infinity,b=-Infinity
    for(const [x,z] of path){
      if(x<l)l=x
      if(x>r)r=x
      if(z<a)a=z
      if(z>b)b=z
    }
    const x=(l+r)*.5,z=(a+b)*.5
    const salt=this.seed+Math.abs(.317*x+.11*z+.637*y)
    this.b.band(x,y,z,offset(path,-x,-z),top-y,paint,role,salt,bay,story)
    if(body)this.b.nav.tower(x,y,z,r-l,top-y,b-a,0)
  }
  face(path,k,y) {
    const [a,b]=this.world(...path[k]),[c,d]=this.world(...path[(k+1)%path.length])
    const angle=Math.atan2(d-b,a-c),width=Math.hypot(a-c,d-b)
    const shade=.761+.293*Math.sin(angle)-.167*Math.cos(angle)
    return [new Wall(this.b,(a+c)*.5,(b+d)*.5,y,0,angle,shade,this.seed+3.47*k),width]
  }
  mass(path,y,high,role,paint=stone,bay=2.12,story=3.53) {
    this.layer(path,y,high,role,paint,bay,story,true)
  }
  // The underside of the overhang faces the pavement. Both the small
  // shadow below it and the outer lip are real surfaces.
  lip(path,y,depth=.293,height=.412,role=21) {
    const ledgeLoop=outset(path,depth)
    const a=y-.012,b=a-height
    this.layer(ledgeLoop,b,a,role,ledge,.596)
    for(let i=0;i<path.length;i++){
      const k=(i+1)%path.length
      const [wall]=this.face(path,i,b)
      wall.plane(wallPoint(this,path[i],b),wallPoint(this,ledgeLoop[i],b),
        wallPoint(this,ledgeLoop[k],b),wallPoint(this,path[k],b),ink,1,1,24)
    }
  }
  // Readable vertical planes of shadow at a distance. Only a few window
  // groups carry a full loop of fittings, leaving quiet flanks in between.
  reeds(path,k,y,high,bay,interval=2,width=.414,reach=.46) {
    const [wall,length]=this.face(path,k,y)
    const count=Math.max(1,Math.round(length/bay))
    for(let j=0;j<=count;j++){
      const end=j===0||j===count
      if(!end&&(j%interval||!this.near))continue
      const x=length*(j/count-.5)+(end?Math.sign(count*.5-j)*width*.524:0)
      const thick=width*(end?1:.695),h=high-y
      wall.pier(x,.023,reach,thick,h-.072,ink,20,3,-.027,true)
      if(end||h>29){
        wall.pier(x,.203,reach+.103,thick*.367,h-.563,zinc,22,1,reach-.03,true)
      }
    }
  }
  ledges(path,y,h,warm=false){
    this.lip(path,y,.257,.549)
    this.layer(outset(path,.123),y,y+h,9,ink,.529,h)
    this.layer(outset(path,.266),y+h,y+h+.191,warm?11:22,warm?ribbon:rim,.654)
    this.layer(outset(path,.298),y+h+.191,y+h+.395,21,ledge,.673)
    return y+h+.395
  }
}
function wallPoint(p,point,y) {
  const [x,z]=p.world(...point)
  return [x,y,z]
}

// A long triangular front with clipped prow, a narrow bright nose and a
// darker stair rising from the broad end. From the street the two rake
// angles reveal different ranks of windows as one crosses the corner.
function prow(p,base,high) {
  const shape=[[-10.84,-11.63],[10.45,-11.63],[11.71,-10.24],
    [-3.613,10.97],[-7.988,12.141],[-10.482,11.394],[-11.758,9.79],[-11.758,-10.07]]
  const foyer=base+Math.min(12.33,(high-base)*.194)
  const upper=base+.713*(high-base),shoulder=base+.819*(high-base)
  const returnWall=scaled(shape,-5.18,-1.11,.917,.929)
  const nose=scaled(shape,-6.83,-5.27,.791,.871)
  const wing=slab(-5.087,-5.629,10.34,9.636,1.027)
  const style=p.si?4:6
  p.mass(shape,base,foyer,3,stone,2.967,4.76)
  p.reeds(shape,2,base,foyer,2.967,1,.52,.471)
  p.reeds(shape,6,base,foyer,2.967,2,.614,.551)
  p.ledges(shape,foyer,.57)
  p.mass(returnWall,foyer+.965,upper,style,ink,2.185,3.56)
  for(const k of [0,2,6])p.reeds(returnWall,k,foyer+.965,upper,2.185,3,.473,.396)
  p.lip(returnWall,upper,.334)
  p.mass(nose,upper,shoulder,48,stone,1.927,5.341)
  p.lip(nose,shoulder,.218)
  // A thin strip of glass punctuates the long tapered edge.
  const [wall,width]=p.face(returnWall,3,foyer+.965)
  const dy=upper-foyer-.965
  wall.pier(0,.113,.228,width+.027,dy-.584,ink,20,5,-.227,true)
  wall.wall(0,.154,.238,width*.632,dy-.637,stone,2,Math.round(dy/4.983),48,1.55)
  for(const sign of directions) {
    const x=sign*width*.436
    wall.pier(x,-1.114,.743,.423,dy+3.087,ledge,20,3,-.096,true)
    wall.pier(x,dy+.293,.781,.207,1.338,copper,23,1,.706,true)
  }
  // Corner block from the first setback up to the two high crown rooms.
  p.mass(wing,foyer+.679,high,1,stone,1.744,3.48)
  for(const k of [0,6])p.reeds(wing,k,foyer+.679,high,1.744,2,.459,.498)
  let y=p.ledges(wing,high,.891)
  const attic=slab(-5.66,-6.11,8.076,7.941,.579)
  p.mass(attic,y,y+3.872,49,ink,1.836,3.872)
  p.lip(attic,y+3.872,.174,.351)
  const drum=slab(-6.425,-5.411,5.996,5.206,.407)
  p.layer(drum,y+3.872,y+7.96,26,stone,.594)
  p.layer(outset(drum,.091),y+7.96,y+8.185,22,rim)
  p.layer(slab(-7,-5.31,4.026,3.691),y+8.185,y+9.321,10,ledge)
  for(let i=-1;i<=1;i++){
    const blade=slab(-7.137+i*.963,-5.369,.443,3.349,0)
    const e=y+11.8-1.013*Math.abs(i)
    p.layer(blade,y+9.321,e,22,ink)
    p.layer(blade,e,e+.411,11,gold)
  }
}

// The transmitter across the avenue from the Herald retains its rooftop
// aerial, the billboard on its north wall and the small service cistern.
// Its broadcasting rooms step away from the deep diagonal on Star Avenue.
function wireless(p,base,high) {
  const roof=31.854
  const office=[[-11.846,-9.666],[-10.294,-11.204],[3.941,-11.204],
    [11.417,-3.72],[11.417,10.095],[10.257,11.421],[-10.274,11.421],[-11.846,9.61]]
  p.mass(office,base,roof,2,stone,1.837,3.28)
  p.lip(office,roof,.24)
  for(const k of [1,3,5])p.reeds(office,k,base,roof,1.837,2,.461,.421)
  const [wall,width]=p.face(office,2,base)
  const span=roof-base
  wall.pier(0,.03,.391,width+.092,span+.773,ink,20,17,-.078,true)
  wall.wall(0,.443,.41,width-.688,span-1.25,stone,4,2,32)
  wall.pier(0,span-.69,.698,width+.066,1.178,ink,29,14,.382,true)
  for(let i=-2;i<=2;i++){
    const x=i*(width-.688)/4,h=span+1.8-.685*Math.abs(i)
    wall.pier(x,.038,.686,.408,h,ledge,20,3,.376,true)
    wall.pier(x,.238,.784,.123,h,ink,22,1,.591,true)
    wall.pier(x,h-.389,.841,.229,.793,rim,23,1,.507,true)
  }
  const upper=slab(.768,1.218,17.92,15.413,1.116)
  p.mass(upper,roof,high-4.89,4,ink,1.926,3.614)
  p.lip(upper,high-4.89,.292,.496)
  const cap=slab(.251,0,15.918,12.411,1.231)
  p.mass(cap,high-4.89,high,3,stone,2.112,4.89)
  p.lip(cap,high,.313)
  for(const s of directions){
    p.layer(slab(s*7.944,-1.381,1.216,7.261),roof,high-1.861,20,brick,.391)
  }
}

// Two offset wings and a short span over the light court. The slit
// between them is open to the actual sky and the block across the road.
function cleft(p,base,high) {
  const tall=p.co!==0
  const back=base+(high-base)*(tall?.32:.185)
  const left=base+(high-base)*(tall?.764:.523)
  const mid=base+(high-base)*(tall?.516:.347)
  const stub=slab(-.718,-5.745,21.646,10.463,1.024)
  const A=slab(-7.547,1.537,8.867,19.586,.693)
  const B=slab(7.297,-.913,8.989,21.636,.748)
  p.mass(stub,base,back,46,brick,1.787)
  p.lip(stub,back)
  p.mass(A,base,left,tall?0:3,stone,1.809,3.613)
  p.mass(B,base,high,1,stone,1.843,3.694)
  for(const k of [4,6])p.reeds(A,k,base,left,1.809,2,.473,.477)
  for(const k of [0,2,4])p.reeds(B,k,base,high,1.843,2,.641,.52)
  const roof1=p.ledges(A,left,.681)
  const roof2=p.ledges(B,high,.433)
  const hall=slab(-.176,2.629,6.713,5.435,.343)
  const shade=outset(hall,.128)
  p.layer(shade,mid,mid+.547,21,ink,.546)
  // The observer can pass beneath the suspended floor on the avenue.
  const dark=shade.map(pt=>wallPoint(p,pt,mid))
  const under=new Wall(p.b,0,0,0,0,0,.77,p.seed)
  for(let i=1;i<shade.length-2;i+=2)
    under.plane(dark[0],dark[i],dark[i+1],dark[i+2],ink,1,1,24)
  p.mass(hall,mid+.547,mid+5.274,49,stone,1.163,5.1)
  p.lip(hall,mid+5.274,.234,.377)
  const screen=slab(-7.798,-1.84,6.507,11.316,1.14)
  p.mass(screen,roof1,roof1+4.843,48,ink,1.534,5)
  p.lip(screen,roof1+4.843,.284)
  // Narrow folded metal crown beside the dark gap.
  const bank=slab(7.184,-2.142,8.047,15.293,1.28)
  p.mass(bank,roof2,roof2+4.371,46,stone,1.622)
  p.layer(slab(7.157,-3.558,6.974,11.714,.674),roof2+4.371,roof2+6.924,9,ledge,.439)
  for(const s of directions){
    const x=7.16+s*2.211
    const top=roof2+10.371+(s>0?1.717:0)
    const stem=slab(x,-3.558,2.146,10.354,.447)
    p.layer(stem,roof2+6.924,top,27,ink,.641)
    p.layer(stem,top,top+.347,22,zinc,.795)
  }
  if(tall) {
    const pole=slab(9.33,-6.529,.352,.341,0)
    p.layer(pole,roof2+12.435,roof2+20.623,10,rim)
    p.layer(pole,roof2+20.623,roof2+20.918,11,0xff3b2d)
  }
}

// The low arcades use a vaulted roof light, visible across the street
// from above the first cornice. Set the cold steel bars proud of the glass.
function vault(p,x,z,y,r,half) {
  const panel=(lo,hi,a,b,off,paint,form,bays)=>{
    const polar=(width,t)=>{
      const u=z+(r+off)*Math.sin(t)
      return wallPoint(p,[x+width,u],y+(r+off)*Math.cos(t))
    }
    const w=new Wall(p.b,0,0,0,0,0,.72+.26*Math.cos((a+b)/2),p.seed+a)
    w.plane(polar(hi,b),polar(hi,a),polar(lo,a),polar(lo,b),paint,bays,1,form)
  }
  const cells=Math.max(3,Math.round(half*1.438))
  const wash=[.047,.139,.278,.083,.062,.184,.153,.061]
  for(let i=0;i<8;i++){
    const a=(i-4)*Math.PI/8,b=a+Math.PI/8
    panel(-half,half,a,b,0,tint(0xffae6e,wash[i]),11,cells)
    panel(-half,half,a,a+.029,.056,ink,22,1)
    for(let k=0;k<=cells;k++){
      const u=half*(2*k/cells-1)
      const width=k%3?.043:.106
      panel(u-width,u+width,a,b,.063,seam,20,2)
    }
  }
  for(const s of directions) {
    // Draw a radial fan of copper stiles on the two glazed end walls.
    const wall=new Wall(p.b,0,0,0,0,0,.918+s*.071,p.seed)
    const point=(radius,a,h)=>wallPoint(p,[s*(half+h)+x,z+Math.sin(a)*radius],y+Math.cos(a)*radius)
    const segment=(a,b,lo,hi,depth,colour,type)=>{
      const left=s>0?a:b,right=s>0?b:a
      wall.plane(point(lo,left,depth),point(hi,left,depth),
        point(hi,right,depth),point(lo,right,depth),colour,1,1,type)
    }
    const jamb=slab(x+s*half,z,.298,r*2+.518,0)
    p.layer(jamb,y,y+.417,21,rim,.338)
    for(let i=0;i<8;i++){
      const a=(i-4)*Math.PI/8,b=a+Math.PI/8
      segment(a,b,.001,r,0,tint(0xffb170,.077),11)
      segment(a,b,.003,.993,.033,ink,20)
      segment(a,b,.891,1.077,.073,copper,21)
      segment(a,b,r-.191,r+.229,.082,ink,21)
      segment(a,a+.038,.739,r+.014,.113,ledge,22)
    }
  }
}

function solarium(p,base,high) {
  const bay=2.738
  const main=slab(0,-2.272,24.739,18.648,1.51)
  const top=base+5.824
  p.mass(main,base,top,3,brick,bay,5.824)
  p.reeds(main,4,base,top,bay,1,.618,.587)
  p.lip(main,top,.39,.543)
  // Set one pierced arcade back, leaving the second room to meet the
  // corner. Behind it the court is open over the whole street frontage.
  const arch=slab(-7.561,8.198,8.714,8.337,2.228)
  p.mass(arch,base,top+1.943,3,ink,2.142,4.031)
  for(const k of [4,5,6])p.reeds(arch,k,base,top+1.943,2.142,1,.256,.269)
  p.layer(outset(arch,.199),top+1.943,top+2.316,21,rim,.477)
  const plinth=slab(.49,-1.961,19.316,12.666,.73)
  p.layer(plinth,top,top+1.642,9,stone,.611)
  p.lip(plinth,top+1.642,.191,.298)
  vault(p,-1.171,-1.45,top+1.642,4.052,7.417)
  const stair=slab(8.437,-7.412,6.141,8.346,.543)
  p.mass(stair,base,high,6,ink,1.692)
  p.reeds(stair,2,base,high,1.692,2,.271,.367)
  const peak=p.ledges(stair,high,.641)
  for(const t of directions){
    const vent=slab(8.421+t*1.124,-7.881,1.57,4.85,0)
    p.layer(vent,peak,peak+1.37,9,stone,.239)
    p.layer(outset(vent,.049),peak+1.37,peak+1.617,21,ledge)
  }
  const [front,w]=p.face(main,4,top)
  front.pier(.413*w,.037,.146,1.663,.939,ink,20,9,-.52,true)
  front.pier(-.12*w,.037,.146,.571*w,.919,ink,35,13,-.113,true)
  const lip=slab(4.184,10.396,14.87,1.186,.397)
  p.layer(lip,base,base+.612,20,brick,.311)
  p.lip(lip,base+.612,.148,.195)
  for(let i=0;i<=5;i++){
    const q=slab(i*2.827-2.862,10.416,.418,.638,0)
    p.layer(q,base+.612,base+1.727,20,ink,.384)
    p.layer(q,base+1.727,base+2.02,11,ribbon)
  }
}

// Rounded upper corners. The short return bays run normal to each facet,
// with wider horizontal flutes on the straights and a dark cutwater at the
// seam. This makes a different silhouette from the narrow corner shafts.
function bow(x,z,r,depth) {
  const path=[[x-r+.582,z-depth],[x+r-.582,z-depth],[x+r,z-depth+.582]]
  for(let n=0;n<=8;n++){
    const a=n*Math.PI/8
    path.push([x+r*Math.cos(a),z+r*Math.sin(a)])
  }
  path.push([x-r,z-depth+.582])
  return path
}

function arc(p,base,high) {
  const broad=p.co!==0
  const x=broad?-1.58:1.867,z=broad?1.817:2.387
  const n=broad?3:2
  const ring=bow(x,z,broad?10.143:9.297,12.84)
  const storey=broad?3.826:4.236
  for(let k=0;k<n;k++){
    const y=base+storey*k
    const plate=scaled(ring,x,z-.77,1-.081*k)
    p.mass(plate,y,y+storey,k%2?4:5,stone,broad?1.773:1.487,storey)
    const top=y+storey
    p.lip(plate,top,.433,.746)
    // A narrow cornice of aged bronze with ends rebated into the masonry.
    for(let f=3;f<=10;f++){
      const [wall,w]=p.face(plate,f,y)
      wall.wall(0,storey-.371,.445,w+.177,.107,k?copper:rim,1,1,k?11:22)
    }
  }
  const step=base+n*storey,y=step+3.461
  const tier=bow(x-.633,z-.662,6.282,10.143)
  p.mass(tier,step,y,3,ink,1.821,3.31)
  p.lip(tier,y,.191,.341)
  const stair=slab(broad?6.857:-6.874,-5.981,broad?7.142:7.911,12.574,.811)
  p.mass(stair,base,high,broad?48:1,ink,2.126,broad?5.278:3.712)
  const side=broad?2:6
  for(const k of [0,side,4])p.reeds(stair,k,base,high,2.126,1,.512,.517)
  const top=p.ledges(stair,high,.672)
  const pier=broad?6.578:-6.693
  const tank=slab(pier,-7.721,4.21,6.618,1.157)
  p.layer(tank,top,top+3.714,26,stone,.886)
  p.layer(outset(tank,.221),top+3.714,top+4.127,21,zinc,.581)
  p.layer(slab(pier,-7.722,3.171,3.75,1.192),top+4.127,top+5.19,22,ledge)
  const shed=slab(x-1.506,-2.169,6.973,7.226,.327)
  p.layer(shed,y,y+1.771,9,brick,.376)
  p.lip(shed,y+1.771,.137,.293)
  for(let i=-1;i<=1;i++){
    const vent=slab(x-1.506+1.744*i,-2.161,.976,6.472,0)
    p.layer(vent,y+1.771,y+2.424,22,ledge)
  }
}

// Offset office spine with two heavier masonry returns. The smaller of
// the two projects toward the tramway. Their stepped roofs leave the
// service roof, stacks and water tank clustered over the back of the plot.
function mill(p,base,high,kind) {
  const low=base+(high-base)*.21,end=base+(high-base)*.573
  const spine=slab(2.374,-2.983,15.243,16.522,.743)
  const first=slab(.653,.357,23.655,23.029,1.413)
  p.mass(first,base,low,3,brick,2.551,4.21)
  p.lip(first,low,.288)
  p.mass(spine,low,high,2,ink,1.721,3.47)
  for(const k of [0,2,4])p.reeds(spine,k,low,high,1.721,3,.537,.42)
  for(let k=0;k<=2;k++) {
    const x=4.421-k*6.337,z=7.213-.877*k
    const y=end+(high-end)*(.49-.161*k)
    const a=slab(x,z,5.577,7.063,.377)
    p.mass(a,low,y,k===1?48:4,stone,1.654,4.568)
    p.lip(a,y,.109,.326)
    const step=slab(x,z-.42,4.899,5.326,.366)
    p.layer(step,y,y+2.578,26,ink,.671)
    p.layer(step,y+2.578,y+2.92,22,rim,.717)
  }
  const wing=slab(-7.704,-3.624,6.164,13.841,.62)
  p.mass(wing,low,end,46,brick,1.789)
  p.reeds(wing,6,low,end,1.789,2,.43,.477)
  const tower=p.ledges(wing,end,.415)
  p.layer(slab(-7.42,-3.681,4.721,9.867,.862),tower,tower+3.714,9,ink,.512)
  p.lip(spine,high,.287,.47)
  const [x,z]=p.world(2.374,-2.983)
  serviceRoof(p.ctx,p.b,p.roofs,x,high,z,p.si?16.522:15.243,p.si?15.243:16.522,p.seed,kind)
}

export function streetTower(ctx,b,roofs,i,j,seed,form,frontage) {
  const instruction=sections.get(i+','+j)
  if(!instruction)return false
  const [draw,turn,base,high,kind]=instruction
  const p=new Block(ctx,b,roofs,i,j,seed,turn)
  // Use the ordinary shop, sign blade, public sills and sidewalk piers.
  // Service landings are multiples of the surveyed floor-to-floor spacing.
  const frieze=Math.max(Math.abs(i),Math.abs(j))<=2
  frontage(base-8.49,form,.94,0,frieze)
  if(!frieze)p.lip(slab(0,0,26,26,.94),base,.195,.417)
  draw(p,base,high,kind)
  return true
}
