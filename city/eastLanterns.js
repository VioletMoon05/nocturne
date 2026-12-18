import { oval, rectangle, tint, sin, cos } from './draft.js'
import { EastFace } from './eastHouses.js'

const hands=[-1,1]
const slate=0x34435e,deep=0x101b30,shadow=0x090f1e,green=0x305660,lead=0x343f50
const brass=0x9e6b4e,ice=0x95bfbd,opal=0x91b3be,gilt=0xd6a270

// The pilothouse is seen closely from the launch. Recess each of the
// faceted panes behind its bronze reveal. A shorter outer glass blade
// leaves a pointed crown over the taller middle light.
function lanternGlass(b,x,y,z,w,n,start,high){
  const body=high?0x8cc3c8:0xffb66d
  const put=(a,b1,c,d,ink,lit=0)=>{
    const m=b.positions.length/3
    const mark=tint(ink,1)
    const add=(p,u,v)=>b.vertex(...p,u,v,mark,1,1,lit?11:10,53.177)
    add(a,0,0);add(b1,0,1);add(c,1,1);add(d,1,0)
    b.index.push(m,m+1,m+2,m,m+2,m+3)
  }
  const angle=2*Math.PI/n
  for(let i=0;i<n;i++){
    const left=start+i*angle,right=left+angle
    const point=(u,h,d)=>{
      const R=w*(.88-.079*h/4.727)+d
      return [x+R*(cos(left)+(cos(right)-cos(left))*u),y+2.764+h,
        z+R*(sin(left)+(sin(right)-sin(left))*u)]
    }
    const pane=(a,c,lo,hi,d,col,lit=1)=>
      put(point(a,lo,d),point(a,hi,d),point(c,hi,d),point(c,lo,d),col,lit)
    const shade=.849+.123*cos(i*4.364)
    for(let j=-1;j<=1;j++){
      const u=.5+j*.261,r=j?.102:.121
      const head=j?3.194:3.932
      pane(u-r,u+r,.487,head,.124,tint(body,(j?.611:1.414)*shade))
      pane(u-r,u+r,head+.142,head+.354,.119,tint(gilt,.833))
      pane(u-r-.019,u-r+.019,.27,head+.209,.17,brass,0)
      pane(u+r-.018,u+r+.018,.27,head+.211,.17,brass,0)
    }
    pane(.074,.926,.634,.846,.227,lead,0)
    pane(.096,.904,.978,1.063,.231,gilt)
    pane(.061,.939,2.467,2.589,.229,deep,0)
    if(high){
      const p=(u,t,r)=>{
        const R=w*(.802-.691*t)+r
        return [x+R*cos(left+angle*u),y+8.988+9.13*t,z+R*sin(left+angle*u)]
      }
      put(p(-.021,0,.048),p(-.021,.982,.053),p(.021,.982,.053),p(.021,0,.048),brass)
      put(p(.472,0,.038),p(.472,.71,.037),p(.528,.71,.037),p(.528,0,.038),lead)
    }
  }
}

// A crown above each end of the shipping halls. A small number of broad
// planes are more legible from the other shore than rows of thin bulbs.
export function harborLantern(b,x,y,z,W,D){
  const high=z<0
  const w=Math.min(W,D)*.438,n=high?8:12,start=Math.PI/n
  const course=(lo,h,r,t,c,form=10,cap=false)=>{
    b.band(x,y+lo,z,oval(w*r,w*r,n,start),h,c,form,z+103.136+lo,1.116,8,t/r,cap)
  }
  course(0,.63,1,.91,deep)
  course(.63,.33,.93,.93,brass)
  course(.96,1.38,.914,.75,green)
  course(2.34,.424,.75,.88,deep)
  course(2.764,4.727,.88,.801,deep)
  lanternGlass(b,x,y,z,w,n,start,high)
  course(7.491,.399,.802,.918,brass)
  course(7.89,.247,.918,.918,tint(high?ice:gilt,1.813),11)
  course(8.137,.851,.918,.802,green)
  const roof=high?9.13:5.421
  if(high)course(8.988,roof,.802,.111,0x477b79)
  else {
    let r=.802
    for(let i=0;i<5;i++){
      const a=.111+.691*Math.sqrt(1-((i+1)/5)**2)
      course(8.988+roof*i/5,roof/5,r,a,slate)
      r=a
    }
  }
  const tip=8.988+roof
  course(tip,.416,.111,.148,brass)
  course(tip+.416,.747,.148,.122,high?ice:gilt,11)
  course(tip+1.163,3.966,.122,.011,brass,10,true)
  for(let i=0;i<n;i++){
    const a=start+i*2*Math.PI/n
    const A=x+w*.893*cos(a),B=z+w*.893*sin(a)
    b.band(A,y+2.26,B,rectangle(.597,.578,.13),6.327,deep)
    b.band(A,y+8.587,B,rectangle(.383,.363),high?1.143:.672,brass,10,0,2,4,.037)
  }
}

