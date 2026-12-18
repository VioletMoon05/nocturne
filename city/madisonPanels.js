import * as THREE from 'three'
import { TAU, sin, cos, tint } from './draft.js'

const sides=[-1,1]
const brass=0xffbd70,midnight=0x241723,bronze=0xa66342
const addresses=[173,175,177,179,242,244,246]
const paint=['#1f463f','#76213b','#163853','#4d322e','#562132','#0b3945','#682c20']
const hues=[
  ['#136d62','#063733','#da8238','#ffcd67'],
  ['#9e2d4b','#620e2a','#da5a50','#ffa364'],
  ['#296d87','#113c58','#4faaa9','#a8ecc9'],
  ['#b66232','#752b20','#ffb649','#ffdc7e'],
  ['#8c2840','#41112a','#f0906a','#fec67a'],
  ['#198079','#12343f','#42b5a1','#afdfbf'],
  ['#b43d26','#642125','#ec7f49','#fec47a']
]

// Seven distinct leaded panels. Light comes through milky glass, jewel
// coloured borders and cut crystal. Keep the contours legible through
// mipmapping, with a thin fire-gilt edge on the winding vines.
function plate(g,id){
  const [tone,deep,red,rose]=hues[id]
  const edge='#321c21',gold='#efbc74',pearl='#fff3cb'
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const line=(x,y,w,h,c,r=2)=>{g.lineWidth=r;g.strokeStyle=c;g.strokeRect(x,y,w,h)}
  const jewel=(x,y,r,c,w=4)=>{
    g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()
    g.strokeStyle=edge;g.lineWidth=w;g.stroke()
  }
  const cut=(s,c,w=4)=>{
    const path=new Path2D(s)
    if(c){g.fillStyle=c;g.fill(path)}
    g.lineWidth=w;g.strokeStyle=edge;g.stroke(path)
    if(w>3){g.lineWidth=1;g.strokeStyle='#bc8046';g.stroke(path)}
  }
  g.save()
  g.beginPath();g.rect(0,0,256,512);g.clip()
  g.lineJoin='round';g.lineCap='round'
  const light=g.createRadialGradient(138,205,25,100+id*8,210,332)
  light.addColorStop(0,pearl)
  light.addColorStop(.68,'#ffbd6c')
  light.addColorStop(1,'#b76334')
  rect(0,0,256,512,deep)
  rect(15,15,226,482,tone)
  rect(32,33,192,446,light)
  line(7,7,242,498,gold,6)
  line(15,15,226,482,edge,6)
  line(32,32,192,448,edge,6)
  for(let i=0;i<7;i++){
    const y=49+i*69
    for(const x of [23,233]){
      rect(x-9,y-5,18,11,edge)
      jewel(x,y,6,i%2?rose:pearl,3)
    }
  }
  g.translate(128,0)
  cut('M0 31 L91 117 L80 264 L0 461 L-80 264 L-91 117 Z',null,4)
  cut('M0 31 L0 479 M-96 245 L96 245 M-96 320 L96 320',null,3)
  for(const side of sides){
    g.save();g.scale(side,1)
    cut('M0 480 Q88 426 96 268 L96 480 Z',deep)
    cut('M28 456 Q84 387 86 351 Q86 426 28 456',tone)
    cut('M0 32 L96 33 L96 143 Q80 82 0 32',deep)
    cut('M29 52 Q71 66 81 92 L82 52 Z',red)
    cut('M0 433 C79 315 2 281 73 180 C34 289 100 341 0 433',tone,5)
    cut('M8 377 Q17 321 42 297 Q38 333 8 377',tone,4)
    cut('M0 342 C11 263 71 270 73 206 C89 256 26 314 0 342',deep,4)
    cut('M0 278 C25 223 64 246 92 143 Q97 210 0 278',rose,4)
    cut('M0 228 L23 148 L83 117 Q79 178 0 228',tone,6)
    cut('M0 211 Q17 158 26 105 Q56 106 64 112 Q61 173 0 211',red,5)
    if(id%3===0)cut('M0 178 C100 133 54 84 31 121 Q26 132 0 178',rose)
    else if(id%3===1)cut('M0 171 C57 182 62 87 27 101 L0 152 Z',rose)
    else cut('M0 204 C13 138 54 141 61 86 L28 93 Z',rose)
    jewel(58,193,10,tone)
    jewel(76,391,7,rose)
    g.restore()
  }
  cut('M0 63 Q43 125 0 193 Q-43 125 0 63',tone,6)
  cut('M0 89 Q23 124 0 156 Q-23 124 0 89',pearl)
  jewel(0,222,13,rose)
  jewel(0,399,9,pearl)
  jewel(0,447,14,red)
  g.restore()
  rect(0,512,256,344,paint[id])
  const glaze=g.createLinearGradient(0,511,194,844)
  glaze.addColorStop(0,'#d4824a4d')
  glaze.addColorStop(.54,'#ffdbb307')
  glaze.addColorStop(1,'#170c1b9e')
  rect(0,512,256,344,glaze)
  for(const k of [6,13,29])line(k,512+k,256-2*k,344-2*k,k===6?'#28141c':'#c58449',k===13?5:2)
  g.save();g.translate(128,686)
  for(let i=0;i<4;i++){
    g.scale(i%2?-1:1,i===2?-1:1)
    cut('M16 -125 L85 -126 L85 -39 Q67 -92 16 -125',null,5)
    cut('M37 -115 L76 -115 L76 -73 Q60 -102 37 -115','#c38143',3)
  }
  for(let i=0;i<12;i++){
    g.rotate(TAU/12)
    cut('M0 -9 Q19 -43 0 -73 Q-19 -43 0 -9','#b57a45',4)
  }
  jewel(0,0,25,deep)
  jewel(0,0,15,'#bf894a')
  jewel(0,0,9,gold)
  g.restore()
  rect(0,856,256,156,'#2a181c')
  line(6,863,244,145,'#c98d53',5)
  line(11,868,234,135,'#7b5038')
  g.font='bold 94px Georgia,serif'
  g.textBaseline='middle';g.textAlign='center'
  g.fillStyle='#fed592';g.fillText(String(addresses[id]),128,941)
  for(const y of [884,985])rect(47,y,162,2,'#dfa059')
  rect(0,1012,256,12,paint[id])
}

