import { atRest, coachRain } from './coachRain.js'
import { titledBody, register, plateFinish } from './coachPlates.js'
import { roadWheel, lamps, fittingFinish } from './coachFittings.js'
import { pilot, hire, occupant } from './towncar.js'
import * as THREE from 'three'
import { Form, TAU, cos, sin, max, mix, tint } from './form.js'
import { exterior, hubs, models, wheel, wheelRadius } from './coach.js'
import { fascia } from './cockpit.js'
import { disc, lettering, rim, stripe } from './coachTrim.js'
import { mailVan } from './post.js'
import { openingKit, hangDoors } from './coachDoors.js'
import { capture, sheet } from './coachParts.js'
import { boot, footwell } from './coachDeck.js'
import { streetCabin } from './coachRange.js'
import { binding, panel, opaline, trimFor, veneer, hide, bright } from './coachFinish.js'
import { salon } from './coachLeather.js'
import { shutCard } from './coachCard.js'
import { controls, steering } from './coachControls.js'

const chrome=0x778198, silver=0x465373, steel=0x192537, black=0x070914
const sides=[-1,1]

function taxiLight(f,detail,close) {
  // Roll the black seal and amber lip into the same pressed profile.
  const rows=close?[
    [1.766,.347,.171,black],[1.8,.349,.173,black],[1.805,.354,.177,chrome],
    [1.809,.349,.173,black],[1.814,.34,.164,0xc49442],[1.819,.342,.165,black],
    [1.824,.338,.163,black],[1.828,.336,.161,0xffbc49],[1.921,.318,.148,0xffce65],
    [1.927,.316,.15,0x895025],[1.932,.321,.151,0x754025],[1.938,.316,.149,0xefb247]
  ]:[
    [1.766,.347,.171,black],[1.809,.349,.173,black],[1.814,.34,.164,0xc49442],
    [1.821,.336,.161,0xffbc49],[1.921,.318,.148,0xffce65]
  ]
  rows.push([1.952,.294,.139,0xfeba4d],[1.963,.257,.128,0x9f6730])
  const signs=rows.map(([,w,d])=>rim(0,-.16,w,d,.059))
  f.grid(8,rows.length-1,(a,j,i)=>[signs[j][i][0],rows[j][0],signs[j][i][1]],(a,j)=>rows[j][3],true,true)
  if(!detail)return
  for(const s of sides) {
    const front=(x,y,d=.004)=>[s*x,y,-.16+s*(.157+d-(y-1.875)*.137)]
    const end=(x,y,d=.004)=>[s*(.329+d-(y-1.871)*.192),y,-.16-s*x]
    if(close)for(const [side,w] of [[front,.271],[end,.092]]) {
      panel(f,opaline,()=>f.grid(1,1,(a,j,i)=>side((i*2-1)*(w-.018*j),1.827+j*.1,.001),
        (a,j)=>j?0xffd87c:0xffb847,false),1,1)
      for(const direction of sides) {
        const edge=direction*w
        stripe(f,side,[[edge,1.821],[edge*.944,1.927]],.008,0x4b221c)
      }
    }
    lettering(f,front,'TAXI',0,1.875,.396,.092,.017,0x33171c)
    lettering(f,end,'M',0,1.875,.103,.081,.012,0x381a20)
    for(const side of sides)disc(f,front,side*.239,1.876,.009,.009,0x481a25)
  }
}

function pane(f,outline,s,detail) {
  const base=detail?0x263c54:0x131b2a,top=detail?0x4f7094:0x213149
  f.patch(outline,(p,i)=>i<2?base:top,s<0)
}

