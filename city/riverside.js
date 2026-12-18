import {Draft,HALF,TAU,cos,sin} from './draft.js'
import {paint,wash} from './lapidary.js'
import {pierSurfaces,glassPrint} from './riverMetal.js'
import {awning,fanlight,jamb} from './awning.js'
import {crop} from './argentPrint.js'
import {revelryPrint} from './riversidePrint.js'
import {buildRiverWalk} from './riverWalk.js'

const carbon=0x0a0d1b,brass=0xc77844,edge=0xffbb76,cream=0xffe7ae
const sea={red:0,case:0x123e49,trim:0x6bbdbc,dark:0x182631,pulse:0x7cfef0,shade:0x2a7884}
const fox={red:1,case:0x6c1524,trim:0xe78a54,dark:0x301423,pulse:0xff613d,shade:0x9c2a28}
const pair=[-1,1]
const uv=[[0,0],[1,0],[1,1],[0,1]]

function cameo(d,c,x,y,z,r) {
  const f=j=>j*TAU/40
  const pos=(j,k,h)=>[x+sin(f(j))*r*k,y+cos(f(j))*r*k,h]
  const pp=[],tx=[]
  for(let i=0;i<40;i++){
    const j=39-i
    const u=sin(f(j)),v=cos(f(j))
    pp.push(pos(j,1,z))
    tx.push([(384+382*u+768*c.red)/2048,1-(384-382*v)/2048])
    paint(d,[pos(j,1,z),pos(j,1.059,z+.047*r),pos(j+1,1.059,z+.047*r),pos(j+1,1,z)],
        [brass,cream,edge,brass])
    paint(d,[pos(j,1.059,z+.047*r),pos(j,1.123,z-.021*r),pos(j+1,1.123,z-.021*r),pos(j+1,1.059,z+.047*r)],
        [edge,c.dark,c.case,brass])
  }
  d.face(pp,0xffffff,'revelry',tx)
}

function blade(d,c) {
  // Parallel with the cross street, lit on both faces. The extension sits
  // clear of the tram wires and leaves room for a service ladder behind.
  const x=c.red?-5.347:9.468
  const y=c.red?7.894:6.126
  const pitch=c.red?1.94:2.192
  const h=pitch*5.91
  const z=1.217+pitch*.5
  for(const v of [1.191,h-.817]) {
    d.block(x,y+v,1,.273,.303,3.794,carbon,'metal',.062)
    d.chain([[x,y+v+1.33,-.078],[x,y+v,1.062],[x,y+v-.79,-.076]],.068,brass)
  }
  d.block(x,y,z,.456,h+.191,pitch+.211,c.case,'shell',.063)
  for(const t of pair)d.at(x+t*.229,y,z,t*HALF,()=>{
    d.panel(0,.068,.016,pitch,h,0xffffff,'revelry',crop(1536+c.red*256,0,256,1536))
    d.panel(0,1.032,.026,pitch*1.93,h*.8,c.red?0x560d06:0x064149,'bloom',uv)
    for(const s of pair){
      d.block(s*(pitch*.5+.044),.045,.05,.156,h+.043,.189,brass,'metal',.056)
      d.block(s*(pitch*.5+.044),.243,.154,.044,h-.33,.027,c.pulse,'shade')
    }
    for(let j=-3;j<=3;j++){
      const u=j*pitch/7
      d.block(u,-.059-Math.abs(j)*.094,.031,pitch/7-.017,.161+.098*Math.abs(j),.141,c.trim,'shade')
    }
  })
  const center=y+h+pitch*.591
  d.rod([x-.232,center,z],[x+.232,center,z],pitch*.645,c.case,'metal',36)
  for(const t of pair)d.at(x+t*.24,center,z,t*HALF,()=>{
    cameo(d,c,0,0,.027,pitch*.59)
    for(let i=0;i<=12;i++){
      const a=i*.164-.984
      const ray=k=>[sin(a)*pitch*k,cos(a)*pitch*k,.056]
      d.rod(ray(.674),ray(.987-Math.abs(a)*.276),.05,i%2?c.trim:brass,i%2?'shade':'metal',4,.024)
    }
  })
  for(let j=-6;j<=6;j++){
    const u=j*.113
    d.block(x+u,y-.278,z+pitch*.5+.12-.66*Math.abs(u),.091,h+.62,.158,c.dark,'metal')
    if(!(j%2))d.block(x+u,y-.283,z+pitch*.5+.222-.66*Math.abs(u),.026,h+.62,.025,c.pulse,'shade')
  }
}

