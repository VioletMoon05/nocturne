import * as THREE from 'three'
import { HALF, TAU, sin, cos, BRONZE, tint } from './draft.js'
import { lamp } from './ornament.js'
import { installVault, vaultedGlass, westFront } from './vaultLight.js'

const nickel=0x35486a, slate=0x233557, shadow=0x0f172d, copper=0x96613a, oldGold=0xc38247

// Warming the existing glass and pilasters keeps the dark muntins
// perfectly registered, even in a grazing view from the other roof.
export function illuminateRoof(ctx) {
  installVault(ctx)
  const light=(name,emissive)=>ctx.ink(0xffffff,{name,vertexColors:true,emissive,side:THREE.DoubleSide})
  const glass=light('Moonlit roof',.72)
  const fascia=light('Gilded eaves',.72)
  Object.assign(ctx.materials,{lanternGlass:glass,lanternEaves:fascia})
  const night=ctx.midnight
  if(!night)return
  let awake=false
  ctx.updates.push(()=>{
    if(!night.active&&!awake)return
    const rise=THREE.MathUtils.smoothstep(night.time,3.71,4.81)
    const fade=1-THREE.MathUtils.smoothstep(night.time,night.duration-1.93,night.duration)
    const t=night.active?rise*fade*(1+.326*night.energy):0
    awake=t>0
    glass.color.setRGB(1+46*t,1+13.7*t,1+.37*t)
    ctx.materials.vaultOpal.color.setRGB(1+1.32*t,1+1.56*t,1+.92*t)
    fascia.color.setRGB(1+.802*t,1+1.391*t,1+1.04*t)
  })
}

function roundel(d,x,y,z,r,outer) {
  const point=(i,k)=>[x+cos(i*TAU/24)*k*r,y+sin(i*TAU/24)*k*r,z]
  const loop=Array.from({length:24},(_,i)=>point(i,1))
  d.face(loop,outer?0x11172b:0x2a1f2f,'shade')
  d.chain([...loop,loop[0]],.026,copper,'metal',4)
  for(let i=0;i<24;i++) {
    const a=point(i,.83),b=point(i+1,.83),p=point(i+.5,i%3?.641:.281)
    a[2]+=.017;b[2]+=.017;p[2]+=.017
    d.face([a,b,p],outer?(i%3?0x764537:0xb97c45):0x8b5a39,'shade')
  }
  const diamond=[[x,y+.388*r,z+.031],[x+.146*r,y,z+.031],[x,y-.389*r,z+.031],[x-.146*r,y,z+.031]]
  d.face(diamond,outer?0xffc066:0xb87842,'shade')
  if(outer){
    const narrow=r<1
    const relief=(j,k,depth)=>[x+cos(j*TAU/48)*k*r,y+sin(j*TAU/48)*k*r,z+r*depth]
    // A chased narrow raised lip catches the light along both bezels.
    for(const [radius,w,c] of [[.902,.018,oldGold],[1.075,.021,copper],[.406,.012,oldGold]]){
      const rim=Array.from({length:49},(_,i)=>relief(i,radius,.052))
      d.chain(rim,r*w,c,'metal',4)
    }
    for(let i=0;i<48;i+=2){
      const p=relief(i,.989,.067)
      const a=r*(i%6?.016:.041)
      d.ball(...p,a,a,a*.63,i%6?oldGold:0xffd59b,i%6?'metal':'shade',5)
    }
    for(const s of [-1,1]){
      const points=diamond.map(([u,v])=>[x+(u-x)*(1.29+s*.112),y+(v-y)*(1.29+s*.112),z+.063])
      d.chain([...points,points[0]],narrow?.011:.033,copper,'metal',4)
    }
  }
}

