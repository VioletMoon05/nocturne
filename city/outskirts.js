import { calliope } from './calliope.js'
import { random, sin, cos } from './draft.js'
import { riverX } from './river.js'
import { drawTower } from './tallPlans.js'
import { buildSkin } from './towerSkin.js'

// Axes, highest point, breadth across the lowest setback, crown and bearing.
// Each group rises from a different level. A few of the axes align to the
// vanishing points on the Lark, Grand, Montrose and the eastern promenade.
const pinnacles = [
  // The northern escarpment. The Calliope site sits on its forward slope.
  [-280,-283,232,31,4,.382],[-325,-367,239,29,8,.376],
  [-225,-384,249,31,2,.354],[-185,-543,257,24,10,.169],
  [-156,-424,197,21,1,-.376],[-98,-358,157,26,6,.38],
  [-59,-294,174,22,7,-.214],[-16,-361,214,22,8,-.256],
  [38,-437,241,23,9,-.336],[118,-548,287,28,5,-.155],
  [152,-366,286,29,6,-.264],[188,-507,319,32,2,.553],
  [213,-466,300,25,11,.131],[118,-419,277,24,0,.361],
  [194,-357,243,27,3,-.238],[147,-471,276,32,7,.427],
  [172,-627,355,35,10,.324],[240,-575,333,27,1,-.363],
  // The eastern theatre quarter over the river.
  [521,-227,258,35,5,.605],[477,-128,212,23,9,.537],
  [550,-141,307,30,11,-.417],[586,-191,361,33,1,.432],
  [629,-242,428,29,8,.162],[568,-60,257,28,2,-.413],
  [493,-7,247,31,6,.292],[449,37,206,32,4,-.292],
  [542,28,332,36,0,.457],[599,12,258,33,8,-.426],
  [644,58,340,29,3,.579],[601,89,286,38,7,-.534],
  [482,154,244,31,10,.326],[568,222,327,34,2,.412],
  [634,242,387,38,6,.57],[592,281,288,30,3,.267],
  // South bank and the printing district.
  [208,585,267,30,11,.286],[151,434,261,32,5,-.223],
  [115,385,235,29,2,-.369],[161,526,287,29,8,.347],
  [96,567,299,37,0,.412],[57,491,288,25,10,-.258],
  [23,371,226,26,6,.242],[-32,333,217,28,1,.286],
  [-87,257,172,26,7,.532],[-131,373,259,30,5,-.514],
  [-157,429,274,31,3,-.267],[-202,395,251,28,2,.437],
  [-229,543,315,38,11,.487],[-272,565,328,28,8,.266],
  [-306,544,368,35,0,.33],[-347,453,295,36,9,-.573],
  [-413,328,287,33,4,.679],[-393,228,219,26,6,.528],
  // Long, low horizon over the Opal room's west window and the fanlight.
  [-310,125,156,27,4,.45],[-463,157,179,29,9,.374],
  [-393,55,136,24,10,.387],[-340,-32,125,25,8,-.277],
  [-355,-125,168,34,2,-.322],[-448,-181,236,32,7,.404],
  [-481,-257,268,25,11,.293],[-549,-317,324,37,5,-.387],
  [-446,-299,304,29,3,.381],[-412,-393,324,27,1,.28],
  [-455,-425,397,34,0,-.267],[-356,-513,305,28,9,.262]
]

const slate=[0x121c32,0x101930,0x0b122a,0x07122b,0x131c32,0x142443,0x211a36,0x151535]
const bell=(value,center,width)=>Math.exp(-(((value-center)/width)**2))
const ease=(v,a,b)=>{
  const x=Math.min(1,Math.max(0,(v-a)/(b-a)))
  return x*x*(3-2*x)
}
const street=i=>{
  const n=Math.abs(i)
  return Math.sign(i)*(n<=7?n*32.37:((n-7)*34.156+226.59+Math.max(0,n-12)*4.52))
}

