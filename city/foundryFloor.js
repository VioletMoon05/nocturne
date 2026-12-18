import * as THREE from 'three'
import { Draft, HALF, TAU, cos, sin, tint } from './draft.js'
import { Casting, bedCoat, filings, ladle } from './foundryBed.js'
import { smoke } from './foundrySmoke.js'
import { foundrySound } from './foundrySound.js'

const X=-48,Z=96
const iron=0x221b29, ebony=0x0d101d, steel=0x34495d, paint=0x306076
const rust=0x9d4430, old=0x824534, brass=0xe49d56
const peach=0xff8c38, core=0xffdd9d, cream=0xffdfab
const sides=[-1,1]

const lettering=[
  'THE  CASTING  HALL','MONROE   •   1886','MELT   03','BLAST   07',
  'SOUTH DIVISION','GALLERY','LADLE   No.  2','KEEP CLEAR',
  'VISITORS','IRON','STEEL','CUPOLA   No.  1'
]

function printing(ctx) {
  if(typeof document==='undefined')return ctx.materials.lamp
  const canvas=document.createElement('canvas')
  canvas.width=1024;canvas.height=512
  const g=canvas.getContext('2d')
  g.fillStyle='white'
  g.textAlign='center';g.textBaseline='middle'
  for(let i=0;i<lettering.length;i++){
    g.font=(i===0||i===1?'bold 62px Georgia':'bold 68px Trebuchet MS, sans-serif')
    g.save()
    g.translate((i%2)*512+256,(i>>1)*85+44)
    const word=lettering[i]
    g.scale(472/g.measureText(word).width,1)
    g.fillText(word,0,0)
    g.restore()
  }
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=8
  return ctx.ink(0xffffff,{map,alphaTest:.226,vertexColors:true,emissive:.771})
}

function mark(d,id,x,y,z,w,h,c) {
  const l=(id%2)*.5,b=1-((id>>1)+1)*85/512,t=b+85/512
  d.panel(x,y,z,w,h,c,'imprint',[[l,b],[l+.5,b],[l+.5,t],[l,t]])
}

function cog(d,x,y,z,r,moving=false) {
  const pt=(a,k,dz=0)=>[x+k*r*cos(a),y+k*r*sin(a),z+dz]
  const f=(points,c)=>{
    const uv=points.map(([u,v])=>[u-x,v-y])
    d.face(points,c,moving?'wheel':'metal',uv)
  }
  const n=moving?36:24
  for(let j=0;j<n;j++) {
    const a=j*TAU/n,b=(j+1)*TAU/n
    f([pt(a,.827),pt(a,1),pt(b,1),pt(b,.827)],old)
    f([pt(a,1),pt(a,1,-.181),pt(b,1,-.181),pt(b,1)],steel)
    f([pt(a,.975,.006),pt(a,1.126,.006),pt(a+(b-a)*.57,1.126,.006),pt(a+(b-a)*.57,.975,.006)],brass)
    if(j%(n/6)===0)f([pt(a-.253,.15,-.018),pt(a-.069,.849,-.018),pt(a+.058,.849,-.018),pt(a+.253,.15,-.018)],brass)
  }
  d.rod([x,y,z-.271],[x,y,z+.079],r*.229,iron,'metal',14,r*.244,true)
  d.rod([x,y,z+.078],[x,y,z+.147],r*.168,brass,'metal',9,r*.141,true)
}

function hearth(d,x,y,z,w,h) {
  d.block(x,y,z,w,h,.829,0x9e7063,'brick',.141)
  d.block(x,y+.082,z+.429,w-.157,h-.129,.209,iron,'metal',.063)
  d.panel(x,y+.287,z+.543,w-.486,h-.681,0xffffff,'hearth')
  for(let j=1;j<=8;j++){
    const u=x-(w-.4)*.5+(w-.4)*j/9
    d.block(u,y+.112,z+.576,.057,h-.373,.069,rust,'metal')
  }
  for(const t of [.083,h-.336])d.block(x,y+t,z+.587,w-.059,.16,.171,old,'metal',.039)
}