function rearWindows(f,g,c,detail,z0,h,panels,street) {
  const panes=panels?.panes
  const base=z0-.392, top=z0-.174
  for(const s of sides) {
    // Each half of the rolled backlight is a continuous surround with an
    // actual opening, so the passenger is visible from the street behind.
    const n=detail?24:12
    const curve=(a,j)=>{
      const u=sin(a),v=cos(a),r=Math.max(Math.abs(u),Math.abs(v))
      const oval=(q,p)=>Math.sign(q)*Math.abs(q)**p
      const x=j===0?.5+.5*u/r:.457+[0,.378,.358,.347][j]*oval(u,.573)
      const y=j===0?.5+.5*v/r:.516+[0,.368,.347,.337][j]*oval(v,.57)
      return [s*x*(.616-.104*y),1.041+(h-1.078)*y,base+(top-base)*y-(j===2?.012:0)]
    }
    if(detail||street) {
      f.grid(n,3,curve,(a,j)=>j===2?0x9aa0ae:j===3?steel:c.wing)
      const window=capture(g,panes,'backlight',s)
      g.patch(Array.from({length:n},(_,i)=>curve(TAU*i/n,3)),p=>p[1]>1.33?0x3d6282:0x263d58,s<0)
      window()
    } else {
      const p=Array.from({length:n},(_,i)=>curve(TAU*i/n,1))
      f.patch([curve(Math.PI*1.25,0),curve(Math.PI*.75,0),curve(Math.PI*.25,0),curve(Math.PI*1.75,0)],c.wing,s>0)
      for(const a of p)a[2]-=.009
      f.patch(p,0x1b2941,s<0)
    }
    const upper=[s*.512,h-.037,top], lower=[s*.616,1.041,base]
    f.patch([[s*.664,1.041,z0],[s*.565,h-.036,z0+.112],upper,lower],c.wing,s>0)
    if(detail) {
      f.stroke([lower,upper],.018,c.wing,6)
      f.sweep([[s*.679,1.036,z0],[s*.627,1.047,base],[s*.615,.926,-2.117],
        [s*.618,.903,-2.15],[s*.527,.85,-2.25]],.008,c.line,5,false)
      const sash=[[s*.011,1.065,base-.001],[s*.604,1.065,base-.001],
        [s*.631,1.065,base+.051],[s*.687,1.056,z0]]
      f.sweep(sash,.008,silver,5,false)
      f.sweep([[s*.606,1.089,base-.002],[s*.554,h-.17,top-.049],[s*.517,h-.061,top-.014]],.005,c.line,4,false)
    }
  }
  // A pressed deck rolls under the bottom window seal and over the tail.
  const sections=[[base,.616,1.041],[-2.152,.651,.898],[-2.285,.573,.828],
    [-2.374,.491,.752],[-2.418,.361,.631]]
  // The kerbside and the moving car use the same hinged boot lid.
  if(detail)boot(f,c,sections)
  const lid=capture(f,panels?.parts,'lid')
  f.grid(8,sections.length-1,(a,j,i)=>{
    const [z,w,y]=sections[j],t=i*.25-1
    return [w*t,y+(j&&j<4?.022*(1-t*t):0),z+(j>1?.037*t*t:0)]
  },c.body,false)
  lid()
  const profile=[[z0,.664,1.041],...sections.map(([z,w,y],j)=>[z+(j>1?.037:0),w,y])]
  const shoulder=[c.taxi?.681:.729,.712,.68,.646,.587,.461]
  const depth=[1,1,1,.87,.72,.34]
  const roll=[[0,0],[.57,.017],[.92,.046],[1,.124],[.55,.263]]
  for(const s of sides) {
    if(detail){
      // Wrap the shoulder down into the wheel housing. Use the exact
      // crown of the lid, including its swept-back transverse stations.
      f.grid(4,profile.length-1,(a,j,i)=>{
        const [z,w,y]=profile[j], [k,drop]=roll[s>0?4-i:i]
        return [s*mix(w,shoulder[j],k),y-drop*depth[j],z]
      },c.body,false)
    } else {
      f.patch([[s*.664,1.041,z0],[s*.616,1.041,base],[s*.651,.898,-2.152],[s*.728,.87,-1.112]],c.body,s<0)
      f.grid(1,3,(a,j,i)=>{
        const [z,w,y]=sections[j+1]
        return [s*(w-.034*i),y-.224*i,z+(j?.037:0)]
      },c.body,false)
    }
  }
  f.patch([[-.616,1.041,base],[.616,1.041,base],[.656,.84,base+.16],[-.656,.84,base+.16]],c.seats)
}

