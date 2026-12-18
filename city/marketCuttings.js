import { TAU, cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'
import { bronze, honey, straw, pair } from './marketGlass.js'

const leaves=[0x437051,0x669660,0x2a6945,0x408579,0x629167,0x4d8248]
const mulberry=0x481626

// All stems start below the very same waterline. The leaves unfold
// along a fine crease and the outside pair hang over the rim.
function shoot(d,x,y,z,X,Y,Z,r,i){
  const mid=[(X+x)*.5+.022*sin(i),(Y+y)*.5,(Z+z)*.5+.018*cos(i)]
  d.rod([x,y,z],mid,.006,0x29573a,'orchid',4,.005)
  d.rod(mid,[X,Y,Z],.005,0x407349,'orchid',4,.004)
  for(let j=0;j<3;j++){
    const a=i*2.47+j*2.37+r()*.713
    const k=.133+j*.196+r()*.119
    const offset=1-Math.abs(1-2*k)
    const A=x+(X-x)*k+.022*sin(i)*offset,B=y+(Y-y)*k,C=z+(Z-z)*k+.018*cos(i)*offset
    const l=.122+r()*.133,h=.087+r()*.202,w=.027+r()*.047
    const bend=j===0?.789:.437
    const base=leaves[Math.floor(r()*6)]
    const turn=sin(a*2.6)*.4, edge=t=>Math.max(0,sin(t*Math.PI))**.742
    const point=(t,s)=>{
      const b=t*(l+.048*t)-.022*sin(t*3.41)
      const width=s*w*edge(t)*(1+.056*cos(t*28+i))
      const curl=t*.524*sin(2*a)+turn*t*t
      return [A+b*cos(a+curl)-width*sin(a+curl),B+h*t*(1.387-bend*t)-.229*Math.abs(width)+turn*width,
              C+b*sin(a+curl)+width*cos(a+curl)]
    }
    for(const s of pair){
      const low=tint(base,.393+.061*s),light=tint(base,1.282+.256*s)
      const uv=(t,k)=>[12+k*edge(t),t]
      const n=7
      for(let u=0;u<n;u++){
        const t=u/n,v=(u+1)/n,p=point(t,0),q=point(v,0),a=point(t,s),b=point(v,s)
        if(!u)patch(d,[p,q,b],[low,base,low],'orchid',[uv(t,0),uv(v,0),uv(v,s)])
        else if(u===n-1)patch(d,[p,q,a],[light,base,base],'orchid',[uv(t,0),uv(v,0),uv(t,s)])
        else patch(d,[p,q,b,a],[light,light,low,low],'orchid',[uv(t,0),uv(v,0),uv(v,s),uv(t,s)])
      }
    }
  }
}

function corolla(d,x,y,z,r,i,variety,color,spread) {
  const phase=i*2.4124+.237*r(),phi=phase*.277
  const yaw=cos(phase)*.733+.106*(r()-.5)
  const look=.216+.715*r()+.16*(1-spread)
  const c=cos(yaw),s=sin(yaw),t=sin(look),v=cos(look)
  const lean=sin(phase)*.084
  const radius=(.069+.041*r())*(variety===3?1.127:1.017)*(1-.143*spread)
  // Rim point in a local, tilted cup. Positive depth is out from the
  // calyx in the direction the blossom faces, never toward the camera.
  const at=(a,w,h)=>{
    const u=radius*w*cos(a),b=radius*w*sin(a),l=radius*h*v-b*t
    return [x+u*c+l*s,y+b*v+radius*h*t+lean*u,z+l*c-u*s]
  }
  const rose=variety===2,peony=variety===3
  const n=rose?16:peony?15:variety===0?8:7
  for(let j=0;j<n;j++){
    const u=(j+.5)/n
    const inset=rose||peony?u:0
    const a=phi+(rose||peony?j*2.39996:j*TAU/n)
    const turn=rose?.279+.223*u:.069
    const flare=(variety===1?1.061:rose?.947:peony?1.183:.833)+r()*.112
    const extent=(.818+.19*r())*(1-inset*.783)
    const rise=rose?.611+.461*u:peony?.458+.363*u:variety===1?.323:.219
    const tilt=r()*.19-.071
    const colour=tint(color,.793+.38*r())
    const p=(q,k)=>{
      const b=q*.98+.02
      const r=extent*(b+.082*sin(Math.PI*b)-.106*k*k*b)
      const angular=flare*k*(.768-.226*b)+turn*q
      const fold=.119*k*k*b+.042*cos(9*k+j)*q
      return at(a+angular,r,rise*(.322*b+.678*b*b)+tilt*b+fold-.147*k*q*turn+inset*.072)
    }
    const A=at(a,.014,.012),K=p(.58,0),M=p(1,0)
    for(const k of pair){
      const B=p(.448,k),C=p(.839,k),D=p(.983,.607*k)
      const shadow=tint(colour,.102+.19*(1-u)),lit=tint(colour,(1.867-.385*inset)*(1+k*.079))
      const a=[8,0],b=[8+.671*k,.412],c=[8+k,.831],e=[8+.572*k,.973],m=[8,.583]
      patch(d,[A,B,K],[shadow,tint(colour,.554),tint(colour,.77)],'orchid',[a,b,m])
      patch(d,[K,B,C,D],[tint(colour,.628),tint(colour,.544),colour,lit],'orchid',[m,b,c,e])
      patch(d,[K,D,M],[tint(colour,.656),lit,tint(colour,1.435)],'orchid',[m,e,[8,1]])
    }
  }
  if(!rose&&!peony){
    const central=variety===1?mulberry:0xeb8c37
    for(let j=0;j<12;j++){
      const a=TAU*j/12,b=a+TAU/12
      const A=at(a,.267,.137),B=at(b,.267,.137),C=at(a+.184,.211,.229)
      patch(d,[A,B,C],[central,0xa55228,j%2?honey:straw],'orchid')
      patch(d,[A,B,at(a,0,.379)],[central,central,tint(central,1.813)],'orchid')
    }
  }
}

// A dark water surface, rolled copper lip and one wire bail. Each bail
// is hinged on the two eyes and hangs on the outside of the cone.
export function zinc(d,x,y,z,h,index) {
  const tone=index===0?0x42676a:index===1?0x6f6662:index===2?0x3e5a53:0x946346
  d.column(x,y,z,.126,h-.009,tone,'hammered',.186,18,0,false)
  d.column(x,y+h-.034,z,.187,.026,bronze,'hammered',.198,20,0,false)
  d.column(x,y+.011,z,.128,.019,bronze,'hammered',.137,16)
  d.column(x,y+h*.621,z,.167,.012,0x5e5247,'hammered',.169,16,0,false)
  // Roll the open lip back on itself. The water sits below the copper
  // and picks up a broken strip of reflected light at the meniscus.
  const p=(i,r,dy)=>[x+r*cos(TAU*i/20),y+h+dy,z+r*sin(TAU*i/20)]
  for(let i=0;i<20;i++){
    const a=p(i,.198,-.008),b=p(i+1,.198,-.008)
    const c=p(i,.196,.006),e=p(i+1,.196,.006)
    const f=p(i,.182,.003),g=p(i+1,.182,.003)
    const w=p(i,.179,-.027),v=p(i+1,.179,-.027)
    const o=p(i,.157,-.031),t=p(i+1,.157,-.031)
    const glint=Math.pow(Math.max(0,cos(i*TAU/20-2.684*x-.942)),7)
    const beam=tint(0x8e8e7d,.148+.661*glint)
    patch(d,[a,b,e,c],[bronze,bronze,honey,straw],'hammered')
    patch(d,[c,e,g,f],[straw,honey,bronze,straw],'hammered')
    patch(d,[f,g,v,w],[bronze,tone,0x181524,0x1d2135],'hammered')
    patch(d,[w,v,t,o],[beam,0x131c2c,0x12172a,0x141d2b],'cloisons')
    patch(d,[o,t,p(i,0,-.031)],[tint(0x243646,.481+glint),0x172237,0x140f18],'cloisons')
  }
  for(const k of pair)d.ball(x+k*.187,y+h-.061,z,.026,.024,.018,bronze,'hammered',6)
  const wire=Array.from({length:13},(_,i)=>{
    const a=Math.PI*i/12
    return [x+.199*cos(a),y+h-.061-.152*sin(a),z+.171*sin(a)]
  })
  d.chain(wire,.005,straw,'hammered',4)
}

export function cuttings(d,x,y,z,color,r,n,variety) {
  const flare=.219+.089*r()
  for(let i=0;i<n;i++){
    const a=i*2.399+.321*r(),spread=Math.sqrt(i/n)
    const Y=y+(.664-.25*spread+.195*r())*(.942+.071*variety)
    const X=x+flare*spread*cos(a),Z=z+flare*spread*sin(a)
    const a0=x+.104*spread*cos(a),b0=z+.097*spread*sin(a)
    shoot(d,a0,y-.046,b0,X,Y,Z,r,i)
    corolla(d,X,Y,Z,r,i,variety,tint(color,.924+.447*r()),spread)
  }
}
