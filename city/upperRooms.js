import { HALF } from './draft.js'
import { Wall } from './masonry.js'

// The first few blocks are visible from both kerb and sky. Canted windows
// turn the corner with the stone. A corbel and its soffit close each bay
// underneath, and zinc weathering caps the masonry above the skyline.
const ink=0x060e1d, schist=0x101a32, indigo=0x18243e, ash=0x293a5d
const lead=0x394663, shadow=0x040818, bronze=0x66442f, bronzeEdge=0x96704a
const pair=[-1,1]
const course=21, arris=22

function facade(b,i,j,face,setback){
  const angle=face*HALF,key=.847+.237*Math.sin(angle)-.119*Math.cos(angle)
  const seed=86.771+13.833*i+4.269*j+face*2.39
  return new Wall(b,i*48,j*48,0,setback,angle,key,seed)
}

function reserve(wall,...bounds) {
  wall.b.nav.air(...bounds)
}

function clearance(wall,x,y,width,height,depth){
  const [u,_,v]=wall.point(x,y,depth*.5),right=Math.abs(wall.cos)>.5
  reserve(wall,u,y,v,right?width:depth,height,right?depth:width)
}

// A pentagonal window bay viewed from its own street, left hand return
// through right hand return. The sloped sill can carry a narrower foot.
function fold(w,x,y,top,width,reveal,bevel,face,glass,cols,rows,returnGlass=0,foot=1) {
  const h=width*.5, wing=h-bevel, front=reveal, back=-.053
  const outline=(Y,k)=>{
    const a=h*(.719+.281*k),r=wing*(.719+.281*k)
    const heel=front*k*.263,rim=front*k
    return [[-a,back],[-a,heel],[-r,rim],[r,rim],[a,heel],[a,back]].map(([p,q])=>w.point(x+p,Y,q))
  }
  const low=outline(y,foot),high=outline(top,1)
  for(let j=0;j<5;j++) {
    const main=j===2,corner=j===1||j===3
    const glazing=main?glass:corner&&returnGlass?returnGlass:arris
    const tone=main?face:j===1?indigo:j===3?schist:ink
    w.plane(low[j+1],high[j+1],high[j],low[j],tone,main?cols:1,
      main||corner&&returnGlass?rows:1,glazing,2.771+x+.318*y+j)
  }
  w.plane(low[0],low[5],low[4],low[1],shadow,2,1,24)
  w.plane(low[1],low[4],low[3],low[2],shadow,3,1,24)
  w.plane(high[1],high[4],high[5],high[0],ash,2,1,12)
  w.plane(high[2],high[3],high[4],high[1],lead,3,1,12)
}

function bay(w,x,base,top,width,depth,bevel,cols,rows,face,returns,rail=0) {
  const reveal=width-2*bevel,first=base+1.167,last=top-.714
  const courseAt=(y,t,k,colour,role,foot=1)=>
    fold(w,x,y,t,width*k,depth*k,bevel*k,colour,role,Math.ceil(width*1.2),1,0,foot)
  courseAt(base,first-.267,.995,ink,20,.112)
  courseAt(first-.267,first,1.069,indigo,course)
  fold(w,x,first,last,width,depth,bevel,schist,face,cols,rows,returns)
  courseAt(last,last+.416,1.022,schist,20)
  courseAt(last+.416,top,1.092,ash,course)
  for(const side of pair){
    const u=x+side*(reveal*.5-.052)
    w.pier(u,first-.091,depth+.137,.293,last-first+.209,ink,20,3,depth-.291,true)
    w.pier(u-side*.091,first+.18,depth+.158,.038,last-first-.439,bronzeEdge,arris,1,depth+.101)
  }
  if(rail)for(let i=rail;i<rows;i+=rail) {
    const Y=first+(last-first)*i/rows
    w.pier(x,Y-.23,depth+.128,reveal-.211,.317,ink,20,cols*4,depth-.019,true)
    w.pier(x,Y+.087,depth+.166,reveal-.134,.064,lead,arris,1,depth-.019,true)
  }
  clearance(w,x,base,width*1.1,top-base,depth+.276)
}

