import { Draft, HALF, TAU, sin, cos } from './draft.js'
import { patch } from './pigment.js'
import { aureus } from './argentBull.js'
import { argentPlate, priceTape, crop } from './argentPrint.js'
import { tradingFloor } from './argentHall.js'
import { marbleFloor } from './argentStone.js'
import { chartPlate } from './argentAtlas.js'
import { cableArcade } from './cableArcade.js'
import { bondsBlade,bondsPlate } from './bonds.js'
import { pierSurfaces } from './riverMetal.js'

const gold=0xe1a459,ivory=0xffebbe,copper=0x9b5534,chestnut=0x522e2c
const agate=0x153a40,petrol=0x0a1c2a,iron=0x172439,basalt=0x0a0f20
const jade=0x74edc4,ice=0x43b6ad
const sides=[-1,1]

function wall(ctx,d,x,y,z,w,h,depth) {
  const [a,b,c]=d.world(x,y,z),turn=Math.abs(d.c)<.7
  ctx.nav.wall(a,b,c,turn?depth:w,h,turn?w:depth)
}
function glow(ctx,d,x,y,z,radius,color,strength) {
  const [u,v,w]=d.world(x,y,z)
  ctx.lights.push({x:u,y:v,z:w,color,radius,strength})
}
function cornerStrip(d){
  // A continuous printed roll. Running distance doubles as u so the curvature
  // never speeds up the quote at the turn from west to south.
  const C=11.23,R=3.46,leg=C+12.2
  const strip=[[-HALF,-leg],[-HALF,0]]
  for(let i=1;i<=20;i++)strip.push([-HALF+HALF*i/20,R*HALF*i/20])
  strip.push([0,leg+R*HALF])
  const pt=([a,u],z,y)=>[-C+(R+z)*sin(a)+Math.max(0,u-R*HALF),y,C+(R+z)*cos(a)+Math.min(0,u)]
  const profiles=[[5.124,-1.69,basalt],[5.131,-.015,iron],[5.202,.076,gold],[5.28,.09,copper],[5.33,.024,basalt],[5.456,.024,ivory,'shade'],[5.49,0,iron],[5.564,-.062,petrol],[6.563,-.062,basalt],[6.657,.014,gold],[6.731,.036,iron],[6.875,.133,ice,'shade'],[6.907,.134,iron],[7.006,.04,copper],[7.076,.142,basalt],[7.1,-1.69,iron]]
  for(let i=0;i<strip.length-1;i++){
    const a=strip[i],b=strip[i+1]
    const u=a[1]/37.1,v=b[1]/37.1
    for(let j=0;j<profiles.length-1;j++){
      const [y,z,col,k]=profiles[j],[h,r]=profiles[j+1]
      if(j===7){
        d.face([pt(a,z,y),pt(b,z,y),pt(b,r,h),pt(a,r,h)],0xffffff,'ticker',[[u,0],[v,0],[v,1],[u,1]])
      } else d.face([pt(a,z,y),pt(b,z,y),pt(b,r,h),pt(a,r,h)],col,k||'metal')
    }
  }
  for(const pos of [strip[0],strip[strip.length-1]])d.face(profiles.map(([y,z])=>pt(pos,z,y)),copper,'metal')
  const n=71
  for(let i=0;i<=n;i++){
    const u=-leg+.052+(2*leg+R*HALF-.104)*i/n,a=Math.min(0,Math.max(-HALF,-HALF+u/R)),p=[a,u]
    const [x,y,z]=pt(p,-.239,5.074)
    d.column(x,y,z,.094,.064,copper,'metal',.134,8)
    d.disc(x,y-.002,z,.079,.079,i%3?0xffdd9c:0xffb25f,'shade',8)
    d.rod(pt(p,.027,6.676),pt(p,.132,6.852),.021,gold,'metal',4)
  }
}

