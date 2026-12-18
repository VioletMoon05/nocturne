import * as THREE from 'three'
import { TAU, abs, clamp, cos, sin } from './form.js'
import { disc, stripe } from './coachTrim.js'
import { pace, meter, clockFace, auxiliary, casing } from './instrumentMounts.js'
import { openingTime, escapement } from '../city/movement.js'

const steel=0x495467,nickel=0x9b9dab,brass=0xbd8c55,ivory=0xe2c298
const black=0x090f19,rubber=0x15131a,red=0xe65126
const sides=[-1,1]
const flat=(place,d)=>(u,v)=>place(u,v,d)

// The deep return at the edge of a gauge keeps the dial in shadow. The
// face and the pointer sit at different depths, even on the small clocks.
function dial(f,place,r,tile,edge) {
  const n=r>.06?44:28
  const band=[[1.06,-.038,rubber],[1.054,-.003,steel],[1.017,.004,nickel],
    [.994,.011,edge],[.946,.015,ivory],[.92,.015,edge],
    [.88,.007,rubber],[.864,.004,black]]
  f.atlas(2).grid(n,band.length-1,(a,j)=>place(r*band[j][0]*sin(a),r*band[j][0]*cos(a),band[j][1]),
    (a,j)=>band[j][2])
  const corners=[]
  for(let i=0;i<n;i++) {
    const u=sin(TAU*i/n),v=cos(TAU*i/n)
    corners.push([place(r*.875*u,r*.875*v,.0042),
      (128+256*(tile%4)+121*u)/1024,(128+256*Math.floor(tile/4)-121*v)/512])
  }
  f.decal(4,corners)
}

// Coordinates on the bottom right of the instrument print, in pixels.
function transfer(f,place,u,v,d,w,h,x,y,sw,sh,c=0xffffff) {
  const marks=[]
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
    marks.push([place(u+w*a*.5,v+h*b*.5,d),(768+x+sw*a*.5)/1024,(256+y-sh*b*.5)/512])
  }
  f.decal(10,marks,c)
}

function cap(f,place,u,v,r,d,edge=brass) {
  const lip=[[1,d-.004,steel],[1,d-.001,edge],[.664,d+.001,edge],[.566,d+.001,black]]
  f.atlas(2).grid(10,3,(a,j)=>place(u+sin(a)*r*lip[j][0],v+cos(a)*r*lip[j][0],lip[j][1]),
    (a,j)=>lip[j][2],true,true)
}

function meterCase(f,addDrums) {
  const plate=meter
  const rings=[[0,-.133,black],[.001,-.067,steel],[.002,-.062,brass],
    [.003,-.058,black],[.003,-.013,black],[.001,-.005,nickel],
    [-.002,.001,brass],[-.005,.003,ivory],[-.007,.003,brass],[-.01,.002,black]]
  casing(f.atlas(2),plate,.112,.077,.019,rings)
  // Pulled brass rails, a cast foot and the short cherry lever.
  for(const s of sides) {
    f.sweep([[...plate(.075*s,-.068,-.044),.014],[...plate(.081*s,-.103,-.048),.012],
      [...plate(.081*s,-.111,-.084),.018]],.013,steel,8)
    for(const t of sides)cap(f,plate,.091*s,.056*t,.0047,.007)
    for(let i=0;i<3;i++) {
      const v=.04-i*.039
      f.sweep([plate(.113*s,v,-.018),plate(.113*s,v,-.061)],.0023,brass,5)
    }
  }
  f.stroke([plate(.065,.071,-.034),plate(.065,.082,-.032),plate(.093,.092,-.024)],.0054,nickel,7)
  f.oval(...plate(.096,.093,-.024),.012,.009,.01,0xae2314,12,6)
  const opening=(u,v,d)=>plate(u,v,d+.004)
  casing(f.atlas(2),opening,.085,.028,.009,[[0,0,steel],[0,.005,brass],[-.003,.006,black],[-.005,.004,black]],2)
  transfer(f,plate,-.048,.045,.005,.077,.02,70,118,120,37)
  transfer(f,plate,.026,.045,.005,.025,.019,180,118,51,39)
  transfer(f,plate,-.063,0,.009,.023,.04,66,173,32,44)
  transfer(f,plate,0,-.046,.005,.119,.021,128,74,208,36)
  for(const s of sides) {
    for(let j=-1;j<=1;j++)stripe(f.atlas(2),flat(plate,.005),
      [[s*.064,-.047+j*.004],[s*(.091-abs(j)*.005),-.047+j*.004]],.0013,brass)
  }
  // Brass divisors mark the cents. The small second register is stamped
  // from the same number as the plate, including cars taken out of traffic.
  addDrums('plate',plate,.059,.045,.006,3,.0124,.022,0xc4a277)
  addDrums('dollars',plate,-.023,0,.009,2,.026,.043)
  addDrums('cents',plate,.043,0,.009,2,.026,.043,0xffcc7b)
  disc(f.atlas(5),flat(plate,.01),.009,-.014,.0037,.0037,ivory)
}

