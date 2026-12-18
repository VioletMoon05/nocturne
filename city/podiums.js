import { HALF, cos, sin } from './draft.js'
import { Wall } from './masonry.js'
import { brackets, sconce, dressCove } from './coves.js'
import { signPosition } from '../render/lightboxes.js'

// A single first course belongs to both the avenue and the two return
// walls. Its top meets the existing window grid on an exact sill line.
// The lettering, restaurant doorways and lift shaft below stay unobstructed.
const ink=0x070c19, black=0x040913, recess=0x0b1121, onyx=0x11172a
const granite=0x182039, ultramarine=0x192847, slate=0x263455, rim=0x34416a
const brass=0x714834

// Each district has a dominant order. Exceptions are reserved for the
// hotels, the cinema on the south side and the pair of corner galleries.
const order=[
  '434502031',
  '314125432',
  '543041215',
  '235203451',
  '503405124',
  '152401513',
  '420531304',
  '041352415',
  '123014523'
]
const distanceToSill=[2,2,2,2,3,2]
export function streetCourse(i,j,y,height,stories,shape,seed) {
  const scheme=Number(order[j+4][i+4])
  const a=shape[2][0],b=-shape[0][1],cut=shape[0][0]+a
  const n=Math.min(stories,distanceToSill[scheme])
  const clear=y+height*n/stories-(stories===n?1.017:.021)
  const top=Math.max(9.264,Math.min(clear,y+14.27))
  return {x:i*48,z:j*48,i,j,seed,a,d:b,cut,scheme,top,courses:n}
}

function curtain(w,x,y,z,width,height,color,bays,floors,type,salt=0) {
  if(height>.036)w.wall(x,y,z,width,height,color,bays,floors,type,salt)
}

// Polyline extrusion. Horizontal returns close the underside of the
// window seat and its cap as well as the two ends of the balcony.
function oriel(w,x,y,depth,width,h,off,shoulder,base,finish,windows,levels,top=true) {
  const a=x-.5*width,b=x+.5*width,h1=y+h,bevel=Math.min(.4*width,shoulder)
  const plane=(offset,z)=>[w.point(offset,y,z),w.point(offset,h1,z)]
  const [p,q]=plane(a,off),[r,s]=plane(b,off)
  const [t,u]=plane(a+bevel,depth),[v,k]=plane(b-bevel,depth)
  w.plane(v,k,u,t,base,windows,levels,finish,x)
  w.plane(t,u,q,p,base,1,levels,finish,-x+.15)
  w.plane(r,s,k,v,base,1,levels,finish,x+5.61)
  w.plane(p,r,v,t,black,1,1,24)
  if(top)w.plane(u,k,s,q,rim,1,1,22)
}
function shelf(w,x,y,z,width,h,trim=29,base=.017) {
  w.pier(x,y,z,width,h,granite,trim,Math.max(2,Math.round(width/.523)),base,true)
}
function courses(w,x,y,width,depth,band=29,scale=1) {
  shelf(w,x,y,depth*.83,width-.053,.134*scale,24)
  shelf(w,x,y+.134*scale,depth,width,.291*scale,band)
  shelf(w,x,y+.425*scale,depth+.066,width+.133,.08*scale,22)
}


// Colonnade of arched chambers. A narrow pierced attic over the loggia
// steps down to the full-height thermal windows at the corners.
function palace(w,g) {
  const {B,H,y,A,right}=g
  const count=right?7:5
  const width=B*2/count
  const attic=H>5.722?Math.min(H*.286,2.41):0
  curtain(w,0,y,.091,2*B,H-attic,onyx,count,1,31,35)
  if(attic) {
    const a=y+H-attic
    curtain(w,0,a,.073,B*2,attic,ultramarine,count*2,1,1,31)
    shelf(w,0,a-.123,.313,B*2,.217)
  }
  for(let n=0;n<=count;n++){
    const x=n*width-B
    const twin=n===1||n===count-1
    const ht=H-attic
    const breadth=twin?.637:.397
    w.pier(x,y-.084,twin?.529:.423,breadth,ht+.214,granite,28,twin?5:3,-.003,true)
    if(twin||A){
      shelf(w,x,y-.106,.592,breadth+.26,Math.min(.436,.126*ht),30,.217)
      shelf(w,x,y+ht-.314,.603,breadth+.233,.356,29,.197)
    }
  }
  if(A)courses(w,0,y-.371,2*B+.391,.791)
}