function glasshouse(f,g,c,detail,panels,street) {
  const h=c.post?1.736:c.taxi?1.672:1.566
  const z0=c.taxi?-1.478:-1.229
  const glazed=detail||street?g:f
  const rail=(path,r,color,n=6)=>f.sweep(path,r,color,detail?n:4,false)
  for(const s of sides) {
    const lower=[s*.683,1.061,.714],upper=[s*.59,h,.427]
    const screen=capture(glazed,panels?.panes,'screen',s)
    pane(glazed,[[0,1.077,.76],lower,upper,[0,h+.033,.452]],s,detail)
    screen()
    rail([lower,upper],.036,c.wing,7)
    rail([lower,[0,1.079,.755]],.023,chrome)
    rail([upper,[0,h+.033,.452]],.029,c.open?chrome:c.wing)
    if(detail) {
      rail([[s*.677,1.071,.735],[s*.584,h,.456]],.008,silver,5)
      if(panels)atRest(f,panels,s,h)
      else {
        rail([[s*.383,1.084,.758],[s*.355,1.127,.733],[s*.288,1.128,.738]],.007,black,4)
        rail([[s*.122,1.131,.752],[s*.558,1.12,.727]],.007,black,4)
        f.oval(s*.383,1.083,.754,.017,.015,.015,chrome,6,3)
      }
    }
    if(c.open)continue
    const b0=[s*.731,1.037,-.446],b1=[s*.629,h-.013,-.476]
    const a0=[s*.686,1.055,.692],a1=upper
    const paneStart=glazed.triangles.length
    const sash=capture(glazed,panels?.panes,'sash',s)
    pane(glazed,[a0,b0,b1,a1],s,detail)
    sash()
    if(panels)panels[s].pane=[paneStart,glazed.triangles.length]
    const lowerStart=f.triangles.length
    rail([a0,b0],.019,c.wing)
    if(panels)panels[s].rail=[lowerStart,f.triangles.length]
    rail([b0,b1],.035,c.wing)
    rail([a1,b1],.032,c.wing)
    if(detail) {
      rail([[s*.703,1.054,.474],[s*.607,h-.017,.307]],.011,silver,5)
      const edgeStart=f.triangles.length
      rail([[s*.688,1.051,.729],[s*.735,1.046,-.422],[s*.635,h-.047,-.452]],.009,c.line,5)
      if(panels)panels[s].edge=[edgeStart,f.triangles.length]
      rail([[s*.6,h-.016,.427],[s*.638,h-.034,-.45]],.007,silver,5)
    }
    if(c.post)continue
    const p0=[s*.729,1.037,-.478],p1=[s*.627,h-.019,-.504]
    const q0=[s*.664,1.041,z0],q1=[s*.565,h-.036,z0+.112]
    const quarter=capture(glazed,panels?.panes,'quarter',s)
    pane(glazed,[p0,q0,q1,p1],s,detail)
    quarter()
    rail([p0,q0],.021,c.wing)
    rail([q0,q1],.041,c.wing)
    rail([b1,q1,[s*.512,h-.037,z0-.174]],.039,c.wing)
    if(detail) {
      rail([[s*.73,1.046,-.481],[s*.668,1.048,z0]],.008,c.line,5)
      rail([p1,q1,q0],.009,silver,5)
    }
  }
  rail([[0,1.078,.759],[0,h+.034,.452]],.014,silver)
  if(c.post) {
    mailVan(f,c,detail)
    return
  }
  let roof
  if(!c.open) {
    roof=[
      [z0-.194,.513,h-.051,h+.014],[z0,.578,h-.037,h+.079],
      [z0+.262,.628,h-.031,h+.103],[-.491,.655,h-.019,h+.126],
      [.056,.644,h-.017,h+.108],[.374,.61,h-.021,h+.074],[.458,.585,h-.019,h+.026]
    ]
    f.grid(detail?20:10,roof.length-1,(a,j)=>{
      const [z,w,b,t]=roof[j]
      return [-sin(a)*w,b+(t-b)*(.5+.5*cos(a)),z]
    },(a,j)=>tint(c.roof,c.body,.287*max(0,cos(a-.68))**2),true,true)
    if(detail)for(const s of sides){
      // Rolled gutters on the outside of the fixed roof. Their lower
      // bead returns round the rear pillar to the split backlight.
      const path=roof.map(([z,w,y,t])=>[s*(w+.003),.5*(y+t),z])
      f.sweep(path,.011,c.wing,5,false)
      f.grid(1,path.length-1,(a,j,i)=>{
        const [x,y,z]=path[j]
        return [x+s*.011,y+.009*i,z]
      },tint(chrome,c.line,.189),false)
    }
    rearWindows(f,g,c,detail,z0,h,panels,street)
    if(c.taxi)taxiLight(f,detail||street,detail)
  } else {
    const cover=[[-1.473,.451,.849,1.033],[-1.263,.584,.911,1.098],[-1.086,.641,.851,1.103],[-.986,.628,.797,1.091]]
    f.grid(detail?16:8,3,(a,j)=>{
      const [z,w,b,t]=cover[j]
      return [-sin(a)*w,b+(t-b)*(.5+.5*cos(a)),z]
    },c.roof,true,true)
    if(detail)for(const s of sides) {
      rail([[s*.683,1.032,-.859],[s*.508,1.05,-1.082],[s*.334,1.085,-1.113],[0,1.103,-1.12]],.012,c.line)
      // The rolled cloth is held to the rear by a leather strap with an
      // open nickel buckle. Catch the warm line of its stitched edges.
      const band=[[.439,-.997],[.43,-1.086],[.423,-1.151],[.411,-1.263],[.397,-1.359],[.38,-1.45]]
      const point=(j,u,d)=>{
        const [cx,z]=band[j],x=cx+u
        const k=z<cover[1][0]?0:z<cover[2][0]?1:2
        const top=([,w,b,t])=>mix(b,t,.5+.5*Math.sqrt(1-(x/w)**2))
        const a=cover[k],b=cover[k+1]
        return [s*x,mix(top(a),top(b),(z-a[0])/(b[0]-a[0]))+d,z]
      }
      panel(f,hide,()=>f.grid(4,5,(a,j,i)=>point(j,(i-2)*.014,i===0||i===4?-.003:.006),
        (a,j,i)=>i===1||i===3?0xad6232:c.seats,false))
      for(const sign of sides)
        f.grid(1,band.length-1,(a,j,i)=>point(j,sign*.016+.004*(i-.5),.007),0xd29c62,false)
      const clip=[point(2,-.028,.009),point(2,.028,.009),point(3,.028,.009),point(3,-.028,.009),point(2,-.028,.009)]
      rail(clip,.0047,chrome,5)
      rail([point(2,0,.01),point(3,0,.01)],.003,chrome,4)
    }
  }
  if(!detail)return
  rail([[-.178,.691,-2.408],[0,.672,-2.431],[.178,.691,-2.408]],.014,c.line)
  f.oval(0,.653,-2.427,.04,.047,.014,silver,8,4)
  f.oval(0,.653,-2.438,.026,.034,.009,c.wing,7,4)
  return roof
}