function boiler(d,x,z,r,left){
  d.column(x,.221,z,r*1.061,.583,iron,'metal',r*1.067,24)
  d.column(x,.814,z,r,4.281,left?paint:rust,'metal',r,24)
  d.column(x,5.078,z,r,1.329,iron,'metal',r*.43,24)
  for(const y of [.37,.75,1.312,2.807,4.163,4.866,5.056]) {
    d.column(x,y,z,r*1.092,.152,old,'metal',r*1.098,24)
    d.column(x,y+.097,z,r*1.103,.026,brass,'metal',r*1.11,24)
    for(let j=-4;j<=4;j++){
      const a=j*.308
      d.ball(x+sin(a)*r*1.106,y+.073,z+cos(a)*r*1.106,.056,.051,.056,brass,'metal',5)
    }
  }
  for(const f of sides) {
    const u=x+r*f*.747
    d.column(u,.608,z+r*.901,.108,5.736,copperTone(f),'metal',.11,8)
    for(const y of [1.136,2.107,4.581])d.column(u,y,z+r*.901,.159,.166,brass,'metal',.159,9)
  }
  hearth(d,x,1.294,z+r*.974,1.824,1.671)
  pressure(d,x,3.667,z+r*1.021,.457)
}

function pressure(d,x,y,z,r) {
  for(const [m,c,dz,z0] of [[1,iron,.223,0],[.934,brass,.302,.198],[.824,ebony,.337,.281]])
    d.rod([x,y,z+z0],[x,y,z+dz],r*m,c,'metal',24,r*m,true)
  const points=Array.from({length:24},(_,i)=>[x+r*.78*cos(i*TAU/24),y+r*.78*sin(i*TAU/24),z+.346])
  d.face(points,core,'dial',points.map(([u,v])=>[.5+(u-x)/(1.56*r),.5+(v-y)/(1.56*r)]))
  d.rod([x-.081*r,y-.089*r,z+.353],[x+r*.342,y+r*.48,z+.353],r*.046,iron,'metal',4)
}

function copperTone(s){return s===1?brass:old}

function rail(d,x0,x1,z) {
  const n=Math.ceil((x1-x0)/1.367)
  for(let j=0;j<=n;j++){
    const x=x0+(x1-x0)*j/n
    d.column(x,.168,z,.063,1.034,steel,'metal',.057,7)
    d.column(x,.129,z,.141,.174,old,'metal',.101,7)
    d.column(x,1.079,z,.089,.097,brass,'metal',.09,7)
    if(j===n)continue
    const u=x0+(x1-x0)*(j+1)/n
    d.rod([x,.418,z],[u,.834,z],.023,copperTone(j%2),'metal',5)
    d.rod([x,.834,z],[u,.418,z],.023,copperTone(j%2),'metal',5)
  }
  for(const y of [.429,.81,1.192])d.rod([x0,y,z],[x1,y,z],y>1?.052:.033,y>1?brass:old,'metal',7)
  d.block((x0+x1)/2,.108,z,x1-x0,.133,.183,iron,'metal')
}

function girder(d,x,z,half=false){
  const h=half?4.674:6.37
  d.block(x,.12,z,.337,h,.446,paint,'metal',.021)
  for(const y of [.142,h-.178])d.block(x,y,z,.773,.287,.792,iron,'metal',.041)
  for(const s of sides){
    d.block(x+.222*s,.243,z,.12,h-.2,.586,old,'metal')
    d.block(x+.236*s,.273,z+.313,.131,h-.283,.064,brass,'metal')
    for(let j=0;j<(half?9:13);j++){
      const y=.639+j*.432
      d.rod([x+.227*s,y,z+.342],[x+.227*s,y,z+.382],.044,brass,'metal',5,.048,true)
    }
    d.rod([x,h-1.068,z],[x+s*.957,h-.018,z],.128,iron,'metal',5)
  }
}