// Night vaults. The side piers are deliberately wider and project past
// the lintel. A narrow ribbon under the capitals catches the gaslight.
function bank(w,g) {
  const {B,H,y,A}=g
  const bays=B>11.57?8:7
  const gap=2*B/bays
  curtain(w,0,y,.04,2*B,H,recess,bays,1,32,5)
  const ht=Math.min(1.171,H*.221)
  for(let n=0;n<=bays;n++){
    const e=Math.min(n,bays-n)
    const broad=e===1||(!e&&A)||n===bays/2
    const x=n*gap-B
    const width=broad?.821:.391
    w.pier(x,y-.372,broad?.661:.358,width,H+.616,granite,28,broad?6:3,-.021,true)
    if(!broad)continue
    w.pier(x,y-.215,.744,.326,H+.187,slate,20,3,.644)
    w.pier(x,y+H-ht,.789,.962,ht+.521,slate,30,1,.141,true)
    shelf(w,x,y-.931,.749,.963,1.018,28)
  }
}

// The half-round galleries alternate with set-back rooms. Leaded crimson
// glazing remains dark at its springing and turns amber under the cornice.
function concert(w,g) {
  const {B,H,y,A,right}=g
  const center=right?B*.633:B*.491
  const z1=y+H*.627,levels=H>5.49?2:1
  const width=B-center,span=center*2
  for(const sign of [-1,1]){
    const u=(center+width*.5)*sign
    curtain(w,u,y,.087,width,H,granite,2,levels,3,sign*.813)
    w.pier(center*sign,y-.342,.581,.628,H+.47,granite,28,4,-.019,true)
    w.pier(center*sign,y+H*.703,.678,.412,H*.321,brass,30,1,.564,true)
  }
  curtain(w,0,y,.141,span,H*.627,ink,A?5:4,1,33,1.71)
  curtain(w,0,z1,.117,span,H*.373,onyx,6,1,3,80.11)
  shelf(w,0,z1-.138,.772,span+.45,.314,29)
  shelf(w,0,y-.293,.848,span+.656,.336,30)
  const n=A?5:4
  for(let i=1;i<n;i++)w.pier(i*span/n-center,y,.426,.187,H*.627,slate,20,2,.071)
}

// A pair of cantilevered bay windows with cheek lights. A real black
// soffit and angled returns remain visible directly below on the corner.
function hotel(w,g) {
  const {B,H,y,A,right}=g
  const count=A&&right?3:2
  const spacing=B*2/(count+1),width=Math.min(4.554,spacing*.63)
  const levels=H>5.7?2:1
  curtain(w,0,y,.063,2*B,H,onyx,(count+1)*3,levels,4,7.316)
  for(let n=1;n<=count;n++){
    const x=-B+n*spacing
    oriel(w,x,y,1.293,width,H,.039,.718,onyx,34,2,levels)
    oriel(w,x,y-.086,1.41,width+.192,.344,.031,.758,slate,29,5,1)
    oriel(w,x,y+H-.391,1.31,width+.137,.427,.029,.711,slate,29,5,1)
    if(levels===2)oriel(w,x,y+H*.5-.231,1.38,width+.156,.516,.013,.718,black,35,6,1)
    if(A)for(const s of [-1,1])w.pier(x+s*(width*.5-.718),y+.094,1.37,.156,H-.126,granite,20,2,1.116,true)
  }
}

// Slender upright canyons. The paired vertical fins meet the metal crest
// at different heights and make the face read in long, low street views.
function spurs(w,g) {
  const {B,H,y,A,right}=g
  const count=right?4:5
  const width=B*2/count
  const tiers=Math.max(1,Math.round(H/3.617))
  curtain(w,0,y,.046,2*B,H,ink,count*3,tiers,1,7.51)
  for(let n=0;n<=count;n++){
    const x=n*width-B
    const chief=n===1||n===count-1
    const toe=chief?.281:.496
    const offset=chief?.57:.367
    w.pier(x,y-.483,offset,.854,H+.841,onyx,28,4,-.021,true)
    w.pier(x,y-.264,offset+.216,.43,H+.414,slate,28,3,offset-.073,true)
    w.pier(x,y-.063,offset+toe,.219,H+.071,ultramarine,36,1,offset+.046,true)
    if(A&&chief)w.pier(x,y+H-.968,offset+.346,.532,1.043,brass,30,1,offset+.036,true)
  }
}

