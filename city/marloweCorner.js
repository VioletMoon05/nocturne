import { HALF, TAU, cos, sin, tint } from './draft.js'
import { hoop, wheel } from './movement.js'
import { patch } from './pigment.js'
import { portrait } from './marlowePortrait.js'

const blue=0x152441, black=0x0c1123, brass=0xb5744a, shell=0xffcc83
const old=0x613d35, wine=0x45132c, ruby=0xe72c45, light=0xffe2b5, sea=0x71c2d4

// Angular sockets over the chamfer carry the entire weight of the advert.
// A double row of lamps in the underslung tray washes the peacock grille.
function socket(d){
  d.block(0,.184,-.284,1.218,6.034,.651,blue,'metal',.097)
  for(const [y,w,h,z,c] of [[.157,1.339,.319,.132,black],[.486,1.292,.062,.107,brass],
    [.554,1.21,.09,.085,old],[4.832,1.445,.138,.236,brass],[4.968,1.574,.331,.338,blue],
    [5.289,1.731,.116,.477,old],[5.41,1.862,.148,.594,brass]]){
    d.block(0,y,z*.389-.291,w,h,z*1.222+.582,c,'metal',.061)
  }
  for(const s of [-1,1]){
    d.block(s*.524,.604,.022,.122,4.241,.143,old,'metal',.027)
    d.panel(s*.524,.871,.098,.026,3.704,brass,'shade')
    for(let j=0;j<3;j++){
      const x=s*(.407-.117*j),h=1.711+j*.268
      d.chain([[.024*s,.883+j*.178,.072],[x,h,.085],[x,h+1.534,.081]],.023,brass,'metal',4)
      d.chain([[0,h+.697,.087],[x,h+1.193,.108],[0,h+1.743,.084]],.014,j===1?brass:old,'shade',4)
    }
  }
  const y=3.659
  wheel(d,0,y,.137,.432,.151,old,'metal',16)
  hoop(d,0,y,.156,.42,.034,shell,'shade',24)
  d.ball(0,y,.166,.251,.294,.153,shell,'shade',10)
  for(let i=0;i<12;i++){
    const a=i*TAU/12
    d.rod([.263*cos(a),y+.282*sin(a),.21],[.347*cos(a),y+.347*sin(a),.183],.029,brass,'metal',5,.012)
  }
}

function soffit(d){
  d.block(0,5.436,-1.953,1.942,.678,1.124,blue,'metal',.115)
  d.block(0,5.593,-1.763,2.131,.084,1.317,brass,'metal',.09)
  for(const [y,w,h,z,t,c] of [
    [5.531,2.473,.35,-.773,1.764,black],[5.84,3.471,.196,-.688,2.044,old],
    [6.031,4.887,.254,-.594,2.262,blue],[6.267,5.732,.091,-.447,2.211,brass],
    [6.348,5.644,.254,-.473,2.112,black],[6.591,5.461,.094,-.505,1.914,old]
  ])d.block(0,y,z,w,h,t,c,'metal',.164)
  d.panel(0,6.283,.667,5.342,.042,shell,'shade')
  for(let j=-8;j<=8;j++){
    const x=j*.294
    d.panel(x,6.443,.592,.158,.052,j%4===0?sea:shell,'shade')
    if(j===0)continue
    d.column(x,6.184,.351,.091,.112,old,'metal',.124,8)
    d.ball(x,6.183,.351,.072,.064,.072,j%3?shell:light,'lamp',6)
  }
  for(const s of [-1,1]){
    const pt=(x,y,z)=>[x*s,y,z]
    for(let i=0;i<4;i++){
      const x=.841+i*.367,y=5.168+i*.125
      const a=pt(.422,y,-.893),b=pt(x,6.201,.297),c=pt(x+.26,6.214,.179)
      patch(d,[a,b,c],[black,i%2?0x1b4c67:brass,old],'shade')
      d.rod(a,b,.063,old,'metal',6,.035)
    }
  }
}

// Diffusing glass steps and pressed copper ribs. The ribs tilt back
// towards the body so the high point still reads from the side streets.
function pilaster(d,s){
  for(let i=0;i<3;i++){
    const lx=2.598+.247*i,x=s*lx,z=-.047-.283*i
    const y=6.414+.638*i,h=6.834-.112*i
    d.block(x,y,z-.364,.298,h,.848,i===1?brass:blue,'metal',.061)
    for(const f of [-1,1]){
      d.block(x+f*.102,y+.064,z+.071,.053,h-.094,.092,i===0?brass:old,'metal')
      d.panel(x+f*.102,y+.151,z+.128,.021,h-.273,i===0?shell:brass,'shade')
    }
    for(let k=0;k<6;k++){
      const base=y+.211+k*1.046
      const pt=(u,v,t)=>[x+u,base+v,z+t]
      for(const a of [-1,1]){
        const center=i===1?0x6b1627:i===2?0x173555:0x96623e
        const edge=i===1?ruby:i===2?sea:shell
        patch(d,[pt(a*.068,.431,.109),pt(0,.954,.112),pt(0,.413,.171),pt(0,.009,.112)],
          [tint(edge,a===s?.43:.77),center,edge,center],'shade')
      }
    }
    d.rod([x,y+.035,z-.303],[s*.944,y+1.641,-2.38],.078,old,'metal',6)
    d.rod([x,y+h-.142,z-.347],[s*.812,y+h-1.235,-2.836],.064,brass,'metal',6)
    d.column(x,y+h-.019,z-.087,.142,.849,brass,'metal',.039,8)
    d.ball(x,y+h+.702,z-.087,.084,.152,.084,light,'shade',8)
  }
}