function lantern(d,x,y,z) {
  d.column(x,y+.327,z,.093,.436,old,'metal',.093,7)
  d.column(x,y+.192,z,.419,.263,steel,'metal',.159,12)
  d.column(x,y+.168,z,.428,.071,brass,'metal',.42,12)
  d.column(x,y-.099,z,.193,.281,tint(core,2.552),'lamp',.289,10)
  d.column(x,y-.137,z,.214,.053,iron,'metal',.213,10)
  for(let i=0;i<5;i++){
    const a=TAU*i/5
    d.rod([x+cos(a)*.21,y-.081,z+sin(a)*.21],[x+cos(a)*.338,y+.203,z+sin(a)*.338],.014,iron,'metal',5)
  }
}

function valve(d,x,y,z,r){
  d.rod([x,y,z-.248],[x,y,z+.027],r*.212,old,'metal',8,r*.273,true)
  const pt=t=>[x+r*cos(t),y+r*sin(t),z]
  for(let j=0;j<16;j++){
    const a=j*TAU/16,b=(j+1)*TAU/16
    d.rod(pt(a),pt(b),r*.102,0xcf3920,'metal',5)
    if(j%4===0)d.rod([x,y,z],pt(a),r*.092,rust,'metal',5)
  }
}

function assay(d,n) {
  // Flanking pressure banks. Turning the valve wheels at the ends of the
  // sightline also carries the brass highlights right out to the shop glass.
  for(const s of sides)d.at(s*10.814,0,8.783,-HALF*s,()=>{
    d.block(0,.18,0,5.344,4.631,.257,iron,'metal',.11)
    d.panel(0,.407,.142,5.016,4.176,paint,'metal')
    d.block(0,3.491,.178,4.724,.771,.151,ebony,'metal')
    n.at(s*10.814,0,8.783,-HALF*s,()=>mark(n,s<0?11:6,0,3.597,.269,4.482,.547,tint(core,1.47)))
    for(let i=-2;i<=2;i++) {
      const x=.947*i
      d.column(x,.127,.314,.119,3.325,old,'metal',.128,9)
      for(const y of [.438,1.896,3.219])d.column(x,y,.319,.16,.127,brass,'metal',.169,9)
      pressure(d,x,2.626,.324,.388)
      valve(d,x,1.227,.59,.311)
    }
    for(const y of [.603,2.04,3.31])d.rod([-2.499,y,.251],[2.493,y,.251],.068,copperTone(s),'metal',7)
    for(const x of [-2.441,2.441]){
      d.column(x,.123,.276,.116,6.376,paint,'metal',.117,8)
      d.column(x,3.433,.279,.157,.806,tint(peach,1.373),'lamp',.145,8)
      for(let j=0;j<=3;j++)d.column(x,3.43+j*.257,.279,.183,.063,iron,'metal',.18,8)
    }
  })
}