// Shuttered rooms of the southern warehouses sit behind a loose iron
// structure. These galleries are interrupted to leave the outer bays dark.
function ateliers(w,g) {
  const {B,H,y,A,right}=g
  const count=right?6:7,span=B*2,n=Math.max(1,Math.round(H/3.547))
  curtain(w,0,y,.064,span,H,onyx,count,n,34,3.2)
  for(let i=0;i<=count;i++){
    const x=i*span/count-B
    w.pier(x,y-.029,.378,i%2===1?.552:.236,H+.005,granite,28,i%2===1?5:2,-.021,true)
  }
  for(let k=1;k<n;k++){
    const yy=y+H*k/n
    const wing=(k%2?1:-1)*(B-.384)*.233
    const width=span*.717
    shelf(w,0,yy-.129,.452,span,.251)
    if(k%2||A){
      shelf(w,wing,yy-.151,1.431,width,.261,24)
      w.pier(wing,yy+.059,1.421,width-.026,.649,ink,35,13,1.304,true)
      for(const sign of [-1,1]){
        w.pier(wing+.497*width*sign,yy+.068,1.383,.14,.729,granite,28,2,.276,true)
      }
    }
  }
}
const orders=[palace,bank,concert,hotel,spurs,ateliers]



// A carved stone foot follows the existing 45-degree chamfer exactly. The
// projecting capital is overhead, leaving the pavement and shop doors free.
function jamb(b,data,side,style) {
  const {x,z,seed,scheme}=data
  const angle=(side+.5)*HALF
  const w=new Wall(b,x,z,0,25.07*Math.SQRT1_2,angle,.863+.171*sin(angle),seed+side*.327)
  const block=style===1||scheme===1
  const width=block?1.143:.976
  w.pier(0,.131,.096,1.537,.538,granite,39,3,-.156,true)
  w.pier(0,.653,.083,1.479,.186,slate,29,3,-.039,true)
  w.pier(0,.834,.041,width,5.507,block?onyx:granite,38,4,-.024,true)
  w.pier(0,1.036,.068,width*.618,4.938,slate,38,block?5:3,.021,true)
  if(style===2||style===3){
    for(const a of [-1,1])w.pier(a*.467*width,.85,.075,.11,5.331,ultramarine,36,1,.01,true)
  }
  w.pier(0,6.176,.104,1.334,.412,granite,29,4,-.086,true)
  w.pier(0,6.568,.115,1.525,.331,slate,28,6,-.184,true)
  if(block){
    const y=3.717
    w.pier(0,y-.923,.092,.457,1.863,brass,30,1,.034,true)
  }
}

