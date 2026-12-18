import { HALF, TAU, cos, sin } from './draft.js'
import { flambeau } from './shopTorches.js'
import { black, navy, slate, edge, wash, paint, stroke } from './lapidary.js'

// All closed shops share the same structural grid as the window shader.
// The joints on the piers are the return of the chamfered stone, never
// applied stripes across the window. Set the leading arris just inside
// the sidewalk's 42 cm exclusion strip.
const span=3.017
const variant=[
  [0x12182b,0x4f1126,0x702039,0x301224],
  [0x0f1c31,0x603024,0x9a5136,0x391f22],
  [0x0b1729,0x202845,0x414462,0x1c203a],
  [0x0d1429,0x703421,0x9d5335,0x431c23],
  [0x100f1f,0x542034,0x772042,0x301226],
  [0x0e192c,0x311d26,0x623129,0x321c29],
]

function joint(d,x,w,pigment,deep) {
  const face=deep?.301:.212
  const back=deep?-.046:-.039
  const h=deep?6.648:4.247
  d.block(x,.112,(face+back)*.5,w,h-.112,face-back,pigment,'stone',.037)
  d.block(x,.107,.166,w+.071,.394,.408,navy,'stone')
  d.block(x,.49,.174,w+.111,.098,.452,slate,'stone')
  d.block(x,4.121,.157,w+.138,.131,.427,slate,'stone')
  if(!deep)return
  for(const s of [-1,1]) {
    const a=x+s*w*.301,b=a+s*w*.094
    d.panel(a,.593,.303,.051,3.519,black,'stone')
    d.panel(b,.608,.306,.013,3.49,edge,'stone')
    d.panel((a+b)*.5,4.562,.308,.048,1.715,black,'stone')
  }
  d.block(x,4.288,.157,w+.082,.078,.418,black,'stone')
  d.block(x,6.271,.157,w+.103,.128,.476,slate,'stone')
}

// Curved archivolt, viewed from the street. The soffit descends into
// the shadow below the outer molding. The entrance keeps a narrow
// highlight at each jamb, even on the darkened late-night façades.
function tympanum(d,top,inner,high,low) {
  const p=(i,r,z)=>[r*sin((i/9-1)*HALF),top+r*cos((i/9-1)*HALF),z]
  for(let j=0;j<18;j++) {
    const a=p(j,inner,.107),b=p(j+1,inner,.107)
    paint(d,[[0,top,.107],a,b],[high,low,low])
    for(const [r,z,k,w,c] of [[-.062,.133,.018,.162,black],[.018,.162,.018,.283,0x2b1929],
      [.018,.283,.087,.322,0x070819],[.087,.322,.128,.325,0x1c2949],[.128,.325,.236,.287,navy]]) {
      d.face([p(j,inner+r,z),p(j+1,inner+r,z),p(j+1,inner+k,w),p(j,inner+k,w)],c,'shade')
    }
    if(j%3===0&&j!==0)stroke(d,0,top,a[0],a[1],.153,.058,black)
  }
  d.block(0,top-.048,.188,inner*2+.062,.094,.164,black,'stone')
}

function compactLight(d,x,y,scale) {
  // Two translucent faces and a heavy metal cap meeting at a point.
  const a=[x-.109*scale,y,.318],b=[x,y,.413],c=[x+.109*scale,y,.318]
  const top=[x,y+.404*scale,.365],base=[x,y-.569*scale,.361]
  for(const [l,r,f] of [[a,b,0xf1b56e],[b,c,0xffd789]]) {
    paint(d,[l,r,base],[f,0xffdf99,0xa96039])
    paint(d,[l,r,top],[f,f,0xc67d48])
  }
  const point=s=>[s[0]+.009,s[1],s[2]+.004]
  for(const v of [a,b,c])for(const u of [top,base])
    d.face([v,point(v),point(u),u],black,'shade')
  d.block(x,y-.014,.357,.215*scale,.057*scale,.119,black,'stone')
  d.block(x,y-.192,.211,.091,.404,.238,black,'stone')
}

function portal(d,id,palette) {
  const [pigment,low,high,fade]=palette
  const round=id%3===0,portico=id%3===2
  const half=portico?1.435:1.32
  const top=round?2.942:3.776
  // Set the leaves behind the two splayed stone returns. The transom
  // and the cast lamps remain out on the original line of the façade.
  d.block(0,.104,-.319,5.763,4.676,.091,pigment,'stone')
  d.panel(0,.129,-.262,half*2+.272,top-.11,black,'stone')
  d.block(0,2.882,.012,half*2+.25,.084,.684,black,'stone')
  d.panel(0,2.901,.076,5.763,1.686,pigment,'stone')
  if(round)tympanum(d,top,half,high,fade)
  else {
    d.block(0,top,.211,half*2+.462,.194,.231,navy,'stone')
    d.block(0,top+.177,.208,half*2+.601,.061,.294,slate,'stone')
    wash(d,0,2.949,.108,half*2,.786,high,fade)
    for(let a=-2;a<=2;a++) d.panel(a*.506,2.91,.158,.058,.833,black,'stone')
    d.block(0,2.881,.176,half*2,.102,.136,black,'stone')
  }
  for(const s of [-1,1]) {
    const u=s*half*.5,w=half-.114,k=s*(half+.122)
    d.at(0,0,-.35,0,()=>{
      wash(d,u,.456,.113,w,1.331,low,high)
      wash(d,u,1.787,.113,w,1.116,high,fade)
      d.panel(u,.221,.114,w,.211,0x211724,'stone')
      for(const r of [-1,1])d.panel(u+r*w*.232,.44,.127,.037,2.488,black,'stone')
      for(const v of [.424,1.263,2.097])d.block(u,v,.159,half,.069,.069,black,'stone')
      d.block(s*.141,.977,.196,.072,.912,.043,0x31202c,'metal')
      d.block(s*.141,1.056,.263,.032,.664,.043,0x916048,'metal')
      for(const y of [1.046,1.692])d.block(s*.141,y,.229,.04,.037,.114,0x654241,'metal')
    })
    const w2=2.881-half
    d.panel(s*(half+w2*.5),.104,.074,w2,2.804,pigment,'stone')
    d.block(k,.114,.003,.229,top-.114,.635,navy,'stone',.043)
    d.panel(s*(half+.05),.198,.328,.011,top-.276,0x77423c,'metal')
    d.panel(s*2.316,.69,.081,.612,3.244,navy,'stone')
    d.panel(s*2.316,.742,.096,.478,3.142,0x090f20,'stone')
    if(!portico)compactLight(d,s*2.316,2.632,id===0?.874:.684)
  }
  d.block(0,.133,-.186,.085,2.824,.101,black,'stone')
  d.block(0,.117,.054,2*half+.199,.056,.721,0x243452,'stone')
}

