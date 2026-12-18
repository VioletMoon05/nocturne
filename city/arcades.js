import { motorSalon } from './monarchSalon.js'
import { caféFront, caféWall, coffee, sodaFountain, counterSeat, slipper } from './nocturneCafe.js'
import { hotelFront } from './overture.js'
import { opalPolish as hotelPalette } from './opalPolish.js'
import { banquette } from './opalUpholstery.js'
import { bay, gardenView as hotelView } from './sight.js'
import { Draft, BLUE, BRONZE, BRASS, LIGHT, CREAM, WINE, HALF, sin, cos } from './draft.js'
import { label } from './finishes.js'
import { lamp, fluted } from './ornament.js'
import { tradingHall } from './hallfronts.js'
import { wineglass } from './supper.js'
import { WALK } from './navigation.js'
import { auditorium, playbill, posters } from './royale.js'
import { barbersMirrors } from './silver.js'
import { vincent, stripedPole } from './royaleVincent.js'
import { studio } from './vincentStudio.js'
import { hotelDetails, caféDetails, barberDetails, accentWindows } from './fittings.js'
import { marquee } from './marquee.js'

const bronze=0x70463d, edge=0xb68050, sable=0x0c0e1d
const midnight=0x131931
const entries=[
  { i:0,j:0,turn:0,doors:[-5.52,5.52],name:0,role:'hotel',trim:0x22182b },
  { i:-1,j:0,turn:0,doors:[0],name:12,role:'showroom',trim:0x14233c },
  { i:0,j:1,turn:2,doors:[0],name:31,role:'café',trim:0x4a1f29 },
  { i:1,j:0,turn:0,doors:[0],name:8,role:'barber',trim:0x1f3342 },
  { i:1,j:1,turn:2,doors:[0],name:5,role:'cinema',trim:0x361229 },
]

function obstacle(ctx,d,x,z,w,h,depth,circle=false) {
  const [u,y,v]=d.world(x,0,z)
  const turn=Math.abs(d.s)>.5
  ctx.nav.wall(u,y,v,turn?depth:w,h,turn?w:depth,circle)
}

function interiorShell(ctx,d,s) {
  if (s.role!=='cinema') {
    d.block(0,0,2.06,23.978,6.733,.312,midnight,'marble')
    d.block(0,0,2.258,23.677,.297,.158,sable,'metal')
    d.block(0,.292,2.274,23.677,.031,.19,BRONZE,'metal')
  }
  d.block(0,5.639,2.299,23.871,.047,.19,bronze,'metal')
  d.block(0,6.446,7.521,23.992,.217,10.989,0x27233a,'stone')
  d.block(0,6.303,7.523,23.519,.154,10.476,0x3a2535,'metal')
  d.block(0,6.287,7.523,23.212,.021,10.183,BRONZE,'metal')
  d.block(0,6.261,7.523,22.998,.032,9.924,0x222137,'stone')
  // Clear the cast's contact shadows, stamped 11 mm above the walk.
  d.block(0,.001,7.531,23.737,s.role==='hotel'?.007:.01,10.868,0x372c3d,'marble')
  for(const side of [-1,1]) {
    d.block(11.938*side,0,7.513,.269,6.577,10.98,s.trim,'marble')
    d.block(11.784*side,0,7.515,.138,.287,10.813,sable,'metal')
    obstacle(ctx,d,side*11.766,7.515,.134,5.704,10.818)
    for(const h of [.276,3.991,5.588]) d.block(11.731*side,h,7.492,.166,.035,10.61,bronze,'metal')
    d.block(side*11.42,.014,7.45,.063,.011,10.135,edge,'metal')
  }
  for(const z of [2.377,12.402]) d.block(0,.013,z,22.912,.009,.039,edge,'metal')
  for(let j=-2;j<=2;j++) {
    const x=j*4.337
    d.block(x,6.063,7.504,.232,.215,10.742,s.trim,'metal')
    d.block(x,6.034,7.504,.064,.078,10.729,bronze,'metal')
    if(s.role==='café')continue
    d.column(x,3.914,7.404,.017,2.174,bronze,'metal',.018,6)
    d.column(x,3.822,7.404,.106,.132,bronze,'metal',.092,8)
    d.column(x,3.62,7.404,.331,.208,0x362532,'metal',.101,10)
    d.column(x,3.584,7.404,.346,.056,BRASS,'metal',.331,10)
    d.ball(x,3.549,7.404,.254,.173,.254,0xffdfac,'lamp',12)
    lamp(ctx,...d.world(x,3.513,7.404),0xffb960,2.62,.42,6.44,2.447)
  }
  for(const x of [-11.243,-6.297,6.297,11.243]) {
    fluted(d,x,0,2.693,6.323,.234,0x514050,10)
    obstacle(ctx,d,x,2.693,.561,6.321,.561,true)
  }
}

