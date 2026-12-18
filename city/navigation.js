import { stationFloor, stationCamera, stationPavement } from './lark.js'
import { inTerminal, terminalFloor, terminalWalk, terminalCamera } from './terminalPlan.js'
import { rivergate } from './river.js'
import { canSail, quayStep, quayFloor, quayCamera } from './channel.js'
import { apronDistance, apronDrop } from './aprons.js'

// Navigation shares its obstacle list with the scene builders. A 48 m block has
// 26 m of architecture, 4 m pavements and two 7 m halves of the adjacent roads.
export const ROOF = 96
export const WALK = .12
export const PITCH = 48
export const LIMIT = 175
export const AXES = [-168, -120, -72, -24, 24, 72, 120, 168]

// Local +Z faces the avenue. The two open rail mouths stay level with the
// track bed. At all other approaches the ring sidewalk wraps the corner.
export function eachTerminus(visit) {
  for(let i=0;i<4;i++)for(let k=0;k<AXES.length;k++) {
    const u=AXES[k],a=i*Math.PI*.5,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a))
    const x=u*c+LIMIT*s,z=LIMIT*c-u*s
    if((i%2===1)&&z===24)continue
    visit(x,z,a+Math.PI,i,k)
  }
}

const abs = Math.abs
// Three shallow risers have a short ramp around each nose. Camera and
// shoes stay in step even when the player cuts across them at an angle.
export function loggiaRise(x,z) {
  if(x<3.207 || z> -13.363 || z< -16.341 || x>5.831)return 0
  const b=-13.45-z
  const u=4.349+.481*Math.max(0,b)-x
  const fade=Math.min(1,Math.max(0,(b+.087)/.174))
  let lift=0
  for(let i=0;i<3;i++)lift+=Math.min(1,Math.max(0,(u-i*.221+.066)/.132))
  return .108*lift*fade
}
export function windowRise(x,z) {
  if(x> -7.59||x< -12.59||z<4.212||z>6.23)return 0
  const aisle=Math.min((z-4.212)/.591,(6.23-z)/.507,1)
  return .304*Math.min((-7.59-x)/.617,aisle)
}
const local = x => x - PITCH * Math.round(x / PITCH)
const rounded = (a, b, half, cut) => {
  const x = abs(a) - half + cut, z = abs(b) - half + cut
  return Math.hypot(Math.max(0, x), Math.max(0, z)) + Math.min(0, Math.max(x,z)) - cut
}