function travellingCrane(d) {
  // High chain guides, brake bands and a supported crosshead. The axle
  // and bearing caps stay still while the pot tips between its journals.
  for(const z of [-.283,3.268]){
    d.block(0,5.83,z,10.078,.426,.451,steel,'metal',.081)
    d.block(0,5.741,z,10.142,.119,.531,brass,'metal')
    for(let j=-3;j<=3;j++) {
      d.block(1.451*j,5.846,z,.109,.363,.546,old,'metal')
      d.rod([1.451*j,5.914,z+.269],[1.451*j,5.914,z+.31],.042,brass,'metal',6,.039,true)
    }
    d.block(1.55,5.369,z,2.488,.447,.518,iron,'metal',.084)
    for(const dx of [-.867,.867]) {
      const x=1.55+dx
      d.rod([x,5.733,z-.298],[x,5.733,z+.309],.351,old,'metal',16,.334,true)
      d.rod([x,5.733,z+.281],[x,5.733,z+.364],.211,brass,'metal',12,.217,true)
      d.rod([x,5.733,z+.35],[x,5.733,z+.382],.118,iron,'metal',8,.119,true)
      d.rod([x,5.372,z],[1.551,4.046,z],.061,brass,'metal',5)
    }
    d.rod([1.55,3.754,z-.157],[1.55,3.754,z+.177],.298,old,'metal',16,.313,true)
    d.rod([1.55,3.754,z+.174],[1.55,3.754,z+.211],.187,iron,'metal',12,.189,true)
    d.rod([1.55,3.754,z+.206],[1.55,3.754,z+.251],.106,brass,'metal',8,.104,true)
    for(let j=0;j<4;j++)d.block(1.548,4.069+j*.316,z,.313,.044,.275,brass,'metal')
  }
  for(const s of sides) {
    for(const z of [-2.46,3.014,8.537]){
      d.rod([0,5.914,z],[4.927*s,5.914,z],.108,steel,'metal',7)
      d.rod([0,5.832,z],[4.927*s,5.832,z],.035,brass,'metal',6)
      for(let j=0;j<=4;j++) {
        const x=s*(j+.044)
        d.rod([x,5.936,z],[x+.479*s,6.376,z],.058,old,'metal',4)
        d.rod([x+.479*s,6.376,z],[x+.948*s,5.936,z],.057,old,'metal',4)
      }
    }
    const x=3.671*s
    d.rod([x,.161,2.367],[x,.161,3.298],.344,steel,'metal',12,.34,true)
    d.column(x,.163,2.94,.246,1.741,paint,'metal',.251,11)
    for(const y of [.471,.793,1.193,1.827])d.column(x,y,2.94,.294,.082,old,'metal',.294,11)
    valve(d,x,1.289,3.36,.349)
    pressure(d,x,1.953,2.981,.274)
    d.chain([[x,1.989,2.944],[x,2.607,2.944],[x+.339*s,2.935,2.944],[x+.733*s,2.936,2.944]],.071,brass,'metal',6)
    // Slag gates segmented along the length of the tapping mould.
    for(let i=0;i<=4;i++){
      const u=s*(.429+i*.853)
      d.panel(u,.285,2.283,.597,.263,0x643a31,'metal')
      for(const v of [-.234,0,.234]) {
        d.panel(u+v,.368,2.299,.133,.094,0xa83d1b,'lamp')
        d.block(u+v,.499,2.268,.161,.049,.149,old,'metal')
      }
      for(const y of [.236,.761])d.rod([u-.322,y,2.291],[u+.324,y,2.291],.033,old,'metal',5)
    }
  }
}