// A central flight of flutes continues past the shoulders. Between
// them are recessed amber panels, visible obliquely from the tram.
function buttress(w,x,base,top,width,depth,lamp=true){
  const wing=width*.317,glass=top-base>26?2.947:1.837
  const hood=top-glass-.417
  for(const k of pair){
    w.pier(x+k*(width-wing)*.5,base+.531,depth-.142,wing,top-base-1.178,ink,20,3,-.018,true)
    w.pier(x+k*(width-wing)*.5,top-1.374,depth+.029,wing+.067,.416,indigo,course,1,depth-.283,true)
  }
  const center=width*.407
  w.pier(x,base,depth,center,top-base,schist,20,4,-.06,true)
  w.pier(x,hood,depth+.038,center*.79,glass,bronze,lamp?23:arris,1,depth-.031)
  w.pier(x,top-.417,depth+.089,center+.07,.16,ash,course,1,depth-.097,true)
  w.pier(x,base-.193,depth+.039,center+.11,.311,ash,course,2,-.025,true)
  clearance(w,x,base-.2,width+.11,top-base+.21,depth+.1)
}

// A continuous cornice is carried across several short runs of glass.
// The narrow returns have their own darker metal instead of a lit edge.
function terrace(w,x,y,width,cols,depth,role=3){
  const edge=width/2
  w.pier(x,y,depth+.264,width+.596,.411,ink,20,cols*4,-.031,true)
  w.pier(x,y+.411,depth+.327,width+.638,.134,lead,course,cols,-.031,true)
  w.pier(x,y+.545,depth,width,3.168,schist,role,cols,-.024,true)
  w.pier(x,y+3.713,depth+.264,width+.513,.283,indigo,course,cols,-.026,true)
  w.pier(x,y+3.996,depth+.303,width+.534,.1,bronze,arris,1,-.016,true)
  for(const k of pair){
    w.pier(x+edge*k,y-.152,depth+.198,.367,4.418,ink,20,3,-.026,true)
    w.pier(x+edge*k,y+.076,depth+.217,.183,.356,bronze,arris,1,depth+.069)
  }
  clearance(w,x,y-.152,width+.656,4.424,depth+.336)
}


function courtRail(w,side) {
  // Cast-iron coping over a low stepped parapet, seen from the balloon.
  const span=side?22.76:21.85
  const p=(x,y,d,b,h,t,f,k=1)=>w.pier(x,y,d,b,h,t,f,k,-.183,true)
  p(0,79.117,.33,span+.183,.492,ink,20,37)
  p(0,79.609,.381,span+.297,.207,indigo,course,9)
  p(0,79.816,.29,span+.14,.294,schist,course,16)
  for(let i=-4;i<=4;i++){
    const x=(span-.514)*i/8,h=i%2===0?1.073:.73
    const width=h>1?.51:.291
    p(x,80.094,.276,width,h,ink,20,2)
    if(h>1){
      p(x,80.094+h,.358,.608,.186,lead,course)
      p(x,80.28+h,.141,.233,.341,bronze,arris)
    }
  }
  w.pier(0,80.748,.203,span-.514,.096,ash,arris,3,.027,true)
  w.pier(0,80.417,.144,span-.514,.072,ink,arris,3,.027,true)
  clearance(w,0,79.117,span+.3,2.593,.455)

  // Return the stone and both iron rails on the diagonal. Use the end
  // points of the adjacent courses so the bevel has no exposed cut.
  const run=(side?21.85:22.76)/2,next=side?12.84:12.4
  const join=(extra,y,projection,back,h,tone,form,n)=>{
    const near=(Y,d)=>w.point(span/2+extra,Y,d)
    const far=(Y,d)=>w.point(next+d,Y,run+extra-w.u)
    const a=near(y,projection),b=near(y+h,projection)
    const c=far(y+h,projection),d=far(y,projection)
    const e=near(y,back),f=near(y+h,back),g=far(y+h,back),j=far(y,back)
    w.plane(d,c,b,a,tone,n,1,form,13)
    w.plane(b,c,g,f,ash,1,1,arris,14)
    w.plane(e,j,d,a,shadow,1,1,24,15)
    w.plane(e,f,g,j,schist,1,1,arris,16)
  }
  join(.0915,79.117,.33,-.183,.492,ink,20,4)
  join(.1485,79.609,.381,-.183,.207,indigo,course,1)
  join(.07,79.816,.29,-.183,.294,schist,course,2)
  join(-.257,80.748,.203,.027,.096,ash,arris,1)
  join(-.257,80.417,.144,.027,.072,ink,arris,1)
  const [x,,z]=w.point(span/2-.257,0,.098)
  const [u,,v]=w.point(next+.098,0,run-.257-w.u)
  const corner=new Wall(w.b,(x+u)/2,(z+v)/2,0,0,Math.atan2(z-v,u-x),w.key,w.seed+13)
  corner.pier(0,80.094,.143,.263,.73,ink,20,2,-.131,true)
  reserve(w,(x+u)/2,79.117,(z+v)/2,Math.abs(x-u)+.752,1.727,Math.abs(z-v)+.752)
}