function transom(d,x,z,angle,outer) {
  d.at(x,96,z,angle,()=>{
    const center=outer?6.178:5.74
    const wall=outer?.073:.029
    for(const h of [7.839,7.971,8.292]) d.block(0,h,.088,3.298,.052,.216,0x744b36,'metal')
    for(let i=-5;i<=5;i++) {
      const u=.263*i,h=1.326-.149*Math.abs(i)
      d.block(u,center-h,wall,.228,h*2,.143,slate,'marble',.024)
      d.block(u,center-h+.052,wall+.092,.038,h*2-.083,.041,outer?0xa96b41:0x794b32,'shade')
    }
    roundel(d,0,center,wall+.181,.808,outer)
    for(const s of [-1,1]) {
      d.block(1.481*s,outer?4.622:3.496,.106,.13,outer?3.321:4.47,.217,slate,'marble',.017)
      d.block(1.483*s,outer?4.794:3.617,.221,.027,outer?2.918:3.929,.033,copper,'metal')
      if(!outer) {
        const q=1.923*s
        d.block(q,.012,.121,.223,6.653,.176,0x291b29,'marble',.032)
        d.block(q,.03,.213,.028,6.109,.031,oldGold,'metal')
        d.block(q,0,.155,.296,.833,.283,0x271623,'marble',.036)
        d.block(q,.833,.173,.333,.052,.319,BRONZE,'metal')
      }
    }
    if(!outer) {
      d.block(0,3.455,.153,4.059,.172,.286,0x382133,'marble',.033)
      d.block(0,3.627,.155,4.117,.048,.312,copper,'metal')
      for(const h of [3.881,4.05]) d.block(0,h,.071,2.962,.049,.081,0x966546,'metal')
    }
  })
}

export function easternFacade(ctx,d) {
  d.materials={...d.materials,shade:ctx.materials.lanternEaves}
  d.at(58.919,96,-47.603,HALF,()=>{
    d.block(0,.372,.027,20.684,7.134,.263,0x152240,'marble',.146)
    for(const h of [.272,.496,7.699,7.846,8.206,8.414]){
      d.block(0,h,.136,21.917,.063,.25,0x81533c,'metal')
    }
    for(const s of [-1,1]) {
      for(const x of [4.657,9.199,10.438]) {
        for(let i=-1;i<=1;i++) {
          const u=s*(x+i*.239),h=7.318-.397*Math.abs(i)
          d.block(u,.114,.271,.231,h,.379,slate,'marble',.031)
          d.block(u,.466,.469,.061,h-.752,.051,0xb37a45,'shade')
          d.block(u,.107+h,.318,.261,.121,.423,copper,'metal')
        }
      }
      for(let i=0;i<6;i++) {
        const x0=s*(2.606+i*.121),y0=3.867-.46*i
        const x1=s*(8.801-.193*i),y1=6.683-.869*i
        const a=[x0,y0,.321],b=[x1,y1,.321],c=[x1,y1-.461,.321],e=[x0,y0-.241,.321]
        d.face([a,b,c,e],tint(0xc67b43,i%2?.56:.81),'shade')
        d.rod(a,b,.061,oldGold,'metal',5)
        d.rod(c,e,.069,0x5f3f3b,'metal',5)
      }
      d.block(s*7.049,1.112,.168,3.572,.121,.213,0x865636,'metal')
      d.block(s*7.049,7.118,.168,3.572,.122,.213,0x865636,'metal')
    }
    for(let j=-6;j<=6;j++){
      const h=3.672-.227*Math.abs(j)
      d.block(j*.489,4.032-h,.191,.409,2*h,.22,slate,'metal',.053)
      d.block(j*.489,4.213-h,.301,.052,2*h-.353,.06,copper,'metal')
    }
    roundel(d,0,4.056,.486,2.928,true)
    for(const s of [-1,1]) {
      for(const v of [3.624,6.59,8.25]) {
        d.block(s*v,.228,.391,.774,.311,.718,slate,'stone',.089)
        d.block(s*v,.529,.427,.641,.066,.623,0xda8041,'lamp',.079)
        lamp(ctx,...d.world(s*v,.623,.509),0xff9347,1.99,.242)
      }
    }
  })
  d.at(58.296,96,-36.418,0,()=>{
    for(let j=-2;j<=2;j++){
      const h=7.767-.31*Math.abs(j)
      d.block(j*.207,.094,.206,.171,h,.327,slate,'marble',.041)
      d.block(j*.207,.518,.367,.041,h-.678,.033,0x9e633b,'shade')
    }
    for(const h of [7.84,7.974,8.296])d.block(-.71,h,.169,2.682,.042,.264,copper,'metal')
  })
}

