import { Draft, TAU, sin, cos, tint } from './draft.js'

// Longitudinal stations for the fish, measured tail to rostrum. A low mouth,
// broad gill cover, lines of shields and unequal tail lobes give it the profile
// of a sturgeon even when only a little of the back breaks the surface.
const lines=[
  [-13.55,.027,.071,.207],[-12,.353,.557,.083],[-10.12,.534,.68,-.027],
  [-7.63,.711,.947,-.043],[-4.251,1.042,1.33,-.08],[-1.8,1.399,1.757,-.086],
  [.756,1.74,2.027,-.003],[3.825,2.073,2.165,.049],[6.288,2.217,2.101,.046],
  [8.257,2.023,1.843,-.004],[9.52,1.636,1.478,-.087],[10.447,1.243,1.129,-.13],
  [11.578,.888,.697,-.099],[13.423,.443,.339,.051],[14.43,.221,.156,.194],[14.776,.044,.064,.257]
]
const steel=0x20333c,oxide=0x753d24,iron=0x172028,green=0x215455
const brass=0xbf7b45,gold=0xffb464,bone=0xebd5a7,tar=0x090d13,blued=0x213e43
const warm=[2.51,1.019,.227],fire=[4.411,2.594,.751],jade=[.105,1.137,.673],star=[.317,1.749,1.536]
const sides=[-1,1],plate='armour'
function skin(z,t,r=0) {
  let j=1
  while(j<lines.length-1&&lines[j][0]<z)j++
  const a=lines[j-1],b=lines[j],u=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])))
  const q=k=>a[k]+(b[k]-a[k])*u
  return [(q(1)+r)*sin(t),q(3)+(q(2)+r)*cos(t),z]
}
function pipe(d,ps,lo,hi,c,n=5) {
  const r=i=>lo+(hi-lo)*i/(ps.length-1)
  for(let i=1;i<ps.length;i++)d.rod(ps[i-1],ps[i],r(i-1),c,plate,n,r(i))
}
const stroke=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

function carapace(d) {
  const colors=[iron,steel,blued,green,green,blued,steel,0x365452,0x6d775f,0xaba27b,0xd3b986,0xb58b62]
  for(let j=1;j<lines.length;j++){
    const a=lines[j-1][0],b=lines[j][0]
    for(let i=0;i<24;i++){
      const t=i*TAU/24,u=(i+1)*TAU/24
      const c=colors[Math.min(i,23-i)]
      const col=b>8&&i%23<2?brass:i<=3||i>=20?tint(c,.782):c
      d.face([skin(a,t),skin(b,t),skin(b,u),skin(a,u)],col,plate)
    }
  }
  for(const s of sides) {
    // Each course of the hull is riveted to a bright gill below. The tilted
    // joints follow the increasing depth of the rib, like a clinker strake.
    for(let j=0;j<16;j++){
      const z=7.056-1.201*j
      const arch=(t,u,r)=>skin(z-u+.318*sin(t*3.4)-.22*t,s*(.314+1.473*t),r)
      for(let i=0;i<7;i++){
        const a=i/7,b=(i+1)/7
        const face=(x,y,r,h,c)=>d.face([arch(a,x,r),arch(b,x,r),arch(b,y,h),arch(a,y,h)],c,plate)
        face(0,.319,.091,.217,j%3===0?brass:0xa0643c)
        face(.316,.948,.216,.082,i<3?0x336363:blued)
        face(.949,1.138,.073,.098,j<11?i===0||i>5?oxide:j<3?warm:jade:0x42816d)
        if(i>0&&i<6)d.rod(arch(a,.865,.159),arch(a,1.143,.157),.022,bronzeBrown,plate,4,.024)
      }
      pipe(d,stroke(7,t=>arch(t,.265,.239)),.054,.029,brass)
      for(const t of [.287,.704])d.ball(...arch(t,.153,.225),.067,.067,.067,gold,plate,5)
    }
    const seam=r=>stroke(28,u=>skin(10.823-u*23.16,s*(1.849+.037*sin(u*7)),r))
    pipe(d,seam(.112),.097,.022,oxide)
    pipe(d,seam(.198),.041,.015,gold,4)
    for(let j=0;j<18;j++){
      const z=8.1-j*1.133
      const a=(v,t,r)=>skin(z+v,s*t,r)
      const lo=a(-.19,2.271,.057),hi=a(.447,1.872,.072),tip=a(-.632,1.964,.207),ridge=a(.025,1.956,.297)
      d.face([lo,hi,ridge,tip],j%3?bronzeBrown:brass,plate)
      d.face([hi,tip,ridge],bone,plate)
      d.rod(hi,tip,.036,gold,plate,4,.013)
    }
  }
}
const bronzeBrown=0x88512f