// West Court. A bank of oriels projects beneath the
// lookout above the railway. A stair tower steps out of its rear wall.
function court(b){
  for(let k=0;k<4;k++){
    const side=k%2!==0
    const w=facade(b,-1,-1,k,side?12.4:12.84)
    const unit=(side?22.6:21.72)/10
    if(!side) {
      const wide=k===0
      const s=wide?1:-1
      const p=unit*s*2
      bay(w,p,wide?22.719:31.157,62.372,4*unit,1.678,1.784,3,wide?11:8,wide?1:4,1,wide?4:0)
      buttress(w,p-2*unit*s,wide?20.871:28.847,69.381,1.267,1.571)
      bay(w,p,62.291,73.706,3.923*unit,1.14,1.317,3,2,3,0)
      terrace(w,-p,52.962,3.889*unit,5,.873,4)
      for(const d of [0,1])buttress(w,-p+d*unit*s,34.913,51.72-d*2.826,.727,.714,false)
    }else {
      const p=k===1?1:-1
      bay(w,-p*unit,28.443,67.837,4*unit,1.55,2.061,2,10,4,1,3)
      bay(w,p*unit*2,36.892,59.579,1.865*unit,.929,.674,2,5,2,0)
      terrace(w,-p*unit,67.904,6*unit,7,.97)
      buttress(w,p*unit*4,27.019,61.37,1.243,1.209)
    }
    courtRail(w,side)
    w.pier(0,75.883,.552,unit*10+.224,.813,ink,20,41,-.018,true)
    w.pier(0,76.696,.627,unit*10+.233,.183,ash,course,11,-.018,true)
  }
}