function porte(d,c) {
  const depth=c.red?2.845:2.471,y=c.red?4.372:4.493
  const w=6.763
  d.block(0,y,.5*depth,w,.872,depth,c.dark,'marble',.277)
  d.panel(0,y+.08,depth+.012,6.166,.722,0xffffff,'revelry',crop(0,768+c.red*192,1536,192))
  for(const [h,b,p] of [[-.139,.121,.122],[.002,.067,.08],[.856,.107,.122],[.932,.081,.031]]) {
    if(h<0){
      d.block(0,y+h,depth+.004,w+p*2,b,.238,brass,'metal',.076)
      d.block(0,y+h+.016,depth+.113,w+.21,.053,.063,c.pulse,'inlay',.022)
      for(const s of pair)d.block(s*(w*.5-.017),y+h,depth*.487,.232,b,depth,brass,'metal',.067)
    }else{
      d.block(0,y+h,.493*depth,w+p*2,b,depth+2*p,brass,'metal',.197)
      d.block(0,y+h+b*.21,.495*depth,w+p*2+.016,b*.294,depth+2*p+.024,b>.092?edge:c.pulse,'shade',.185)
    }
  }
  for(const s of pair) {
    const x=s*(w/2-.227)
    d.rod([x,y+.893,depth-.257],[x,y+3.712,.174],.043,brass)
    d.rod([x,y+2.846,1.032],[x,y+3.38,.492],.084,c.trim,'metal',8)
    d.at(s*w*.5,y,depth*.51,s*HALF,()=>{
      for(let j=-4;j<=4;j++)d.block(j*.208,.091+.027*Math.abs(j),.09,.148,.64-Math.abs(j)*.088,.169,j%2?c.shade:c.trim,j%2?'shell':'inlay')
      cameo(d,c,0,.413,.177,.345)
    })
  }
  // Five recessed boxes of opaline glass with a small central drop light.
  for(let j=-2;j<=2;j++){
    const l=j*1.239-.597,r=l+1.187,z=depth-.202
    const b=y-.023
    d.face([[l,b,z],[l,b,.242],[r,b,.242],[r,b,z]],0xebd0ad,'revelry',crop(768*c.red,1152,768,384))
    d.block(r+.026,y-.121,depth*.5,.048,.162,depth-.196,brass,'metal')
    d.ball(j*1.239,b-.063,depth*.5+.021,.187,.128,.187,cream,'shade',10)
    d.column(j*1.239,b-.111,depth*.5+.021,.221,.063,brass,'metal',.239,12)
  }
  for(const s of pair){
    for(let i=0;i<4;i++){
      const x=s*(3.065-i*.467)
      const tall=1.151-.243*i
      d.block(x,y+.985,.737,.407,tall,.78,c.case,'metal',.065)
      d.block(x,y+1.111,1.158,.211,tall-.123,.078,c.pulse,'shade')
    }
  }
  for(let j=-10;j<=10;j++)d.ball(j*.291,y-.164,depth-.068,.052,.064,.05,j%3===0?c.pulse:cream,'shade',6)
}

function balcony(d,c,x,low,w) {
  const z=1.42
  d.block(x,low,-.028,w,.237,2*z,carbon,'marble',.216)
  for(const h of [.021,.252,1.236]){
    d.block(x,low+h,z,w+.029,.088,.145,brass,'metal',.044)
    d.panel(x,low+h+.034,z+.079,w-.152,.019,h===.252?edge:c.trim,'shade')
  }
  const n=Math.round(w/.813)
  for(let j=0;j<=n;j++){
    const a=x-w*.5+.086+(w-.172)*j/n
    d.block(a,low+.264,z,.046,.993,.071,brass,'metal')
    if(j===n)continue
    const b=a+(w-.172)/n
    d.chain([[a,low+.672,z],[(a+b)*.5,low+1.194,z],[b,low+.672,z],[(a+b)*.5,low+.312,z],[a,low+.672,z]],.027,c.trim,'inlay',5)
    d.block((a+b)*.5,low+.57,z,.096,.341,.093,c.shade,'shell')
  }
  for(const s of pair){
    const a=x+s*(w*.5-.119)
    d.block(a,low+.171,z*.51,.075,.069,z,brass,'metal')
    d.block(a,low+1.243,z*.51,.091,.088,z,brass,'metal')
    d.rod([a,low-.977,.021],[a,low,.976],.108,brass)
    d.column(a,low+1.273,z,.071,.234,brass,'metal',.12,8)
    d.ball(a,low+1.575,z,.123,.15,.123,c.red?edge:c.pulse,'shade',8)
  }
}

