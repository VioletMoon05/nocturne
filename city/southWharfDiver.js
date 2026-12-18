import { TAU, tint, sin, cos } from './draft.js'
import { bronze, copper, brass, iron, navy, oxide, coal, verdigris, amber, ice, pearl, sides } from './southWharfAlloy.js'

const brassRose=0xdf7f3f

function port(d,x,y,z,r,lit,face=false){
  d.rod([x,y,z-r*.31],[x,y,z],r*1.157,bronze,'bronze',24,r*1.123,true)
  d.boss(x,y,z,r*1.093,brass,'screw',32,r*.143)
  d.boss(x,y,z+r*.139,r*.979,coal,'plate',28,r*.066)
  d.bezel(x,y,z+r*.223,r*.872,r*.071,copper,'bronze',26)
  d.ball(x,y,z+r*.191,r*.844,r*.844,r*.247,lit,'lens',22)
  const count=face?16:8
  for(let i=0;i<count;i++){
    const t=(i+.5)*TAU/count
    d.boss(x+cos(t)*r,y+sin(t)*r,z+r*.165,r*.061,iron,'plate',6,r*.079)
  }
  for(let i=-2;i<=2;i++){
    const u=i*(face?.321:.357)
    const h=Math.sqrt(.86**2-u*u)
    const span=q=>z+r*(.467-.239*(q*q+u*u))
    for(let k=-2;k<2;k++){
      const a=h*k/2,b=h*(k+1)/2
      if(i%2||!face)d.rod([x+u*r,y+a*r,span(a)],[x+u*r,y+b*r,span(b)],r*.043,brassRose,'bronze',6)
      if(face&&i%2)d.rod([x+a*r,y+u*r,span(a)],[x+b*r,y+u*r,span(b)],r*.043,copper,'bronze',6)
    }
  }
  if(face)for(const s of sides){
    d.bar(x+s*r*1.077,y,z+.1,r*.239,r*.547,r*.224,brass,'screw')
    d.column(x+s*r*1.092,y-.372*r,z+.168,.087,r*.744,copper,'bronze',.087,8)
  }
}

function hose(d,points,r){
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    d.rod(a,b,r,0x27192a,'plate',9)
    if(i%2===0)d.rod(a,b,r*1.017,bronze,'bronze',9)
    d.ball(...b,r,r,r,0x291d28,'plate',5)
  }
}

function bonnet(d){
  // The collar and breastplate flare onto the shoulders. A split guard
  // at the bottom catches the light under the inspection glass.
  d.ball(0,12.761,1.64,2.633,2.553,2.398,brassRose,'screw',34)
  d.column(0,10.237,1.641,2.22,2.013,copper,'screw',2.526,30)
  for(const [y,r,h,c] of [[10.166,2.38,.237,bronze],[10.41,2.373,.146,brass],[10.589,2.3,.212,oxide],[10.831,2.389,.111,brass]]){
    d.column(0,y,1.641,r,h,c,'screw',r*.996,32)
  }
  const p=(t,k)=>[sin(t)*(2.1+k*1.926),10.26-k*(1.448-.442*sin(t)**2),1.641+cos(t)*(2.08+.757*k)]
  for(let j=-11;j<11;j++){
    const a=j*.142,b=a+.142
    d.face([p(a,0),p(a,1),p(b,1),p(b,0)],j%2?0xc76b40:0xbc6236,'bronze')
    d.rod(p(a,.886),p(b,.886),.109,brass,'screw',6)
    d.rod(p(a,1),p(b,1),.096,copper,'bronze',6)
    if(j%2===0)d.boss(...p(a,.717),.119,brass,'bronze',7,.196)
  }
  for(const s of sides){
    d.at(0,12.683,1.625,s*1.147,()=>port(d,0,0,2.726,.871,0x98ffea))
    const x=2.29*s
    d.boss(x,11.608,2.887,.441,bronze,'plate',10,.286)
    d.boss(x,11.608,3.181,.358,brass,'bronze',10,.156)
    d.boss(x,11.608,3.359,.267,coal,'plate',12,.081)
    for(let j=-1;j<=1;j++)d.bar(x,11.609+j*.115,3.459,.418,.041,.053,copper,'bronze')
    d.rod([s*1.426,14.728,1.63],[s*1.631,15.554,1.63],.236,brass,'bronze',8)
    d.rod([s*1.517,15.069,1.63],[s*1.683,15.627,1.63],.311,bronze,'bronze',10,.296,true)
  }
  port(d,0,12.604,4.034,1.417,0x8bf8ea,true)
  d.boss(0,14.613,3.226,.413,copper,'bronze',12,.223)
  d.boss(0,14.613,3.458,.327,amber,'bulb',12,.138)
  // The air inlet doubles back to the overhead tanks and enters the
  // top valve behind the forehead.
  const curve=Array.from({length:41},(_,j)=>{
    const t=j/40
    return [1.646+3.624*t+.904*sin(TAU*t)*t,15.499+1.282*sin(t*Math.PI)-3.37*t*t,1.641-.636*t+.966*sin(3.14159*t)]
  })
  hose(d,curve,.199)
  d.column(5.257,9.619,1.02,.366,2.621,copper,'bronze',.366,9)
  for(const y of [9.733,10.393,11.622]){
    d.column(5.257,y,1.02,.433,.17,iron,'bronze',.433,10)
    d.block(5.257,y+.018,.509,.811,.134,.763,copper,'bronze')
    d.boss(5.257,y+.083,1.399,.068,brass,'bronze')
  }
  d.column(5.257,12.155,1.02,.412,.148,brass,'screw',.411,10)
}

