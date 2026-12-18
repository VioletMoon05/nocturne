import { TAU, sin, cos, tint, rectangle } from './draft.js'
import { plate } from './shopGlass.js'
import { beat } from '../render/score.js'

const pair=[-1,1]
const ink=0x0b1223,ebony=0x1a121e,teal=0x1c5762,ruby=0x972036
const bronze=0x915036,gold=0xffbd71,ivory=0xffefc7,nickel=0xb9c2c4
const ice=tint(0x86f4ff,2.52),opal=tint(0xffd69a,2.04)

// The front lip and inner edge of a bezel alternate in and out of
// specular light. The mark on the glass is a circular cut from the print.
export function enamelDisc(d,key,x,y,z,r,c,n=32) {
  const [[left,low],[right],[,high]]=plate(key)
  const pts=[],uv=[]
  for(let i=0;i<n;i++) {
    const u=.5*cos(i*TAU/n),v=.5*sin(i*TAU/n)
    pts.push([x+2*r*u,y+2*r*v,z])
    uv.push([left+(right-left)*(.5+u),low+(high-low)*(.5+v)])
  }
  d.face(pts,c,'stock',uv)
}
function bezel(d,x,y,z,r,t,color,n=32) {
  const p=(i,r,w)=>[x+sin(i*TAU/n)*r,y+cos(i*TAU/n)*r,z+w]
  for(let i=0;i<n;i++){
    const q=TAU*(i+.5)/n
    const l=.497+.453*cos(q-.65)+.403*(1+cos(q*4-1))**2
    d.face([p(i,r,0),p(i+1,r,0),p(i+1,r+t,t*.5),p(i,r+t,t*.5)],tint(color,l),'metal')
    d.face([p(i,r+t,t*.5),p(i+1,r+t,t*.5),p(i+1,r+t,-t),p(i,r+t,-t)],bronze,'metal')
  }
}

export function knob(d,x,y,z,r) {
  const p=a=>[x,y,z+r*a]
  d.rod(p(-.08),p(.13),r*1.18,ink,'metal',12,r*1.11,true)
  d.rod(p(.14),p(.92),r,bronze,'metal',12,r*.936)
  d.rod(p(.92),p(1.031),r*.95,gold,'metal',12,r*.869,true)
  d.rod(p(1.034),p(1.122),r*.702,ebony,'metal',12,r*.712,true)
  d.panel(x,y+.145*r,z+1.133*r,.132*r,.543*r,opal)
  for(let i=-2;i<=2;i++){
    const q=.551*i
    d.panel(x+1.34*r*sin(q),y+1.246*r*cos(q),z+.003,.09*r,r*(i?.145:.25),gold)
  }
}

// A prismatic panel inside each leaf of the two pairs of doors. The
// original muntins at -223 mm and the handles stay in front of the light.
export function studioDoors(d,r,studio) {
  const cool=!studio
  for(const s of pair){
    const x=s*r*.5,w=r-.119,b=(w-.012)/5
    for(let i=-2;i<=2;i++){
      const shade=cool?0x78edff:0xff956a
      d.print('reed',x+b*i,.705,-.232,b,2.161,tint(shade,(cool?.484:1.229)*[.621,.951,1.16,.951,.621][i+2]))
    }
    for(const t of pair){
      const u=x+t*(w*.5-.03)
      d.panel(u,.704,-.211,.011,2.134,bronze)
      d.panel(u-t*.017,.713,-.209,.006,2.123,gold)
    }
    const width=r*.498
    d.block(x,2.22,-.171,width+.043,.254,.071,bronze,'metal',.019)
    d.print(studio?'stardust':'atlas',x,2.232,-.132,width,.228,tint(ivory,1.64))
    // Reserve the left-hand leaf for the post slot.
    if(s>0){
      const y=.802
      d.panel(x,y,-.206,.345,.011,gold)
      d.panel(x,y,-.205,.021,.288,gold)
      for(const t of pair) {
        d.face([[x+.11*t,y,-.209],[x+.14*t,y,-.209],[x,y+.219,-.209]],bronze)
        for(const r of [.068,.114,.158])for(let i=0;i<5;i++){
          const f=(j,v)=>[x+t*v*cos((j-2.5)*.252),y+.267+v*sin((j-2.5)*.252),-.202]
          d.face([f(i,r),f(i+1,r),f(i+1,r+.009),f(i,r+.009)],gold)
        }
      }
    }
  }
}