function wallLight(d,x,y,z,h,w) {
  const base=[[-.16,.021,.133,gold],[-.062,.052,.336,copper],[0,h,.283,ivory,'diffuser'],
      [h,.067,.375,gold],[h+.066,.067,.267,copper],[h+.132,.044,.182,gold]]
  for(const [a,t,r,col,k] of base)d.column(x,y+a,z,r*w,t,col,k||'metal',r*w,8)
  for(let j=0;j<8;j++){
    const a=j*TAU/8,l=x+.282*w*sin(a),u=z+.282*w*cos(a)
    d.block(l,y-.044,u,.028*w,h+.064,.028*w,copper,'metal')
  }
  for(const j of [.13,.84]) d.column(x,y+h*j,z,.29*w,.039,gold,'metal',.29*w,8)
}
function gate(ctx,d,isWest) {
  // Each frontage also has a fully modelled return so the trading floor
  // has real outside light and a view of the street from both directions.
  for(const s of sides) {
    d.block(s*7.42,.06,12.61,9.75,6.761,.493,agate,'marble')
    wall(ctx,d,s*7.62,0,12.874,10.28,6.747,1.67)
    const x=7.355*s
    d.at(x,.12,13.035,0,()=>{
      for(const [y,w,h,z,depth,col,k] of [
        [-.014,9.52,.418,-.075,.745,petrol,'marble'],[.386,9.41,.077,-.044,.671,gold],
        [.463,9.131,.079,-.018,.474,iron],[.539,9.091,.116,-.029,.415,copper],
        [4.732,9.18,.033,.068,.237,gold],[4.766,9.35,.228,0,.437,iron]
      ])d.block(0,y,z,w,h,depth,col,k||'metal',.09)
      d.panel(0,.602,.004,8.753,4.128,isWest?[.733,1.41,1.87]:[1.49,1.03,.686],'argent',crop(0,0,1024,1024,s<0))
      for(let i=-3;i<=3;i++) {
        const v=i*1.223
        const w=i%2?.074:.102
        d.block(v,.537,.097,w,4.23,.169,iron,'metal')
        d.panel(v,.56,.184,w*.25,4.182,gold,'metal')
      }
      for(const h of [1.089,3.717,3.881])d.block(0,h,.084,8.725,.052,.088,chestnut,'metal')
      for(let j=0;j<7;j++) {
        const u=(j-3)*1.223
        const p=[[u-.43,1.094,.192],[u-.3,1.237,.193],[u-.087,1.387,.2],[u,1.63,.208],[u+.087,1.387,.2],[u+.3,1.237,.193],[u+.43,1.094,.192]]
        d.chain(p,.018,0x985339,'metal',4)
        d.chain([[u-.42,3.71,.185],[u,3.1,.192],[u+.42,3.71,.185]],.019,copper,'metal',4)
      }
      d.panel(0,.613,.208,8.83,4.094,0x85a6ad,'frost')
    })
    for(const x of [3.116*s,7.35*s,11.744*s]) {
      const big=Math.abs(x)!==7.35
      d.at(x,.12,13.238,0,()=>{
        const width=big?1.012:.66
        d.block(0,-.121,0,width,5.2,.682,iron,'marble',.144)
        for(const [y,h,k,c] of [[.004,.552,1.191,iron],[.548,.096,1.217,gold],[.651,.128,1.101,copper],[4.304,.355,1.096,agate],[4.666,.051,1.2,gold],[4.724,.44,1.308,iron]]) d.block(0,y,0,width*k,h,.874*k,c,'metal',.119)
        for(let j=-2;j<=2;j++) d.block(j*width*.132,.731,.362,.053,3.59,.124,j%2?chestnut:copper,'metal',.013)
        if(big){
          d.block(0,1.813,.446,.431,1.598,.362,petrol,'metal',.041)
          wallLight(d,0,1.992,.643,1.527,.93)
          glow(ctx,d,0,2.713,.84,3.264,0xffbe64,.68)
        }
      })
    }
    d.at(s*2.427,0,12.688,-s*.97,()=>{
      d.block(-s*.52,.133,0,1.054,4.221,.107,copper,'metal')
      d.panel(-s*.52,.249,.058,.853,3.911,iron,'marble')
      d.panel(-s*.52,.71,.061,.712,2.878,gold,'metal')
      d.panel(-s*.52,.783,.072,.611,2.719,agate,'metal')
      d.panel(-s*.52,1.788,.074,.603,.612,0xffffff,'argent',crop(1024,0,1024,1024))
      d.rod([-s*.916,.968,.193],[-s*.916,2.183,.193],.037,gold,'metal',8)
    })
    wall(ctx,d,2.057*s,0,12.128,1.13,4.63,1.386)
  }
  d.block(0,4.056,12.75,5.531,2.835,1.681,petrol,'marble')
  wall(ctx,d,0,4.056,12.74,5.577,2.699,1.622)
  d.panel(0,4.131,13.637,5.067,.808,0xffffff,'argent',crop(isWest?512:0,1152,512,128))
  for(const h of [4.048,5.022])d.block(0,h,13.55,5.156,.079,.354,gold,'metal',.044)
  for(const s of sides){
    d.block(2.476*s,.104,12.63,.253,4.007,1.764,iron,'metal',.063)
    d.block(2.324*s,.169,13.056,.066,3.9,.076,copper,'metal')
  }
  glow(ctx,d,0,4.03,13.77,5.26,0xffc36c,.68)
}