function relief(d,s){
  // The two cobalt fins taper from the terminal down to the front doors.
  for(let i=0;i<6;i++){
    const x=s*(3.862+i*1.087),y=9.143+i*.158,h=6.848-i*.583
    const col=i%2?0x1b425d:0x18636a
    d.block(x,y,.143,1.081,h,.663,col,'plate',.076)
    d.block(x,y+h-.236,.269,1.203,.227,.763,bronze,'bronze')
    const top=[x,y+h-.519,.716]
    d.face([[x,y+.363,.687],[x-.417,y+h*.689,.611],top],tint(ice,.89-.067*i),'glass')
    d.face([top,[x+.417,y+h*.689,.611],[x,y+.363,.687]],0x1b7da0,'glass')
    d.rod([x,y+.363,.699],top,.038,brass,'bronze',4)
    for(const t of sides)d.rod([x+t*.472,y+.342,.527],[x+t*.472,y+h-.217,.527],.057,copper,'bronze',4)
    d.boss(x,y+h-.103,.746,.079,pearl,'bulb')
  }
  for(let j=0;j<4;j++){
    const x=s*(7.307+j*.584)
    d.block(x,8.982+j*.021,.778-j*.039,.578,1.841-.304*j,.396,j%2?iron:verdigris,'plate',.048)
    d.panel(x,9.134,1.011-j*.039,.194,1.591-.281*j,ice,'wake')
  }
}

export function wharfDiver(ctx,d) {
  d.at(120,0,178.791,Math.PI,()=>{
    d.block(0,8.689,.387,20.173,.564,1.972,navy,'plate',.183)
    d.block(0,8.977,1.384,19.773,.164,.39,copper,'bronze')
    for(const s of sides) {
      d.block(s*2.695,8.91,-.347,.371,9.571,.716,iron,'plate')
      d.rod([s*2.695,17.641,-.427],[s*2.695,10.124,-3.921],.148,copper,'bronze',7)
      d.rod([s*1.969,8.856,.811],[s*1.969,9.224,3.664],.12,copper,'bronze',6)
      relief(d,s)
    }
    bonnet(d)
    d.block(0,16.992,.261,9.157,1.89,.663,navy,'plate',.115)
    d.print(5,0,17.15,.616,8.977,1.579,tint(ice,1.411))
    d.print(6,0,16.569,.623,5.713,.539,pearl)
    for(const h of [16.517,18.925])d.bar(0,h,.331,9.371,.106,.727,copper,'bronze')
    for(let j=-10;j<=10;j++)d.boss(j*.431,18.931,.727,.058,amber,'bulb')
    for(const s of sides) {
      for(let j=0;j<3;j++){
        const a=(4.715+j*.107)*s,b=(7.663-j*.712)*s
        d.rod([a,17.277+j*.394,.436],[b,16.463+j*.414,.388],.097,brass,'bronze',6)
      }
    }
    d.block(0,16.566,.261,5.884,.552,.643,iron,'plate')
    // The old receiving lettering sat directly behind a horizontal
    // flange. Repaint the name on a raised plate just clear of it.
    d.block(0,6.922,.562,10.917,1.721,.271,navy,'plate',.107)
    d.print(14,0,6.986,.712,10.726,1.594,tint(pearl,1.654))
    for(const y of [6.967,8.559])d.bar(0,y,.694,10.911,.072,.09,brass,'bronze')
    d.bar(0,6.642,.497,16.473,.112,.273,amber,'bulb')
    for(const s of sides){
      const x=7.871*s
      d.block(x,6.71,.342,4.222,1.898,.376,iron,'plate',.109)
      d.print(s<0?13:8,x,7.231,.537,4.017,.829,pearl)
      d.block(9.526*s,1.057,.443,2.297,4.886,.351,navy,'plate',.092)
      d.print(s<0?17:19,9.526*s,2.442,.663,1.957,2.442,0xffffff)
      for(const f of sides){
        d.block(9.526*s+f*1.093,.897,.699,.133,5.324,.23,copper,'bronze')
        d.panel(9.526*s+f*1.094,1.492,.831,.047,4.004,ice,'bulb')
      }
      for(const y of [1.518,2.295,4.987,5.619])d.bar(9.529*s,y,.674,2.216,.127,.244,brass,'bronze')
      for(let j=-4;j<=4;j++)d.stud(9.529*s+j*.209,5.29,.759,.053,amber)
      d.block(s*5.037,1.111,-.714,.461,3.611,.448,bronze,'bronze')
      d.panel(s*5.037,1.493,-.471,.144,2.842,ice,'bulb')
    }
  })
  ctx.nav.air(120,8.532,176.693,10.283,10.821,5.889)
}