// The glazed roof runs north to south above the chamber, with the ribs of
// the interior fanlight repeated in the two semicircular end walls.
export function lanternRoof(ctx,d) {
  const rise=4.64
  d.at(48,105.695,-47.587,0,()=>{
    for(const [h,w,v,H,c] of [[0,14.368,12.386,.319,shadow],[.319,14.549,12.613,.062,BRONZE],
      [.381,14.13,12.178,.446,slate],[.827,14.28,12.364,.074,copper],[.901,13.713,11.831,.271,shadow]]) {
      d.block(0,h,0,w,H,v,c,'metal',.371)
    }
    const n=20,base=1.166,rx=6.463,ry=rise,span=5.533
    const point=(j,v,r=1)=>[rx*sin(j*Math.PI/n-HALF)*r,base+ry*cos(j*Math.PI/n-HALF)*r,v]
    for(let i=0;i<n;i++) {
      const a=point(i,-span),b=point(i+1,-span),c=point(i+1,span),e=point(i,span)
      d.face([a,b,c,e],tint(i%4===0?0x263c58:0x283656,.537+.411*sin(i/n*Math.PI)),'lanternGlass')
      d.rod(a,e,.061,i%2===0?0x68433c:0x162744,'metal',5)
    }
    for(let j=-5;j<=5;j++) {
      const z=j*span/5
      const points=Array.from({length:n+1},(_,i)=>point(i,z,1.028))
      d.chain(points,j%5?.074:.151,Math.abs(j)===5?copper:slate,'metal',5)
      if(j%5===0)d.chain(points.map(([x,y,v])=>[x,y+.091,v]),.044,0xa86741,'lamp',4)
    }
    vaultedGlass(d,point,span,n)
    for(const s of [-1,1]) {
      const z=s*span
      d.block(0,1.119,z+s*.056,13.174,.119,.211,oldGold,'metal')
      for(let j=0;j<7;j++) {
        const x=s*8.501,v=(j-3)*2.631
        d.block(x,.018,v,2.274,.173,1.593,shadow,'metal',.087)
        d.block(x,.192,v,2.147,.128,1.466,nickel,'metal',.079)
        for(let q=-3;q<=3;q++)d.block(x+.264*q,.319,v,.119,.092,1.33,slate,'metal')
      }
      for(const t of [-1,1]){
        const x=s*10.401,v=t*11.023
        d.block(x,0,v,.559,.761,.559,slate,'marble',.076)
        d.block(x,.759,v,.595,.087,.591,copper,'metal',.093)
        d.column(x,.845,v,.113,.716,oldGold,'metal',.021,8)
        d.ball(x,1.574,v,.087,.117,.087,0xff9159,'lamp',8)
        lamp(ctx,...d.world(x,1.574,v),0xff9655,1.647,.328)
      }
      for(let i=0;i<2;i++)d.at(0,0,0,i*HALF,()=>{
        const w=i===0?20.82:22.09,v=i===0?11.024:10.4
        d.block(0,.016,s*v,w,.401,.155,nickel,'metal')
        d.block(0,.417,s*v,w,.054,.183,BRONZE,'metal')
      })
    }
  })
  ctx.nav.air(48,105.692,-47.577,21.512,1.735,22.919)
  ctx.nav.air(48,107.161,-47.577,13.373,rise+.215,11.971)
  ctx.nav.air(48,106.86+rise,-47.587,.795,1.78,.795)
}

export function dressCanopy(ctx,d) {
  westFront(ctx,d)
  transom(d,55.473,-36.417,0,true)
  transom(d,55.388,-36.897,Math.PI,false)
  for(const s of [-1,1])ctx.nav.wall(55.388+1.923*s,96,-37.071,.329,6.69,.274)
}
