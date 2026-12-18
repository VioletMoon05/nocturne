import * as THREE from 'three'
import { Draft } from './draft.js'
import { crop } from './argentPrint.js'
import { axleY, axleZ, axleX, empressDrive } from './empressDrive.js'
import { wheelPrint, ticket } from './empressPrint.js'
import { spokes, engineHouse } from './empressFrame.js'
import { saddle,payWindow,crownCollar } from './empressBooth.js'
import { windowShop, frontispiece } from './empressStalls.js'
import { nightAscent } from './ascent.js'
import { ascentPlate } from './ascentPrint.js'
import { cabins } from './empressCar.js'
import { relay, repeaters } from './empressRelay.js'
import { pierSurfaces,glassPrint } from './riverMetal.js'
import { buildRiverside } from './riverside.js'
const ink=0x10182b,iron=0x182938,blue=0x163543,red=0x87162a
const amber=0xff984c,cream=0xffebc7,gilt=0xf2a764,brass=0x9c5436
const sides=[-1,1]
const uv=[[0,0],[1,0],[1,1],[0,1]]

function arcade(d,ctx,slots){
  // Coordinates on the front elevation run east to west. The back of the
  // pier is 15 m behind the axle. The foreground paving ends on z = 178.
  d.at(axleX,0,178.295,Math.PI,()=>{
    d.block(0,-.386,-15.23,76.44,.498,31.002,iron,'marble')
    d.block(0,.023,-24,76.35,12.584,11.95,ink,'marble',.302)
    for(const [h,w,y,c] of [[12.177,76.5,.713,blue],[12.902,76.16,.133,gilt],[13.039,76.09,.591,iron],[13.647,76.26,.059,cream]])
      d.block(0,h,-23.75,w,y,12.399,c,c===cream?'shade':'metal')
    ctx.nav.air(axleX,0,202.2,76.8,13.84,12.3)
    for(let j=-6;j<=6;j++){
      const x=j*5.786
      d.block(x,.123,-17.682,5.634,11.912,.869,j%2?red:blue,'marble')
      d.panel(x,1.018,-17.205,4.75,8.64,0xffebcb,'ascent',crop((j+6)%4*512,1088,512,960))
      for(let k=-4;k<=4;k++)d.block(x+k*.562,1.016,-17.144,.106,8.639,.142,iron,'metal')
      for(let k=0;k<4;k++)d.block(x,1.239+k*2.488,-17.114,4.86,.171,.246,brass,'metal')
      for(let k=-2;k<=2;k++)d.block(x+.827*k,9.66,-17.07,.477,3.33-.671*Math.abs(k),.221,k%2?0xe66439:amber,'shade')
    }
    for(const s of sides) {
      const x=14.573*s
      // The low concession buildings carry a gilded canopy. Only the news
      // stand and return stair are in front of the outer swept radius.
      d.block(29.1*s,.047,-11.2,18.524,4.532,20.972,iron,'marble',.233)
      for(let j=0;j<4;j++){
        const u=s*(35.59-j*4.451)
        d.at(u,0,-.576,0,()=>{
          d.block(0,.134,0,4.292,.736,.531,blue,'marble',.082)
          d.block(0,.883,0,4.374,.123,.568,gilt,'metal',.057)
          windowShop(d,j,s)
        })
      }
      d.block(s*29.108,4.08,-.654,18.445,.598,1.668,red,'metal',.104)
      for(const h of [4.13,4.59])d.block(s*29.108,h,.206,18.445,.071,.116,gilt,'shade')
      for(const t of sides){
        const u=x+t*4.046
        d.block(u,.116,-.472,.914,7.961,.967,blue,'marble',.123)
        for(let i=-1;i<2;i++){
          const top=7.32-.615*Math.abs(i)
          d.block(u+i*.235,.233,.034,.204,top,.359,brass,'metal',.083)
          d.block(u+i*.235,.739,.237,.085,top-.635,.079,cream,'shade')
        }
        for(const h of [.192,4.497,5.181])d.block(u,h,-.324,1.088,.143,1.11,gilt,'metal',.141)
      }
      payWindow(d,x)
      relay(d,x,slots)
      d.block(x,4.211,-.619,8.159,1.522,1.363,red,'metal',.081)
      d.panel(x,4.325,.097,6.953,1.281,0xffe2b4,'empress',crop(...ticket(s<0?0:1)))
      for(const h of [4.06,5.76])d.block(x,h,-.416,8.236,.118,1.341,gilt,'metal',.053)
      for(let j=-11;j<=11;j++)d.ball(x+.339*j,4.051,.222,.064,.069,.06,j%2?amber:cream,'shade',6)
      ctx.lights.push({x:axleX-x,y:4.694,z:177.118,color:0xffac44,strength:1.411,radius:8.277})
    }
  })
}