function setting(d,c,s) {
  // Each prow has hand cut blue or amber glass set into the black stone.
  // Keep its lower fillet within the shop's original 42 cm reveal.
  for(let j=1;j<=4;j++){
    const x=s*j*3.017
    jamb(d,x,c)
    if(j===1)continue
    d.block(x,4.163,.355,.377,2.683,.155,c.case,'metal')
    for(let k=-1;k<=1;k++)
      d.block(x+k*.105,4.463+.193*Math.abs(k),.445,.064,1.955-.346*Math.abs(k),.046,k?c.trim:edge,'shade')
  }
  const u=2.256*s
  d.block(u,.861,.252,1.028,1.386,.147,c.case,'metal',.047)
  d.panel(u,.907,.334,.927,1.261,0xffffff,'revelry',crop(c.red*768+(s>0?384:0),1536,384,512))
  for(const v of pair) {
    d.block(u+v*.48,.892,.354,.031,1.316,.059,brass,'metal')
    d.block(u,1.547+v*.642,.354,.979,.037,.048,edge,'shade')
  }
  for(let j=0;j<3;j++){
    const x=s*(4.521+3.017*j)
    d.block(x,.117,.243,2.641,.356,.117,c.dark,'marble')
    for(const h of [.245,.471,.517])d.panel(x,h,.31,2.638,.029,h<.5?brass:c.trim,'shade')
    const y=4.663
    wash(d,x,y,.197,2.595,1.303,c.dark,c.shade,'shell')
    fanlight(d,x,c)
    awning(d,x,c.red?.869:1.178,c)
  }
}

function house(d,c,ctx) {
  blade(d,c)
  for(const s of pair) {
    setting(d,c,s)
    balcony(d,c,7.48*s,6.442,9.275)
    balcony(d,c,7.532*s,13.643+(c.red?0:1.338),5.39)
    for(const j of [1,2,3,4]){
      const x=j*3.015*s
      const h=9.742+1.266*(4-j)
      d.block(x,6.666,.319,.459,h,.501,c.dark,'marble',.103)
      for(const q of pair)d.block(x+.116*q,6.78,.581,.05,h-.396,.043,c.shade,'shell')
      d.block(x,6.732,.623,.062,h*.329,.079,c.trim,'inlay')
      d.block(x,6.663+h,.431,.478,.491,.392,brass,'metal',.067)
      d.block(x,7.124+h,.425,.258,1.229,.204,c.trim,'inlay')
    }
    for(let j=0;j<4;j++){
      const x=(1.557+.385*j)*s
      d.block(x,5.648,.395,.361,4.411-.531*j,.498,c.case,'metal',.086)
      d.block(x,5.743,.652,.147,4.187-.53*j,.046,c.pulse,'inlay')
    }
    const [x,y,z]=d.world(7.46*s,3.555,1.081)
    ctx.lights.push({x,y,z,color:c.red?0xff9256:0x85e5cf,strength:1.163,radius:5.372})
    for(const u of [3.053,10.945]){
      const [a,b,h]=d.world(u*s,3.456,1.69)
      ctx.lights.push({x:a,y:b,z:h,color:c.red?0xffb866:0xffcf8d,strength:.998,radius:4.657})
    }
    d.panel(s*6.756,1.263,.654,10.864,6.475,c.red?0x471207:0x074346,'bloom',uv)
  }
  porte(d,c)
  // The box over the Carlton has a projecting bow window. Hang the sign
  // beyond its outer sill and pin the spokes back to the upper cornice.
  const offset=c.red?2.47:.911
  d.rod([0,7.832,offset-.381],[0,7.832,offset-.014],2.175,c.case,'metal',40)
  for(const s of pair){
    d.rod([s*1.378,9.461,offset-.324],[s*1.55,12.125,.048],.049,brass)
    d.rod([s*.789,5.416,1.327],[s*.737,6.085,offset-.212],.133,c.trim)
    for(let k=0;k<6;k++){
      const a=.218+k*.173
      const p=(r,h)=>[s*r*sin(a),7.832+r*cos(a),offset+h]
      d.rod(p(2.155,-.17),p(3.465-.189*k,-.215),.117,k%2?brass:c.trim,'inlay',5,.053)
    }
  }
  cameo(d,c,0,7.832,offset,1.939)
  d.panel(0,5.612,offset+.144,5.913,4.318,c.red?0x4d110a:0x073741,'bloom',uv)
  const [x,y,z]=d.world(0,4.047,1.879)
  ctx.lights.push({x,y,z,color:c.red?0xffa668:0xffd498,strength:1.357,radius:6.952})
}

export function buildRiverside(ctx){
  buildRiverWalk(ctx)
  const m={...pierSurfaces(ctx),revelry:glassPrint(ctx,revelryPrint())}
  const d=new Draft(m,'Riverside • The Pearl and The Carlton')
  d.at(13,0,144,HALF,()=>house(d,sea,ctx))
  d.at(35,0,144,-HALF,()=>house(d,fox,ctx))
  const shop=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:shop,x:24,z:144,range:79})
  ctx.updates.push(()=>{
    const {x,y,z}=ctx.camera.position
    shop.visible=(x-24)**2+(z-144)**2+y*y<108**2
  })
}