// The printed drums share a draw with the case. On a carry only their
// four UVs change. The hands are grouped in one short, moving vertex range.
export function instruments(f,variant,edge) {
  const drums=[],hands=[]
  function addDrums(name,place,x,y,d,count,pitch,h,dye=0xffffff) {
    for(let i=0;i<count;i++){
      const index=f.points.length/3
      transfer(f,place,x+pitch*(i-(count-1)*.5),y,d,pitch,h,15,23,24,43,name==='tenths'&&i===count-1?0xff9963:dye)
      drums.push({name,index,scale:10**(count-i-1),previous:0})
    }
  }
  const taxi=variant===1
  dial(f,pace,.075,variant===3?1:variant,edge)
  // Both fleet models use the bold commercial scale, stamped to order.
  if(taxi||variant===3)transfer(f,pace,0,-.032,.0049,.039,.009,128,taxi?74:226,208,36,0xffcc7b)
  addDrums('tenths',pace,0,-.0152,.0049,5,.0066,.011)
  for(let i=0;i<3;i++) {
    const site=auxiliary[i]
    dial(f,site,.055,4+i,edge)
    cap(f,site,0,0,.0056,.011,edge)
  }
  if(taxi)meterCase(f,addDrums)
  else {
    dial(f,clockFace,.079,variant===0?8:variant===2?9:3,edge)
    cap(f,clockFace,0,0,.0068,.013,edge)
    for(const s of sides) {
      cap(f,clockFace,s*.074,-.055,.004,.009,edge)
      for(let j=0;j<3;j++) {
        const x=.099-j*.005,v=.023-j*.009
        stripe(f.atlas(2),flat(clockFace,-.006),[[s*.083,v-.005],[s*x,v]],.003,edge)
      }
    }
  }
  const start=f.points.length/3
  function hand(name,site,d,w,h,zone,paint) {
    const outline=[[-w,-.012],[w,-.012],[w*.64,h*.68],[0,h],[-w*.64,h*.68]]
    const centre=site(0,0,d)
    const axis=(u,v)=>site(u,v,d).map((x,i)=>x-centre[i])
    hands.push({name,centre,u:axis(1,0),v:axis(0,1),outline})
    f.atlas(zone).patch(outline.map(([u,v])=>site(u,v,d)),paint)
  }
  for(let i=0;i<3;i++)hand(['fuel','oil','amp'][i],auxiliary[i],.007,.0022,.041,6,red)
  if(!taxi){
    hand('hour',clockFace,.006,.0037,.039,5,ivory)
    hand('minute',clockFace,.0078,.0023,.059,5,ivory)
    hand('second',clockFace,.0094,.0011,.061,6,red)
  }

  return movement(hands,drums,start)
}

// A separate closure lets the cabinet's construction buffers go.
function movement(hands,drums,start) {
  const reading={}
  let moving=false
  return function wind(geometry,car,now,metres) {
    const {position,cabinet}=geometry.attributes
    const time=openingTime+now
    const speed=abs(car.speed)
    const plate=car.registration||0
    // Seed the starting mileage from the plate. The red drum reads tenths.
    // Meter tariff is a quarter at flag fall and five cents per tenth mile.
    const distance=Math.floor(metres/160.9344)
    const fare=25+5*distance
    reading.plate=plate
    reading.tenths=plate*73+distance
    reading.dollars=Math.floor(fare/100)
    reading.cents=fare%100
    reading.fuel=.84-.006*(plate%113)-clamp(metres/120000)*.86-.015*(car.lateral||0)
    reading.oil=-.48+1.74*clamp(speed/17)-.68*clamp(car.damage||0)
    reading.amp=.093+.63*clamp(speed/11)-.64*clamp(car.horn||0)-(car.braking?.184:0)
    reading.hour=TAU*time/43200
    reading.minute=TAU*time/3600
    reading.second=TAU*escapement(now)/60
    for(const drum of drums) {
      const digit=Math.floor(reading[drum.name]/drum.scale)%10
      if(digit===drum.previous)continue
      for(let j=0;j<4;j++){
        const i=drum.index+j
        cabinet.setX(i,(768+15+25*digit+(j===1||j===2?12:-12))/1024)
      }
      cabinet.addUpdateRange(3*drum.index,12)
      cabinet.needsUpdate=true
      drum.previous=digit
    }
    let end=start
    for(const hand of hands) {
      const a=reading[hand.name],s=sin(a),c=cos(a)
      const {centre:p,u,v}=hand
      for(const [x,y] of hand.outline) {
        const dx=x*c+y*s,dy=y*c-x*s
        position.setXYZ(end++,p[0]+u[0]*dx+v[0]*dy,p[1]+u[1]*dx+v[1]*dy,p[2]+u[2]*dx+v[2]*dy)
      }
    }
    if(!moving){
      position.setUsage(THREE.DynamicDrawUsage)
      moving=true
    }
    position.clearUpdateRanges()
    position.addUpdateRange(3*start,3*(end-start))
    position.needsUpdate=true
  }
}