function porch(d,size,wide) {
  d.block(0,3.922,.883,size,.233,1.816,navy,'stone',.127)
  d.block(0,4.106,.895,size+.093,.063,1.878,slate,'stone',.112)
  d.block(0,3.913,.842,size-.243,.026,1.686,0x301928,'shade',.114)
  const n=wide?3:1, brass=0x996138, umber=0x412134, z=1.176
  for(const v of [.306,1.751]){
    d.block(0,3.879,v,size-.212,.061,.097,umber,'metal')
    d.panel(0,3.887,v+.052,size-.291,.016,brass,'shade')
  }
  for(let i=-n;i<=n;i++) {
    const x=i*size/(n*2+1),r=size/(n*2+1)*.5-.079
    for(const s of [-1,1]){
      d.block(x+s*r,3.874,.996,.043,.071,1.433,brass,'metal')
      d.rod([x+s*.195,3.871,z],[x+s*(r-.031),3.884,.361],.017,brass,'metal',4)
    }
    d.column(x,3.794,z,.072,.12,brass,'metal',.246,8)
    d.column(x,3.426,z,.024,.382,umber,'metal',.024,6)
    d.column(x,3.369,z,.123,.116,brass,'metal',.044,8)
    d.column(x,3.178,z,.282,.197,umber,'metal',.131,10)
    d.column(x,3.146,z,.299,.043,brass,'metal',.296,10)
    d.column(x,3.068,z,.23,.078,0xffda9c,'shade',.269,10)
    d.column(x,2.982,z,.083,.086,0xfff1ce,'shade',.23,10)
    d.column(x,2.934,z,.034,.056,brass,'metal',.101,8)
    for(let j=0;j<5;j++){
      const a=j*TAU/5
      const pt=(r,y)=>[x+r*cos(a),y,z+r*sin(a)]
      d.rod(pt(.293,3.166),pt(.236,3.061),.016,brass,'metal',4)
      d.rod(pt(.236,3.061),pt(.071,2.976),.013,umber,'metal',4)
      d.rod(pt(.289,3.186),pt(.141,3.381),.011,brass,'metal',4)
    }
  }
  for(const side of [-1,1]) {
    const x=size*side*.409
    d.rod([x,4.163,1.627],[x,5.118,.271],.021,navy,'stone',5)
  }
}

function cornice(d,id,pigment) {
  d.block(0,4.218,.061,24.281,2.513,.124,pigment,'stone')
  d.block(0,6.311,.121,24.382,.16,.388,navy,'stone')
  d.block(0,6.471,.124,24.461,.066,.43,slate,'stone')
  d.block(0,6.537,.097,24.448,.202,.332,pigment,'stone')
  d.block(0,4.393,.122,24.321,.064,.322,slate,'stone')
  d.block(0,4.591,.169,5.792,1.478,.161,black,'stone')
  d.panel(0,4.673,.251,5.573,1.305,0x10162a,'stone')
  for(const side of [-1,1]) {
    const width=id===2||id===5?7.742:8.567
    const x=side*7.557
    d.panel(x,4.79,.138,width,1.092,black,'stone')
    d.panel(x,4.864,.143,width-.152,.941,navy,'stone')
    d.block(x,4.191,.112,8.991,.082,.239,black,'stone')
    d.block(x,.128,.078,9.114,.351,.159,navy,'stone')
    d.block(x,.479,.087,9.116,.072,.279,slate,'stone')
    for(let i=1;i<=3;i++) {
      const t=(i+.5)*span*side
      d.panel(t,4.943,.155,2.366,.791,pigment,'stone')
      d.panel(t,4.951,.161,2.371,.019,0x26304a,'stone')
    }
  }
}

export function streetBay(d,id) {
  const palette=variant[id]
  const dense=id===0||id===4
  for(let i=-4;i<=4;i++)if(i!==0) {
    const deep=dense||Math.abs(i)===1||Math.abs(i)===4
    joint(d,i*span,deep?.469:.298,palette[0],deep)
    if(Math.abs(i)===(id%2?2:3)){
      flambeau(d,i*span,2.284,deep?.307:.218,deep?.213:.164,
        id===2?0xaddade:0xffdf9c,id===2?0x9c8885:0xcd8242)
    }
  }
  cornice(d,id,palette[0])
  portal(d,id,palette)
  if(id%3===2)porch(d,id===2?6.556:23.175,id===5)
}
