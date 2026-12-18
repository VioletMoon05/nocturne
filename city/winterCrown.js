import { TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { domeProfile } from './winterIron.js'
import { sweep } from './quarterMould.js'
import { iron, bronze, brass, gilding, honey, champagne, celadon, jade, lavender } from './winterIris.js'

const pairs=[-1,1], bay=TAU/12, deep=0x1a2846, peacock=0x208698, midnight=0x293571
const polar=(a,r,y)=>[r*cos(a),y,r*sin(a)]

// The petal ribs run up the two shoulders of the existing curved dome.
// Offset along both axes; a radial offset alone disappears at the very
// top where the glass is almost horizontal. Leave the centre of every
// other pane open so the crown still reads as a greenhouse from below.
function roofflower(d,a,k){
  const tones=[deep,peacock,jade,peacock,midnight,k%2?lavender:celadon,0x267c94,champagne]
  const width=[.64,.83,.99,.716,.43,.221,.094,.037]
  const outer=(j,v=0,lift=0)=>{
    const [r,y]=domeProfile[j]
    const t=Math.min(1,(y-11)/7.65)
    return polar(a+v*width[j]*.125,r+.145+.094*sin(t*Math.PI)+lift,y+.165*t*t+lift*t)
  }
  for(const s of pairs){
    for(let j=1;j<domeProfile.length;j++){
      const p=outer(j-1,0,.115),q=outer(j,0,.115)
      const u=outer(j,s),v=outer(j-1,s)
      const g=tones[j-1],h=tones[j]
      paint(d,[p,q,u,v],[g,h,tint(h,.268),tint(g,.268)],'opal')
      d.rod(v,u,.044,brass,'metal',5)
      if(j<=3){
        const end=outer(j,s*.4,.096)
        const start=outer(j-1,s*.071,.119)
        d.rod(start,end,.031,j===1?gilding:bronze,j===1?'shade':'metal',5)
      }
    }
    // A pair of beaten bronze leaves opens against the sky.
    const base=outer(0,s,.039),b=outer(1,s*.657,.187)
    const c=outer(1,s*.169,.241),u=outer(2,0,.176)
    paint(d,[base,b,c],[bronze,champagne,0x90345e],'opal')
    paint(d,[b,c,u],[brass,0xc53e64,0xffd3a7],'opal')
    d.rod(b,u,.037,brass,'metal',5)
  }
  for(let j=1;j<domeProfile.length;j++)
    d.rod(outer(j-1,0,.131),outer(j,0,.131),.044,j<3?brass:gilding,j<3?'metal':'shade',5)
  // Heraldic fleurons mounted on the bronze buttresses.
  const tip=polar(a,7.126,14.609)
  const bottom=polar(a,7.426,11.097)
  d.rod(bottom,tip,.189,brass,'metal',8,.017)
  d.rod(polar(a,7.441,11.226),polar(a,7.532,12.137),.104,iron,'metal',8,.157)
  d.ball(...polar(a,7.498,12.519),.153,.438,.153,k%2?champagne:celadon,'diffuser',7)
  d.ball(...tip,.106,.219,.103,honey,'shade',6)
}

// The top lantern is a glazed drum held by twelve cusped ribs and a
// flared copper cap. Its warm core shows through a band of opal glass.
function apse(d,a){
  const seat=(t,y,r=1.374)=>polar(a+bay*t,r,y)
  const p=seat(.5,19.152,1.464)
  for(const s of pairs){
    const root=seat(.5+.499*s,18.823),q=seat(.5+.322*s,19.142,1.471)
    const tip=seat(.5,19.611,1.339),u=seat(.5,18.821)
    paint(d,[root,u,p,q],[midnight,deep,celadon,peacock],'opal')
    paint(d,[q,p,tip],[jade,celadon,champagne],'opal')
    d.rod(root,q,.046,bronze,'metal',4)
    d.rod(q,tip,.034,brass,'metal',4)
    const st=seat(.5+.491*s,19.737)
    const esc=seat(.5+.328*s,20.213)
    const apex=seat(.5,20.401)
    d.rod(st,esc,.042,brass,'metal',4)
    d.rod(esc,apex,.036,brass,'metal',4)
    paint(d,[st,seat(.5+.495*s,20.554),apex,esc],[bronze,iron,deep,jade],'opal')
    const eave=seat(.5+.492*s,20.688,1.788),support=seat(.5,20.353,1.438)
    paint(d,[eave,support,seat(.5,20.669,1.774)],[brass,deep,champagne],'opal')
  }
  d.ball(...p,.088,.123,.088,honey,'diffuser',6)
  const curve=[[1.826,20.693],[1.39,20.827],[1.102,21.152],[.702,21.669],[.376,21.805],[.249,22]]
  const rib=(j,t,f=0)=>seat(t,curve[j][1]+f*.47,curve[j][0]+f)
  for(let j=1;j<curve.length;j++){
    const lo=j<2?0x237275:deep,hi=j===2?peacock:0x185967
    for(const s of [0,1])
      paint(d,[rib(j-1,s),rib(j,s),rib(j,.5,.059),rib(j-1,.5,.059)],
        [tint(lo,.376),tint(hi,.416),hi,lo],'opal')
  }
  sweep(d,curve.map((_,j)=>rib(j,0)),.046,brass,'metal',5)
  d.rod(rib(0,0),rib(0,1),.067,brass,'metal',5)
  d.rod(seat(0,18.711,1.371),seat(0,20.561,1.382),.066,brass,'metal',6)
}

export function domeJewels(d){
  for(let k=0;k<12;k++){
    const a=k*bay,b=a+bay/2
    roofflower(d,a,k)
    apse(d,a)
    const h=polar(b,6.102,15.593)
    for(const s of pairs){
      // A second arch grows out of the skirt between the major ribs.
      const arc=(j)=>polar(b+s*[.214,.197,.158,.095,0][j],
        [7.224,7.118,6.923,6.574,6.102][j],[11.22,12.837,13.721,14.719,15.593][j])
      for(let j=0;j<4;j++)d.rod(arc(j),arc(j+1),.046,brass,'metal',5)
      const p=polar(b,7.21,11.264),q=polar(b+s*.134,7.22,11.266)
      const u=polar(b+s*.059,7.243,12.612),v=polar(b,7.199,13.076)
      paint(d,[p,q,u,v],[deep,0x814f78,peacock,celadon],'opal')
      d.rod(v,q,.038,brass,'metal',4)
      d.rod(arc(3),polar(b,6.29,15.046),.026,brass,'metal',4)
    }
    d.ball(...h,.101,.127,.112,k%2?celadon:champagne,'diffuser',6)
    d.ball(...polar(b,7.274,11.909),.124,.3,.124,k%2?champagne:celadon,'diffuser',7)
  }
  for(const [y,r,v,col]of [[18.713,1.651,.039,honey],[18.877,1.438,.071,bronze],[20.426,1.473,.064,brass],
    [21.932,.415,.095,brass],[22.372,.168,.062,bronze]])
    d.ring(0,y,0,r,v,col,col===honey?'shade':'metal',24)
  d.column(0,22.402,0,.059,.583,brass,'metal',.016,8)
  d.ball(0,22.967,0,.06,.129,.06,honey,'diffuser',6)
}
