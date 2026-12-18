import { Draft, TAU, sin, cos, tint } from './draft.js'
import { stations } from './linerPlan.js'
import { pane } from './mercerGlass.js'

// The cut-metal automaton in Mercer's shipping office uses the exact
// body plan of the liner moored at Rivergate. Work in the ship's metres
// first, then place the miniature on the cranks in the display cabinet.
const k='leaded',honey=0xe4a151,ochre=0xb46837,navy=0x121a32,milk=0xffe8b8
const vermilion=0xcf3731,bright=tint(0xffd591,2.33),candle=tint(0xffb84a,1.81)

export function compass(d,x,y,z,r,clad=true){
  if(clad){
    d.rod([x,y,z-r*.12],[x,y,z],r,honey,k,28,r,true)
    d.rod([x,y,z],[x,y,z+r*.025],r*.941,navy,k,28,r*.914,true)
  }
  const p=(a,h,w)=>[x+r*sin(a)*h,y+r*cos(a)*h,z+r*w]
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    const root=p(0,0,.27),end=p(a,j%2?.63:.889,.048)
    d.face([root,p(a-.3927,.231,.048),end],j%2?ochre:honey,k)
    d.face([root,end,p(a+.3927,.231,.048)],j%2?milk:bright,k)
  }
}

function shell(d){
  const courses=[
    [-5,.63,0x771634],[-2.1,.89,0xc63d30],[.67,.984,vermilion],[3.41,1,navy],
    [3.64,1.01,ochre],[7.632,1,0x112036],[8.413,1.017,honey],[8.997,1,milk]
  ]
  const at=([x,w,s],j,dir)=>[x,courses[j][0]+s*Math.max(courses[j][0]/9,0),dir*w*courses[j][1]]
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    for(const dir of [-1,1])for(let j=1;j<courses.length;j++){
      const face=[at(a,j-1,dir),at(b,j-1,dir),at(b,j,dir),at(a,j,dir)]
      d.face(dir>0?face:face.reverse(),courses[j][2],k)
    }
    d.face([at(a,7,1),at(b,7,1),at(b,7,-1),at(a,7,-1)],0x8d5335,k)
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz)
    // A different hatch spacing for the short fore plates and transom.
    const count=Math.round(w/2.88)
    d.at(a[0],0,a[1],-Math.atan2(dz,dx),()=>{
      for(let j=0;j<count;j++){
        const f=(j+.5)/count,x=w*f
        if(Math.abs(a[0]+f*dx+2)<10)continue
        for(const v of [2.21,5.12,7.018]){
          if(v>6&&i>10)continue
          const y=v+(a[2]+f*(b[2]-a[2]))*v/9
          const rim=Array.from({length:8},(_,j)=>[x+.389*sin(j*.7854),y+.387*cos(j*.7854),.139])
          d.face(rim,(i+j+v|0)%7?bright:ochre,k)
        }
      }
      if(a[0]===56)compass(d,3,7.812,.144,1.482)
    })
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const p=[-2+s*4.367,2.801+i*1.108,11.942],q=[p[0],p[1]+.957,11.942]
    d.face([p,[-2+s*(11.07+i*1.883),7.381+i*.287,11.931],q],i===3?milk:honey,k)
  }
  compass(d,-2,4.784,12.342,4.438)
}

function salon(d,x,y,w,r,h){
  d.block(x,y,0,w,h,r*2,0xfadcb1,k,1.563)
  d.block(x,y+h-.44,0,w+.74,.421,r*2+.672,ochre,k,1.731)
  d.block(x,y+h-.19,0,w+.782,.224,r*2+.723,honey,k,1.817)
  const n=Math.round((w-3.3)/2.56),step=(w-3.3)/n
  d.panel(x,y+.297,r+.034,w-2.977,h-.969,navy,k)
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n*.5)*step
    d.panel(u,y+.41,r+.072,step-.36,h-1.21,i%9?i%4?bright:candle:0x672a23,k)
    if(i%4===0)d.block(u-step*.5,y-.161,r+.147,.238,h+.281,.182,honey,k)
  }
  for(const v of [y+.62,y+1.01])
    d.rod([x-w*.5+1.119,v,r+.453],[x+w*.5-1.119,v,r+.453],.078,v>y+.9?honey:navy,k,4)
  for(let j=0;j<4;j++)for(const s of [-1,1])
    d.at(x+w*.5,0,0,Math.PI*.5,()=>d.panel((j+.5)*s*(r-2)*.25,y+.58,.041,(r-2)*.25-.482,h-1.392,bright,k))
}