// Wider fluted piers, the pale underside of a balcony and a recessed
// terminal at each shoulder. The ribs follow the actual bay spacing.
export function millFace(b,x,z,W,D,lo,hi,cut,pitch,seed){
  if(hi<28.18||hi-lo<6.33)return
  const span=D-2*cut,N=Math.max(1,Math.round(span/pitch)),stride=span/N
  if(N<3)return
  const c=seed%5>2.26?slate:green
  const f=new EastFace(b,x-W*.5,z,seed+3.811),start=Math.max(16.361,lo+.159)
  const h=hi-start
  for(const s of hands){
    const a=s*(span*.5-.138),e=hi-.971
    f.pier(a,start,.83,h+.281,.76,c,.185)
    f.panel(a,start+.162,.79,.207,h-.81,tint(ice,.574),11)
    f.pier(a,e,.649,1.597,.88,deep,.083,.701)
    f.panel(a,e+.13,.917,.17,1.529,gilt,11)
    f.pier(a,e+1.283,.587,.994,.748,c,.101,.344)
    if(N<6)continue
    const x=s*(N*.5-2)*stride
    f.pier(x,start,.43,h-.628,.418,c,.073)
    f.panel(x,start+.144,.442,.12,h-.955,tint(opal,.335))
  }
  f.pier(0,hi-1.149,span-.947,.341,.554,shadow,.065)
  f.panel(0,hi-1.019,.581,span-1.162,.148,tint(brass,.614))
  if(N<4||h<8.852)return
  const count=N%2?3:2
  const u=count*stride-.389
  const y=hi-5.372
  f.pier(0,y-.336,u+.489,.472,.989,deep,.129)
  f.panel(0,y-.206,1.012,u+.384,.197,c)
  f.pier(0,y+.136,u,3.624,.806,slate,.112,-.067,10)
  f.panel(0,y+.357,.826,u-.286,3.176,deep,3,count*2,1,11)
  f.panel(0,y+2.675,.854,u-.154,.113,brass)
  for(let i=0;i<=count;i++)
    f.pier((i/count-.5)*(u-.196),y+.226,.208,3.411,.941,green,.034,.738)
}

// Two covered passages behind the arcades. Their soffits are arch
// segments in depth as well as in elevation, so the break between towers
// remains open from the footbridge or from a moving boat.
export function winterWalk(b,z,y,n){
  const x=347.812,w=n?31.5:28.5
  const f=new EastFace(b,x-1.942,z,12.73+z)
  const c=n?slate:green,hot=n?gilt:ice
  b.band(x,y,z,rectangle(3.884,w),4.133,deep,3,181.381+z,1.17,5,1,false)
  b.band(x,y+4.133,z,rectangle(4.191,w+.218),.47,c)
  b.band(x,y+4.603,z,rectangle(3.911,w-.906),1.179,slate,10,0,2,4,.832)
  const arc=t=>[w*.5*cos(Math.PI*t),y-7.343+6.699*sin(Math.PI*t)]
  for(let i=0;i<18;i++){
    const [u,h]=arc(i/18),[v,k]=arc((i+1)/18)
    f.quad([u,h,.006],[u,y,.006],[v,y,.006],[v,k,.006],deep)
    f.quad([u,h,-3.88],[u,h,.006],[v,k,.006],[v,k,-3.88],shadow)
    f.quad([u,h,.085],[u,h+.426,.085],[v,k+.426,.085],[v,k,.085],c)
    f.quad([u,h+.424,.127],[u,h+.574,.127],[v,k+.574,.127],[v,k+.424,.127],hot,11)
  }
  for(const a of [0,4.136]){
    f.pier(0,y+a-.239,w-.013,.514,.308,deep,.053)
    f.panel(0,y+a+.062,.337,w-.173,.164,n?brass:green)
  }
  for(let i=-4;i<=4;i++){
    const X=i*w*.111
    f.pier(X,y+.31,.273,3.574,.181,c,.032)
    if(Math.abs(i)>1){
      const h=6.439*(1-Math.sqrt(1-(X*2/w)**2))
      f.pier(X,y-h-.041,.224,h,.143,slate,.04)
    }
  }
}

