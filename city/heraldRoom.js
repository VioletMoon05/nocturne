import { TAU, HALF, sin, cos, random, tint } from './draft.js'
import { proof, plate } from './heraldStock.js'

const sides=[-1,1]
const jade=0x133637,wall=0x384457,night=0x0b1522,black=0x131222
const copper=0x845038,edge=0xd28f55,brass=0xba7f45,gilt=0xffbc75
const ivory=0xffe8bf,linen=0xcda982,mahogany=0x4e2121,wood=0x742e24

function desk(d,x,z,w,h=1.04) {
  for(const s of sides) {
    const u=x+s*(w*.5-.379)
    d.block(u,.026,z,.629,h-.063,.899,mahogany,'metal',.048)
    for(let i=0;i<4;i++){
      d.block(u,.083+i*.221,z+.458,.541,.187,.047,wood,'metal',.016)
      d.block(u,.187+i*.221,z+.491,.13,.042,.029,brass,'metal')
    }
    d.block(u,0,z,.652,.086,.927,copper,'metal',.017)
  }
  d.block(x,h-.102,z,w,.088,1.15,wood,'metal',.063)
  d.block(x,h-.055,z,w+.008,.019,1.153,brass,'metal',.056)
  d.block(x,h-.016,z,w-.049,.016,1.104,jade,'metal',.043)
  d.block(x,h-.347,z,w-.439,.26,.947,mahogany,'metal',.033)
  for(let i=-1;i<=1;i++){
    const v=x+i*.529
    d.block(v,h-.319,z+.48,.499,.193,.062,wood,'metal',.011)
    d.block(v,h-.227,z+.522,.106,.039,.041,edge,'metal',.018)
  }
}
function topSheet(d,x,y,z,w,side='cover',c=0xd6b28d) {
  const a=w*.5,b=w*.667
  d.face([[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b],[x-a,y,z-b]],c,'imprint',plate(side))
}
function stack(d,x,y,z,h,w=.358,n=7) {
  for(let i=0;i<n;i++){
    const base=y+i*h/n
    d.block(x,base,z,w,h/n-.0025,1.332*w,tint(linen,i%2?.884:.689),'metal',.005)
  }
  topSheet(d,x,y+h+.001,z,w)
}
function contact(d,x,y,z,r,s,c=0x100c16) {
  d.face([[x-r,y,z+s],[x+r,y,z+s],[x+r,y,z-s],[x-r,y,z-s]],c,'occlusion',[[0,0],[1,0],[1,1],[0,1]])
}
function bankLamp(ctx,d,x,y,z){
  d.column(x,y,z,.121,.019,black,'metal',.127,14)
  d.column(x,y+.019,z,.116,.046,brass,'metal',.075,12)
  d.column(x,y+.065,z,.033,.287,copper,'metal',.022,8)
  for(const s of sides)d.chain([[x,y+.294,z],[x+s*.196,y+.369,z],[x+s*.196,y+.422,z+.081]],.012,brass,'metal',6)
  d.rod([x-.206,y+.413,z+.068],[x+.206,y+.413,z+.068],.016,edge,'metal',6)
  d.ball(x,y+.44,z+.078,.178,.083,.126,0x08745f,'lamp',12)
  d.block(x,y+.36,z+.078,.331,.031,.212,0xffca78,'lamp',.021)
  d.block(x,y+.392,z+.078,.354,.014,.219,brass,'metal',.02)
  ctx.glow?.(...d.world(x,y+.361,z+.117),gilt,.601,.211)
}
export function copyDesk(ctx,d) {
  const work=5.95
  desk(d,work,6.7,4)
  // Reserve the typewritten copy and telephone cradle for the city staff.
  for(const x of [4.279,7.631])bankLamp(ctx,d,x,1.044,6.732)
  d.at(5.165,1.04,6.864,.106,()=>stack(d,0,0,0,.082,.394,5))
  d.at(5.9,1.04,6.704,-.103,()=>{
    topSheet(d,0,.004,0,.448,'inside')
    topSheet(d,.239,.009,-.041,.35)
  })
  d.at(7.107,1.04,6.977,.05,()=>stack(d,0,0,0,.149,.316))
  d.block(5.847,.518,7.17,1.765,.417,.19,black,'metal',.023)
  proof(d,'east',5.847,.538,7.28,1.733,.382)
  for(const x of [4.826,6.882]){
    d.at(x,0,7.913,0,()=>{
      const w=.547
      d.block(0,.036,0,w,.062,w,mahogany,'metal',.061)
      d.block(0,.101,0,w-.042,.465,w-.084,jade,'metal',.023)
      d.block(0,.57,0,w+.028,.059,w+.015,brass,'metal',.034)
      stack(d,0,.63,0,.426,.331)
      for(const q of [-1,1])d.block(q*.084,.607,0,.021,.452,.456,copper,'metal')
    })
  }
}
function casing(ctx,d,x,z,turn,length){
  d.at(x,0,z,turn,()=>{
    d.block(0,0,-.284,length,6.759,.551,wall,'metal')
    d.block(0,.012,.038,length-.021,1.258,.145,jade,'metal')
    for(let [y,h,c]of [[.061,.199,black],[.274,.034,copper],[1.205,.043,brass],[1.263,.094,mahogany],[5.844,.099,edge],[5.962,.381,jade],[6.364,.147,copper]])
      d.block(0,y,.09,length-.042,h,.314,c,'metal')
    const n=Math.floor(length/2.25)
    for(let i=0;i<n;i++){
      const x=length*((i+.5)/n-.5),w=length/n
      d.block(x,.361,.118,w-.15,.734,.041,tint(copper,.6),'metal')
      d.panel(x,.399,.146,w-.246,.651,jade,'metal')
      if(!turn)continue
      d.block(x,1.48,.097,w-.167,4.169,.21,black,'metal',.029)
      proof(d,'lights',x,4.567,.208,w-.222,.974)
      for(let k=-1;k<=1;k++){
        const q=x+k*(w-.129)/3
        d.panel(q,1.63,.209,(w-.311)/3,2.769,k?0x31404b:0x29384c,'metal')
        d.panel(q,1.637,.211,.061,2.752,brass,'metal')
      }
    }
  })
}