function interior(f,c,variant,roof) {
  footwell(f,c)
  salon(f,c,roof)
  // Walnut dash and gauges, facing the driver's eye.
  const trim=trimFor(c)
  panel(f,veneer,()=>f.loft([[.644,.649,.117,.683],[.937,.71,.141,.673],[1.028,.693,.118,.675],[1.069,.656,.082,.681]],trim.wood,22))
  panel(f,bright,()=>f.stroke([[-.66,1.013,.639],[-.392,1.024,.566],[0,1.03,.535],[.395,1.022,.566],[.673,1.013,.644]],.012,trim.alloy,7))
  fascia(f,c)
  controls(f,variant)
  if(!c.open) {
    // The three fixed roofs have different heights. Follow the mount
    // of the live mirror behind its glass so the stem meets each header.
    const top=c.post?1.736:c.taxi?1.672:1.566
    panel(f,bright,()=>f.sweep([[0,top+.003,.424,.02],[0,top-.016,.41,.012],
      [0,1.526,.363,.007],[0,1.479,.339,.009]],.009,chrome,6,false))
    const lens=[[.001,.361,c.wing],[.74,.355,steel],[1,.34,black],
      [1,.332,chrome],[.917,.329,steel],[.001,.325,0x35475a]]
    const roll=u=>Math.sign(u)*Math.abs(u)**.625
    f.grid(18,lens.length-1,(a,j)=>[-.124*lens[j][0]*roll(sin(a)),1.467+.038*lens[j][0]*roll(cos(a)),lens[j][1]],
      (a,j)=>lens[j][2])
  }
}

export function bodyShape(variant,detail=true,onDuty=false,panels=null) {
  const c=models[variant], f=new Form(), g=new Form()
  const street=onDuty==='street'&&!detail
  const sitters=!detail&&onDuty===true?new Form():null
  exterior(f,c,detail || onDuty===true,panels,street)
  const roof=glasshouse(f,g,c,detail || onDuty===true,panels,street)
  // The closed lining rides on the same pressing as the full open
  // door. Seats and dashboard remain fixed even under a side impact.
  const lining=f.points.length/3,outside=f.triangles.length
  if(detail)for(const s of sides) {
    const start=f.triangles.length
    shutCard(f,c,s)
    if(panels)panels[s].shut=[start,f.triangles.length]
  }
  const fixed=f.points.length/3
  let parked
  if (detail) interior(f,c,variant,roof)
  else if(street) parked=streetCabin(f,c,variant,hubs)
  else if(sitters) hire(f,variant,c,sitters)
  else {
    for(const h of hubs) for(const s of sides) wheel(f,.815*s,wheelRadius,h,s,false)
    // The open car still shows the outline and red piping of its seat backs.
    if(c.open) {
      const trim=trimFor(c)
      if(onDuty) {
        occupant(f,variant,.329,-.047,true)
      }
      for(const s of sides) {
        const x=s*.329
        f.loft([[.657,.292,.089,-.244,x],[1.118,.282,.083,-.336,x],
          [1.153,.236,.063,-.342,x]],trim.hide,8)
        f.stroke([[x-.25,1.108,-.29],[x-.19,1.154,-.305],
          [x+.19,1.154,-.305],[x+.25,1.108,-.29]],.009,trim.welt,4)
      }
      f.loft([[.64,.624,.151,-.827],[1.092,.577,.124,-.867]],trim.hide,8)
      f.loft([[.644,.649,.117,.683],[1.028,.693,.118,.675]],trim.wood,8)
    }
  }
  const body={shell:panels?sheet(f):f.surface(),glass:detail || onDuty===true?g.surface():null}
  binding(body.shell,f,lining,fixed)
  const dry=new Uint8Array(body.shell.attributes.position.count)
  dry.fill(1,fixed)
  body.shell.setAttribute('nDry',new THREE.BufferAttribute(dry,1))
  if(f.stamps)body.shell.userData.stamps=f.stamps
  if(panels?.blades)body.shell.userData.blades=panels.blades
  if(panels||street)body.shell.userData.outside=outside
  if(street)body.shell.userData.parked=parked
  if(sitters)body.sitters=sitters.surface()
  return body
}

