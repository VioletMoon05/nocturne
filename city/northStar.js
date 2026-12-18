import { Draft, HALF, TAU, cos, sin, tint, random } from './draft.js'
import { glint, brass, honey, pearl, copper, red, iron } from './tidework.js'
import { legend } from './passage.js'
import { smoke } from './foundrySmoke.js'
import { waterLevel } from './river.js'
import { liner, stations } from './linerPlan.js'
import { plateUV, brassUV } from './shipPaint.js'
import { linerFinish } from './linerFinish.js'
import { scuttle, cargoDoor, wingedDial } from './linerRelief.js'
import { linerSalon } from './linerSalon.js'
import { trunk, shipFittings } from './linerHardware.js'
import { promenadeGuests } from './linerCast.js'
import { bridgeOptics, shipHaze } from './linerOptics.js'
import { bower, stemBay, waterMarks, forecastle } from './linerBow.js'
import { bunting, steamSignal, pipe } from './starSignal.js'

// North Star sits broadside to the launch. Longitudinal x points downriver,
// positive z towards the market. The ship is built in metres above her draught.
const ivory=0xefcca1, gold=0xffb74c
const black=0x080f1c, jade=0x1a4553, blue=0x80e1fb, cream=0xffefd2
const sides=[-1,1]

// Keep the fine castings at the tail of their existing material batches.
// The reflected camera is below the water looking up at the liner, so the
// horizontal teak is always hidden. Beyond the launch the port rims, loose
// clothing and hatch dogs are smaller than the spread of the water filter.
// Draw the actual lit porthole and the large wing at every distance.
function reflectedRange(mesh,limit,top=false) {
  const geometry=mesh.geometry
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    const p=camera.position
    const distant=p.x<247||Math.abs(p.z-liner.z)>117
    geometry.drawRange.count=camera.userData.riverReflection&&(distant||top)?limit:Infinity
  }
  mesh.onAfterRender=()=>{geometry.drawRange.count=Infinity}
}

class StarDraft extends Draft {
  fittings=[]
  fine(draw) {
    const {ox,oy,oz,s,c}=this
    this.fittings.push(()=>this.at(ox,oy,oz,Math.atan2(s,c),draw))
  }
  finish(parent) {
    const ranges=new Map()
    for(const [key,b] of this.data)ranges.set(key,key==='timber'?0:b.i.length)
    for(const draw of this.fittings)draw()
    this.fittings.length=0
    const batches=[...this.data.values()].filter(b=>b.i.length)
    const group=super.finish(parent)
    for(const [i,mesh] of group.children.entries()){
      const kind=batches[i].kind,limit=ranges.get(kind)||0
      if(limit<mesh.geometry.index.count)reflectedRange(mesh,limit,kind==='timber')
    }
    return group
  }
}

function rose(d,x,y,z,r) {
  for(let i=0;i<8;i++) {
    const a=i*TAU/8,b=a+TAU/16,c=b+TAU/16
    const tip=[x+r*cos(a),y+r*sin(a),z]
    const inner=[x+r*.32*cos(b),y+r*.32*sin(b),z]
    const next=[x+r*cos(c),y+r*sin(c),z]
    const hub=[x,y,z+r*.15]
    d.face([hub,tip,inner],tint(pearl,i%2?.738:1.32),'lamp')
    d.face([hub,inner,next],i%2?0xe68a41:0xb5572e,'lamp')
  }
}