// The dial and the stage scallop are repeated in opaline leadlights
// under the two canopies. Leave an opening around the old central vent.
export function fanlight(d,studio) {
  const n=studio?9:7,step=Math.PI/n
  const p=(j,r,z)=>[-r*cos(j*step),r*sin(j*step),z]
  const glow=studio?0xff9062:0x82def2,base=studio?0x86243b:teal
  for(let j=0;j<n;j++){
    const r=j%2?.747:.841
    const u=j+.5
    const hot=tint(glow,j%2?.49:.827)
    d.face([p(j,.226,.192),p(j,.883,.192),p(u,.917,.192),p(j+1,.883,.192),p(j+1,.226,.192)],tint(base,j%2?.397:.73))
    for(const s of pair){
      const m=u+s*.428
      d.face([p(u,.249,.208),p(m,r-.176,.208),p(u,r,.208)],s>0?hot:tint(hot,.401))
      d.face([p(u,r+.049,.211),p(m,r-.127,.211),p(m,r-.103,.211),p(u,r+.074,.211)],gold)
    }
    d.face([p(j,.239,.23),p(j-.026,.847,.23),p(j,.927,.23),p(j+.026,.847,.23)],bronze)
    d.face([p(j,.232,.215),p(j,.266,.215),p(j+1,.266,.215),p(j+1,.232,.215)],tint(glow,1.478))
  }
}

function framed(d,key,x,y,z,w,h,c) {
  d.block(x,y-.025,z-.061,w+.063,h+.05,.114,ebony,'metal',.032)
  for(const a of pair){
    d.panel(x+a*(w*.5+.009),y-.017,z,.014,h+.032,gold)
    d.panel(x,y+(a<0?-.014:h+.001),z,w+.033,.013,gold)
  }
  d.print(key,x,y,z+.001,w,h,c)
}
function hanging(d,studio) {
  const y=1.718,w=studio?.937:1.022,h=studio?.269:.312
  framed(d,studio?'air':'quartet',0,y,.02,w,h,tint(0xffffff,studio?3.284:2.044))
  for(const s of pair){
    const x=s*w*.403
    d.rod([x,y+h,-.029],[x,2.392,-.037],.007,bronze,'metal',4)
    d.block(x,y+h+.018,-.03,.059,.053,.046,gold,'metal')
  }
}

// Needle pivots and station positions are in the same local coordinates
// as the panel cutout. Its amber face has a 208 × 128 scale at two mm/px.
const scale=.002
const pin=.118
const atlas={x:.601,y:.938},stardust={x:.589,y:.929}
function meter(d,{x,y}) {
  framed(d,'meter',x,y-.041,pin,.404,.244,tint(0xfff3dc,2.253))
  d.rod([x,y,pin+.003],[x,y,pin+.016],.024,ink,'metal',10,.018,true)
  d.panel(x,y-.005,pin+.017,.021,.01,gold)
}
function needle(d) {
  const r=88*scale
  // Front and back bevels, both clear of the face and the glazing.
  d.face([[-.006,0,.003],[.006,0,.003],[.002,r,.003],[-.002,r,.003]],ink)
  d.face([[-.004,.093,.005],[.004,.093,.005],[.003,r,.005],[-.003,r,.005]],0xb71620)
}