// A continuous street of high rooms need not carry one horizontal
// shadow from block to block. The office floors divide at different
// altitudes. Roofs and their pedestrian crossings keep the same datum.
export function upperFloor(b,i,j,spacing,sill){
  const units=Math.round(23.08/spacing),u=23.08/units
  const hotel=i===0,ballroom=j===-1,east=i===2,cinema=j===1
  for(let k=0;k<4;k++){
    if(hotel&&k===0)continue    // the glazed lift
    const w=facade(b,i,j,k,12.8)
    const parity=(units%2)*.5
    const skew=(k===1||k===2?1:-1)*(hotel?-1:1)
    const at=(n,odd=false)=>skew*(n+(odd?.5-parity:parity))*u
    if(hotel) {
      if(k===2){
        for(const side of pair) {
          const x=side*(2.5-parity)*u
          bay(w,x,27.835,54.793,u*3,.989,1.218,2,7,3,1,4)
        }
      }else{
        // Side entrance above the tram, paired service floors behind.
        bay(w,at(0),26.67,56.312,4*u,1.543,1.619,3,8,4,1,4)
        for(const hand of pair)buttress(w,at(0)+hand*1.919*u,25.897,sill+.27,.857,1.16)
      }
      terrace(w,0,sill+.037,19.512,11,.673,1)
    }else if(ballroom) {
      const atFront=k===2||k===3
      const ankle=k===2?25.062:atFront?22.117:31.31
      const along=atFront?at(0):at(2,true)
      bay(w,along,ankle,sill-1.89,
        atFront?4*u:3*u,atFront?1.731:1.221,1.77,atFront?3:2,atFront?7:5,3,2,0)
      const edge=atFront?2.197:1.525
      for(const hand of pair){
        buttress(w,along+hand*u*edge,ankle-.376,sill-1.291,
          atFront?1.53:.93,1.161,atFront)
      }
      if(atFront) {
        terrace(w,along,sill+.087,5.813*u,7,.717,3)
        bay(w,along,sill+4.585,77.18,2*u,.984,.767,2,5,4,0)
      }
    }else if(east) {
      // The Observatory rises in staggered spandrels. Leave the throat
      // of the overhead bridges and their steel stringers completely clear.
      const c=at(2,true)
      const front=k===0||k===3
      const low=front?(k===0?41.873:28.318):25.361
      bay(w,c,low,sill-.083,3*u,1.873,1.66,2,Math.round((sill-low)/3.703),1,4,front?3:5)
      if(front) {
        bay(w,at(-2,true),low+4.591,sill-.086,3*u,1.362,1.341,2,Math.round((sill-low)/4.33),3,0)
        terrace(w,0,sill+.18,17.27,9,.617,2)
      }
      buttress(w,c-skew*u*1.527,low-.318,sill+6.186,1.416,1.546,true)
    }else if(cinema) {
      // High triangular piers crown the fly loft. The northwest corner
      // keeps its smaller round turret all the way to its gold finial.
      const front=k===2||k===3
      const m=front?0:skew*2
      const center=(m+skew*parity)*u
      const up=k===2?42.34:k===3?32.934:24.182
      bay(w,center,up,sill-.893,u*4,1.737,1.89,3,Math.round((sill-up)/3.743),2,4,4)
      for(const hand of pair){
        const x=center+hand*u*2
        buttress(w,x,up-.381,sill+1.041,1.148,1.354)
      }
      if(k!==0)terrace(w,center,sill+.243,u*3.346,4,.967,3)
    }else{
      if(k!==0){
        bay(w,at(0),27.238,sill-.036,4*u,1.731,2,3,5,5,1,0)
      }
      if(k===0||k===3) {
        for(const hand of pair) {
          const x=hand*(2.5-parity)*u
          bay(w,x,sill+3.893,75.41+(hand===1?5.731:0),3*u,1.681,1.512,2,6,4,2,3)
        }
      }
      terrace(w,0,sill+.062,18.793,12,.711,1)
    }
  }
}

// The music hall and the Grand have the same basic masonry module but
// their upper halls turn on different axes. The narrow bank between the
// towers opens toward the colder side of the avenue.
export function upperRooms(b,i,j){
  if(i===-1&&j===-1) court(b)
  else if(i===0&&j===1||i===1&&j===-2) {
    const short=i===0
    for(const k of short?[1,2]:[0,3]) {
      const face=facade(b,i,j,k,k%2?12.5355:12.563)
      const unit=((k%2?25.126:25.071)-1.76)/9
      const top=short?36.199:48.493
      if(k%2){
        bay(face,0,19.317,top-.971,unit*3,1.708,1.456,3,short?3:6,3,1,0)
        for(const s of pair)buttress(face,s*unit*1.47,19.014,top+.747,1.213,1.282)
      }else{
        // Each gantry over the pavement rises through one full floor.
        // Its telephone insulators and service cables remain in the open.
        for(const s of pair){
          const high=s===-1
          const base=high?(short?23.28:23.16):19.137
          bay(face,s*unit*2,base,top-1.336,unit*3,1.353,1.18,2,(short?3:6)-Number(high),2,1,3)
        }
        buttress(face,0,23.042,top+3.026,1.831,1.491)
      }
    }
  }else if(i===1&&j===2){
    for(const k of [0,1,2,3]){
      const w=facade(b,i,j,k,k%2?11.8895:11.945)
      if(k%2){
        const dx=k===1?3.988:-1.965
        bay(w,dx,31.245,68.719,7.923,1.801,1.638,3,10,4,1,4)
        terrace(w,dx,68.886,9.267,7,.853,4)
      }else{
        bay(w,0,28.941,71.538,8.372,1.513,1.536,4,10,1,2,5)
        for(const s of pair)buttress(w,s*4.046,28.461,75.194,1.304,1.316)
      }
    }
  }
}