export function leadlights(ctx){
  if(typeof document==='undefined'||!document.createElementNS||typeof Path2D==='undefined')return ctx.materials.lamp
  const canvas=document.createElement('canvas')
  canvas.width=2048;canvas.height=1024
  const g=canvas.getContext('2d')
  if(!g)return ctx.materials.lamp
  for(let i=0;i<7;i++){
    g.save();g.translate(i*256,0);plate(g,i);g.restore()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  map.flipY=false
  map.name='Madison • cut glass and lacquer'
  const scan=ctx.materials.slab.userData.veins
  return ctx.ink(0xffffff,{vertexColors:true,map,emissive:.92,scan,profile:[1.42,.63,.29,.78]})
}

function cut(id,low,high){
  const a=(id*256+2)/2048,b=a+252/2048
  return [[a,high/1024],[b,high/1024],[b,low/1024],[a,low/1024]]
}

function knocker(d,y,z,id){
  const arc=[]
  for(let i=0;i<=24;i++){
    const a=TAU*i/24,r=.071+.014*sin(a)
    arc.push([r*cos(a),y-.089+r*1.371*sin(a),z+.021-.014*sin(a)])
  }
  d.block(0,y-.077,z-.007,.083,.216,.015,bronze,'metal',.006)
  d.chain(arc,.011,brass,'metal',6)
  d.rod([-.055,y-.013,z+.005],[.055,y-.013,z+.005],.017,brass,'metal',8)
  d.ball(0,y-.016,z+.007,.047,.051,.023,brass,'metal',10)
  d.ball(0,y-.016,z+.026,.013,.027,.012,id%2?0x762035:0x177575,'lamp',8)
  d.ball(0,y-.187,z+.006,.025,.027,.016,bronze,'metal',8)
}

export function entranceFinish(ctx,d,P,floor){
  const {id,hand,stair:{back}}=P
  const z=back+.146
  for(const s of sides){
    const x=s*.328
    const pane=id===3?.55:id===0?.727:id===2?.769:.911
    d.panel(x,floor+.957,z,.464,.805,tint(0xffffff,pane),'leaded',cut(id,2,510))
    d.panel(x,floor+.966,z+.008,.446,.784,0xd1b596,'glass')
    d.panel(x,floor+.191,z,.41,.534,tint(0xffe1bc,.476),'leaded',cut(id,514,854))
    for(const t of sides){
      const u=x+t*.239
      d.block(u,floor+.95,z+.013,.025,.819,.034,bronze,'metal',.009)
      d.block(u,floor+.955,z+.034,.006,.809,.008,brass,'metal')
    }
    const height=.912
    d.block(x,floor+height,z+.009,.529,.051,.057,bronze,'metal',.015)
    d.block(x,floor+1.764,z+.023,.528,.033,.037,brass,'metal',.012)
    for(const h of [.089,.716,1.747,1.988]){
      d.block(s*.708,floor+h,z-.006,.038,.117,.056,bronze,'metal')
      d.column(s*.711,floor+h+.003,z+.022,.012,.11,brass,'metal',.012,8)
    }
    d.block(s*.661,floor+.029,z-.007,.017,2.04,.028,0xba7844,'metal',.005)
  }
  d.block(0,floor+1.343,z-.002,.113,.861,.013,0x341d22,'metal')
  d.block(0,floor+1.785,z+.004,.487,.244,.03,brass,'metal',.012)
  d.panel(0,floor+1.801,z+.022,.437,.213,tint(ivory(id),.817),'leaded',cut(id,858,1010))
  knocker(d,floor+1.496,z+.026,id)
  const nx=hand*.548,ny=floor+.855
  d.block(nx,ny-.162,z-.003,.124,.242,.037,0x995635,'metal',.016)
  d.panel(nx,ny-.118,z+.017,.036,.056,midnight,'lamp')
  d.ball(nx,ny,z+.026,.038,.038,.027,brass,'metal',12)
  d.ball(nx,ny,z+.062,.055,.055,.049,brass,'metal',14)
  for(const s of sides)d.ball(nx,ny-.044+s*.1,z+.018,.009,.009,.004,brass,'lamp',6)
  d.block(0,floor+.774,z+.008,.463,.124,.024,brass,'metal',.009)
  d.panel(0,floor+.795,z+.023,.39,.064,midnight,'lamp')
  d.block(0,floor+.843,z+.039,.403,.016,.031,brass,'metal',.007)
  if(id===1||id===4){
    const X=.036
    d.face([[X-.111,floor+.676,z+.071],[X+.113,floor+.701,z+.063],
      [X+.096,floor+.837,z+.03],[X-.116,floor+.838,z+.03]],0xffddad,'diffuser')
    d.face([[X-.11,floor+.678,z+.074],[X+.112,floor+.703,z+.066],
      [X,floor+.782,z+.061]],0xdaa874,'lamp')
    d.ball(X,floor+.772,z+.068,.016,.016,.005,0xa52938,'lamp',8)
  }
  const x=hand*.762
  d.block(x,floor+1.197,z+.053,.096,.168,.032,brass,'metal',.014)
  d.ball(x,floor+1.278,z+.079,.037,.037,.016,0xe7bd82,'lamp',10)
  // A small frosted globe within the porch lights the lock and both
  // reveals. Keep the hanging point above the player's camera path.
  d.column(0,3.266,11.104,.109,.151,bronze,'metal',.179,12)
  d.ball(0,3.252,11.104,.157,.122,.157,tint(0xffdd9b,2.253),'diffuser',12)
  d.column(0,3.128,11.104,.027,.024,brass,'metal',.065,8)
  const [X,Y,Z]=d.world(0,2.89,11.114)
  ctx.lights.push({x:X,y:Y,z:Z,color:0xffc582,radius:3.13,strength:1.47})
}
function ivory(id){return id%2?0xffecd1:0xffded2}