function receiver(d) {
  // Walnut radiogram with a blue enamel Atlantic dial. A field of ribbed
  // speaker silk sits behind the projecting circular tuning scale.
  d.block(0,0,-.075,1.896,.089,.409,ebony,'metal',.048)
  d.block(0,.089,-.141,1.824,1.428,.302,ebony,'metal',.067)
  d.print('walnut',0,.111,.012,1.685,1.391,tint(0xd29768,.791))
  d.block(0,1.507,-.137,1.871,.059,.354,bronze,'metal',.044)
  d.panel(0,1.516,.043,1.817,.011,gold)
  for(const s of pair) {
    for(let k=0;k<3;k++){
      const x=s*(.907+.031*k),y=.148+.096*k
      d.block(x,y,-.117,.033,1.558-y-.082*k,.288,ink,'metal')
      d.panel(x,y+.014,.028,.019,1.524-y-.084*k,k===1?ice:bronze)
    }
  }
  d.print('cloth',-.253,.143,.014,1.137,1.319,tint(0xffefd6,.717))
  for(let j=-6;j<=6;j++){
    const x=-.253+.084*j
    d.block(x,.149,.021,.039,1.302,.022,ink,'metal',.006)
    d.panel(x+.014,.152,.034,.005,1.291,bronze)
  }
  for(const x of [-.834,.337,.846]){
    d.block(x,.124,.029,.037,1.363,.053,bronze,'metal')
    d.panel(x,.14,.058,.009,1.329,gold)
  }
  const x=-.252,y=.929
  d.rod([x,y,.029],[x,y,.083],.545,ebony,'metal',36,.535,true)
  bezel(d,x,y,.057,.509,.034,gold,40)
  bezel(d,x,y,.092,.475,.016,nickel,40)
  enamelDisc(d,'world',x,y,.091,.481,tint(0xffffff,2.351),48)
  for(let j=0;j<24;j++){
    const a=j*TAU/24
    d.panel(x+sin(a)*.503,y+cos(a)*.503-.007,.094,.014,.014,j%3?ice:opal)
  }
  framed(d,'relay',x,.177,.069,.532,.158,tint(0x9cefff,2.835))
  d.print('dial',.592,.578,.058,.438,.137,tint(0xffffff,2.921))
  for(const y of [.563,.724])d.panel(.594,y,.064,.45,.01,gold)
  for(const t of pair)knob(d,.59+t*.117,.36,.027,.075)
  for(let i=-2;i<=2;i++)d.block(.59+.07*i,.154,.049,.054,.056,.091,i===1?opal:gold,'metal',.011)
  meter(d,atlas)
  for(let i=0;i<5;i++){
    const w=.409-i*.043
    d.panel(.593,1.226+i*.043,.023,w,.027,ink)
    d.panel(.593,1.249+i*.043,.031,w,.006,i===2?ice:gold)
  }
  d.panel(0,.064,.132,1.793,.01,ice)
  hanging(d,false)
}

// An acoustic curtain opens just enough to reveal a fan of copper ribs.
// Grade the folds from the pool on the desk up towards the shaded lintel.
function studioCurtain(d) {
  const n=38
  const p=(i,k)=>[(i/n-.5)*2.104,[.218,1.22,2.367][k],-.278+.048*cos(i*2.11)]
  for(let j=0;j<n;j++)for(let k=0;k<2;k++){
    const light=tint(ruby,(.91+.76*cos(j*2.11-.8))*(k===0?1.222:.658))
    d.face([p(j,k),p(j+1,k),p(j+1,k+1),p(j,k+1)],light)
  }
  for(let i=-7;i<=7;i++){
    const a=i*.167,r=1.127-.007*i*i
    const f=(r,da,z)=>[sin(a+da)*r,.782+cos(a+da)*r,z]
    d.face([f(.109,-.067,-.217),f(.109,.067,-.217),f(r,.075,-.217),f(r+.083,0,-.217),f(r,-.075,-.217)],i%2?0x661725:0x4b1226)
    d.face([f(.201,-.006,-.212),f(.201,.006,-.212),f(r,.017,-.212),f(r+.069,0,-.212),f(r,-.017,-.212)],i%2?gold:opal)
  }
}

// The descending ribs wrap around the capsule. On the front there is a
// slim brass ribbon guard, a call plate and a cloth-covered patch lead.
function ribbonMic(d,h) {
  const y=h+.716
  d.column(0,h,-.05,.151,.046,ink,'metal',.134,12)
  d.column(0,h+.046,-.05,.123,.032,bronze,'metal',.066,12)
  d.rod([0,h+.077,-.05],[0,y-.28,-.05],.029,nickel,'metal',8)
  for(const s of pair){
    d.chain([[0,y-.273,-.05],[.153*s,y-.247,-.05],[.219*s,y-.164,-.05],[.219*s,y+.059,-.05]],.019,gold,'metal',6)
    d.rod([.116*s,y+.024,-.05],[.259*s,y+.024,-.05],.038,bronze,'metal',8,.029,true)
  }
  d.block(0,y-.2,-.048,.298,.437,.192,ink,'metal',.057)
  for(let j=-5;j<=5;j++){
    const k=Math.abs(j),w=.122-.003*k
    const v=y+.019+.038*j
    const edge=(s,b)=>[s*w,v+b,.068-k*.001]
    for(const s of pair){
      d.face([[0,v,.092],edge(s,0),edge(s,.017),[0,v+.017,.092]],tint(nickel,s>0?1.313:1.842),'metal')
      d.face([edge(s,0),[s*.15,v,.024],[s*.15,v+.017,.024],edge(s,.017)],0xc9a577,'metal')
    }
  }
  for(const t of [-.196,.221])d.block(0,y+t,-.032,.296,.022,.215,bronze,'metal',.056)
  d.panel(0,y-.194,.097,.025,.425,gold)
  framed(d,'stardust',0,y-.031,.132,.321,.094,tint(0xffffff,2.201))
  d.chain([[.02,y-.204,.013],[.057,y-.273,.087],[.113,h+.129,.102],[.173,h+.027,.111],[.24,h+.011,.123],[.303,h+.011,.112],[.387,h+.014,.076]],.011,ink,'metal',5)
}