export function makeNavigation(art=false) {
  let liftY = ROOF, bridgeAngle = 0
  const byBlock = new Map()
  const room = []
  const towers = []
  // Unlike the human camera, the balloon can come close to a pinnacle from
  // overhead. Keep each setback in its own volume and index it by district.
  const airspace = new Map()
  function air(x,y,z,width,height,depth) {
    const volume={x,y:y+height*.5,z,hw:width*.5,hh:height*.5,hd:depth*.5}
    const a=Math.floor((x-volume.hw)/32), b=Math.floor((x+volume.hw)/32)
    const c=Math.floor((z-volume.hd)/32), d=Math.floor((z+volume.hd)/32)
    for(let i=a;i<=b;i++) for(let j=c;j<=d;j++){
      const id=i*4096+j
      let bucket=airspace.get(id)
      if(!bucket)airspace.set(id,bucket=[])
      bucket.push(volume)
    }
  }
  function towerClear(x,y,z,r=.15) {
    if(y<r)return false
    const a=Math.floor((x-r)/32),b=Math.floor((x+r)/32)
    const c=Math.floor((z-r)/32),d=Math.floor((z+r)/32)
    for(let i=a;i<=b;i++)for(let j=c;j<=d;j++){
      const items=airspace.get(i*4096+j)
      if(!items) continue
      for(const o of items){
        const dy=Math.max(0,abs(y-o.y)-o.hh)
        if(dy>r)continue
        const dx=Math.max(0,abs(x-o.x)-o.hw)
        const dz=Math.max(0,abs(z-o.z)-o.hd)
        if(dx*dx+dy*dy+dz*dz<=r*r)return false
      }
    }
    return true
  }
  air(0,95.08,0,26.6,.98,26.6)
  air(-8.15,96,-6.25,8.94,8.38,8.9)
  air(0,96,5.5,25.65,8.51,15.71)
  air(0,0,15,4.91,102.615,4.69)
  air(24,91.51,-6,22.644,5.96,4.47)
  air(48,95.08,0,26.4,2.03,26.4)
  air(35.58,96,-6,.76,5.17,5.18)
  air(48,96,10.68,22,5.41,1.13)
  air(49.7,91.26,24,3.46,8.59,22.91)
  air(48,95.08,48,26.4,2.03,26.4)
  air(48,96,54.16,18.5,10.51,4.92)
  air(48,106.51,54.16,13.03,2.52,4.92)
  const passages = new Map()
  const streetRooms = new Map()
  const showroomWindows=[]
  const key = (x, z) => Math.round(x / PITCH) * 32 + Math.round(z / PITCH)
  function roomClear(x,z,r,y,walking=false) {
    if (rounded(local(x),local(z),13,.9)>=r) return true
    const id=key(x,z),passage=passages.get(id)
    if (passage && y+r<=6.73 && (!passage.allows || passage.allows(x,z,r,y,walking))) return true
    const room=streetRooms.get(id)
    if(!room || y+r>6.73) return false
    const u=local(x)*room.c-local(z)*room.s, v=local(z)*room.c+local(x)*room.s
    // In the shallower shops the rear cornice and reliefs project 40 cm.
    if (Math.abs(u)>=11.80-r || v<(room.cinema?-11.507:2.626)+r) return false
    if (v<=12.836-r) return true
    return room.doors.some(center=>Math.abs(u-center)<1.29-r) ||
      (id===-32 && showroomWindows.some(w=>w.open&&abs(x-w.x)<w.half-r))
  }
  function wall(x, y, z, width, height, depth, circle=false, rail=null, traced=false) {
    const item = {x, bottom:y, z, hw:width*.5, hd:depth*.5, top:y+height, circle}
    if(rail)item.rail=rail
    if(traced)item.traced=true
    if (y > 90) {
      room.push(item)
      air(x,y,z,width,height,depth)
    }
    else {
      const k = key(x,z)
      let list = byBlock.get(k)
      if (!list) byBlock.set(k, list = [])
      list.push(item)
    }
  }
  function clear(list,x,y,z,r,sight=false,projectile=false) {
    if (!list) return true
    for (const o of list) {
      if (y + r < o.bottom || y - r > o.top) continue
      // Only slender posts can briefly cross the sight line. Door leaves
      // are chains of .119 m circles and a .118 m post can carry a wide
      // sign over the camera. Both must shorten the arm before arrival.
      if (sight && o.circle && o.hw<=.115 && !o.rail) continue
      // Only a live shot can substitute its exact mesh for the camera hull.
      if (projectile && o.traced) continue
      const dx = abs(x-o.x), dz = abs(z-o.z)
      if (dx >= o.hw + r || dz >= o.hd + r) continue
      if (o.rail) {
        const {tx,tz,half,radius}=o.rail
        const u=x-o.x,v=z-o.z,t=Math.min(half,Math.max(-half,u*tx+v*tz))
        if ((u-t*tx)**2+(v-t*tz)**2 < (radius+r)**2) return false
      } else if (o.circle) {
        if (dx*dx + dz*dz < (o.hw+r)**2) return false
      } else if (Math.max(dx-o.hw,0)**2 + Math.max(dz-o.hd,0)**2 < r*r ||
                 (dx <= o.hw && dz <= o.hd)) return false
    }
    return true
  }
  // A curb changes wheel height but never blocks a car. Keep a separate
  // clearance to solid walls, posts and staircases. Return a contact normal
  // in world space to distinguish a scrape from a head-on impact.
  function curbDistance(x,z,tyre=false) {
    if(art){
      const d=apronDistance(x,z,tyre)
      if(d!==null)return d
    }
    return rounded(local(x),local(z),17,1.8)
  }
  function roadSurface(x,z) {
    const road=passages.get(key(x,z))
    if(road?.drive && abs(local(x))<13 && abs(local(z))<13)
      return WALK+road.rise(x,z,true)
    const d=curbDistance(x,z,true)
    if(d>.28)return 0
    const height=art?WALK-apronDrop(x,z):WALK
    if(d<-.12)return height
    // A tyre starts to climb before its axle reaches a sharp edge.
    const t=Math.min(1,Math.max(0,(.259-d)/.327))
    return height*t*t*(3-2*t)
  }
  function driveRoom(x,z,query) {
    const u=local(x),v=local(z),block=key(x,z)
    const edge=LIMIT-Math.max(abs(x),abs(z))
    let d=edge,ax=abs(x)>abs(z)?-Math.sign(x):0,az=ax?0:-Math.sign(z),kind='end'
    function rect(a,b,w,h,round,type) {
      const dx=abs(a)-w+round,dz=abs(b)-h+round
      if(dx>d+round||dz>d+round)return
      const m=Math.max(dx,0),n=Math.max(dz,0)
      const length=Math.hypot(m,n)
      const dist=length+Math.min(Math.max(dx,dz),0)-round
      if(dist>=d)return
      d=dist
      kind=type
      ax=length?m/length*Math.sign(a):dx>dz?Math.sign(a)||1:0
      az=length?n/length*Math.sign(b):dx>dz?0:Math.sign(b)||1
    }
    if(art&&block===-1&&passages.has(block)){
      // Brindle Lane already supplies solid tunnel walls, piers and cargo.
      // Back the two flanks and protect the club steps up to the first riser.
      rect(u-10.289,v,2.789,13.078,.886,'wall')
      rect(u+10.289,v,2.789,13.078,.886,'wall')
      rect(u+6.35,v+.6,1.179,2.1665,.041,'stairs')
    }else if(block===-32&&showroomWindows.some(w=>w.open)){
      // Two service bays on either side of the Monarch turntable. The
      // rear cabinets and the masonry between openings stay solid.
      rect(u,v+3.5,13.078,9.578,.45,'wall')
      rect(u,v-9.578,7.31,3.5,.08,'wall')
      for(const w of showroomWindows){
        const s=Math.sign(w.x+48)
        if(!w.open)rect(u-s*10.194,v-9.578,2.884,3.5,.08,'wall')
        else rect(u-s*12.305,v-9.578,.773,3.5,.08,'wall')
      }
    }else{
      rect(u,v,13.078,13.078,.886,'wall')
      const drive=passages.get(block)?.drive
      if(drive){
        const gap=drive(x,z,query,d,ax,az)
        if(gap!==null){
          d=gap
          if(query){ax=query.nx;az=query.nz}
        }
      }
    }
    if(abs(x)<6&&z>10&&z<21)rect(x,z-15,2.244,2.013,.13,'lift')
    if(x< -26&&x> -36)rect(x+32.14,z-(z<24?-48:96)-3.31,1.001,6.42,.07,'stairs')
    const list=byBlock.get(block)
    if(list)for(const w of list){
      if(w.top<.237||w.bottom>1.87)continue
      const a=x-w.x,b=z-w.z
      if(abs(a)>w.hw+Math.min(d,2.1)||abs(b)>w.hd+Math.min(d,2.1))continue
      if(w.rail){
        const {tx,tz,half,radius}=w.rail
        const t=Math.min(half,Math.max(-half,a*tx+b*tz))
        rect(a-t*tx,b-t*tz,radius,radius,radius,'fixture')
      }else rect(a,b,w.hw,w.hd,w.circle?w.hw:Math.min(.056,w.hw,w.hd),w.circle?'post':'fixture')
    }
    if(query){query.nx=ax;query.nz=az;query.kind=kind;query.other=null}
    return d
  }
  function canDrive(x,z,r=1.1) {
    return driveRoom(x,z)>=r
  }
  // Each sole still samples the stone or asphalt at its own contact point.
  // For a walking body, measure how much of the stride actually crosses the
  // edge. Following a rounded kerb can put the centre a few millimetres out
  // over the road while a supporting shoe is still entirely on the stone.
  function walkingSupport(x,z,d,velocity) {
    const speed=Math.hypot(velocity.x,velocity.y)
    const reach=.225/Math.max(.42,speed)
    const dx=velocity.x*reach,dz=velocity.y*reach
    const a=curbDistance(x-dx,z-dz),b=curbDistance(x+dx,z+dz)
    const across=Math.min(1,abs(b-a)/.45)
    const half=.128+across*(.218+.031*Math.min(speed,4.32))
    const centre=.112-.079*across
    const u=Math.max(0,Math.min(1,.5+(centre-d)/(2*half)))
    return u*u*(3-2*u)
  }
  function floor(x, y, z, velocity) {
    if(art&&inTerminal(x,y,z))return terminalFloor(x,y,z)
    if(x< -26&&x> -34&&y<14){
      const h=stationFloor(x,y,z)
      if(h!==null)return h
    }
    if (rivergate&&x>=205.92&&y<7)return quayFloor(x,z)
    if (abs(x) < 2 && z >= 13 && z <= 17 && abs(y-liftY) < 2.1) return liftY
    if (y >= ROOF - 1) return art?ROOF+windowRise(x,z)+loggiaRise(x,z):ROOF
    const rise=passages.get(key(x,z))?.rise
    if(rise && abs(local(x))<13 && abs(local(z))<13)return WALK+rise(x,z,false,y)
    if(abs(z)>=LIMIT || (abs(x)>=LIMIT && abs(z-24)>=9))return WALK
    const d=curbDistance(x,z)
    if(velocity && d>-.48 && d<.53) {
      const h=art?WALK-apronDrop(x,z):WALK
      return h*walkingSupport(x,z,d,velocity)
    }
    return d<=0 ? art?WALK-apronDrop(x,z):WALK : 0
  }
  function canWalk(x, y, z, r=.32) {
    if(art&&inTerminal(x,y,z))return terminalWalk(x,y,z,r)
    if(x< -26&&x> -34&&y<14){
      if(stationFloor(x,y,z,r)!==null)return true
      if(!stationPavement(x,z,r))return false
    }
    const upstairs = y >= ROOF-.35
    // On a raised passage compare the feet with the actual tread. A
    // gallery has two floors in the same plan. Test its railings at the
    // occupied level so the walk under the balcony stays open.
    let downstairs=y<=WALK+.35,body=.7
    if (!downstairs && y<6.73 && abs(local(x))<13 && abs(local(z))<13) {
      const passage=passages.get(key(x,z))
      downstairs=passage?.raised && y<(passage.gallery||1.19) && abs(y-floor(x,y,z))<.35
      if(passage?.gallery)body=y+.62
    }
    if (abs(x) < 2+r && z >= 13-r && z < 17+r) {
      const top = liftY >= ROOF-.08 && upstairs
      const bottom = liftY <= WALK+.08 && downstairs
      if (abs(x) > 1.85-r) return false
      if (z > 16.92-r && !bottom) return false
      if (z < 13.08+r && !top) return false
      return abs(y-liftY)<.75
    }
    if (rivergate&&x>=176&&y<6&&quayStep(x,z,r,y))return clear(byBlock.get(key(x,z)),x,y+.617,z,r)
    if (downstairs) {
      if (Math.max(abs(x),abs(z)) > 178-r) return false
      if (!roomClear(x,z,r,y,true)) return false
      return clear(byBlock.get(key(x,z)),x,body,z,r)
    }
    if (!upstairs) return false
    if(art&&x>4.981-.38*(z+10.441)-r&&x<7.654+r&&z< -10.441+r&&z> -16.403)return false
    const hotel = abs(x) <= 12.36-r && z >= -12.86+r && z <= (abs(x)<1.85-r ? 13 : 12.86)-r
    const east = abs(x-48) <= 12.45-r && abs(z) <= 12.45-r
    const span = x >= 11 && x <= 37 && abs(z+6) < 1.88-r
    const exchange = abs(x-48)<=12.45-r && abs(z-48)<=12.45-r
    const gallery = abs(x-49.7)<1.38-r && z>=11 && z<=37
    const northern = abs(x-55.4)<=1.66-r && z>=-39 && z< -11
    const music = x>=37.82+r && x<=58.47-r && z>=-58.36+r && z<=-36.88-r
    const approach = x>=59 && x<=85 && abs(z-6.4)<1.73-r
    const observatory = abs(x-96)<=12.45-r && abs(z)<=12.45-r
    // The folding gate's inside edge is at −19.402 m. Scripted boarding
    // takes over near this point and carries the passenger onto the basket.
    const berth=x>=Math.max(-19.38,-19.402+r) && x<=-11.13 && abs(z+11.68)<(x< -12.97 ? 1.773 : 1.119)-r
    const loggia=art?x>=3.376+r&&x<=5.277-.38*(z+11.049)-r&&z>=-16.355+r&&z< -12.026
      :x>=5.093+r && x<=6.886-r && z>=-16.429+r && z< -12.026
    const balcony=art&&x>=-3.745+r&&x<=-2.075-r&&z>=-16.141+r&&z< -12.112
    return (hotel || balcony || east || span || gallery || exchange || berth || loggia || northern || music || approach || observatory) && clear(room,x,ROOF+.65,z,r)
  }
  function cameraClear(x, y, z, r=.15, sight=false, vehicleView=false, projectile=false) {
    if(art&&inTerminal(x,y,z))return terminalCamera(x,y,z,r)
    if(x< -12&&x> -36&&y<19&&!stationCamera(x,y,z,r))return false
    if (rivergate&&x>=178-r&&y<31)
      return quayCamera(x,y,z,r,bridgeAngle)&&clear(byBlock.get(key(x,z)),x,y,z,r)
    if (y <= r) return false
    // Raised floors also stop the third-person camera at steep angles.
    if (y<1.62) {
      const edge=Math.max(abs(local(x)),abs(local(z)))-13
      if (edge<1.97 && passages.get(key(x,z))?.raised) {
        if (edge<0) {
          if (y<floor(x,y,z)+r+.028) return false
        } else {
          // Bring a low camera up to the lip over the approach. The boom
          // then crosses the threshold without snapping towards the coat.
          const t=edge/1.97
          if (y<r+.16*(1-t*t*(3-2*t))) return false
        }
      }
    }
    if (y<8.95 && Math.max(abs(x),abs(z))>178-r) return false
    // The open landing lets people board. A vehicle's chase or door
    // camera must stay outside the shaft, even with the doors open.
    if (abs(x)<2.30+r && z>12.79-r && z<17.32+r) {
      if (vehicleView && y<4.02+r) return false
      // Moving floor indicator and its two enamel plates above the door.
      if (abs(x)<.90+r && z>16.68-r && z<16.82+r &&
          y>liftY+2.58-r && y<liftY+(abs(x)<.45+r?3.11:2.78)+r) return false
      if (y>3.41-r && y<3.60+r && z>17.029-r) return false
    }
    if (abs(x)<2+r && z>13-r && z<17+r) {
      if (abs(x)>1.93-r || y<liftY+r || y>liftY+3.4-r) return false
      if (z>16.96-r && liftY>WALK+.1) return false
      if (z<13.04+r && liftY<ROOF-.1) return false
    }
    if (y<ROOF+r && y>ROOF-1.25-r && (abs(x)<13 || abs(x-48)<13) && abs(z)<13) return false
    if (y>ROOF-1.25-r && y<ROOF+r && x>12 && x<36 && abs(z+6)<2.25) return false
    if (y>ROOF-1.25-r && y<ROOF+.012+r && x>60 && x<84 && abs(z-6.4)<2.12) return false
    if (y>ROOF-1.25-r && y<ROOF+.012+r && abs(x-96)<13.08 && abs(z)<13.08) return false
    if (y>ROOF-1.25-r && y<ROOF+r && abs(x-48)<13 && abs(z-48)<13) return false
    if (y>ROOF-1.25-r && y<ROOF+.006+r && abs(x-48)<13 && abs(z+48)<13) return false
    if (y>ROOF-.76-r && y<ROOF+.013+r && abs(x-55.4)<1.96 && abs(z+24.4)<12.47) return false
    if (y>ROOF-.57-r && y<ROOF+r && abs(x-49.7)<1.52 && abs(z-24)<11.5) return false
    if (y>ROOF-.73-r && y<ROOF+r && x>=-19.55 && x<=-12.1 && abs(z+11.68)<1.97) return false
    if (y>ROOF-.87-r && y<ROOF+r && x>=(art?3.20:4.46) && x<=7.41 && z>=-16.78 && z< -12.85) return false
    if (art && y>ROOF-.45-r && y<ROOF+r && x>=-4.14 && x<=-2.11 && z>=-16.21 && z< -12.85) return false
    if (y>ROOF-r && !clear(room,x,y,z,r)) return false
    if (y<14 && !clear(byBlock.get(key(x,z)),x,y,z,r,sight,projectile)) return false
    if (y<8.5 && !roomClear(x,z,r,y)) return false
    if (y>=8) {
      const stack = towers[key(x,z)]
      if (stack) for (const part of stack) {
        if (y>part.top+r || y<part.bottom-r) continue
        if (projectile && part.traced) continue
        const dx = abs(x-part.x), dz = abs(z-part.z)
        if (dx<part.hw+r && dz<part.hd+r && dx+dz<part.hw+part.hd-part.cut+1.42*r) return false
      }
    }
    return true
  }
  return {
    wall, floor, canWalk, canDrive, driveRoom, roadSurface, cameraClear, air, towerClear, showroomWindows,
    canSail:(x,z,r)=>rivergate&&canSail(x,z,r),
    setBridge(angle){bridgeAngle=angle},
    get bridgeAngle(){return bridgeAngle},
    setLift(y) { liftY = Math.min(ROOF, Math.max(WALK, y)) },
    get liftY() { return liftY },
    passage(x,z,rise,allows,raised=false,drive=null,gallery=0) {
      passages.set(key(x,z),{rise,allows,raised,drive,gallery})
    },
    shop(x,z,angle,doors,cinema=false) {
      streetRooms.set(key(x,z),{s:Math.sin(angle),c:Math.cos(angle),doors,cinema})
    },
    tower(x,bottom,z,width,height,depth,cut,traced=false) {
      const k = key(x,z)
      if (!towers[k]) towers[k]=[]
      towers[k].push({x,z,bottom,top:bottom+height,hw:width/2,hd:depth/2,cut,traced})
    },
  }
}