function scutes(d) {
  for(let i=0;i<17;i++) {
    const z=9.938-1.276*i
    const h=1.036-.027*i+.78*Math.exp(-.79*(i-2)**2)
    const w=.521-.019*i
    const point=(x,y,v)=>[x,skin(z+v,0)[1]+y,z+v]
    const tip=point(0,h,-.963),nose=point(0,.061,.523),crest=point(0,h*.641,-.171)
    for(const s of sides) {
      const cheek=point(s*w,-.145,.16),aft=point(s*w*.8,-.152,-.807)
      d.face([nose,crest,cheek],brass,plate)
      d.face([crest,tip,aft,cheek],s>0?oxide:bronzeBrown,plate)
      d.face([tip,point(0,-.101,-1.125),aft],iron,plate)
      d.rod(cheek,tip,.048,brass,plate,4,.015)
    }
    pipe(d,[nose,crest,tip],.098,.018,i<5?gold:bone)
    d.ball(tip[0],tip[1],tip[2],.055,.075,.061,i<5?warm:star,plate,5)
    d.ball(0,skin(z-.832,0)[1]+.116,z-.832,.172,.127,.121,i<5?fire:jade,plate,6)
  }
}

// The large ocular port has a broad copper well, an inner rim and two
// reflections. Smaller running lights continue down the cheek.
function helm(d) {
  for(const s of sides) {
    for(const z of [8.135,8.448,10.273,11.295,13.31]){
      pipe(d,stroke(12,t=>skin(z-.403*sin(t*Math.PI),t*2.113*s,.071)),.092,.031,z===8.135?oxide:brass)
    }
    const eye=skin(9.259,s*1.265,.117)
    const orb=(u,v,z,x,y,w,c,n=12)=>d.ball(eye[0]+s*u,eye[1]+v,eye[2]+z,x,y,w,c,plate,n)
    orb(-.202,.005,0,.468,.817,.979,0x663d2c)
    orb(-.076,.019,.097,.472,.728,.796,brass)
    orb(.109,.023,.121,.347,.602,.694,iron)
    orb(.227,.031,.136,.28,.512,.578,gold)
    orb(.317,.021,.146,.271,.399,.501,[3.487,1.349,.274])
    orb(.555,.019,.183,.127,.362,.119,0x101719)
    orb(.68,.144,.203,.042,.06,.039,star,7)
    const hood=stroke(12,u=>[eye[0]+s*(.236+.431*sin(u*Math.PI)),eye[1]+.02+.466*sin(u*Math.PI)+.163*u,eye[2]+.869-2.068*u])
    pipe(d,hood,.124,.159,brass)
    const arch=stroke(9,u=>[eye[0]+s*(.041+.51*sin(u*Math.PI)),eye[1]+.219+.451*sin(u*Math.PI)+.128*u,eye[2]+.716-1.659*u])
    pipe(d,arch,.093,.115,oxide)
    for(let j=0;j<4;j++){
      const z=9.339-j*.403
      d.ball(...skin(z,1.744*s,.136),.108,.094,.103,j===3?star:warm,plate,6)
    }
    const bow=(a,r)=>stroke(18,u=>skin(7.842+6.853*u,(a+.11*sin(u*5.2))*s,r))
    pipe(d,bow(.861,.134),.219,.026,oxide)
    pipe(d,bow(.819,.264),.077,.019,gold)
    pipe(d,bow(1.578,.036),.062,.014,brass)
    const mouth=r=>stroke(14,u=>skin(9.201+3.414*u,(1.93+.508*u)*s,r))
    pipe(d,mouth(.091),.179,.062,tar,6)
    pipe(d,stroke(14,u=>skin(9.201+3.412*u,(2.047+.534*u)*s,.14)),.082,.051,bone)
    // Four light-sensitive barbels sweep under the bow.
    for(let j=0;j<2;j++){
      const strand=stroke(22,u=>{
        const v=u*u
        return [s*(.428+.274*j+2.217*u+.412*sin(Math.PI*u)), -.394-1.711*sin(u*2.812)-j*.315*u,12.498+j*.516+1.324*sin(Math.PI*u)-v*(3.77+1.791*j)]
      })
      pipe(d,strand,.112,.029,j?jade:bone,5)
      d.ball(...strand.at(-1),.109,.139,.112,star,plate,7)
    }
  }
  pipe(d,stroke(17,u=>skin(10.449+4.291*u,0,.077)),.174,.033,brass)
  // A glowing glass float sits in the cradle between the forward shields.
  d.ball(0,1.817,10.198,.277,.428,.296,fire,plate,9)
  for(const s of sides)pipe(d,[[.349*s,1.173,10.259],[.268*s,1.991,10.134],[.011,2.289,10.021]],.069,.044,brass)
  d.ball(0,2.28,10.032,.134,.116,.12,brass,plate,7)
}