// Rosetted sheer strake, a little tumblehome, flared bow and raked stem.
// Every feature on the ship's side follows the changing angle of its plate.
function hull(ctx,d) {
  const rand=random(2218)
  const courses=[
    // height, proportion of sheer, beam fraction, rubbing strake, finish
    [-2,0,.92,0,0x631f2a],[.613,0,.985,0,0xad3d2a],
    [.837,0,1,0,0x2c1931],[1.07,.06,1,0,0x40232f],
    [1.11,.07,1,.046,0x212137],[3.441,.37,1,0,0x122437],
    [3.541,.37,1,.164,0x70514b],[3.784,.37,1,.15,0x161724],
    [3.849,.37,1,0,jade],[5.86,.739,1,0,0x112236],
    [5.95,.739,1,.128,0x936344],[6.087,.739,1,.128,0x573434],
    [6.202,.739,1,0,black],[8.271,1,1,0,0x0c1b2c],
    [8.356,1,1,.126,brass],[8.504,1,1,.137,0x873f32],
    [8.613,1,1,.031,0x714942],[9.021,1,1,.031,ivory]
  ]
  const at=([x,w,s],[h,t,f,p],sign)=>[
    x-(x>56?Math.pow((x-56)/13,2)*.268*(9-h):0),
    h+s*t,sign*(w*f+p)
  ]
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i]
    const span=Math.hypot(b[0]-a[0],b[1]-a[1])
    for(const side of sides) {
      for(let j=1;j<courses.length;j++){
        const lo=courses[j-1],hi=courses[j]
        const plate=[at(a,lo,side),at(b,lo,side),at(b,hi,side),at(a,hi,side)]
        if((side>0||a[0]<-48||a[0]>=48)&&(j===5||j===9||j===13)) {
          const n=Math.max(1,Math.round(span/4.933))
          const point=(f,t,u)=>f.map((v,k)=>v+(t[k]-v)*u)
          for(let part=0;part<n;part++){
            const edge=t=>point(plate[0],plate[1],t/n)
            const lip=t=>point(plate[3],plate[2],t/n)
            const patch=[edge(part),edge(part+1),lip(part+1),lip(part)]
            d.face(side>0?patch:patch.reverse(),tint(0xffffff,.918+.621*rand()),'plated',plateUV[(part+i+j)%4])
          }
        } else d.face(side>0?plate:plate.reverse(),tint(hi[4],.88+rand()*.26),'metal')
      }
      const top=courses.at(-1)
      const a1=at(a,top,side),b1=at(b,top,side)
      for(const h of [.41,.852])d.rod([a1[0],a1[1]+h,a1[2]],[b1[0],b1[1]+h,b1[2]],h>.6?.056:.032,ivory,'metal',4)
      const n=Math.ceil(span/2.2)
      for(let j=0;j<n;j++) {
        const t=j/n,x=a[0]+t*(b[0]-a[0]),z=side*(a[1]+t*(b[1]-a[1]))
        const y=a1[1]+t*(b1[1]-a1[1])
        d.rod([x,y,z],[x,y+.86,z],.04,ivory,'metal',4)
      }
    }
    d.face([at(a,courses.at(-1),1),at(b,courses.at(-1),1),
      at(b,courses.at(-1),-1),at(a,courses.at(-1),-1)],0x936447,'metal')
    const angle=-Math.atan2(b[1]-a[1],b[0]-a[0])
    if(a[0]<-55||a[0]>=48)d.at(b[0],0,-b[1],Math.PI-angle,()=>{
      if(a[0]>=48&&a[0]<56)legend(d,'NORTH STAR',span*.5,7.119,.14,span*.931,1.616,tint(cream,2.48))
      if(a[0]>=56&&a[0]<62)rose(d,span*.54,8.468,.251,1.03)
      if(a[0]>=56||a[0]<=-68)return
      const n=Math.ceil(span/2.17)
      for(let j=0;j<n;j++){
        const u=(j+.5)/n,x=span*u
        d.panel(x,4.436,.128,.696,.696,ivory,'starPaint',brassUV[(j+2)%8])
        if(a[0]<-55)d.panel(x,7.279,.117,.844,.844,ivory,'starPaint',brassUV[(j+4)%8])
      }
    })
    d.at(a[0],0,a[1],angle,()=>{
      if(a[0]>=48&&a[0]<56){
        // Lettering on the proud plate just below the gunwale.
        legend(d,'NORTH STAR',span*.5,7.119,.109,span*.931,1.616,tint(cream,2.78))
        glint(ctx,d,span*.53,7.907,.16,pearl,1.77,3.26,.18)
      }
      if(a[0]===56)bower(d,span,rose)
      if(a[0]===62)stemBay(d,span)
      if(a[0]<-66.4||a[0]>50)return
      for(let row=0;row<3;row++) {
        if(row===2&&a[0]>=48)continue
        const count=Math.max(1,Math.floor(span/[2.386,1.654,2.067][row]))
        for(let u=0;u<count;u++){
          const t=(u+.499)/count,x=span*t
          const h=[2.392,4.927,7.267][row]+(a[2]+t*(b[2]-a[2]))*[.22,.52,.861][row]
          const r=[.264,.329,.411][row]
          const along=a[0]+x*cos(angle)
          if(Math.abs(along+1.5)<[4.1,8.98,10.8][row])continue
          if(row<2&&(Math.abs(along+28.76)<2.813||Math.abs(along-25.93)<2.81))continue
          if(row===0&&u%6===5||row===1&&u%8===5)continue
          const matte=rand()<.244||row===0&&u%3===0
          const glass=matte?0:1+Math.floor(rand()*7)
          scuttle(d,x,h,r,tint(row===0?0xb2e4fa:0xffeed3,matte?.482:.625+rand()*2.117),glass)
          if(!matte&&u%5===1)glint(ctx,d,x,h,.212,gold,.528)
        }
      }
    })
  }
  wingedDial(ctx,d,rose)
  for(const x of [-28.76,25.93])cargoDoor(ctx,d,x)
  // The transom is visible to a launch coming south under Blackwater
  // Bridge. Set the vessel name and registry on a pair of brass saddles.
  d.at(-67.446,0,0,-HALF,()=>{
    d.block(0,5.128,.412,6.475,2.413,.844,iron,'metal',.212)
    d.block(0,5.243,.829,6.223,2.178,.128,copper,'metal',.054)
    d.block(0,5.337,.886,6.014,1.986,.098,black,'metal',.041)
    legend(d,'NORTH STAR',0,6.031,.951,5.779,1.123,tint(cream,2.317))
    legend(d,'RIVERGATE',0,5.488,.951,2.479,.543,brass)
    for(const s of sides){
      d.panel(s*2.069,5.763,.947,1.261,.052,brass,'metal')
      d.rod([s*2.216,7.499,.311],[s*2.216,7.826,1.064],.089,copper,'metal',5)
      d.column(s*2.216,7.668,1.064,.183,.186,pearl,'lamp',.114,8)
      d.column(s*2.216,7.855,1.064,.231,.13,iron,'metal',.118,8)
      glint(ctx,d,s*2.216,7.677,1.074,honey,.961,1.957,.34)
    }
    rose(d,0,8.253,.69,.608)
  })
  // Finish the narrow openings at the extreme ends of the body plan.
  for(const [a,sgn] of [[stations[0],1],[stations.at(-1),-1]]){
    for(let i=1;i<courses.length;i++){
      const lo=courses[i-1],hi=courses[i]
      d.face([at(a,lo,-sgn),at(a,lo,sgn),at(a,hi,sgn),at(a,hi,-sgn)],hi[4],'metal')
    }
  }
}

