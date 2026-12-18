import { TAU, cos, sin, tint } from './draft.js'
import { pane } from './mercerGlass.js'
import { print } from './mercerPrint.js'
import { compass } from './mercerLiner.js'
import { bowl } from './viaductTrusses.js'

const k='leaded',coal=0x10182b,brass=0x956239,gold=0xe0a354,teal=0x287284,burgundy=0x74203a
const opal=tint(0xffdfa8,2.414),green=tint(0x68ead8,1.791),red=tint(0xff9854,1.825)
const sky=[0x122749,0x205361,0x357b82,0x78afaa,0xf4c686,opal]
const sun=[0x381d35,0x72213b,0xa84636,0xed9346,0xffc47e,opal]

// The ends of the passage are skew. Each cropped fan stays entirely
// inside the reveal, so it never cuts through a cornice on the street.
function fan(d,j,side,span,run){
  const set=j<3?sky:sun
  const h=x=>5.301-.034*x*x-.00119*x**4
  const base=(x,z,y=0)=>[x*side,h(x)+y,z]
  const count=9,depth=6
  const pt=(f,q,y=0)=>{
    const u=(2*f/count-1)
    const x=.247+q*((span-.309)-.243*u*u)
    return base(x,run*u*(.21+.783*q),y)
  }
  for(let i=0;i<9;i++){
    const a=i/9,b=(i+1)/9
    d.face([base(a*span,-run,.026),base(b*span,-run,.026),
      base(b*span,run,.026),base(a*span,run,.026)],coal,k)
  }
  // A shell in nine leaves, each one with a gently rounded tip.
  for(let i=0;i<count;i++){
    const x=Math.abs(i-4)
    for(let n=0;n<depth;n++){
      const a=n/depth,b=(n+1)/depth
      const hue=n===depth-1?(x%2?set[4]:set[3]):set[(n+x)%2+(n>1?1:0)]
      pane(d,[pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a)],hue,5,j*.94+side*.131+i*.451-a*2.416)
      if(n===depth-1){
        const mid=pt(i+.5,1.037)
        d.face([pt(i,b),mid,pt(i+1,b)],hue,k)
        d.rod(pt(i,b,-.021),mid,.017,gold,k,4)
        d.rod(mid,pt(i+1,b,-.021),.017,gold,k,4)
      }
      for(const v of i===0?[0,1]:[1]){
        const p=pt(i+v,a,-.022),q=pt(i+v,b,-.022)
        d.rod(p,q,.016,brass,k,4)
      }
      if(n===1||n===4){
        const width=n===1?.183:.081
        pane(d,[pt(i+.5-width,a,-.018),pt(i+.5,b,-.018),pt(i+.5+width,a,-.018)],
          n===4&&x%2?opal:gold,5,i*.2+j*.377)
      }
    }
  }
}

// Two hinged, octagonal dishes from the old crossing stay at the heart
// of the arcade. The mouth lights are bevel-cut glass with a gold keel.
function lozenge(d,j){
  const c=j<2?green:red
  const x=[1.537,1.367,.952,.716,.328,.121]
  const z=[1.026,.941,.776,.598,.268,.113]
  const y=[5.235,5.071,4.882,4.828,4.724,4.678]
  const p=(n,i)=>[x[n]*cos(i*TAU/12),y[n],z[n]*sin(i*TAU/12)]
  for(let i=0;i<12;i++){
    for(let n=1;n<x.length;n++){
      const color=n===3?brass:n===1?teal:n===4?opal:i%3?c:0xf7b56e
      const f=[p(n-1,i),p(n,i),p(n,i+1),p(n-1,i+1)]
      d.face(f,color,k)
      d.rod(f[0],f[1],.021,n===1?brass:coal,k,4)
      if(n===2||n===3)d.rod(f[1],f[2],.02,gold,k,4)
    }
    d.face([p(5,i),[0,4.657,0],p(5,i+1)],gold,k)
  }
}

export function crownGlass(d,step,j,light){
  for(const side of [-1,1]){
    const crop=side<0&&(j===0||j===5)
    fan(d,j,side,crop?2.558:4.164,step*.5-.217)
  }
  if(j===2||j===3)bowl(d,light,j)
  else lozenge(d,j)
}