function chamber(d,n){
  // The work floor is behind a railing. The full-width observation aisle and
  // double doors at the street share the level of the original pavement.
  d.block(0,.022,2.344,24.26,.103,21.401,steel,'slate')
  d.block(0,6.404,2.393,24.24,.477,21.643,iron,'metal')
  d.block(0,0,-7.466,24.241,6.642,.69,0x976962,'brick')
  assay(d,n)
  travellingCrane(d)
  for(const s of sides){
    d.block(s*11.938,0,2.3,.313,6.662,21.397,0xcc9374,'brick')
    d.block(s*10.986,.138,2.42,.43,6.402,21.17,iron,'metal')
    for(const z of [-2.28,2.46,5.671,9.3])girder(d,s*10.778,z)
    d.block(s*4.261,5.784,1.751,.392,.467,16.176,steel,'metal')
    d.block(s*4.261,5.728,1.751,.661,.093,16.239,brass,'metal')
    for(let j=0;j<4;j++){
      const x=s*(5.774+.851*j),r=.142+j*.037
      d.rod([x,5.887,-7.1],[x,5.887,11.648],r,j%2===0?old:paint,'metal',8)
      for(const z of [-4.721,1.466,6.838,10.22])d.rod([x,5.887,z],[x,5.887,z+.116],r*1.26,brass,'metal',9)
    }
    boiler(d,8.443*s,-1.842,1.641,s<0)
    boiler(d,5.432*s,-4.51,1.223,s>0)
    cog(d,6.832*s,2.909,3.933,1.896,true)
    for(const u of [-1,1]){
      d.rod([6.832*s+1.4*u,.193,4.13],[6.832*s,2.889,4.13],.109,copperTone(u),'metal',6)
      d.block(6.832*s+1.376*u,.115,4.128,.713,.363,.641,steel,'metal',.121)
    }
    d.rod([6.832*s,2.909,4.312],[6.832*s,2.909,-1.812],.168,steel,'metal',10)
    girder(d,4.213*s,4.371)
    d.block(8.507*s,4.591,3.905,2.957,.74,.221,iron,'metal')
    mark(n,s===1?2:3,8.507*s,4.696,4.032,2.817,.489,core)
    for(let i=0;i<2;i++)hearth(d,(2.718+1.717*i)*s,.594,-6.698,1.636,2.397-.526*i)
    d.column(1.692*s,.139,-6.437,.193,4.229,old,'metal',.194,9)
    for(const y of [.54,1.618,3.461,4.108])d.column(1.692*s,y,-6.437,.273,.153,brass,'metal',.273,10)
    d.block(1.314*s,.202,-6.36,.174,3.441,.211,steel,'metal')
    d.block(1.311*s,.246,-6.322,.061,3.36,.193,tint(peach,1.624),'lamp')
    for(const z of [4.75,9.487,11.912]){
      lantern(d,5.181*s,5.49,z)
      lantern(d,9.166*s,5.49,z)
    }
    for(let j=0;j<2;j++){
      const x=s*(9.287+j*.46)
      d.column(x,.126,4.174,.148,5.711,old,'metal',.144,10)
      for(const y of [.546,2.133,3.161,4.626])d.column(x,y,4.174,.183,.153,brass,'metal',.173,10)
      pressure(d,x,1.453+j*.602,4.221,.241)
    }
  }
  for(const z of [-4.06,.82,5.156,9.671,12.159]){
    d.block(0,6.068,z,23.163,.259,.341,paint,'metal')
    d.block(0,6.032,z,23.163,.091,.417,old,'metal')
    for(const s of sides)d.rod([s*10.871,4.616,z],[s*8.164,6.109,z],.187,iron,'metal',6)
    if(z!==.82)lantern(d,0,5.484,z)
  }
  d.block(0,4.343,-6.774,11.915,1.376,.567,iron,'metal',.12)
  for(const h of [4.356,5.598])d.block(0,h,-6.445,11.94,.088,.161,brass,'metal')
  mark(n,1,.061,4.524,-6.462,9.131,1.037,tint(peach,2.344))
  d.block(0,1.164,-6.891,2.288,1.813,.259,steel,'metal')
  cog(d,0,2.137,-6.599,.759,false)
  for(const y of [.529,.728,3.548,3.793])d.rod([-4.879,y,-6.389],[4.879,y,-6.389],.061,old,'metal',8)
  for(const s of sides){
    d.block(0,.14,1.49+.637*s,9.337,.892,.296,iron,'metal',.06)
    d.block(0,.916,1.49+.637*s,9.448,.113,.344,old,'metal')
    for(let j=-5;j<=5;j++)d.block(.854*j,.18,1.49+.772*s,.14,.777,.146,steel,'metal')
  }
  d.block(0,.535,1.49,8.569,.417,1.146,peach,'trough')
  ladle(d)
  rail(d,-10.733,10.733,5.63)
  d.block(-.667,.458,5.702,1.896,.373,.048,0x4b2a25,'metal')
  mark(n,7,-.667,.517,5.731,1.783,.259,tint(peach,1.25))
  for(const z of [6.701,11.761]){
    d.block(0,.128,z,21.238,.013,.069,brass,'metal')
    d.block(0,.128,z-.129,21.238,.013,.021,copperTone(1),'metal')
  }
}