function mast(ctx,d,x,y,h,flags,lamps) {
  const top=y+h,side=Math.sign(x)
  d.column(x,y,0,1.041,1.062,copper,'metal',.633)
  d.rod([x,y+.874,0],[x,top,0],.398,ivory,'metal',9,.104)
  for(const z of [-8.198,8.198]) {
    d.rod([x,top-3.121,0],[x-6.48*side,y,z],.059,iron,'metal',4)
    d.rod([x,top-9.217,0],[x+5.167*side,y+.673,z],.059,iron,'metal',4)
  }
  for(const [w,k] of [[5.98,6.14],[3.341,2.28]]){
    d.rod([x,top-k,-w],[x,top-k,w],.092,brass,'metal',6)
    for(const s of sides) {
      d.rod([x,top-k*.482,0],[x,top-k,w*s],.042,copper,'metal',4)
      d.column(x,top-k,w*s,.143,.354,tint(pearl,1.671),'lamp',.152,6)
    }
  }
  d.column(x,top-.081,0,.196,.526,red,'lamp',.131,7)
  const lamp=d.world(x,top+.19,0)
  lamps.push({bulb:ctx.water?.lamp?.(...lamp,red,1),glow:ctx.glow(...lamp,red,4.935,.671),offset:side*1.54})
  flags.ensign(x,top,side<0?4.806:4.081,side<0?1:2)
}

function festoon(ctx,d,x0,y0,x1,y1,dip,count,pennants) {
  const pt=t=>[x0+t*(x1-x0),y0+t*(y1-y0)-4*dip*t*(1-t),.041]
  let a=pt(0)
  for(let i=1;i<=count;i++) {
    const b=pt(i/count)
    d.rod(a,b,.04,iron,'metal',4)
    const [x,y,z]=b
    d.column(x,y-.273,z,.128,.248,tint(i%6===0?blue:pearl,2.862),'lamp',.105,5)
    if(i%7===3)glint(ctx,d,x,y,z,gold,.31,1.58,.317)
    if(pennants){
      const tone=[0xb71825,0xffb54c,0x2b5f8c,0xebe5c3][i%4]
      const c=pt((i-.64)/count)
      pennants.flag(c,b,tone)
    }
    a=b
  }
}

function moorings(d) {
  // The fairleads follow the flaring bow. Ropes run out to the east quay
  // coping at +3.693 m, with a shallow sag between each pair of bitts.
  const cope=3.693-waterLevel
  for(const [x,z,y] of [[-57,-9.943,9.626],[55,-8.114,10.086]]) {
    d.block(x,y-.213,z,1.989,.246,.926,iron,'metal',.117)
    for(const s of sides){
      const u=x+.553*s,v=x+7.68*s
      d.column(u,y,z,.213,.528,copper,'metal',.223,8)
      d.column(u,y+.529,z,.273,.087,black,'metal',.271,8)
      d.block(v,cope,-14.518,1.716,.162,1.117,iron,'metal',.128)
      d.column(v,cope+.161,-14.488,.368,.533,black,'metal',.288,9)
      d.column(v,cope+.571,-14.488,.426,.177,brass,'metal',.389,9)
      const points=Array.from({length:7},(_,i)=>{
        const a=i/6
        return [u+(v-u)*a,y+.22+(cope+.393-y-.22)*a-1.44*a*(1-a),z-(14.488+z)*a]
      })
      d.chain(points,.098,0xb48661,'metal',5)
      for(const j of [0,1])d.ring(v,cope+.335+.121*j,-14.488,.383,.073,0xa17a65,'metal',11)
    }
  }
  d.block(-1,-.456,-12.836,76,1.376,2.383,0x372b36,'metal')
  for(let j=-3;j<=3;j++){
    const x=j*11.55
    d.column(x,-1.678,-12.313,.58,3.51,0x4a373b,'metal',.519,9)
    d.column(x,1.788,-12.313,.628,.165,copper,'metal',.617,9)
    d.block(x,.925,-13.79,1.18,3.332,.424,0x65484b,'metal')
  }
}

