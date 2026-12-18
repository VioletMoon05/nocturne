import { cos, sin, TAU } from './draft.js'
import { enamel } from './opalGlass.js'
import { filament } from './quayCurrent.js'
import { lamp } from './ornament.js'
import { enamelSign } from './quayLitho.js'
import { brass, bronze, blue, curve, gem, gold, lantern, night, overhead, pearl, pillar, sides, soot, wine } from './quayCraft.js'

const rose=0xff8b74, ember=0xba3847, amethyst=0x572142, cyan=0x9be9ef
const pearlBand=0xefbc89, dark=0x210d26
const ellipse=(t,w,h,z)=>[w*cos(TAU*t),10.136+h*sin(TAU*t),z]

// A hand-printed couture cameo over a pleated ribbon of coloured lights.
// The portrait is fitted to the sign itself, including its thickness and
// the retaining clips at either end seen from below the cornice.
function portrait(ctx,d) {
  const n=64
  const points=curve(n,t=>ellipse(t,2.364,3.143,1.807)).slice(0,-1)
  const uv=curve(n,t=>[.2+.198*cos(TAU*t),.5+.493*sin(TAU*t)]).slice(0,-1)
  d.face(points,0xffffff,'quayInk',uv)
  const rear=curve(n,t=>ellipse(t,2.493,3.254,.719))
  for(let i=0;i<n;i++){
    const a=points[i],b=points[(i+1)%n]
    d.face([rear[i],rear[i+1],b,a],i%2?dark:soot,'metal')
  }
  d.face(rear.slice(0,-1).reverse(),blue,'metal')
  for(const [u,v,r,y,c,k] of [[2.369,3.15,.076,1.844,brass,'metal'],
    [2.446,3.242,.026,1.887,pearl,'shade'],[2.569,3.356,.105,1.785,bronze,'metal'],
    [2.696,3.514,.061,1.667,rose,'shade']])
    d.chain(curve(n,t=>ellipse(t,u,v,y)),r,c,k,6)
  // The backing rosette is a faceted bezel, not a second full image.
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    const p=ellipse(a,2.417,3.19,1.768),q=ellipse(b,2.417,3.19,1.768)
    const e=ellipse(a,2.726,3.541,1.635),f=ellipse(b,2.726,3.541,1.635)
    const m=ellipse((a+b)*.5,2.617,3.397,1.881)
    enamel(d,[p,q,m],[soot,bronze,i%2?gold:rose])
    enamel(d,[e,f,m],[dark,soot,i%2?bronze:gold])
    enamel(d,[e,p,m],[bronze,dark,bronze])
    enamel(d,[f,q,m],[brass,dark,gold])
  }
  for(const s of sides){
    d.block(s*1.146,7.37,.317,.181,5.563,.934,night,'metal')
    d.rod([s*2.019,11.754,1.184],[s*4.527,12.573,.214],.081,bronze,'metal')
    d.rod([s*2.223,8.578,1.344],[s*3.489,7.313,.258],.127,bronze,'metal')
  }
  overhead(ctx,d,0,6.603,.945,5.531,7.162,1.965)
  lamp(ctx,...d.world(0,8.937,2.017),rose,9.811,.115,10.467,.809)
}

function plisse(d,s) {
  // Ribbons flare away from the lower edge and return behind the oval.
  // Each radial crease has a dark fold, bright lip and edge-lit fin.
  const edge=(i,t,k=0)=>{
    const a=i/14
    const h=8.459+3.574*sin(2.181*a)+1.07*a
    const x=6.458-2.517*a+.536*sin(Math.PI*a)
    const start=1.13+.861*a
    const rise=7.251+3.24*a
    const front=1.343+.232*cos(i*Math.PI)
    return [s*((1-t)*start+x*t),rise*(1-t)+h*t-.683*sin(t*Math.PI),
      front*(1-.163*t)+.212*sin(t*Math.PI)+k]
  }
  for(let j=0;j<14;j++){
    const c=j<4?rose:j<10?0xfb6d62:0xfda370
    const q=j<3?0x62344c:j<7?0x57152e:0x8e2631
    const colors=j%2===0?[dark,amethyst,ember,c]:[q,dark,dark,0x76283b]
    for(let k=0;k<4;k++){
      const u=k/4,v=u+.25
      const f=[edge(j,u),edge(j+1,u),edge(j+1,v),edge(j,v)]
      enamel(d,f,colors)
    }
    if(!(j%2))d.chain(curve(5,t=>edge(j,t,.039)),.036,brass,'metal',5)
    d.rod(edge(j,1,.042),edge(j+1,1,.042),.043,gold,'metal',6)
    const j0=edge(j,.78,.046),j1=edge(j+1,.78,.046),m=edge(j+.5,1,.056)
    enamel(d,[j0,j1,m],[j%2?amethyst:0xc43f40,rose,pearl])
    if(j%2===0){
      const [x,y,z]=edge(j,1,.046)
      d.ball(x,y,z,.109,.109,.101,pearl,'shade',7)
    }
  }
  // Suspension arms and three slender pendant drops below the silk fold.
  for(const j of [1,5,10]){
    const w=edge(j,.939)
    d.rod([w[0],w[1]+.237,.181],w,.054,bronze,'metal',5)
  }
  d.chain(curve(10,t=>edge(0,t,.065)),.053,pearlBand,'shade',6)
  for(const [t,h] of [[.349,.597],[.586,.854],[.827,1.156],[1,1.457]]){
    const [x,y,z]=edge(0,t,.017)
    d.rod([x,y,z],[x,y-h,z],.019,gold,'metal',5)
    filament(d,'couture',1.461+t*.931,()=>gem(d,x,y-h,z,.137,.33,cyan,0x17394d))
    d.ball(x,y-h+.291,z,.059,.071,.059,pearl,'shade',6)
  }
}