function columns(ctx,d,x,z,r=.42) {
  d.block(x,0,z,r*2.12,.285,r*2.12,copper,'metal',.127)
  d.column(x,.274,z,r,1.031,jade,'metal',r,10)
  d.column(x,1.297,z,r*.868,4.324,wall,'metal',r*.834,10)
  for(let k=0;k<10;k++){
    const a=k*TAU/10
    d.column(x+cos(a)*r*.842,1.482,z+sin(a)*r*.842,.036,3.89,copper,'metal',.027,5)
  }
  for(let [y,size,h,c]of [[1.278,1.055,.114,edge],[1.398,.98,.052,brass],[5.369,.968,.109,brass],[5.493,1.074,.091,copper],[5.589,1.135,.171,gilt],[5.768,1.167,.486,jade],[6.255,1.351,.116,brass],[6.373,1.394,.395,jade]]){
    d.column(x,y,z,r*size,h,c,c===gilt?'lamp':'metal',r*size,12)
  }
}
export function assembly(ctx,d) {
  // Cream metal panels and a green marble runner break up the bronze.
  d.block(0,-.069,.41,23.827,.074,25.536,0x473c39,'marble')
  d.block(0,.006,.01,4.35,.014,24.709,0x193436,'slab')
  for(let i=-6;i<=7;i++) {
    const z=i*1.735
    d.block(0,.023,z,4.224,.002,.025,brass,'metal')
    for(const s of sides){
      const q=2.03*s
      d.block(q,.021,z,.054,.005,1.673,edge,'metal')
      d.block(q+s*.107,.02,z,.029,.005,1.674,copper,'metal')
    }
    d.at(0,0,z,Math.PI*.25,()=>{
      d.block(0,.021,0,.337,.007,.337,brass,'metal')
      d.block(0,.029,0,.213,.002,.213,jade,'metal')
    })
  }
  for(let i=-5;i<=5;i++)d.block(i*2,.007,0,.023,.003,24.6,night,'metal')
  for(let j=-6;j<=6;j++)d.block(0,.007,j*2,23.36,.004,.021,night,'metal')
  casing(ctx,d,0,-11.676,0,23.829)
  for(const s of sides) {
    casing(ctx,d,s*11.701,.508,-s*HALF,24.245)
    for(const j of [-7.832,-1.48,9.137])columns(ctx,d,2.773*s,j)
  }
  d.block(0,6.498,.461,24.451,.288,25.336,0x31323c,'metal')
  for(let i=-1;i<=1;i++) {
    const x=7.138*i
    for(let j=-1;j<=1;j++){
      const z=7.646*j+.563
      d.block(x,6.355,z,5.141,.149,6.252,0x724a2d,'metal',.665)
      d.block(x,6.319,z,5.034,.042,6.169,jade,'metal',.603)
      d.block(x,6.268,z,4.626,.064,5.718,edge,'metal',.594)
      d.block(x,6.203,z,4.538,.079,5.629,night,'metal',.592)
      for(let k=-2;k<=2;k++)d.block(x+k*.772,6.051,z,.105,.154,5.55,copper,'metal')
    }
  }
  for(const x of [-2.775,2.775])d.block(x,6.089,.41,.476,.522,24.018,jade,'metal')
  for(const z of [-7.832,-1.48,9.137])d.block(0,6.014,z,23.476,.576,.558,jade,'metal')
  // Wall map, its rolled framing and a long high desk on the north side.
  proof(d,'atlas',0,.992,-11.381,12.426,5.249,0xffebce)
  for(const s of sides){
    d.block(s*6.295,.811,-11.407,.169,5.522,.153,brass,'metal')
    d.block(0,s>0?6.248:.822,-11.396,12.731,.136,.187,copper,'metal')
    proof(d,'wire',s*9.035,1.642,-11.541,4.586,3.654,0xb47a82)
    proof(d,'north',s*8.962,5.343,-11.493,4.449,.532)
    for(let i=0;i<=5;i++)d.block(s*(6.754+i*.903),1.499,-11.475,.078,3.848,.245,jade,'metal')
  }
  for(let k=-2;k<=2;k++){
    const u=k*2.454
    d.column(u,4.893,-10.987,.061,1.594,brass,'metal',.034,6)
    d.rod([u,5.651,-10.728],[u,5.651,-11.239],.305,night,'metal',12,.312,true)
    d.rod([u,5.651,-10.741],[u,5.651,-10.693],.282,brass,'metal',12,.281,true)
    d.panel(u,5.43,-10.682,.442,.442,0xe7b673,'imprint',plate('dial'))
  }
  for(const x of [-6,6]){
    for(let j=0;j<2;j++){
      const z=-7.799+j*4.063
      desk(d,x,z,5.245)
      bankLamp(ctx,d,x-1.848,1.044,z)
      d.at(x+.868,1.04,z,-.069,()=>stack(d,0,.004,0,.123,.422))
      d.at(x+1.809,1.04,z,.162,()=>stack(d,0,.004,0,.056,.498))
      typewriter(d,x,1.042,z)
      for(const i of [0,1])chair(d,x+i*1.566,0,z+.987,i?.349:-.078)
    }
  }
}