function broadcast(d) {
  studioCurtain(d)
  const h=.477
  d.solid(0,0,-.076,rectangle(1.774,.374,.027),h-.049,ebony,'metal',1,false)
  d.print('walnut',0,.013,.113,1.713,h-.012,0xc97665)
  d.block(0,h-.049,-.082,1.864,.049,.446,ink,'metal',.044)
  for (const s of pair){
    for(let j=-2;j<=2;j++){
      const u=s*(.696+.063*j)
      d.panel(u,.064,.116,.051,.301,ink)
      d.panel(u-.021,.066,.119,.008,.298,bronze)
    }
    for(const y of [.024,.382])d.panel(s*.673,y,.123,.373,.015,gold)
  }
  framed(d,'quartet',0,.079,.147,.973,.293,tint(0xffefc9,2.436))
  ribbonMic(d,h)
  // Record and jacket lean in opposite directions in their spring stand.
  d.at(-.598,h,-.073,.149,()=>{
    d.block(0,.006,-.051,.551,.546,.028,ebony)
    d.print('sleeve',0,.012,-.034,.536,.536,tint(0xffe9d1,1.55))
    const x=.085,y=.199
    d.rod([x,y,.019],[x,y,.039],.202,ink,'metal',24,.202,true)
    enamelDisc(d,'sideA',x,y,.041,.201,tint(0xffffff,2.193))
    d.block(0,0,.043,.573,.026,.094,bronze,'metal',.011)
  })
  // A typewritten running order clipped over the monitor box.
  const x=stardust.x
  d.block(x,h-.004,-.047,.518,.731,.276,ebony,'metal',.026)
  d.print('walnut',x,h+.013,.094,.473,.689,0xe6a776)
  d.print('cloth',x,h+.052,.096,.412,.274,0xeba867)
  for(let j=0;j<4;j++)d.panel(x,h+.074+j*.067,.101,.447,.02,ink)
  meter(d,stardust)
  for(const s of pair)knob(d,x+.137*s,h+.18,.101,.043)
  d.at(x,h+.726,-.043,-.149,()=>{
    d.block(0,.013,-.067,.436,.284,.052,bronze,'metal',.012)
    d.face([[-.184,.022,.055],[.193,.022,.063],[.193,.338,-.04],[-.184,.338,-.04]],0xffedcc,'stock',plate('cue'))
    d.rod([-.039,.335,-.031],[.074,.335,-.031],.01,gold,'metal',6)
    d.block(0,.016,.029,.417,.036,.101,ink,'metal')
  })
  hanging(d,true)
}

export function onAir(ctx,piece,x,z,a,u,y,studio){
  const {x:dx,y:dy}=studio?stardust:atlas
  piece(studio?'broadcast studio':'shortwave receiver',studio?broadcast:receiver,u,y,0,49)
  piece('program meter',needle,u+dx,y+dy,pin,39).animate=modulation
  const c=cos(a),s=sin(a),color=studio?0xff6b48:0x8cdeff
  const [px,pz]=[x+c*u+s*.216,z-s*u+c*.216]
  ctx.glow?.(px,y+1.844,pz,color,1.776,.192,'plate')
  ctx.lights.push({x:px+s*.366,y:y+1.764,z:pz+c*.366,color,radius:3.19,strength:.427})
}

// Both ends of the relay carry the same programme. Rotate the eight
// needle vertices once in the shared batch. The full street transform
// texture and the rest of the stock stay untouched on each music beat.
function modulation(ctx) {
  let level=.5
  return (dt,t,src,dst,first)=>{
    const music=ctx.sound?.performance
    const pulse=music?.beat??t/beat
    const strike=Math.exp(-5.87*(pulse%1))
    const phrase=music?.breath??(.52+.29*sin(t*2.168)+.164*sin(t*4.919))
    const piano=music?Math.max(music.left,music.right):.383+.327*sin(t*7.09)
    const target=.13+.24*strike+.35*phrase+.23*piano+.071*sin(t*14.6)
    level+=(target-level)*(1-Math.exp(-dt*(target>level?22:8.5)))
    const a=(level-.46)*1.72,s=sin(a),c=cos(a)
    for(let i=0;i<src.count;i++) {
      const x=src.getX(i),y=src.getY(i)
      dst.setXY(first+i,c*x+s*y,c*y-s*x)
    }
  }
}