function gate(ctx,d,n) {
  d.block(0,4.668,12.954,24.312,2.183,.417,0x976457,'brick')
  d.block(0,4.58,13.062,24.436,.164,.497,steel,'metal')
  d.block(0,4.694,13.116,24.419,.092,.451,brass,'metal')
  d.block(0,6.556,13.015,24.367,.137,.502,old,'metal')
  d.block(0,6.491,13.022,24.457,.074,.532,brass,'metal')
  for(const s of sides){
    const x=s*7.627
    d.block(x,0,13.043,8.874,.784,.533,0xac7861,'brick')
    d.block(x,.746,13.073,8.911,.159,.573,iron,'metal')
    d.block(x,.833,13.156,8.873,.063,.461,brass,'metal')
    for(const a of [3.509,7.655,11.699])girder(d,a*s,13.012,true)
    for(let j=0;j<2;j++){
      const u=s*(5.592+4.08*j)
      n.panel(u,.93,13.015,3.893,3.568,0xcf7551,'glass')
      for(let k=-3;k<=3;k++){
        const xx=u+k*.504
        d.block(xx,.916,13.061,.042,3.71,.104,steel,'metal')
        if(k%2===1)d.block(xx,.917,13.146,.033,3.682,.047,brass,'metal')
      }
      for(const y of [1.387,3.311,3.916,4.495])d.block(u,y,13.062,3.877,.068,.097,old,'metal')
      d.rod([u-1.8,3.331,13.169],[u,4.5,13.169],.049,brass,'metal',6)
      d.rod([u+1.8,3.331,13.169],[u,4.5,13.169],.049,brass,'metal',6)
    }
    // The twin red panels sit across the existing brick lintel.
    d.block(s*8.912,4.958,13.246,5.748,1.373,.219,iron,'metal',.124)
    for(const y of [5.018,6.151])d.block(s*8.912,y,13.388,5.621,.062,.131,brass,'metal')
    for(const k of [-1,1]) {
      d.panel(s*8.912+k*2.585,5.219,13.399,.109,.768,tint(peach,1.618),'lamp')
      d.panel(s*8.912+k*2.41,5.331,13.399,.069,.536,peach,'lamp')
    }
    mark(n,s===1?10:9,s*8.912,5.142,13.392,4.296,.932,tint(peach,1.694))
    d.block(s*5.014,4.838,13.279,1.961,1.581,.248,ebony,'metal',.17)
    d.rod([s*5.014,5.632,13.335],[s*5.014,5.632,13.426],.669,peach,'lamp',32,.674,true)
    cog(d,s*5.014,5.632,13.477,.699,false)
    for(const xx of [3.467,11.67]){
      const x=s*xx
      d.block(x,2.791,13.372,.351,1.224,.476,ebony,'metal',.041)
      d.column(x,2.789,13.699,.292,.139,old,'metal',.287,8)
      d.column(x,2.926,13.699,.193,.903,tint(core,2.219),'lamp',.223,8)
      d.column(x,3.812,13.699,.328,.233,brass,'metal',.137,8)
      for(const k of [-1,0,1])d.block(x+k*.155,2.857,13.913,.027,.976,.033,iron,'metal')
      ctx.glow(X+x,3.427,Z+13.916,0xffb255,2.239,.569)
      ctx.lights.push({x:X+x,y:3.392,z:Z+13.751,color:0xff9637,radius:4.763,strength:.713})
    }
    d.block(s*3.22,0,13,.221,4.582,.674,steel,'metal')
    d.block(s*3.079,0,12.342,.127,4.592,1.49,rust,'metal')
    for(let k=0;k<6;k++)d.block(s*3.019,.41+k*.673,12.398,.104,.122,1.571,brass,'metal')
  }
  d.block(0,4.763,13.27,7.999,1.701,.546,ebony,'metal',.176)
  for(const y of [4.834,6.317])d.block(0,y,13.554,8.018,.091,.214,brass,'metal',.069)
  mark(n,0,0,5.127,13.572,7.726,.941,tint(cream,2.071))
  for(let i=-15;i<=15;i++){
    const x=i*.242
    d.panel(x,4.996,13.594,.068,.071,tint(core,2.546),'lamp')
    d.panel(x,6.166,13.594,.068,.071,tint(core,2.546),'lamp')
  }
  for(const x of [-3.179,3.179])d.rod([x,4.764,13.58],[x,4.281,14.661],.049,brass,'metal',6)
  for(const x of [-2.54,0,2.54]){
    lantern(d,x,3.752,14.653)
    ctx.glow(X+x,3.75,Z+14.672,0xffc274,1.727,.537)
  }
  d.block(0,4.239,13.803,6.898,.267,2.331,iron,'metal',.147)
  d.panel(0,4.293,14.988,6.531,.067,peach,'lamp')
  d.block(0,4.163,13.822,6.606,.076,1.903,0x8c6145,'metal')
  for(let j=-5;j<=5;j++)d.block(j*.589,4.087,13.822,.084,.089,1.961,old,'metal')
  for(const x of [-8.965,8.965])ctx.lights.push({x:X+x,y:5.416,z:Z+13.909,color:0xff5a2a,radius:6.79,strength:.691})
  for(const x of [-3.02,3.02]) {
    for(let i=0;i<6;i++){
      const y=i*.673+.44
      for(const z of [11.893,12.907])d.rod([x,y,z],[x-Math.sign(x)*.106,y,z],.063,old,'metal',6,.047,true)
    }
  }
}