function crest(d){
  d.block(0,12.948,-.346,5.546,.143,1.219,brass,'metal',.113)
  d.block(0,13.087,-.431,5.711,.299,1.418,blue,'metal',.151)
  d.panel(0,13.117,.29,5.304,.043,shell,'shade')
  for(let j=-6;j<=6;j++){
    const x=.374*j,h=4.26-.268*Math.abs(j)
    const z=-.178-.072*Math.abs(j)
    d.block(x,13.313,z-.378,.369,h,.895,j%2?black:blue,'metal',.074)
    d.block(x,13.509,z-.008,.271,h-.116,.351,j%2?brass:old,'metal',.038)
    d.panel(x,13.549,z+.178,.202,h-.286,black,'shade')
    const v=(u,y,t)=>[x+u,13.544+y*h,z+t]
    const c=j===0?ruby:j%2?0x3a6e7d:0xd79048
    const e=j===0?0xff7750:j%2?sea:shell
    for(const s of [-1,1]){
      patch(d,[v(s*.097,.721,.197),v(0,.041,.198),v(0,.641,.332),v(0,.942,.199)],
        [tint(c,.16),tint(c,.064),s===1?e:c,c],'shade')
      d.rod(v(.153*s,.271,.156),v(.153*s,1.014,.158),.026,brass,'metal',6,.013)
    }
    d.column(x,13.375+h,z-.04,.147,.413,brass,'metal',.047,6)
  }
  for(let i=0;i<2;i++){
    const rad=2.166+i*.16
    for(let j=0;j<24;j++){
      const p=k=>[rad*cos(k*HALF/12),13.342+rad*sin(k*HALF/12),.413+i*.031]
      d.rod(p(j),p(j+1),i?.031:.052,i?shell:brass,i?'shade':'metal',6)
    }
  }
  for(const s of [-1,1]){
    const pt=(x,y,z)=>[x*s,y,z]
    for(let j=0;j<5;j++){
      const a=j*HALF/5+.186
      const p=(phi,r,z)=>pt(r*cos(phi),13.36+r*sin(phi),z)
      const top=p(a,2.062,.448)
      patch(d,[p(a-.111,.378,.532),p(a-.113,1.63,.375),top,p(a,1.419,.554)],
        [wine,ruby,shell,brass],'shade')
      patch(d,[p(a,.37,.523),p(a+.096,1.595,.379),top,p(a,1.419,.554)],
        [old,brass,light,ruby],'shade')
      d.rod(p(a,.408,.571),top,.026,brass,'metal',5,.018)
    }
  }
}

export function marloweCorner(ctx,d){
  d.at(35.406,0,-60.594,-1.5*HALF,()=>socket(d))
  // The two-storey bay behind the sign projects out to 19.51 metres
  // on the diagonal. Set the face of the cabinet at 20.20 metres.
  d.at(33.713,0,-62.287,-1.5*HALF,()=>{
    soffit(d)
    d.block(0,6.564,-.417,5.066,6.451,.824,black,'metal',.088)
    d.at(0,6.674,0,0,()=>portrait(d))
    for(const s of [-1,1]){
      d.block(s*2.436,6.634,.017,.094,6.392,.311,brass,'metal',.028)
      d.panel(s*2.442,6.718,.186,.027,6.148,light,'shade')
      pilaster(d,s)
      for(const y of [7.014,9.446,12.638,13.496,15.132]){
        const reach=y>14?1.04:1.88
        d.rod([s*reach,y,-.433],[s*.253,y,-3.073],.118,black,'metal',6)
        d.rod([s*reach,y,-.596],[s*.507,y-1.321,-2.643],.062,brass,'metal',6)
      }
    }
    crest(d)
  })
  // Slice the diagonal into three boxes for aerial clearance instead of
  // obstructing the pavements with a single oversized collision envelope.
  for(const i of [-1,0,1]){
    const p=[33.774+i*1.45,5.414,-62.226+i*1.45,2.45,i?9.668:12.572,2.45]
    ctx.nav.air(...p)
    ctx.nav.tower(...p,.398)
  }
}