// The two projecting piers bracket the entrance. The sign spans the clear
// gap on the landward side of the wheel, high enough to look out below.
function front(d,ctx){
  d.at(axleX,0,178.295,Math.PI,()=>{
    for(const s of sides){
      const x=s*7.93
      crownCollar(d,s)
      d.block(x,.117,-.623,4.086,4.386,1.336,iron,'marble',.154)
      d.panel(x,.755,.07,1.73,3.341,0xffffff,'empress',crop(s>0?1024:1536,0,512,1024))
      for(const t of sides){
        d.block(x+t,.48,.128,.096,3.93,.131,brass,'metal')
        d.block(x+t*1.483,.12,.029,.571,6.192,.544,blue,'marble',.073)
        d.block(x+t*1.483,.772,.304,.347,3.629,.183,0xffcb79,'diffuser',.059)
        for(const v of sides)d.block(x+t*1.483+v*.09,.73,.404,.033,3.723,.033,brass,'metal')
      }
      for(const h of [.234,4.35,4.544])d.block(x,h,-.042,4.24,.111,.752,gilt,'metal',.044)
      d.rod([s*1.244,.971,-.091],[s*1.013,.971,-2.639],.049,gilt,'metal',8)
      for(let j=0;j<=6;j++)d.column(s*(1.244-.231*j/6),.122,-.091-2.548*j/6,.029,.854,brass,'metal',.035,6)
    }
    saddle(d)
    nightAscent(d)
    frontispiece(d)
    d.block(0,4.48,-.392,19.292,2.521,1.755,ink,'shell',.253)
    d.panel(0,4.628,.511,18.291,2.286,0xffffff,'empress',crop(0,1024,2048,256))
    for(const h of [4.527,6.993,7.403]){
      d.block(0,h,-.118,19.944,.113,1.504,gilt,'metal',.057)
      d.block(0,h+.048,.638,19.728,.028,.036,0xff8248,'shade')
    }
    for(let j=-35;j<=35;j++) {
      const x=j*.274
      d.ball(x,7.248,.559,.067,.067,.073,j%3?cream:amber,'shade',6)
    }
    d.block(0,7.008,-.281,19.836,.414,1.594,red,'metal')
    for(const s of sides){
      d.panel(6.9*s,1.838,.418,6.187,4.59,0x742020,'bloom',uv)
      ctx.lights.push({x:axleX+6.623*s,y:5.247,z:176.591,color:0xff8d4c,strength:1.319,radius:8.779})
    }
  })
}

export function buildEmpress(ctx) {
  buildRiverside(ctx)
  const drive=empressDrive()
  const materials={...pierSurfaces(ctx),empress:glassPrint(ctx,wheelPrint()),ascent:ascentPlate(ctx)}
  // Both 2048-square glass plates enter view together on the first
  // turn away from the Royale. Give them the street preflight budget.
  for(const m of [materials.empress,materials.ascent])if(m.map)m.map.userData.streetPrint=true
  // Soft pools under each ticket hood and on the boarding platform.
  for(const s of sides){
    for(const [x,y,z,radius,strength,color] of [
      [14.544,2.884,176.91,5.291,1.063,0xffb064],
      [2.872,2.976,179.225,4.91,1.097,0xffab5e],
      [1.276,2.534,176.897,4.28,.783,0xffde95],
      [27.814,3.092,177.184,6.724,1.047,0xffc38b],
      [34.758,3.857,176.471,6.319,.792,0xff9357]
    ])ctx.lights.push({x:axleX+s*x,y,z,radius,strength,color})
  }
  const newPart=name=>new Draft(materials,'Empress • '+name)
  const root=new THREE.Group()
  root.name='Riverside • The Empress'
  ctx.scene.add(root)
  let d=newPart('Immobile bearing')
  engineHouse(ctx,d)
  d.finish(root)
  d=newPart('Big wheel')
  spokes(d,true)
  const rim=d.finish(root)
  rim.position.set(axleX,axleY,axleZ)
  d=newPart('The promenade')
  const slots=[]
  arcade(d,ctx,slots)
  front(d,ctx)
  const hall=d.finish(root)
  const stepCounters=repeaters(hall,materials.empress,slots)
  const gondolas=new THREE.Group()
  root.add(gondolas)
  const applyCars=cabins(ctx,gondolas,materials,drive)
  ctx.reflectionLimits.push({mesh:root,x:24,z:181,range:152})
  const sphere=new THREE.Sphere(new THREE.Vector3(24,35,182.15),53)
  const pv=new THREE.Matrix4(),frustum=new THREE.Frustum()
  let lastTime=-1
  function advance(t,dt){
    if(t!==lastTime){lastTime=t;drive.tick(dt)}
  }
  ctx.updates.push((dt,t)=>{
    advance(t,dt)
    const c=ctx.camera,p=c.position
    const distance=(p.x-24)**2+(p.z-181)**2
    const vista=p.z>86||Math.abs(p.x-24)<21.7||p.y>43
    const near=distance<107**2
    root.visible=(near||vista)&&distance<343**2
    if(!root.visible)return
    rim.rotation.z=drive.angle
    hall.visible=distance<168**2
    if(near)stepCounters(drive.angle)
    if(c.isPerspectiveCamera){
      frustum.setFromProjectionMatrix(pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
      if(!frustum.intersectsSphere(sphere)&&!near){root.visible=false;return}
    }
    applyCars()
  })
  return {drive,advance}
}