function glazing(ctx,d,s) {
  if(s.role==='hotel')return hotelFront(ctx,d,obstacle)
  if(s.role==='café')return caféFront(ctx,d,obstacle)
  return tradingHall(ctx,d,s,obstacle)
}

function keyDesk(ctx,d) {
  hotelDetails(ctx,d,obstacle)
  d.block(0,.012,5.326,6.88,1.006,1.209,0x352332,'marble',.303)
  d.block(0,1.014,5.326,7.015,.083,1.386,0x94644d,'metal',.324)
  d.block(0,1.097,5.326,7.071,.054,1.408,0xac8370,'marble',.326)
  obstacle(ctx,d,0,5.326,7.08,1.21,1.419)
  for(const s of [-1,1])ctx.nav.wall(...d.world(s*2.469,1.148,5.481),.361,.453,.301)
  for(let j=-9;j<=9;j++) d.block(j*.341,.091,5.943,.057,.831,.029,BRONZE,'metal')
  d.block(0,.321,2.378,6.858,3.844,.25,0x5c3334,'marble')
  for(let j=-11;j<=11;j++) {
    d.block(j*.286,.479,2.548,.044,3.561,.121,bronze,'metal')
    for(let q=0;q<7;q++) d.block(j*.286+.127,.866+q*.419,2.552,.019,.116,.079,edge,'metal')
  }
  for(let j=0;j<9;j++) d.block(0,.598+j*.419,2.551,6.642,.039,.167,BRONZE,'metal')
  label(d,0,0,4.368,2.289,6.341,.982,0xfbd089)
  for(const side of [-1,1]) {
    const x=side*8.729
    if(!d.materials.opalLetter){
      d.block(x,.013,5.539,3.267,.789,1.226,0x311424,'velvet',.16)
      d.block(x,.72,5.112,3.287,.613,.403,WINE,'velvet',.153)
      d.block(x,.773,5.682,2.938,.094,.834,0x671932,'velvet',.077)
    }
    obstacle(ctx,d,x,5.577,3.303,1.356,1.367)
    d.column(x,.031,7.719,.243,.637,bronze,'metal',.076,8)
    d.column(x,.668,7.719,.549,.063,0x836353,'marble',.537,18)
    wineglass(d,x+.239,.735,7.826,true)
    obstacle(ctx,d,x,7.719,1.087,.743,1.087,true)
  }
}

function sodaBar(ctx,d) {
  d.block(0,.013,4.874,11.841,1.014,1.27,0x100e23,'velvet',.29)
  sodaFountain(d)
  obstacle(ctx,d,0,4.874,12.018,1.173,1.414)
  ctx.nav.wall(...d.world(-2.901,1.174,4.696),1.762,.497,.528)
  ctx.nav.wall(...d.world(3.13,1.174,4.693),1.134,.847,.484)
  for(let j=-4;j<=4;j++) {
    const x=j*1.284
    counterSeat(d,x)
    obstacle(ctx,d,x,6.329,.524,.789,.524,true)
    if(j===-3||j===0||j===2||j===4)
      coffee(d,x+.11*sin(j*13),5.208+.092*cos(j*7.4),j*.61,j!==4)
  }
}