// The ceiling between each mouth and the first joist is triangular.
// Its cut glass is set out from the wall-clock corner, like the bow wave
// of a ship. All the points are clipped back from the real diagonal cut.
function reveal(d,first,north){
  const sign=north?1:-1
  const origin=[4.026,5.292,sign*(first-.39)]
  const a=[-first+.54,5.294,origin[2]],b=[4.022,5.294,-3.879*sign]
  const point=(f,t,h=5.284)=>{
    const x=a[0]+(b[0]-a[0])*f,z=a[2]+(b[2]-a[2])*f
    return [origin[0]+(x-origin[0])*t,h,origin[2]+(z-origin[2])*t]
  }
  const pal=north?sky:sun
  const n=13
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    const strip=(u,v,c)=>pane(d,[point(a,u),point(b,u),point(b,v),point(a,v)],c,5,i*.209)
    strip(.044,.281,i%2?pal[4]:pal[2])
    strip(.281,.759,pal[i%2])
    strip(.759,.797,north?green:red)
    strip(.797,.978,pal[i%2+2])
    d.rod(point(a,.015),point(a,.991),.025,gold,k,4)
    d.rod(point(a,.994),point(b,.994),.038,brass,k,5)
    const c=(a+b)*.5
    const gem=[point(c,.408,5.257),point(a+.016,.591,5.251),point(c,.714,5.257),point(b-.016,.591,5.251)]
    d.face(gem,i%3?i%2?gold:brass:opal,k)
  }
  d.rod(point(1,.015),point(1,.991),.025,gold,k,4)
  d.column(origin[0],5.123,origin[2],.149,.282,brass,k,.206,12)
  d.column(origin[0],5.089,origin[2],.129,.068,opal,k,.106,10)
}
// Pairs of gilt ribs bridge each square girder, clear of the headroom
// sign at the west end. On both sides the inner strip is opaline.
export function vault(d,{at,angle,first,steps,length}){
  d.at(...at(0,0,0),angle,()=>reveal(d,first,true))
  // Reflect the second triangle along the length of the arcade.
  d.at(...at(length,0,0),angle,()=>reveal(d,first,false))
  for(let j=0;j<7;j++)d.at(...at(first+j*steps,0,0),angle,()=>{
    const outer=(j===0||j===6)
    for(const s of [-1,1]){
      const size=outer&&s<0?1.972:4.151
      const h=x=>4.714-.031*(x/3.07)**2-.451*Math.max(0,(x-3.061)/1.09)**2
      const p=(i,g,z)=>{
        const x=i*size/12
        return [s*x,h(x)+g,z]
      }
      for(let i=0;i<12;i++){
        const face=(g,t,z)=>[p(i,g,z),p(i+1,g,z),p(i+1,t,z),p(i,t,z)]
        for(const dir of [-1,1]){
          const z=dir*.238
          const a=p(i,0,z),b=p(i+1,0,z)
          d.face([a,b,[b[0],4.844,z],[a[0],4.844,z]],coal,k)
          d.rod(a,b,.023,gold,k,4)
          const c=i<9?(j<3?green:red):opal
          pane(d,face(.032,.081,z+dir*.007),c,5,j*.78+i*.202)
          if(i%2)d.rod(p(i,.106,z),p(i+1,.106,z),.011,brass,k,4)
        }
        d.face([p(i,0,-.238),p(i,0,.238),p(i+1,0,.238),p(i+1,0,-.238)],brass,k)
      }
    }
    for(const dir of [-1,1])d.at(0,0,0,dir>0?0:Math.PI,()=>{
      for(let u=-2;u<=2;u++){
        const x=.78*u
        const z=.246
        d.face([[x-.186,4.973,z],[x,4.847,z+.042],[x+.186,4.973,z],[x,5.194,z+.042]],brass,k)
        d.face([[x-.099,4.975,z+.048],[x,4.889,z+.054],[x+.099,4.975,z+.048],[x,5.097,z+.06]],u%2?0x54b2a2:opal,k)
      }
    })
  })
}

export function travelCase(d,north){
  const ink=north?teal:burgundy
  // Keep the mounting plate, inlay and paper on separate rebates.
  // The frame is readily visible at 50 metres from the Carlton crossing.
  d.block(0,1.138,.021,1.643,2.432,.074,coal,k,.029)
  d.panel(0,1.202,.083,1.522,2.247,brass,k)
  print(d,north?'liner':'telegram',0,1.288,.108,1.308,1.801,tint(0xffedda,1.278))
  d.block(0,3.117,.093,1.536,.414,.077,ink,k,.023)
  print(d,north?'departures':'wires',0,3.101,.163,1.432,.447,tint(0xffe3ac,1.632))
  for(const s of [-1,1]){
    const x=s*.803
    d.block(x,1.141,.058,.123,2.432,.113,brass,k,.021)
    d.block(x,1.344,.104,.056,1.744,.065,north?green:red,k,.016)
    for(const y of [1.184,3.031,3.45])d.block(x,y,.108,.197,.068,.101,brass,k)
    compass(d,x,3.343,.154,.084)
  }
  for(const y of [1.086,3.583]){
    d.block(0,y,.052,1.966,.112,.115,ink,k,.028)
    d.panel(0,y+.04,.13,1.943,.029,gold,k)
  }
}