function fan(d,rows,shade,trim,light) {
  // A membrane bows between the individual rays. It folds forward near
  // the attachment and flutes gradually out at the trailing edge.
  let last
  for(let j=0;j<rows.length;j++){
    const [a,b]=rows[j],w=j/(rows.length-1)
    const ray=stroke(5,t=>[a[0]+(b[0]-a[0])*t+.116*sin(t*3.1416)*cos(w*4),a[1]+(b[1]-a[1])*t+.198*sin(t*3.1416),a[2]+(b[2]-a[2])*t])
    if(last) {
      for(let i=1;i<ray.length;i++){
        const c=i===5?j%3===0?trim:tint(shade,1.38):i===4?shade:tint(shade,.604+.281*(j%2)+.046*i)
        d.face([last[i-1],ray[i-1],ray[i],last[i]],c,plate)
      }
      d.rod(last[5],ray[5],.046,j%5?light:trim,plate,4,.032)
      if(j%2===0)d.rod(last[4],ray[4],.031,gold,plate,4,.026)
    }
    pipe(d,ray,j?.072:.164,.017,j%4===0?gold:trim)
    if(j%3===0)pipe(d,ray.slice(3),.044,.025,light,4)
    if(j%3===0)d.ball(...b,.061,.062,.064,j%2?warm:star,plate,5)
    last=ray
  }
}

function fins(d) {
  for(const s of sides){
    const wing=(z,h,r,size)=>stroke(10,t=>{
      const q=s*(1.895+.158*t)
      return [skin(z-r*t,q,.037),[s*(size*(1-.42*t)),h+.91*t-.75*sin(t*Math.PI),z-r*(.62+1.224*t)]]
    })
    fan(d,wing(6.221,-1.414,4.641,6.026),0x1a595c,brass,jade)
    fan(d,wing(-3.112,-1.766,2.098,2.753),green,brass,gold)
  }
  fan(d,stroke(15,t=>{
    const z=-.753-7.981*t
    const lift=.159+3.561*(1-.758*t)*Math.pow(sin(Math.PI*(.053+.921*t)),.578)+.228*cos(t*33)
    return [skin(z,0,-.014),[.033*sin(t*11),skin(z,0)[1]+lift,z-1.374-1.886*sin(Math.PI*t)]]
  }),0x285757,brass,jade)
  for(const s of sides){
    const h=s===1?4.17:2.416
    fan(d,stroke(11,u=>{
      const z=-10.17-2.439*u
      return [[.0,s*.27,z],[.164*sin(u*4),s*(h*(1-u)**1.28+.23),-16.744+u*3.179+(s<0?.956:0)]]
    }),green,brass,s>0?jade:gold)
  }
}

export function forge(parent,material){
  const d=new Draft({armour:material},'The Sounding • lamp sturgeon')
  carapace(d)
  scutes(d)
  helm(d)
  fins(d)
  return d.finish(parent).children[0]
}
