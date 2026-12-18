import { HALF, TAU, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { hoop, wheel } from './movement.js'
import { plaque } from './depotPrint.js'

const ink=0x0d1121,garnet=0x701632,ochre=0x9b4830,copper=0xaf6749
const gold=0xf4bd73,cream=0xffdda0,mint=0xb3f5d8
const aqua=0x6cd0ca,marine=0x0b394a

// The crease runs the length of each ray and alternately reflects the
// vaulted roof and the avenue. Keep the metal returns behind the glazing.
function facet(d,points,col,kind='metal'){
  const [a,b]=points,c=points[points.length-1]
  if((b[0]-a[0])*(c[1]-a[1])<(c[0]-a[0])*(b[1]-a[1]))points.reverse()
  d.face(points,col,kind)
}

export function rose(ctx,d,y){
  const ray=(i,t,z)=>[sin(i*HALF/12)*9.31*t,y+cos(i*HALF/12)*7.558*t,z]
  // Three courses of leaded lights, cut like a fan of playing cards.
  for(let i=-12;i<12;i++){
    const n=i<0?-1-i:i
    const p=(u,t,z=-.142)=>ray(i+u,t,z)
    for(const [b,t,c] of [[.369,.638,0xd76735],[.648,.801,0xc54630],[.818,.966,0x711f3b]]) {
      facet(d,[p(.049,b),p(.951,b),p(.951,t),p(.049,t)],tint(c,.745+.19*cos(2.28*n)),'diffuser')
    }
    const long=n%3===1
    const a=p(.5,.338,-.082),b=p(.033,long?.687:.534,-.081)
    const c=p(.5,long?.957:.812,.016),e=p(.967,long?.687:.534,-.081)
    facet(d,[a,b,c],long?0xffcf78:0xf19148,'diffuser')
    facet(d,[a,c,e],long?0xf48d3a:0xc25a40,'diffuser')
    d.chain([b,c,e],.027,0xffbc60,'lamp',4)
    d.rod(p(.5,.391,-.041),p(.5,.606,.038),.037,ink,'metal',4,.017)
    if(!long){
      const u=p(.5,.885,.023)
      d.ball(...u,.093,.093,.051,0xffb052,'lamp',6)
    }
    const v=ray(i+.5,1.059,.415)
    d.ball(...v,.064,.064,.052,cream,'lamp',6)
  }
  // Gilded pilasters follow the ellipsoid instead of flattening its silhouette.
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(4.6+.86*i),h=1.094+.115*i
      d.block(x,9.256,.136,.364,h,.384,ink,'metal')
      d.panel(x,9.347,.346,.09,h-.166,0xd56a43,'lamp')
    }
    for(let i=0;i<3;i++){
      const j=7+2*i,a=ray(s*j,.96,.154),b=ray(s*j,1.053,.587)
      d.rod(a,b,.101,copper,'metal',6,.129,true)
      d.ball(...b,.081,.081,.041,cream,'lamp',7)
    }
    lamp(ctx,...ray(s*6.1,.777,.75),0xd7401f,5.81,.187)
  }
}

export function regulator(d,y){
  plaque(d,'dial',0,y-1.942,.975,3.884,3.884)
  for(const [r,z,w,c,k] of [
    [1.997,.952,.045,ochre,'metal'],[2.092,.958,.031,cream,'lamp'],
    [2.199,.884,.049,gold,'metal'],[2.298,.856,.028,0xd97843,'lamp'],
    [2.51,.819,.023,gold,'metal'],[2.669,.666,.059,0xffc569,'lamp'],
    [2.817,.495,.046,copper,'metal']
  ])hoop(d,0,y,z,r,w,c,k,80)
  // A raised brass bezel catches the backlight. The larger screws indicate
  // the hours without competing with the minute marks on the porcelain.
  for(let j=0;j<60;j++){
    const a=TAU*j/60
    const p=(r,z=.844)=>[r*sin(a),y+r*cos(a),z]
    if(j%5===0) {
      d.rod(p(2.278),p(2.503),.047,gold,'metal',4,.078)
      d.rod(p(2.306,.91),p(2.455,.91),.025,cream,'lamp',4)
    } else d.rod(p(2.37),p(2.427),.031,tint(gold,.67),'metal',4)
  }
  wheel(d,0,y,1.159,.084,.072,garnet,'metal',16)
  wheel(d,0,y,1.176,.047,.019,cream,'lamp',12)
}