// The turbine house. The channel light passes through opal glass behind
// a second, bowed grille. The iron ribs carry over a curved roof, rather
// than ending at the picture plane of the front window.
export function turbineHall(b,x,y,z){
  const X=x-11.361,f=new EastFace(b,X,z,82.49)
  const curve=(i,r,v=0)=>{
    const a=Math.PI*i/24
    return [11.536*r*cos(a),y+3.233+10.392*r*sin(a),v]
  }
  b.band(x,y,z,rectangle(23.824,26.73,1.675),2.327,lead,3,19.63,1.436,2)
  b.band(x,y+2.327,z,rectangle(24.381,27.071,1.664),.565,deep,10)
  b.band(x,y+2.892,z,rectangle(24.057,26.84,1.426),.341,0x7a836e,10)
  b.nav.air(x,y+3.233,z,22.933,10.72,22.053)
  for(let i=0;i<24;i++){
    const sweep=(r,t,v,c,mode=10)=>{
      f.quad(curve(i,r,v),curve(i,t,v),curve(i+1,t,v),curve(i+1,r,v),c,mode)
    }
    sweep(.033,.279,.008,0x75b5b3,11)
    sweep(.279,.796,.008,tint(0x467b8e,i%4<2?.624:1.126),11)
    sweep(.796,.929,.008,tint(0x8eb7b3,i%3===1?1.349:.413),11)
    sweep(.929,1.012,.008,green)
    sweep(.788,.809,.114,brass)
    sweep(.492,.509,.096,lead)
    sweep(.272,.312,.174,ice,11)
    const vi=i+.091
    f.quad(curve(i,.291,.147),curve(i,.942,.147),curve(vi,.942,.147),curve(vi,.291,.147),deep)
    f.quad(curve(i,.891,.405),curve(i,1.019,.405),curve(i+1,1.019,.405),curve(i+1,.891,.405),lead)
    f.quad(curve(i,.891,.007),curve(i,.891,.405),curve(i+1,.891,.405),curve(i+1,.891,.007),shadow)
    f.quad(curve(i,.901,.471),curve(i,.94,.471),curve(i+1,.94,.471),curve(i+1,.901,.471),tint(opal,1.086),11)
    if(i%3===1){
      const a=i+.5
      f.quad(curve(a,.836,.515),curve(a-.334,.958,.515),curve(a,1.062,.515),curve(a+.334,.958,.515),gilt,11)
    }
    f.quad(curve(i,1.012),curve(i,1.012,-22.714),curve(i+1,1.012,-22.714),curve(i+1,1.012),
      tint(i%2?green:slate,.461+.574*cos(i*.613)**2))
    f.quad(curve(i+1,.033,-22.714),curve(i+1,1.012,-22.714),curve(i,1.012,-22.714),curve(i,.033,-22.714),deep)
    for(const v of [0,-3.691,-7.364,-11.121,-14.816,-18.517,-22.347])
      f.quad(curve(i,1.022,v),curve(i,1.022,v-.26),curve(i+1,1.022,v-.26),curve(i+1,1.022,v),lead)
  }
  for(let i=-5;i<=5;i++){
    const u=i*1.538,h=9.469*Math.sqrt(1-(u/10.964)**2)
    const peak=Math.abs(i)<=1
    f.pier(u,y+3.041,.443,h,.332,deep,.083,.041)
    f.panel(u,y+3.189,.369,peak?.154:.078,h-.248,peak?gilt:green,peak?11:10)
  }
  for(const s of hands){
    f.pier(11.447*s,y+2.703,1.271,4.217,.672,green,.111)
    f.pier(11.447*s,y+6.92,.826,1.479,.571,brass,.156)
    f.panel(11.447*s,y+3.192,.694,.291,3.516,ice,11)
  }
}