// The principal corner is built around a diagonal oriel. Others carry a
// lantern, a shallow niche or the rib of the tower continuing to its foot.
function corner(ctx,b,data,side,style) {
  const {x,z,a,d,i,j,cut,top,seed}=data
  const angle=(side+.5)*HALF
  const near=Math.max(Math.abs(i),Math.abs(j))<3
  const offset=(a+d-cut)*Math.SQRT1_2
  const w=new Wall(b,x,z,0,offset,angle,.84+.174*sin(angle),seed+side)
  const A=style===0||style===2
  const width=style===2?3.723:style===1?2.44:2.996
  const off=-.484
  const shoulder=width*.218
  const depth=A?1.553:.939
  const base=7.131
  const lamp=style===1||(style===3&&near)
  const ceiling=top-.217
  if(ceiling-base<1.74)return
  const h=ceiling-base
  const levels=Math.max(1,Math.round((h-1.27)/3.832))
  // Solid black return behind the sconce and canted glazing.
  oriel(w,0,base,depth-(A?.273:0),width-(A?.214:0),h,off-.127,shoulder,onyx,28,6,1)
  if(A||lamp)brackets(w,width,depth,style)
  if(A) {
    oriel(w,0,base+1.112,depth+.088,width+.063,h-1.39,off-.011,shoulder,ink,style===2?33:34,2,levels)
    for(const s of [-1,1])w.pier(s*(width*.5-shoulder),base+.496,depth+.157,.237,h-.266,granite,28,3,depth-.313,true)
  } else if(lamp){
    const y=7.834
    w.pier(0,y-.893,depth+.116,1.338,1.823,ink,28,3,depth-.051,true)
    sconce(ctx,w,y,depth)
    if(h>3.712)w.pier(0,base+1.731,depth+.111,.543,h-1.667,slate,36,1,depth-.031,true)
  } else {
    w.pier(0,base+.333,depth+.188,.754,h-.483,granite,30,1,depth-.1,true)
  }
  oriel(w,0,base-.223,depth+.166,width+.272,.421,off-.09,shoulder+.031,granite,29,4,1)
  oriel(w,0,ceiling-.267,depth+.271,width+.327,.504,off-.11,shoulder+.031,granite,29,4,1)
  if(A)oriel(w,0,ceiling+.233,depth+.019,width-.071,.312,off-.01,shoulder,slate,21,6,1)
}

function mark(w,x) {
  w.pier(x,6.791,.792,.842,2.713,ink,28,3,-.03,true)
  w.pier(x,8.432,.971,.551,.672,slate,30,3,.721,true)
}

export function buildPodium(ctx,b,data) {
  if(!data||data.top<10.32)return
  const {x,z,a,d,i,j,seed,cut,top,scheme}=data
  const samples=Math.max(Math.abs(i),Math.abs(j))
  const edge=i===4||j===4||i===-4||j===-4
  const inside=side=>!((side===0&&j===4)||(side===1&&i===4)||(side===2&&j===-4)||(side===3&&i===-4))
  // No new walkable surfaces. The underside is over six metres clear of
  // pavement. Register the maximum ledge envelope with the balloon route.
  ctx.nav.air(x,6.75,z,2*a+4.924,top-6.04,2*d+4.924)
  for(let side=0;side<4;side++) {
    const facade=inside(side)
    const street=side%2===0
    const B=(street?a:d)-cut
    const U=street?d:a
    const angle=side*HALF
    const tone=.837+.163*sin(angle)-.097*cos(angle)
    const w=new Wall(b,x,z,0,U,angle,tone,seed+1.093*side)
    const main=street?j===0&&side===0||j===1&&side===2:i===0||i===1
    const right=(Math.round(seed)+side)%2===1
    const alt=(side+(j<0?1:0))%2===0
    const front=i===0&&j===0&&side===0
    const cinema=i===1&&j===1&&side===2
    if(facade&&!front){
      const type=cinema?2:!alt&&scheme===5?4:scheme
      const pos=signPosition(i,j,side)
      const y=8.551
      const H=top-.343-y
      // A deep projection at the sign blade is reduced to a flush face.
      const arch=pos!==null&&(type===3||type===5)?0:type
      const A=main||right&&samples<3
      const g={B,H,y,A,right}
      if(H>1.551){
        orders[arch](w,g)
        // The small relief between retail cornice and the gallery floor
        // stays dark, except for highlights under the roof of each bay.
        if(A&&type!==1)w.pier(0,7.221,.243,B*2,.535,onyx,30,Math.round(B/1.42),.021,true)
        shelf(w,0,top-.377,.576,2*B+.517,.388,29)
      }
      if(pos!==null)mark(w,pos)
      dressCove(w,data,side,pos,arch)
    }
    if(facade||inside((side+1)%4)){
      let style=(Math.floor(seed*.483)+3*side+scheme)%4
      if(edge&&style===1)style=3
      if(cinema||i===1&&j===1&&side===1)style=1
      if(!(i===4&&j===1))jamb(b,data,side,style)
      // At Starlight the illuminated bandstand takes the place of the
      // oriel. Its vertical organ pipes continue up over these windows.
      if(!(ctx.art&&i===1&&j===0&&side===0))corner(ctx,b,data,side,style)
    }
  }
}