// The glass is folded along its long axis. Tint each facet as if it were
// looking through a second sheet of colored glass on the return.
export function prism(d,x,y,w,h,warm,light,step){
  const p=(u,v,z=.221)=>[x+u*w,y+v*h,z]
  const a=p(-.5,0),b=p(.5,0),c=p(.5,1),e=p(-.5,1)
  const l=p(-.065,.161,.304),r=p(-.065,.845,.304)
  const key=warm?0xff9f53:0x68c8bd
  const deep=warm?0xaa3e34:0x135071
  facet(d,[a,b,l],tint(key,.56*light),'diffuser')
  facet(d,[a,l,r,e],tint(key,light),'diffuser')
  facet(d,[b,c,r,l],tint(deep,light),'diffuser')
  facet(d,[e,r,c],tint(key,light*1.37),'diffuser')
  if(h>.72){
    const v=step%2?.596:.286
    const lean=step%2?-1:1
    const color=warm?0xffd885:0x9df0de
    d.chain([p(-.47,v,.246),p(-.065,v+.32*lean,.333),p(.46,v,.255)],.017,color,'lamp',4)
    d.rod(p(-.065,.13,.326),p(-.065,.864,.323),.023,tint(color,light),'lamp',4,.008)
  }
}

export function crest(ctx,d,y){
  // A double wing cast in separate feathers. The vane has a deep return
  // under each feather, an opaline rib and a flush leading bevel.
  for(const s of [-1,1]) {
    for(let j=0;j<6;j++){
      const end=4.753+j*.724,v=-1.467+j*.406
      const bend=.011+j*.011
      const p=(x,h,z)=>[x*s,y+v+h+x*(.086+.011*j)+x*x*bend*.216,z]
      const a=p(.651,0,1.17),b=p(end-.54,.157,1.179),c=p(end,.527,1.158),e=p(.526,.323,1.244)
      const u=p(.704,.196,1.407),w=p(end-.503,.316,1.386)
      facet(d,[a,b,w,u],j%2?copper:ochre)
      facet(d,[u,w,c,e],tint(gold,1.45))
      facet(d,[w,b,c],0xffb454,'diffuser')
      d.rod(u,w,.066,ink,'metal',4,.036)
      d.rod(p(.927,.156,1.448),p(end-.396,.305,1.439),.044,j%2?0xffc973:aqua,'lamp',4,.022)
      d.rod(e,c,.038,j===5?cream:gold,j===5?'lamp':'metal',4,.015)
    }
    for(let j=0;j<3;j++){
      const v=-1.22-.25*j,u=4.89-.56*j
      const p=(x,z)=>[s*x,y+v+.068*x,z]
      d.rod(p(.961,1.414),p(u,1.348),.06,j===2?0xd3824b:0x467b7d,'lamp',4,.033)
    }
  }
  const points=(r,z)=>[[0,y-r*1.246,z],[r,y,z],[0,y+r*1.246,z],[-r,y,z]]
  const bevel=(r,z,t,v,color)=>{
    const a=points(r,z),b=points(t,v)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      d.face([a[i],a[j],b[j],b[i]],color[i],'metal')
    }
  }
  bevel(2.428,1.056,2.281,1.551,[ochre,gold,gold,copper])
  bevel(2.281,1.552,2.066,1.661,[gold,ochre,copper,gold])
  bevel(2.066,1.661,1.969,1.759,[ink,marine,marine,ink])
  d.face(points(1.979,1.767),0x092f39,'lamp')
  for(const [r,z,w,col] of [[2.281,1.59,.054,cream],[1.952,1.795,.064,aqua],[1.789,1.807,.022,0x66b5af]]) {
    const p=points(r,z)
    d.chain([...p,p[0]],w,col,'lamp',4)
  }
  for(const s of [-1,1]){
    for(let i=-2;i<=2;i++){
      const x=i*.167,h=.918+.044*Math.abs(i)
      d.rod([x,y+s*h,1.841],[x,y+s*(1.949-.255*Math.abs(i)),1.846],.052,i===0?cream:aqua,'lamp',4,.03)
    }
    d.ball(s*1.577,y,1.846,.059,.086,.034,gold,'lamp',6)
  }
  plaque(d,'crest',0,y-1.118,1.916,2.436,2.146,tint(0xfff4d1,1.3))
  lamp(ctx,...d.world(0,y,2.082),0x60dbca,7.711,.362,8.351,1.011)
}
