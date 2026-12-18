import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { copper, gilt, ivory, antique, jet, midnight, sides, star } from './westBlockMetal.js'

const shell=0xffdba2,pearl=0xffefce,red=0xdc4123,steel=0x426277,rust=0x933831
const blue=0x1b3550,cyan=0x46a1ad
const offset=1.691,yaw=-.427

// Continue the flare of each return to the actual wall. The far side is
// almost three metres deeper than the near side because of the yaw.
function stern([x,y,z],t=1){
  const v=(.076-offset+sin(yaw)*x-cos(yaw)*z)*t
  return [x-v*sin(yaw),y,z+v*cos(yaw)]
}

// Bow loft. The stem rises with the sheer line and leans out from
// the boot stripe. Porthole lips all sit on the actual curved hull.
function bow(s,t,h,bias=0) {
  const x=s*3.437*(1-.089*t-.911*t*t)*(.657+.343*Math.sqrt(h))
  const y=.103+3.513*h+(.236+.377*h)*t*t
  return [x+s*bias*.387,y,t*(2.117+1.285*h)+bias]
}

function ports(d,s,t,h){
  const q=(a,r,bias)=>bow(s,t+.026*r*cos(a),h+.029*r*sin(a),bias)
  for(let i=0;i<10;i++){
    const a=i*TAU/10,b=(i+1)*TAU/10
    d.face([q(a,1,.069),q(b,1,.069),q(b,.683,.079),q(a,.683,.079)],i<6?gilt:copper,'inlay')
  }
  d.face(Array.from({length:10},(_,j)=>q(j*TAU/10,.681,.078)),t>.601?pearl:0xf2b683,'silkGlass')
}

function hull(d){
  const bands=[0,.103,.142,.173,.276,.669,.813,.934,.973,1]
  const color=[rust,red,0xf2d298,blue,blue,0x254b5b,blue,gilt,shell]
  for(const s of sides){
    for(let i=1;i<bands.length;i++){
      const p=bow(s,0,bands[i-1]),q=bow(s,0,bands[i])
      const c=color[i-1]
      patch(d,[p,q,stern(q),stern(p)],[tint(c,.68),tint(c,.92),tint(c,.38),tint(c,.33)],'silkGlass')
    }
    for(const h of [.174,.667,.934,1]){
      const p=bow(s,0,h,.016)
      d.rod(p,stern(p),h===1?.044:.029,h===1?gilt:antique,'inlay',5)
    }
    if(s>0)for(let k=0;k<5;k++){
      const q=(a,r)=>{
        const p=bow(s,0,.862+.027*r*sin(a))
        p[0]+=.027
        return stern(p,.094+k*.168+.038*r*cos(a))
      }
      for(let j=0;j<10;j++){
        const a=j*TAU/10,b=(j+1)*TAU/10
        d.face([q(a,1),q(b,1),q(b,.681),q(a,.681)],gilt,'inlay')
      }
      d.face(Array.from({length:10},(_,j)=>q(j*TAU/10,.681)),0xefaf70,'silkGlass')
    }
    for(let i=0;i<22;i++){
      const a=i/22,b=(i+1)/22
      for(let j=0;j<bands.length-1;j++){
        const lo=bands[j],hi=bands[j+1]
        const c=color[j],w=.413+.613*Math.abs(cos(.16+i*.079+s*.417))
        patch(d,[bow(s,a,lo),bow(s,b,lo),bow(s,b,hi),bow(s,a,hi)],
          [tint(c,w*.77),tint(c,w*.661),tint(c,w),tint(c,w*1.066)],'silkGlass')
      }
      for(const h of [.174,.667,.934,1]){
        d.rod(bow(s,a,h,.016),bow(s,b,h,.016),h===1?.044:.029,h===1?gilt:antique,'inlay',5)
      }
      if(i%3===1&&i<21)d.rod(bow(s,a,.179,.008),bow(s,a,.93,.008),.013,steel,'brass',4)
      const cap=u=>bow(s,u,1),center=u=>[0,cap(u)[1],cap(u)[2]]
      d.face(i<21?[cap(a),cap(b),center(b),center(a)]:[cap(a),cap(b),center(a)],0x72462c,'walnut')
      const foot=u=>bow(s,u,0),keel=u=>[0,foot(u)[1],foot(u)[2]]
      d.face(i<21?[foot(a),foot(b),keel(b),keel(a)]:[foot(a),foot(b),keel(a)],0x6e2732,'shell')
      const stake=t=>{const [x,y,z]=cap(t);return [x,y+.28,z]}
      d.rod(stake(a),stake(b),.026,ivory,'inlay',5)
      d.rod(cap(a),stake(a),.02,copper,'brass',4)
    }
    for(let i=0;i<10;i++){
      const t=.232+i*.074
      ports(d,s,t,.863)
      if(i<7)ports(d,s,t+.034,.736)
    }
    // Powder-blue anchor hawse on the fore quarter.
    d.ball(...bow(s,.812,.542,.043),.268,.19,.146,antique,'brass',10)
    d.ball(...bow(s,.812,.542,.133),.224,.141,.127,jet,'shell',8)
    for(let i=0;i<5;i++)d.ball(...bow(s,.812,.412-.064*i,.084),.086,.121,.094,i%2?steel:0x956047,'inlay',6)
  }
  const p=bow(1,0,0),q=bow(-1,0,0)
  d.face([p,q,stern(q),stern(p)],0x6e2732,'shell')
  const a=bow(1,0,1),b=bow(-1,0,1)
  d.face([a,b,stern(b),stern(a)],0x72462c,'walnut')
  for(let i=0;i<bands.length-1;i++)d.rod(bow(1,1,bands[i]),bow(1,1,bands[i+1]),.063,copper,'brass',6)
  star(d,0,3.393,3.217,.36,.384,ivory,8)
}