function diner(ctx,d,section) {
  section(()=>caféDetails(ctx,d,obstacle))
  section(()=>sodaBar(ctx,d))
  for(const x of [-8.821,-4.431,4.431,8.821])section(()=>{
    d.column(x,.022,10.673,.211,.09,BRONZE,'metal',.139,10)
    d.column(x,.113,10.673,.043,.573,bronze,'metal',.043,8)
    d.column(x,.687,10.673,.579,.069,0x8f6953,'marble',.578,18)
    obstacle(ctx,d,x,10.673,1.141,.762,1.141,true)
    wineglass(d,x+.213,.759,10.805,true)
    wineglass(d,x-.321,.759,10.651,false)
    for (const side of [-1,1]) {
      const u=x+side*.951
      slipper(d,u,side)
      obstacle(ctx,d,u,10.673,.606,1.024,.736)
    }
  })
  for (const t of [-1,1])section(()=>{
    if(ctx.art)d.at(t*8.878,0,2.494,0,()=>banquette(d))
    else d.block(t*8.878,.012,3.252,4.747,.939,1.495,0x67192b,'velvet',.169)
    obstacle(ctx,d,t*8.878,3.252,4.752,1.935,1.506)
  })
  section(()=>caféWall(ctx,d,obstacle))
  obstacle(ctx,d,0,2.612,11.936,5.253,.382)
}

function showroom(ctx,d) {
  const x=0,z=7.27
  obstacle(ctx,d,x,z,6.434,2.527,6.434,true)
  d.block(0,.038,2.339,17.162,5.53,.148,0x0c172d,'marble')
  for(const s of [-1,1]) {
    for (let j=0;j<14;j++) {
      const u=s*(3.598+j*.364),h=5.191-Math.abs(j-3)*.213
      d.block(u,.147,2.463,.203,h,.192,0x3e2731,'metal')
      d.block(u,.29,2.571,.044,h-.439,.043,0xb16c42,'lamp')
    }
    d.block(s*9.623,.021,5.578,2.419,.849,1.041,BLUE,'marble',.179)
    d.block(s*9.623,.873,5.578,2.529,.088,1.193,bronze,'metal',.153)
    obstacle(ctx,d,s*9.623,5.578,2.53,2.421,1.194)
  }
  label(d,12,0,3.673,2.442,6.741,1.198,0xffd497)
  motorSalon(ctx,d)
  for(const n of [3.236,3.329,3.585]) d.ring(0,.03,7.27,n,.019,BRASS,'metal',60)
}

function barber(ctx,d) {
  barberDetails(ctx,d)
  barbersMirrors(ctx)
  if(ctx.art){
    vincent(ctx,d)
    studio(ctx,d)
  }
  for(const u of [-2.109,2.109]) {
    const x=u,y=1.144,z=13.541
    d.block(x,y+.51,13.297,.138,.266,.506,bronze,'metal')
    if(ctx.art)stripedPole(d,x,y,z)
    else{
      d.column(x,y,z,.135,1.433,0xc1978c,'lamp',.135,14)
      for(let i=0;i<2;i++) {
        const line=[]
        for(let j=0;j<=54;j++) line.push([x+.137*sin(i*Math.PI+j*.366),y+j*.0264,z+.137*cos(i*Math.PI+j*.366)])
        d.chain(line,.034,i===0 ? 0x103774 : 0x8b1b28,'stone',4)
      }
    }
    for(const h of [y-.091,y+1.412]) d.column(x,h,z,.169,.117,bronze,'metal',.169,10)
    d.ball(x,y+1.663,z,.162,.176,.162,0xeeb886,'lamp',10)
    obstacle(ctx,d,x,z,.343,2.89,.343,true)
  }
  for(let i=-2;i<=2;i++) {
    const x=i*3.699
    d.block(x,.568,2.393,3.081,3.362,.246,0x4d3234,'metal')
    d.block(x,.764,2.844,2.937,.243,.649,0x624744,'marble')
    for(const s of [-1,1]) for(let j=0;j<7;j++) d.ball(x+s*1.428,1.27+j*.379,2.546,.061,.061,.061,CREAM,'lamp',6)
    obstacle(ctx,d,x,2.832,2.964,1.124,.651)
    if(!ctx.art){
      d.column(x,.019,5.879,.359,.103,BRONZE,'metal',.307,10)
      d.column(x,.126,5.879,.168,.41,midnight,'metal',.126,10)
      d.block(x,.538,5.879,.89,.219,.866,0x652039,'velvet',.079)
      d.block(x,.723,6.19,.837,.788,.204,0x431b32,'velvet',.072)
      d.block(x,1.494,6.216,.519,.258,.198,WINE,'velvet',.072)
      for(const s of [-1,1]) d.block(x+s*.412,.816,5.899,.139,.122,.785,BRONZE,'metal',.049)
    }
    obstacle(ctx,d,x,5.907,.971,1.762,.979)
    ctx.nav.wall(...d.world(x,1.112,2.518),3.129,2.893,.247)
    obstacle(ctx,d,x,5.147,.795,.471,.604)
  }
}