function chair(d,x,y,z,a) {
  d.at(x,y,z,a,()=>{
    for(const s of sides)for(const q of sides){
      d.block(s*.196,0,q*.199,.047,q>0?.958:.474,.045,mahogany,'metal')
      d.block(s*.196,.032,q*.199,.052,.043,.051,copper,'metal')
    }
    d.block(0,.414,0,.487,.064,.492,mahogany,'metal',.058)
    d.block(0,.464,0,.461,.051,.458,0x561a32,'metal',.032)
    d.block(0,.691,.198,.427,.236,.061,wood,'metal',.021)
    d.block(0,.927,.198,.457,.055,.061,edge,'metal',.013)
    for(const s of sides)d.block(s*.114,.531,.201,.028,.223,.025,mahogany,'metal')
  })
}
function typewriter(d,x,y,z) {
  d.at(x,y,z,0,()=>{
    d.block(0,.006,0,.456,.039,.443,black,'metal',.021)
    d.block(0,.045,-.071,.443,.114,.244,night,'metal',.035)
    d.rod([-.259,.208,-.159],[.259,.208,-.159],.039,copper,'metal',9,.04,true)
    d.face([[-.176,.228,-.196],[.176,.228,-.196],[.176,.534,-.237],[-.176,.534,-.237]],0xc0a591,'imprint',plate('inside'))
    d.block(0,.165,-.066,.364,.02,.147,black,'metal',.018)
    for(const s of sides){
      d.column(.108*s,.172,-.057,.056,.032,black,'metal',.057,10)
      d.column(.108*s,.204,-.057,.017,.009,brass,'metal',.017,7)
    }
    for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)
      d.column(i*.038,.039,.051+j*.041,.016,.049-.011*j,i%4?linen:brass,'metal',.017,6)
    d.block(0,.053,.182,.183,.017,.019,brass,'metal')
  })
}
function fixture(d,x,y,z,r) {
  d.column(x,y+.243,z,.021,6.186-y,copper,'metal',.017,7)
  d.column(x,y+.12,z,r,.167,0x3a3d42,'metal',r*.197,18)
  d.column(x,y+.098,z,r*1.02,.038,edge,'metal',r*1.023,18)
  d.column(x,y,z,r*.614,.099,ivory,'lamp',r,18)
  d.column(x,y-.052,z,r*.384,.054,gilt,'lamp',r*.611,16)
}