function coachShapes(variant) {
  const panels={1:{},[-1]:{},parts:[],panes:[]}
  const body=bodyShape(variant,true,false,panels)
  body.shell.userData.parts=panels.parts
  body.glass.userData.panes=panels.panes
  const doors=openingKit(body,models[variant],panels)
  const t=new Form()
  wheel(t)
  return {...body,doors,tire:t.surface(),steering:steering(variant),driver:pilot(variant)}
}

export function coachwork(ink,variant=0,cache=new Map()) {
  if(!cache.has(variant))cache.set(variant,coachShapes(variant))
  const g=cache.get(variant)
  if(!cache.has('fittings'))cache.set('fittings',{tyre:roadWheel(),lamps:lamps()})
  const close=cache.get('fittings')
  const metal=ink(0xffffff,{lit:.84,rim:.44,metal:.49,lacquer:'coach',vertexColors:true,side:THREE.DoubleSide})
  const rubber=ink(0xffffff,{lit:.85,rim:.29,metal:.12,vertexColors:true,side:THREE.DoubleSide})
  const glass=ink(0xffffff,{lit:.47,rim:.52,metal:.54,lacquer:'window',vertexColors:true,transparent:true,opacity:.29,depthWrite:false,side:THREE.DoubleSide})
  const root=new THREE.Group()
  const body=titledBody(g.shell,plateFinish(metal),cache)
  body.name=root.name=models[variant].name
  root.add(body)
  const windowGlass=new THREE.Mesh(g.glass,glass)
  body.add(windowGlass)
  const pilot=new THREE.Mesh(g.driver,rubber)
  pilot.position.set(.328,.008,-.033)
  pilot.visible=false
  body.add(pilot)
  const column=new THREE.Group()
  column.position.set(.329,1.016,.359)
  column.rotation.x=.514
  const steering=new THREE.Mesh(g.steering,rubber)
  column.add(steering)
  body.add(column)
  const wheels=[]
  for(const h of hubs)for (const s of sides) {
    const axle=new THREE.Group()
    axle.position.set(.811*s,wheelRadius,h)
    const tire=new THREE.Mesh(g.tire,rubber)
    if(s<0) tire.rotation.y=Math.PI
    axle.add(tire)
    root.add(axle)
    wheels.push({axle,tire,h,s})
  }
  const finish=[0,1,2].map(i=>fittingFinish(ink,i))
  const bezels=new THREE.Mesh(close.lamps,finish[0])
  bezels.visible=false
  body.add(bezels)
  if(!cache.has('rain'))cache.set('rain',{screen:coachRain(ink,body)})
  const {screen}=cache.get('rain')
  function dress(eye,running,braking,first=false) {
    screen.drive(body,windowGlass,running,first)
    cabin(first)
    const near=root.position.distanceToSquared(eye)<(bezels.visible?74:59)
    if(bezels.visible!==near) {
      bezels.visible=near
      for(const w of wheels) {
        w.tire.geometry=near?close.tyre:g.tire
        w.tire.material=near?finish[0]:rubber
      }
    }
    if(near)bezels.material=finish[running?braking?2:1:0]
  }
  const {panels,setDoor,cabin}=hangDoors(body,windowGlass,g.doors)
  const car={root,body,pilot,wheels,steering,variant,name:root.name,dress,windowGlass,bezels,panels,setDoor,register,brokenLights:0}
  car.register()
  return car
}