// The moon has to be visible from a moving viewpoint, not only from the
// terrace. The low slot is offset as it passes behind the broadcasting tower.
function reserve(x,z,d,w) {
  let ceiling=525
  if(z<-185) {
    const r=-z-93
    const moon=x-.004*r+.7
    ceiling=Math.min(ceiling,111+.224*r+Math.max(0,Math.abs(moon)-.47*w-6-.015*r)*3)
  }
  if(x<-205){
    const r=53-x
    const moon=z+48+.09*r
    const west=1-ease(Math.abs(z/x),.095,.469)
    ceiling=Math.min(ceiling,85+r*.323+Math.max(0,Math.abs(moon)-.67*w-.027*r)*2.10)
    ceiling=Math.min(ceiling,112+d*.107+(1-west)*316)
  }
  // Through the opening bridge leave the amber part of the horizon free.
  if(z<-190&&x>195){
    const dz=-z-27.5
    const off=Math.abs(x-263.66-.217*dz)
    ceiling=Math.min(ceiling,.173*dz+Math.max(0,off-.59*w-.026*dz)*2.7)
  }
  return ceiling
}

// Leave light and air between close corners. Project each parcel onto
// both street bearings, reducing only an ordinary plot when necessary.
function fit(lot,others){
  const c=cos(lot.yaw),s=sin(lot.yaw)
  let scale=1
  const a=lot.w*.5,b=lot.depth*.5
  for(const other of others){
    const dx=other.x-lot.x,dz=other.z-lot.z
    if(Math.abs(dx)>63||Math.abs(dz)>63)continue
    const p=other.w*.5,q=other.depth*.5
    const u=cos(other.yaw),v=sin(other.yaw)
    const A=Math.abs(c*u+s*v),B=Math.abs(s*u-c*v)
    const room=Math.max(
      (Math.abs(c*dx-s*dz)-1.12-A*p-B*q)/a,(Math.abs(s*dx+c*dz)-1.12-A*q-B*p)/b,
      (Math.abs(u*dx-v*dz)-1.12-p)/(a*A+b*B),(Math.abs(v*dx+u*dz)-1.12-q)/(a*B+b*A))
    scale=Math.min(scale,room)
  }
  if(scale<.494)return
  lot.w*=scale
  lot.depth*=scale
  others.push(lot)
}