function cinema(ctx,d) {
  auditorium(ctx,d,obstacle)
  marquee(ctx,d,obstacle)
  for(const side of [-1,1])obstacle(ctx,d,side*6.808,6.217,4.503,3.449,2.035)
  d.block(0,.011,5.348,6.336,.01,6.02,0x64162d,'velvet')
  for(const side of [-1,1]) d.block(side*3.053,.022,5.348,.049,.012,6.029,BRASS,'metal')
  for(let i=-1;i<=1;i++) playbill(d,i+1,i*2.424,.672,2.369,2.072)
  for(const side of [-1,1]) {
    playbill(d,1,side*3.194,.468,13.251,1.338)
    playbill(d,side>0?2:0,side*10.101,.433,13.268,1.369)
    obstacle(ctx,d,side*3.194,13.224,1.469,3.243,.198)
    obstacle(ctx,d,side*10.101,13.242,1.507,3.243,.199)
  }
}

export function* buildArcades(ctx) {
  posters(ctx)
  let built=0
  for(const s of entries) {
    if(built)yield built/entries.length
    built++
    const x=s.i*48,z=s.j*48,angle=s.turn*HALF
    ctx.rooms.set(s.i+','+s.j,s)
    ctx.nav.shop(x,z,angle,s.doors,s.role==='cinema')
    const d=new Draft(s.role==='hotel'?hotelPalette(ctx):ctx.materials,'Street level • '+s.role)
    const sectional=ctx.art&&(s.role==='hotel'||s.role==='café')
    const section=make=>sectional?bay(d,make):make()
    d.at(x,WALK,z,angle,()=>{
      section(()=>interiorShell(ctx,d,s))
      glazing(ctx,d,s)
      if(s.role==='café')diner(ctx,d,section)
      else {
        section(()=>accentWindows(ctx,d,s))
        section(()=>({hotel:keyDesk,showroom,barber,cinema})[s.role](ctx,d))
      }
    })
    const room=sectional?hotelView(ctx,d,.72):d.finish(ctx.scene)
    // From across the avenue the small metal fittings disappear in the
    // pavement ripples. Keep the shop windows, walls and working lamps.
    const frontX=x+Math.sin(angle)*12.9,frontZ=z+Math.cos(angle)*12.9
    for(const mesh of room.children) {
      const m=mesh.material
      if(m===d.materials.metal || m===d.materials.velvet || m===d.materials.crystal || m===d.materials.glass)
        ctx.reflectionLimits.push({mesh,x:frontX,z:frontZ,range:17.1})
    }
    ctx.updates.push(()=>{
      const eye=ctx.camera.position
      const dx=Math.abs(eye.x-x),dz=Math.abs(eye.z-z)
      room.visible=eye.y<78 ? dx<140 && dz<140 : dx<45 && dz<45
    })
  }
}