function funnel(d,x){
  const layers=[
    [0,4.171,navy],[1.532,3.92,vermilion],[2.232,3.44,honey],[8.305,3.291,vermilion],
    [8.921,3.34,candle],[9.463,3.33,bright],[10.161,3.317,vermilion],[12.92,3.316,navy],
    [13.264,3.42,honey],[13.56,3.353,navy]
  ]
  const p=h=>[x-.126*h,17.646+h,0]
  for(let i=1;i<layers.length;i++){
    const [a,r]=layers[i-1],[b,q,c]=layers[i]
    d.rod(p(a),p(b),r,c,k,14,q,i===layers.length-1)
  }
  compass(d,x-.941,25.277,3.609,2.39)
  for(const side of [-1,1]){
    d.rod([x+side*3.715,19,0],[x-1.654+side*3.653,30.86,0],.301,honey,k,6)
    d.rod([x+side*7.714,17.981,5.178],[x-1+side*3.486,27.421,0],.11,navy,k,4)
  }
  // Folded silver smoke on a thin brass arm. The edges are brighter
  // than the shadow under each plume, like an actual painted tin toy.
  for(let i=0;i<20;i++){
    const v=(i,f)=>{
      const t=i/20,h=1.186+6.661*(1-Math.exp(-3.63*t))+.573*sin(t*8.681+x*.05)
      const w=.073+.619*(1-t)+2.12*sin(Math.PI*t)**1.47
      return [x-1.631-18.722*t,30.139+h+f*w,-1.21+f*.389]
    }
    for(const f of [-1,1])
      pane(d,[v(i,0),v(i+1,0),v(i+1,f),v(i,f)],f>0?0xecba87:0xa06762,4,p=>(x-p[0])*.51)
  }
}

function mast(d,x,h){
  const s=Math.sign(x)
  d.rod([x,9,0],[x,h,0],.576,honey,k,7,.192,true)
  d.rod([x,h-4,-5],[x,h-4,5],.239,milk,k,5)
  d.rod([x,h-3,0],[x+9*s,10,8],.124,navy,k,4)
  for(let i=0;i<6;i++){
    const t=(n,f)=>[x-1.198*n,h-.134*n-.571+f*(3.833-.511*n),.649]
    pane(d,[t(i,0),t(i+1,0),t(i+1,-1),t(i,-1)],i<2?milk:vermilion,3,p=>(x-p[0])*.61)
  }
}

// Festoon cable and the flags of the line. Two short catenaries rise
// from the rail to the masts, a third clears the middle funnel.
function pennants(d,start,end,depth,n){
  const p=t=>[start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t-4*depth*t*(1-t),.37]
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,[x,y,z]=p(t)
    d.rod(p(i/n),p((i+1)/n),.114,navy,k,4)
    if(n>10)d.panel(x,y-.351,z+.088,.618,.693,bright,k)
    else d.face([p((i+.033)/n),p((i+.964)/n),[x-1.921,y-1.626,z]],i%3===0?0x3bacb4:i%2?bright:vermilion,k)
  }
}

export function linerModel(ctx,finish,[x,y,z],yaw){
  const d=new Draft({leaded:finish},'Mercer • North Star mechanical theatre')
  shell(d)
  salon(d,-3.48,8.781,94.024,10.51,3.042)
  salon(d,-1.277,11.717,83.409,9.217,3.071)
  salon(d,2.682,14.714,69.016,7.774,3.051)
  for(const u of [-21.619,.591,21.819])funnel(d,u)
  mast(d,-50.161,34.156)
  mast(d,45.773,35.904)
  pennants(d,[-67.221,10.134],[-50.161,33],2.72,8)
  pennants(d,[-50.161,33],[45.773,35.171],1.793,30)
  pennants(d,[45.773,35.171],[68.716,11.48],3.17,9)
  const ship=d.finish(ctx.scene)
  ship.scale.setScalar(1/30)
  ctx.reflectionLimits.push({mesh:ship,x,z,range:24})
  return (visible,t)=>{
    ship.visible=visible
    if(!visible)return
    const u=.429*sin(t*.271)+.028*sin(t*1.773)
    ship.position.set(x+cos(yaw)*u,y+.047*sin(1.62*t),z-sin(yaw)*u)
    ship.rotation.set(.016*cos(t*1.24),yaw,.021*sin(t*1.62+.773),'YXZ')
  }
}