function circulation(nav){
  const wall=(x,y,z,w,h,l)=>nav.wall(X+x,y,Z+z,w,h,l)
  nav.passage(X,Z,null,(x,z,r,y)=>y+r<5.828&&Math.abs(x-X)<9.89-r&&z>Z+5.863+r&&
    (z<Z+11.492-r||Math.abs(x-X)<2.935-r))
  wall(0,0,5.586,22.177,1.321,.326)
  wall(0,3.434,14.508,6.883,1.124,1.226)
  wall(0,4.188,12.917,6.849,2.698,1.14)
  for(const s of sides){
    wall(7.522*s,0,13.048,9.189,6.937,.799)
    wall(3.236*s,0,12.32,.611,4.622,1.866)
  }
}

export function castingFloor(ctx,clock,coat,mist) {
  if(!ctx.openFronts?.has('-1,2,0'))return
  const root=new THREE.Group()
  root.name='South Foundry • visitors gallery'
  ctx.scene.add(root)
  circulation(ctx.nav)
  const d=new Casting(bedCoat(clock,coat.uniforms.plate,mist,ctx.materials.metal.userData.veins))
  const lettering=new Draft({...ctx.materials,imprint:printing(ctx)},'South Foundry • street enamel')
  d.at(X,0,Z,0,()=>lettering.at(X,0,Z,0,()=>{
    chamber(d,lettering)
    gate(ctx,d,lettering)
  }))
  d.finish(root)
  lettering.finish(root)
  filings(root,clock)
  smoke(ctx,clock,X,Z,[],[[-.829,.944,1.493,.926,true,12,2.271],[-3.514,.959,1.393,.564,true,9,1.986],
    [3.842,1.239,1.541,.382,true,9,2.49],[-3.843,1.239,1.541,.391,true,8,2.928]],root)
  const flare=ctx.glow(X-.786,1.233,Z+1.493,0xff7824,6.762,.853)
  const glow=ctx.glow(X-.181,2.717,Z+1.496,0xff9736,4.72,.761)
  const flash={x:X-.777,y:2.937,z:Z+3.498,color:0xff8024,radius:9.845,strength:1.721}
  ctx.lights.push(flash)
  for(const side of sides)ctx.lights.push({x:X+side*4.17,y:4.831,z:Z+10.001,color:0xffc889,radius:6.99,strength:.738})
  ctx.reflectionLimits.push({mesh:root,x:X,z:Z+8,range:87})
  const listen=foundrySound(ctx,X,Z)
  ctx.updates.push((dt,t)=>{
    listen(t)
    const p=ctx.camera.position
    root.visible=p.y<34&&p.z>Z+3&&(p.x-X)**2+(p.z-Z-8)**2<111**2
    const phase=.5+.5*sin(.617*t)
    const heat=THREE.MathUtils.smoothstep(phase,.186,.447)
    flash.strength=1.199+heat*(1.862+.166*sin(t*11.43))
    if(flare)flare.opacity=root.visible?.258+heat*(.427+.084*sin(t*11.43)):0
    if(glow)glow.opacity=root.visible?heat*.647:0
  })
}