export function lateEdition(ctx,d) {
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const x=i*6.533,z=j*6.739-.338
    if(i===-1&&j===1)continue
    const y=i===0?4.18:j===1?3.633:3.392
    fixture(d,x,y,z,i===0?.698:.441)
    ctx.glow?.(...d.world(x,y+.054,z),gilt,1.305,.249)
    ctx.lights.push({x:x-96,y:y+.017,z,color:i===0?0xffd4a1:0xffbf78,radius:i===0?6.179:5.082,strength:i===0?1.324:1.121})
  }
  for(const s of sides){
    const x=-6.8+1.86*s,z=6.266
    fixture(d,x,5.068,z,.508)
    ctx.glow?.(...d.world(x,5.021,z),0xffd59f,1.695,.281)
    ctx.lights.push({x:x-96,y:5.09,z:6.896,color:0xffba65,radius:5.913,strength:1.617})
  }
  for(let i=0;i<4;i++){
    const r=.393+i*.211,y=4.258+i*.237
    d.column(0,y,-.338,r,.209,i%2?ivory:gilt,'lamp',r+.167,18)
    d.column(0,y+.209,-.338,r+.168,.034,brass,'metal',r+.181,18)
  }
  for(let i=0;i<12;i++){
    const a=i*TAU/12,x=sin(a),z=cos(a)
    d.rod([x*.513,4.265,z*.513-.338],[x*1.215,5.174,z*1.215-.338],.024,copper,'metal',6)
    d.rod([x*1.215,5.174,z*1.215-.338],[x*.466,6.144,z*.466-.338],.019,brass,'metal',5)
  }
  d.column(0,5.122,-.338,1.224,.116,jade,'metal',1.219,18)
  d.column(0,5.221,-.338,1.224,.041,brass,'metal',1.219,18)
  // Stacked bales at the ends of the delivery bench.
  const rand=random(4096)
  for(const x of [-9.576,-4.621]){
    for(let i=0;i<3;i++)d.at(x+(i-1)*.566,0,8.503+rand()*.058,rand()*.166-.083,()=>{
      const h=.42+rand()*.491
      stack(d,0,.018,0,h,.458,9)
      for(const j of [-1,1])d.block(.137*j,.021,0,.012,h+.009,.618,copper,'metal')
    })
  }
  // Inset lamps in the wall, warm desk reflections, soft grounding.
  for(const x of [-2.773,2.773])for(const z of [-7.832,-1.48,9.137])contact(d,x,.033,z,1.171,.921)
  for(const x of [-6,6])for(const z of [-7.799,-3.736])contact(d,x,.018,z,4.352,1.485)
  contact(d,5.95,.019,6.78,3.717,1.901)
  contact(d,-6.8,.019,5.189,5.538,3.583)
  for(const s of sides){
    contact(d,s*6.858,.017,12.112,6.366,.828)
    ctx.lights.push({x:-96+s*5.9,y:2.6,z:10.545,color:0xff8e56,radius:4.817,strength:.781})
    ctx.lights.push({x:-96+s*2.3,y:2.852,z:14.36,color:s<0?0x65d0ca:0xffb667,radius:4.192,strength:.901})
  }
}