function frame(ctx,d,west) {
  d.block(0,7.059,13.087,23.812,7.381,.59,petrol,'marble',.168)
  for(let j=-16;j<=16;j++) {
    const len=7.428+3.354*Math.pow(cos(j*.0935),4)
    const x=j*.679
    d.block(x,7.127,13.352,.652,len,.167,j%2?agate:petrol,'metal',.041)
    d.block(x-.321,7.127,13.461,.056,len,.061,j%4===0?0xc07942:0x704331,'metal')
    d.block(x,7.162+len,13.386,.49,.147,.223,copper,'metal')
    d.solid(x,7.31+len,13.386,[[-.166,0],[0,-.124],[.166,0],[0,.124]],.843,gold,'metal',0)
  }
  for(const s of sides){
    for(let i=0;i<=2;i++){
      const x=s*(11.989-i*.486),end=16.18-1.133*i
      d.block(x,6.957,13.442,.466,end-6.957,.86,agate,'marble',.094)
      d.block(x,7.169,13.871,.287,end-7.183,.095,copper,'metal')
      d.block(x,7.346,13.923,.066,end-7.581,.055,i%2?gold:jade,'shade')
      d.block(x,end,13.461,.477,.27,.883,gold,'metal',.109)
    }
    wallLight(d,s*11.98,16.667,13.468,1.721,1.324)
    glow(ctx,d,s*9.77,7.8,14.22,6.831,0x36d3b1,.914)
  }
  for(const [r,h,u,y,col,k] of [[.927,1.76,20.26,7.17,iron],[1.017,.12,20.44,7.272,gold],[1.061,.031,20.5,7.43,ivory,'shade'],[1.041,.114,20.34,8.77,gold]])d.block(0,y,13.445,u,h,r,col,k||'metal',.116)
  d.panel(0,7.482,14.003,18.563,1.232,0xffdfbd,'argent',crop(0,1024,2048,128))
  for(const s of sides)d.panel(s*9.573,7.606,14.004,.804,.945,0xffffff,'argent',crop(1024,0,1024,1024))
  glow(ctx,d,0,9.37,16.716,8.629,0xffb65d,1.63)
  if(!west){
    aureus(d)
    for(const s of sides)glow(ctx,d,2.217*s,10.462,16.737,4.377,0xffb570,1.42)
  }
  else{
    d.block(0,8.921,13.691,7.762,7.762,1.122,petrol,'metal',.063)
    d.panel(0,8.924,14.264,7.718,7.718,0xffffff,'argent',crop(1024,0,1024,1024))
    for(const s of sides)for(let i=0;i<9;i++){
      const span=5.816-i*.376,h=14.654-i*.53,x=4.02
      patch(d,[[s*x,h,13.729],[s*(x+span),h+.977,13.74],[s*(x+span-.328),h+.563,13.77],[s*x,h-.414,13.754]],[ivory,copper,chestnut,gold])
      d.rod([s*x,h,13.772],[s*(x+span),h+.977,13.8],.038,ice,'shade',5)
    }
  }
}

function scope(ctx){
  const fronts=ctx.openFronts??=new Set()
  fronts.add('2,-2,0')
  fronts.add('2,-2,3')
  ctx.nav.passage(96,-96,null,(x,z,r)=>{
    const u=x-96,v=z+96
    return u<=11.58-r&&v>=-6.24+r&&(
      (u>=-11.76+r&&v<=11.76-r)||
      (Math.abs(u)<1.491-r&&v>=10)||
      (Math.abs(v)<1.491-r&&u<=-10))
  })
}

export function buildArgent(ctx){
  scope(ctx)
  cableArcade(ctx)
  const ticker=priceTape()
  const trim=pierSurfaces(ctx)
  const materials={...ctx.materials,ticker,argent:argentPlate(),scagliola:marbleFloor(ctx),shipping:chartPlate()}
  Object.assign(materials,{inlay:trim.inlay,brass:trim.brass,shell:trim.shell,bonds:bondsPlate(ctx)})
  const draw=name=>new Draft(materials,'Argent • '+name)
  const exterior=draw('Bull market')
  bondsBlade(exterior)
  exterior.at(96,0,-96,0,()=>{
    cornerStrip(exterior)
    for(const a of [0,-HALF]) exterior.at(0,0,0,a,()=>{
      gate(ctx,exterior,a!==0)
      frame(ctx,exterior,a!==0)
    })
  })
  const main=exterior.finish(ctx.scene)
  const inside=draw('Clearing house')
  const animation=tradingFloor(ctx,inside,draw)
  const trading=inside.finish(ctx.scene)
  const deck=trading.children.find(part=>part.material===materials.scagliola)
  ctx.reflectionLimits.push({mesh:deck})
  ctx.reflectionLimits.push({mesh:trading,x:96,z:-96,range:44},{mesh:main,x:87,z:-87,range:96})
  ctx.updates.push((dt,time)=>{
    const {x,y,z}=ctx.camera.position
    const d2=(x-88)**2+(z+88)**2
    main.visible=d2<166**2&&(z>-85||x<85||d2<47**2)
    if(main.visible&&ticker.map)ticker.map.offset.x=(time*.033)%1
    trading.visible=main.visible&&d2<52**2&&y<18.6
    animation(dt,time,trading.visible)
  })
}