function finial(ctx,d,x,y,z) {
  // Crystal perfume flacons stand in tall pilasters at either end.
  d.at(x,y,z,0,()=>{
    d.block(0,0,-.326,1.367,4.636,.852,soot,'marble',.116)
    for(const [b,h,v,w,c] of [[0,.129,1.634,1.343,brass],[.13,.077,1.41,1.197,gold],
      [.211,.311,1.362,1.155,amethyst],[.523,.071,1.429,1.183,bronze],
      [4.514,.127,1.523,1.333,brass],[4.641,.299,1.321,1.125,night],[4.946,.094,1.388,1.201,gold]])
      d.block(0,b,-.27,v,h,w,c,'metal',.076)
    for(const s of sides){
      d.column(s*.591,.578,.291,.069,3.936,bronze,'metal',.053,8)
      d.panel(s*.515,.639,.162,.028,3.842,gold,'shade')
    }
    for(const [b,r,h,R,c,k] of [[.899,.43,.263,.418,bronze,'metal'],[1.16,.468,.094,.467,gold,'metal'],
       [1.257,.434,.219,.58,amethyst,'shade'],[1.483,.574,.905,.534,0xb63042,'shade'],
       [2.389,.538,.449,.166,rose,'shade'],[2.823,.169,.212,.191,brass,'metal'],
       [3.019,.26,.084,.241,pearl,'shade']])d.column(0,b,.301,r,h,c,k,R,10)
    gem(d,0,3.436,.302,.413,.35,rose,amethyst)
    gem(d,0,3.453,.525,.163,.251,pearl,dark)
    gem(d,0,1.995,.885,.293,.463,gold,brass)
    for(const s of sides)d.rod([.41*s,1.467,.691],[.368*s,2.391,.689],.023,gold,'metal',5)
    d.block(0,4.957,-.176,.837,.334,.978,soot,'marble',.119)
    d.column(0,5.275,-.117,.424,.324,brass,'metal',.252,10)
    lantern(ctx,d,0,5.921,-.117,.236)
  })
  overhead(ctx,d,x,y,.761,1.635,6.376,1.547)
}

export function aurore(ctx,d,detail) {
  if(detail) {
    for(const s of sides){
      const x=s*2.374
      pillar(d,x,.122,.24,.156,4.146,wine)
      d.block(x,3.612,.343,.469,.179,.156,brass,'metal',.04)
      d.rod([x,3.696,.409],[x,3.826,.967],.046,gold,'metal')
      d.rod([x,3.774,.971],[x,3.247,.971],.035,bronze,'metal')
      lantern(ctx,d,x,3.066,.971,.187,rose)
      d.block(s*4.924,4.987,.48,3.122,.637,.333,brass,'metal',.042)
      d.block(s*4.924,5.034,.663,2.98,.532,.094,wine,'metal')
      enamelSign(d,s>0?6:3,s*4.924,5.059,.718,2.851)
      for(let i=0;i<3;i++)d.panel(s*(3.089+i*1.433),4.726,.412,.861,.024,gold,'shade')
    }
    return
  }
  portrait(ctx,d)
  for(const s of sides){
    plisse(d,s)
    overhead(ctx,d,s*4.534,6.516,.823,3.937,6.687,1.657)
    finial(ctx,d,s*9.114,6.241,.716)
    const arc=curve(14,t=>[s*(.841+5.972*t),7.041-.423*sin(t*Math.PI)+.681*t,.657])
    d.chain(arc,.052,bronze,'metal',6)
    for(const [y,k,h,w,c] of [[4.409,.092,.991,21.732,bronze],[4.506,.051,1.043,21.971,gold],
      [5.981,.169,1.164,22.115,soot],[6.151,.077,1.198,22.287,brass]]){
      if(s>0)d.block(0,y,.391,w,k,h,c,'metal',.052)
    }
    const x=3.267*s
    gem(d,x,5.312,.499,.184,.386,rose)
    d.block(x,5.082,.19,.367,.431,.521,bronze,'metal',.051)
  }
  overhead(ctx,d,0,4.397,.42,22.292,1.828,1.148)
}