function plots(ctx){
  const lots=[]
  const vacant=(x,z,w)=>{
    if(Math.abs(x-79)<38&&Math.abs(z+304)<40)return false
    if(ctx.rivergate&&Math.abs(x-riverX(z))<145+.29*w&&Math.abs(z)<576)return false
    for(const [u,v,,width] of pinnacles){
      if(Math.abs(u-x)<(w+width)*.561&&Math.abs(v-z)<(w+width)*.563)return false
    }
    return true
  }
  function add(x,z,top,w,kind,yaw,r,hero=false) {
    const distance=Math.hypot(x,z)
    if(ctx.rivergate&&Math.abs(x-riverX(z))<132+.29*w&&Math.abs(z)<551)return
    const h=Math.min(top,reserve(x,z,distance,w))
    const rank=hero?3:h>204&&r()>.417?2:h>113&&(r()>.28||h>181)?1:0
    const depth=w*(.699+.325*r())
    const key=3.71+r()*489.1
    const tone=slate[(8*r())|0]
    const q=1-(hero?.046:.108)*ease(distance,414,571)
    fit({x,z,distance,w:w*q,depth:depth*q,h,kind,yaw,key,tone,rank,r},lots)
  }
  for(const [x,z,h,w,kind,yaw] of pinnacles)add(x,z,h,w,kind,yaw,random(677+x*464+z*173),true)
  for(let i=-22;i<=22;i++)for(let j=-22;j<=22;j++){
    if(Math.max(Math.abs(i),Math.abs(j))<7)continue
    const r=random(7581+3923*i+523399*j)
    const basin=Math.floor((i+.4)/3)*355+Math.floor((j-.712)/4)*427
    const district=random(basin+4132)
    const x=street(i)+4.13*sin(.427*j+.57*i)+4.15*(r()-.5)
    const z=street(j)+4.75*cos(.34*i-.615*j)+4.05*(r()-.5)
    const d=Math.hypot(x,z)
    const depth=ease(d,224,641)
    if(d>715+r()*81)continue
    const w=13.82+11.71*r()+depth*5.27
    if(!vacant(x,z,w))continue
    const a=Math.atan2(x,-z)
    const west=bell(a,-1.57,.319)
    const north=bell(a,-.352,.247)
    const valley=bell(a,-1.233,.245)
    const ridge=.74*bell(a,.344,.243)+.418*bell(a,1.195,.175)+.59*bell(a,1.678,.112)
      +.656*bell(a,2.915,.23)+.641*bell(a,-2.741,.273)+.64*bell(a,-.791,.138)
    // Stagger adjacent cornices. The mid-distance row rises through the
    // brick district, then dips again behind the high lit islands.
    const avenue=district()
    const slope=.128+.182*avenue+.209*ridge-.103*north-.162*west-.06*valley
    const base=37+17*r()+.05*d+34*avenue
    const high=97+d*slope*(.873+.142*depth)+17*r()
    const isolated=r()
    const power=r()**.75
    let h=base+(high-base)*power
    if(isolated<.16)h*=.425+.257*r()
    else if(isolated>.91)h+=13+d*.057
    if(d>542&&h<118)continue
    const yaw=(district()-.5)*1.473+.314*(r()-.5)
    const kind=Math.floor(r()*12)
    h*=1.-ease(d,292,432)*(.181*bell(a,2.91,.168)+.197*bell(a,-2.75,.124)
      +.101*bell(a,.358,.133)+.187*bell(a,-.845,.197))
    add(x,z,h,w,kind,yaw,r)
  }
  lots.sort((a,b)=>a.distance-b.distance)
  return lots
}

// Only the inner faces of the far towers can ever be seen. The generous
// viewing envelope includes the city, balloon (even reflected) and both
// ends of the river. A steeper taper can still expose the back of a roof.
const roofLimit=290
function faceSheet(Stonework,nav){
  const b=new Stonework(nav)
  b.band=function(x,y,z,shape,h,colour,form,seed,span,story,taper=1,cap=true,skip=0,skin=null) {
    for(let k=0;k<shape.length;k++) {
      const [a,c]=shape[k],[e,f]=shape[(k+1)%shape.length]
      const nx=f-c,nz=a-e,m=nx*a+nz*c
      const city=203*(Math.abs(nx)+Math.abs(nz))
      const river=(nx>0?500:191)*nx+451*Math.abs(nz)
      const along=Math.max(city,river)-nx*x-nz*z
      const hill=((taper<=1?roofLimit:-215)-y)*m*(1-taper)
      if((along-m)*h+hill<-.021)skip|=1<<k
    }
    Stonework.prototype.band.call(this,x,y,z,shape,h,colour,form,seed,span,story,taper,cap&&y+h<roofLimit,skip,skin)
  }
  return b
}

export function outskirts(ctx,parent,material,Stonework) {
  const sheets=new Map()
  function sheet(x,z) {
    const depth=x*x+z*z
    const far=depth>413*413
    const index=Math.floor((.5+.5*Math.atan2(x,-z)/Math.PI)*(far?12:8))
    const key=(far?'far ':'near ')+index
    if(!sheets.has(key))sheets.set(key,faceSheet(Stonework,ctx.nav))
    return sheets.get(key)
  }
  for(const p of plots(ctx))buildSkin(sheet(p.x,p.z),p,drawTower,roofLimit)
  calliope(ctx,sheet(79,-304))
  for(const [title,b] of sheets){
    const mesh=b.finish(parent,material,'Outer boroughs '+title)
    if(mesh)ctx.reflectionLimits?.push({mesh,border:95})
  }
}