function bridge(d,y,width,depth,height,n){
  const at=(k,v,b=0)=>[(width+b)*sin(k),(y+height*v),(depth+b)*cos(k)]
  const count=n*2+1
  for(const s of sides){
    const side=(v,t,r)=>stern(at(s*Math.PI/2,v,r),t)
    for(const [a,b,c,r] of [[0,.138,copper,.122],[.138,.29,shell,.073],[.29,.779,jet,0],[.779,.956,pearl,.047],[.956,1.032,gilt,.128]]){
      const u=side(a,0,r),v=side(b,0,r)
      d.face([u,v,stern(v),stern(u)],c,'silkGlass')
    }
    if(s>0)for(let i=0;i<8;i++){
      const a=(i+.113)/8,b=a+.096
      patch(d,[side(.324,a,.024),side(.324,b,.024),side(.736,b,.024),side(.736,a,.024)],
        [0xeeac65,0xd78444,0x914327,0xd5823d],'silkGlass')
      d.rod(side(.284,a,.064),side(.899,a,.064),.029,copper,'brass',5)
    }
  }
  for(const h of [0,1]){
    const p=at(Math.PI/2,h,.126),q=at(-Math.PI/2,h,.126)
    d.face([p,q,stern(q),stern(p)],h?copper:jet,'shell')
  }
  for(let j=0;j<count;j++){
    const a=(j/count-.5)*Math.PI,b=a+Math.PI/count
    const strip=(lo,hi,c,kind,bias=0)=>{
      d.face([at(a,lo,bias),at(b,lo,bias),at(b,hi,bias),at(a,hi,bias)],c,kind)
    }
    strip(0,.137,antique,'brass',.122)
    strip(.136,.29,tint(shell,.79),'silkGlass',.073)
    strip(.289,.782,jet,'shell')
    strip(.779,.957,tint(pearl,.784),'silkGlass',.047)
    strip(.956,1.032,gilt,'inlay',.128)
    const p=a+.027,q=b-.027
    patch(d,[at(p,.326,.022),at(q,.326,.022),at(q,.736,.022),at(p,.736,.022)],
      j%7===1?[steel,cyan,midnight,blue]:[0xffd898,0xeb9763,0x985732,0xffc57d],'silkGlass')
    d.rod(at(a,.248,.043),at(a,.934,.043),.038,gilt,'inlay',5)
    d.face([at(a,1,.126),at(b,1,.126),[0,y+height,0]],copper,'brass')
    d.face([at(a,0,.129),at(b,0,.129),[0,y,0]],jet,'shell')
  }
}

function topDeck(d){
  bridge(d,3.659,3.099,2.147,.842,10)
  bridge(d,4.494,2.924,1.948,.895,9)
  bridge(d,5.385,2.367,1.649,.79,8)
  for(const s of sides){
    const x=s*2.435
    d.rod([x,5.252,.714],[x,5.949,.714],.092,copper,'brass',7)
    d.ball(x,6.038,.714,.152,.188,.149,s<0?0x4bde98:0xfc351e,'silkGlass',8)
    for(let i=0;i<2;i++){
      const z=.297+.655*i
      d.ball(s*3.084,4.67,z,.236,.154,.423,shell,'silkGlass',8)
      d.rod([s*3.207,4.568,z],[s*2.624,5.42,z],.029,copper,'brass',5)
      d.rod([s*3.106,4.644,z],[s*2.612,4.644,z],.081,antique,'brass',5)
    }
    const rise=s<0?1.831:2.412
    const station=(t,k=0)=>[.843*s+.297*t,6.143+t*rise,.524+k]
    for(const [a,b,c,m] of [[0,.16,copper,'brass'],[.159,.719,red,'silkGlass'],[.719,.812,ivory,'silkGlass'],[.812,1,midnight,'shell']])
      d.rod(station(a),station(b),.528,c,m,16,.53,false)
    d.rod(station(.976),station(1.01),.583,gilt,'inlay',16,.58,true)
    for(let i=-1;i<=1;i++)d.rod(station(.099,.531+i*.058),station(.967,.531+i*.058),.029,antique,'brass',5)
  }
  const mast=[0,9.517,2.658]
  d.rod([0,3.483,2.658],mast,.093,gilt,'inlay',8,.057)
  d.rod([-1.029,8.111,2.658],[1.029,8.111,2.658],.052,copper,'brass',6)
  d.ball(...mast,.104,.104,.104,ivory,'shade',7)
  for(const s of sides){
    const base=bow(s,.477,1,.034)
    d.rod(mast,base,.019,chromeLine,'inlay',5)
    d.rod([s,8.108,2.658],base,.012,copper,'brass',4)
    for(let j=1;j<8;j++){
      const f=j/8,t=mast.map((x,k)=>x*(1-f)+base[k]*f)
      d.ball(...t,.047,.053,.041,j%3?ivory:0xd76f44,'shade',6)
    }
  }
  const flag=(t,y)=>[t*1.412,9.308+.156*sin(t*TAU)+y*(1-.37*t),2.658+.24*sin(t*Math.PI)]
  for(let j=0;j<11;j++){
    const a=j/11,b=(j+1)/11
    for(let k=0;k<3;k++)d.face([flag(a,-k*.201),flag(b,-k*.201),flag(b,-(k+1)*.201),flag(a,-(k+1)*.201)],k===1?ivory:red,'silkGlass')
  }
}
const chromeLine=0x9ab3b6

export function liner(d){
  d.at(-3.616,6.491,offset,yaw,()=>{
    hull(d)
    topDeck(d)
  })
}