function chimes(d){
  const [x,y,z]=pipe
  d.block(x,17.537,z,1.681,.515,1.511,copper,'metal',.181)
  d.column(x,18.034,z,.343,4.824,ivory,'metal',.221,9)
  d.rod([x,21.436,z],[x-3.986,18.066,z],.097,copper,'metal',5)
  d.block(x,22.676,z,1.822,.213,.821,black,'metal')
  for(const s of [-1,0,1]){
    const u=x+s*.617,top=y-.371*s
    d.column(u,22.817,z,.231,top-22.817,brass,'metal',.306,9)
    for(const k of [23.141,top-.207])d.column(u,k,z,.319,.144,iron,'metal',.319,9)
    d.column(u,top,z,.314,.128,ivory,'metal',.331,9)
    d.column(u,top+.112,z,.231,.038,black,'metal',.238,9)
  }
}

export function northStar(ctx,root) {
  const flues=[],lamps=[],clock={value:0}
  const d=new StarDraft(linerFinish(ctx,clock),'Rivergate • North Star, departing at midnight')
  const flags=bunting(d,clock)
  const stacks=[[-21.619,12.64],[.591,13.597],[21.819,13.849]]
  let guests
  d.at(liner.x,waterLevel,liner.z,-HALF,()=>{
    hull(ctx,d)
    forecastle(ctx,d)
    waterMarks(d)
    linerSalon(ctx,d)
    d.fine(()=>{guests=promenadeGuests(d)})
    shipFittings(ctx,d)
    bridgeOptics(ctx,d)
    for(const [x,rise] of stacks)
      flues.push(trunk(ctx,d,x,rise,rose))
    chimes(d)
    mast(ctx,d,-50.161,11.889,22.267,flags,lamps)
    mast(ctx,d,45.773,14.767,21.137,flags,lamps)
    festoon(ctx,d,-66.125,10.785,-50.161,34.156,3.672,19,flags)
    festoon(ctx,d,-50.161,34.156,45.773,35.904,2.351,53,false)
    festoon(ctx,d,45.773,35.904,67.951,12.259,3.414,22,flags)
    moorings(d)
  })
  const group=d.finish(root)
  flags.finish(group)
  shipHaze(ctx,group,clock,stacks.map(v=>v[0]))
  ctx.nav.air(liner.x,waterLevel,liner.z,23.97,10.96,137)
  ctx.nav.air(liner.x,9,liner.z-3.821,21.744,9.028,109.61)
  ctx.nav.air(liner.x,17.5,liner.z+36.22,17.156,2.615,11.63)
  for(const [,z,y] of flues)ctx.nav.air(liner.x,17,liner.z+z,7.733,y-16.68,9.417)
  for(const z of [-50.161,45.773])ctx.nav.air(liner.x,11.21,liner.z+z,9.117,24.98,.79)
  const wisps=[[-10.78,3.615], [10.982,-3.72]].map(([x,u],j)=>[
    -6.078,waterLevel+19.62,x+u,j===0?.649:.431,true,9,j===0?3.415:2.897])
  smoke(ctx,clock,liner.x,liner.z,flues,wisps,group,'North Star',null,true)
  const signal=steamSignal(ctx,clock,group,lamps)
  guests(ctx,group,signal,reflectedRange)
  // At the far-bank distance the shallow silver scuttle rims, handkerchief
  // and people fall below a texel in the road's reflection. Keep full
  // hardware in the direct view and in reflections near the launch.
  for(const mesh of group.children)if(/ • (nickel|cloth|a last wave)$/.test(mesh.name))
    ctx.reflectionLimits.push({mesh,x:liner.x,z:liner.z,range:79})
  ctx.updates.push((dt,t)=>{
    clock.value=t
    const p=ctx.camera.position
    group.visible=p.x>96&&p.z> -283&&p.z<321&&p.y<162
  })
}
