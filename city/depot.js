import * as THREE from 'three'
import { Draft, BLACK, HALF, TAU, cos, sin, tint } from './draft.js'
import { lamp } from './ornament.js'
import { enamel } from './enamel.js'
import { wheel, openingTime } from './movement.js'
import { transitInk, plaque } from './depotPrint.js'
import { rose, regulator, prism, crest } from './depotCrown.js'
import { booking, cornice, bayLights } from './depotOffice.js'
import { signals } from './depotSignal.js'
import { outerShops } from './starFronts.js'
import { crownFronts } from './crownFronts.js'

// The paired entries occupy the gaps between the final two blocks on Star
// Avenue. Their local +Z points back into the city. At local Z = -13.45,
// four live cars are threaded into a single double-track night service.
const soot=0x080e20, indigo=0x222846, copper=0x794339, brass=0xbc7c4f
const shell=0x323451, buff=0xffb96e, bone=0xffdfa7, garnet=0x611d2e
const jade=0x143340, sea=0x72c4bd
const street=178.548

function sweep(d,x,y,z,rx,ry,outer,color,kind='metal',count=32,begin=-HALF,end=HALF) {
  for(let i=0;i<count;i++) {
    const point=(j,t)=>[x+(rx+t)*sin(begin+(end-begin)*j/count),y+(ry+t)*cos(begin+(end-begin)*j/count),z]
    d.face([point(i,0),point(i+1,0),point(i+1,outer),point(i,outer)],color,kind)
  }
}

function rib(d,x,y,z,rx,ry,depth,thickness,col,kind='metal',n=24) {
  for(let i=0;i<n;i++) {
    const u=j=>HALF*(j*2/n-1)
    const point=(j,t,b)=>[x+(rx+t)*sin(u(j)),y+(ry+t)*cos(u(j)),z+b]
    const a=point(i,0,0),b=point(i+1,0,0),c=point(i+1,thickness,0),e=point(i,thickness,0)
    d.face([a,b,c,e],col,kind)
    d.face([point(i,0,-depth),point(i+1,0,-depth),b,a],col,kind)
    d.face([e,c,point(i+1,thickness,-depth),point(i,thickness,-depth)],col,kind)
  }
}

function stationHands(ctx,d,x,y,z,angle) {
  const root=new THREE.Group()
  root.position.set(...d.world(x,y,z))
  root.rotation.y=angle
  root.name='West Station • regulator'
  ctx.scene.add(root)
  const hands=[1.035,1.586,1.739].map((length,i)=>{
    const h=new Draft(ctx.materials,'West Station • hand '+i)
    const col=i===2?0x8c1525:BLACK, r=[.083,.058,.021][i], depth=i*.015
    h.face([[-r*.69,-.258,depth],[r*.69,-.258,depth],[r,.74*length,depth],[0,length,depth],[-r,.74*length,depth]],col,'dark')
    if(i===2)wheel(h,0,-.201,depth,.1,.014,col,'dark',9)
    return h.finish(root)
  })
  ctx.updates.push((dt,time)=>{
    root.visible=root.position.distanceToSquared(ctx.camera.position)<220**2
    if(!root.visible)return
    const t=openingTime+ctx.clock.elapsed
    hands[0].rotation.z=-t*TAU/43200
    hands[1].rotation.z=-t*TAU/3600
    hands[2].rotation.z=-ctx.clock.tick*TAU/60
  })
}

function westHall(ctx,d) {
  // The sunburst is a glazed barrel roof, carried for a full bay behind
  // the clock so that the rake and lantern can be read from the balloon.
  const base=9.177
  d.block(0,base,-9.29,20.84,2.42,18.30,indigo,'stone')
  const top=base+2.42
  rose(ctx,d,top)
  for(let i=0;i<36;i++) {
    const p=(k,z)=>[10.32*sin((k/18-1)*HALF),top+8.177*cos((k/18-1)*HALF),z]
    const a=p(i,-.19),b=p(i+1,-.19)
    d.face([[0,top,-.19],b,a],i%4<2?0xc57941:0x965344,'lamp')
    d.face([a,b,p(i+1,-18.443),p(i,-18.443)],i%2?0x2d384d:0x353f56,'stone')
    d.face([[0,top,-18.443],p(i,-18.443),p(i+1,-18.443)],indigo,'stone')
    if(i%2===0) d.rod(a,p(i,-18.443),.071,indigo,'metal',4)
  }
  for(const z of [.14,-3.246,-6.64,-10.071,-13.456,-16.88]) {
    rib(d,0,top,z,10.321,8.177,.279,.125,soot)
  }
  rib(d,0,top,.276,9.452,7.675,.517,.882,indigo)
  rib(d,0,top,.337,9.317,7.567,.605,.169,brass)
  sweep(d,0,top,.373,9.737,7.962,.073,brass)
  sweep(d,0,top,.131,8.948,7.319,.089,bone,'lamp')
  for(let j=0;j<25;j++) {
    const a=(j/12-1)*HALF
    for(const z of [-.108,.045]) {
      const k=z>0?.031:.091
      const p=t=>[t*sin(a)*9.431,top+7.592*t*cos(a),z]
      d.rod(p(.02),p(1),k,z>0?brass:soot,'metal',4)
    }
    if(j%3===0 || j===24)continue
    const p=t=>[9.292*sin(a)*t,top+7.542*cos(a)*t,.126]
    d.rod(p(.827),p(.945),.051,buff,'lamp',4,.018)
  }
  for(const [r,w,c] of [[.389,.186,soot],[.64,.083,soot],[.685,.054,brass],[.81,.093,copper],[.971,.19,soot]]) {
    sweep(d,0,top,.086,9.357*r,7.608*r,w,c)
  }
  for(const s of [-1,1]) {
    d.block(s*9.229,8.442,.003,2.711,5.184,1.224,indigo,'stone',.156)
    for(let k=0;k<3;k++) {
      const x=s*(8.72+.487*k),y=14.168-k*.428
      d.block(x,8.49,.546,.316,y-8.49,.453,copper,'metal',.041)
      d.panel(x,9.041,.781,.147,y-9.138,brass,'metal')
      d.panel(x,12.651,.786,.068,y-12.721,bone,'lamp')
    }
    d.block(s*6.982,9.488,.024,4.196,1.77,.481,soot,'stone')
    for(let j=0;j<6;j++) {
      d.panel(s*(5.344+j*.643),9.593,.279,.524,1.547,j%4===1?0x6f4445:0xce7545,'lamp')
    }
    for(let i=0;i<4;i++) {
      const length=5.643-i*.636
      const x=s*(2.477+length*.5)
      d.block(x,12.211-i*.566,.394,length,.216,.421,brass,'metal',.043)
      d.panel(x,12.243-i*.566,.624,length*.91,.043,0xe39351,'lamp')
    }
  }
  const cy=12.604
  for(const [r,z,col,kind] of [[2.815,.473,soot,'stone'],[2.671,.646,brass,'metal'],[2.548,.801,indigo,'metal'],[2.219,.858,brass,'metal'],[2.115,.903,0xffac53,'lamp'],[1.955,.943,0xffdf9c,'lamp']])
    wheel(d,0,cy,z,r,.203,col,kind,64)
  regulator(d,cy)
  stationHands(ctx,d,0,cy,1.018,HALF)
  wheel(d,0,cy,1.104,.144,.135,brass,'metal',16)
  d.block(0,19.756,-9.137,2.262,.618,19.24,indigo,'stone',.133)
  d.block(0,20.375,-9.137,2.354,.113,19.34,brass,'metal',.106)
  d.block(0,20.487,-9.137,1.737,.718,18.786,shell,'stone',.108)
  d.block(0,21.202,-9.137,1.799,.083,18.912,soot,'stone',.097)
  for(let i=0;i<3;i++) {
    const x=(i-1)*.487
    d.block(x,18.102-i%2,.415,.279,2.331+i%2,.505,i===1?copper:soot,'metal')
    d.panel(x,18.493-i%2,.674,.086,1.687+i%2,buff,'lamp')
  }
  lamp(ctx,...d.world(0,cy,1.205),0xffb95a,9.67,.348,8.715,1.23)
}

// Eight fluted pylons grouped in pairs around the central lantern. The clock
// silhouette belongs to the west. A long ziggurat of sea glass marks the east.
function eastHall(ctx,d) {
  d.block(0,9.155,-9.325,21.662,4.021,18.267,0x202a41,'stone',.141)
  const row=[[0,3.597,24.33],[2.461,1.326,21.12],[4.247,2.212,18.364],[6.611,2.45,15.997],[9.297,2.827,14.109]]
  for(let i=0;i<row.length;i++) {
    const [x,w,y]=row[i],z=.687-i*.183
    for(const s of (i===0?[1]:[-1,1])) d.at(x*s,0,z,0,()=>{
      const front=i%2===0?0x152d41:indigo
      const depth=18.78-i*.251
      d.block(0,9.153,-depth*.5,w,y-9.154,depth,front,'stone',.107)
      d.block(0,y-.473,-depth*.5,w+.143,.314,depth+.178,copper,'metal',.093)
      d.block(0,y-.146,-depth*.5,w+.185,.195,depth+.198,0x40556a,'metal',.077)
      const n=i===0?5:3
      const bay=(w-.416)/n
      for(let j=0;j<n;j++) {
        const u=(j-.5*(n-1))*bay
        const head=y-.976-.416*Math.abs(j-.5*(n-1))
        d.block(u,9.384,.121,bay*.917,head-9.381,.174,soot,'metal')
        for(let k=0;k<5;k++) {
          const base=9.566+(head-9.665)*k/5
          const h=(head-9.665)/5-.097
          prism(d,u,base,bay*.798,h,i===1||k===0,.63+.1*k-.05*i,j+i)
        }
      }
      for(const t of [-1,1]) {
        const u=(w*.5-.111)*t
        d.block(u,9.233,.197,.221,y-9.392,.489,i%2===0?0x634948:0x354555,'metal',.031)
        d.panel(u,10.29,.458,.072,y-10.816,i%2===0?brass:sea,i<3?'lamp':'metal')
        d.block(u,10.473,.158,.325,.305,.643,brass,'metal')
      }
    })
  }
  for(let k=0;k<4;k++) {
    const width=3.217-.668*k
    d.block(0,24.392+.558*k,-2.55,width,.562,4.494-k*.841,indigo,'stone',.083)
    d.panel(0,24.581+.558*k,-.296-k*.421,width*.758,.127,sea,'lamp')
  }
  crest(ctx,d,13.541)
}

function gradient(ctx) {
  // The repeating tram is swallowed by a genuine black tunnel. Interpolate a
  // matte over the rails, walls and ceiling so the sky fog cannot reveal the
  // end wall. None of these faces intersects the live cars.
  const bytes=new Uint8Array(128*4)
  for(let i=0;i<128;i++) {
    bytes[4*i]=5;bytes[4*i+1]=7;bytes[4*i+2]=14
    bytes[i*4+3]=Math.round(255*THREE.MathUtils.smoothstep(i/128,.021,.742))
  }
  const map=new THREE.DataTexture(bytes,128,1)
  map.colorSpace=THREE.SRGBColorSpace
  map.magFilter=THREE.LinearFilter
  map.needsUpdate=true
  // Keep the deep shade close to the conductor. From the other end of
  // Star Avenue the same portals recede into the city's lavender mist.
  ctx.materials.abyss=ctx.ink(0x040617,{side:THREE.DoubleSide})
  ctx.materials.tunnel=ctx.ink(0xffffff,{map,transparent:true,side:THREE.DoubleSide,depthWrite:false,forceSinglePass:true})
}

function bores(d,west) {
  // The station's glass canopy gives way to paired brick-lined tunnels.
  // The two bores surround the actual rails and maintain headroom for the
  // near-vertical collecting pole, the contact wire and its higher catenary.
  for(const s of [-1,1]) {
    d.at(6.637*s,0,-3.964,-s*HALF,()=>{
      d.panel(0,.486,0,7.044,4.376,0x20243b,'stone')
      for(const y of [.667,1.093,3.006,4.026,4.519])d.panel(0,y,.014,7.043,.042,0x4b4956,'metal')
      for(let k=-7;k<=7;k++)d.panel(k*.473,.707,.012,.011,3.738,0x10142a,'metal')
      for(const t of [-1,1]) {
        const x=t*1.688
        d.block(x,1.948,.014,2.664,.853,.085,copper,'metal',.024)
        d.panel(x,2.001,.063,2.54,.742,west?garnet:jade,'stone')
        enamel(d,west?'WEST STATION':'EAST GATE',x,2.122,.073,2.359,.496,0xd59963)
      }
    })
    const x=s*3.3
    for(const [k,z] of [-8.272,-11.936,-15.74,-19.41].entries()) {
      const col=k===0?0x313350:k===1?0x21223b:0x101123
      rib(d,x,3.277,z,2.847,3.146,.377,.268,col,'stone',16)
      if(k===0)sweep(d,x,3.277,z+.027,2.915,3.214,.056,0x79473f,'metal',16)
      if(k<3) {
        const hue=west?0xc46137:0x50888b
        sweep(d,x,3.277,z+.03,2.856,3.155,.037,tint(hue,[.631,.202,.064][k]),'lamp',24)
        for(let j=-7;j<=7;j++) {
          const a=HALF*j/8
          const rx=3.034*sin(a),ry=3.277+3.33*cos(a)
          d.rod([x+rx,ry,z-.027],[x+rx,ry,z+.09],.078,copper,'metal',6,.081,true)
          d.ball(x+rx,ry,z+.1,.045,.046,.032,tint(0xff9e57,[.683,.314,.083][k]),'lamp',6)
        }
      }
      for(const t of [-1,1]) {
        const u=x+t*2.979
        d.block(u,0,z-.193,.289,3.283,.391,col,'stone')
        d.block(u,2.957,z-.171,.413,.144,.528,k===0?copper:col,'metal')
        d.block(u-t*.091,1.837,z+.009,.113,.286,.087,[0xd36842,0x824135,0x4f2a36,0x2d1c31][k],'lamp')
        d.block(u,1.767,z-.07,.346,.071,.428,soot,'metal')
      }
    }
    for(const z of [-.543,-3.869,-6.876]) {
      const u=6.135*s
      for(const y of [.457,.939,3.101,4.043,5.069]) d.block(u,y,z,.384,.076,.493,copper,'metal')
      d.panel(u,3.138,z+.225,.056,.943,copper,'metal')
    }
  }
}

function platform(ctx,d,west) {
  const pitch=west?garnet:jade, hue=west?buff:sea
  bores(d,west)
  bayLights(ctx,d,west)
  cornice(ctx,d,west)
  const uv=[[0,0],[0,1],[1,1],[1,0]]
  const bay=(z,w,y)=>[w,y,z]
  const p=[[-6.849,.011],[6.849,.011],[6.849,6.928],[-6.849,6.928]]
  // The rear shell writes depth. Otherwise the aerial pass would read the
  // skyline beyond the track and fill this short tunnel with distant haze.
  d.panel(0,-.24,-22.116,15,8.915,BLACK,'abyss')
  for(let i=0;i<p.length;i++) {
    const a=p[i],b=p[(i+1)%p.length]
    d.face([bay(-1.589,...a),bay(-1.589,...b),bay(-10.691,...b),bay(-10.691,...a)],BLACK,'tunnel',uv)
    d.face([bay(-10.69,...a),bay(-10.69,...b),bay(-22.173,...b),bay(-22.173,...a)],BLACK,'abyss')
  }
  d.block(0,6.954,-8.54,22,2.219,18.346,indigo,'stone')
  d.block(0,8.909,-8.522,22.131,.158,18.419,copper,'metal')
  d.block(0,9.067,-8.526,22.206,.184,18.476,shell,'stone')
  d.block(0,6.974,.572,14.127,1.77,.421,pitch,'metal',.052)
  plaque(d,west?'west':'east',0,7.077,.825,12.53,1.567,tint(0xffffff,1.38))
  d.block(0,6.884,.653,16.663,.167,1.434,brass,'metal',.053)
  d.block(0,6.804,.656,16.34,.087,1.273,soot,'metal',.041)
  d.block(0,6.757,.737,15.88,.052,.718,0xffb866,'lamp')
  for(let j=-14;j<=14;j++)d.block(j*.547,6.712,.771,.064,.072,1.138,copper,'metal')
  for(const [k,z] of [.087,-1.314,-4.037,-6.929].entries()) {
    const shade=k===0?brass:k===1?copper:k===2?indigo:soot
    // A shallow segmental truss clears both overhead wires at +/-3.3 m.
    rib(d,0,4.833,z,6.827,1.774,.274,.161,shade,'metal',16)
    if(k<4) {
      for(let j=-5;j<=5;j++) {
        const x=j*1.204
        const y=4.826+1.929*Math.sqrt(1-(x/6.829)**2)
        d.block(x,y,z-.131,.106,6.966-y,.253,shade,'metal')
      }
      for(const s of [-1,1]) {
        const x=s*5.267
        const y=5.841
        d.block(x,y,z,.621,.177,.356,shade,'metal')
        d.block(x,y-.143,z,.417,.188,.208,k===0?hue:k===1?0xe0854d:0x97603d,'lamp')
      }
    }
  }
  for(const s of [-1,1]) {
    const x=s*8.832
    d.block(x,0,-8.75,4.316,7.121,17.515,0x131627,'stone')
    d.block(x,0,-.333,4.184,9.143,.977,indigo,'stone',.141)
    d.block(x,1.012,.161,3.615,5.879,.313,pitch,'metal',.049)
    booking(ctx,d,x,s,west)
    d.block(x,0,.044,4.329,.774,.724,shell,'stone',.119)
    d.block(x,.741,.038,4.344,.198,.77,copper,'metal',.129)
    for(const t of [-1,1]) {
      const h=x+t*1.672
      d.block(h,.876,.138,.491,7.648,.438,shell,'stone',.051)
      d.panel(h,1.034,.369,.178,7.336,brass,'metal')
      d.panel(h,5.58,.394,.086,2.469,hue,'lamp')
    }
    for(let i=-1;i<=1;i++)d.panel(x+.411*i,6.848,.353,.085,1.546-Math.abs(i)*.47,hue,'lamp')
    const lampX=s*6.725
    d.block(lampX,0,-.191,.537,6.964,1.019,soot,'metal',.072)
    d.block(lampX,.114,-.21,.666,.583,1.282,copper,'metal',.097)
    d.column(lampX,3.377,.279,.194,1.374,0xffbc78,'lamp',.241,8)
    d.column(lampX,3.243,.279,.113,.141,copper,'metal',.213,8)
    d.column(lampX,4.748,.279,.264,.135,brass,'metal',.209,8)
    for(let j=0;j<6;j++) {
      const a=TAU*j/6, q=(r,y)=>[lampX+r*cos(a),y,.279+r*sin(a)]
      d.rod(q(.201,3.367),q(.247,4.752),.02,soot,'metal',4)
    }
    lamp(ctx,...d.world(lampX,4.06,.555),0xff963f,4.401,.751,8.164,1.79)
    const b=s*5.665
    d.block(b,0,-7.669,1.911,.381,15.294,indigo,'stone',.036)
    d.block(s*4.757,.375,-7.668,.081,.042,15.247,0xce8440,'metal')
    for(const z of [-.543,-3.869,-6.876]) {
      d.block(s*6.135,.381,z,.259,5.15,.385,soot,'metal')
      d.block(s*6.135,.419,z,.428,.588,.456,copper,'metal',.051)
      d.block(s*6.135,3.171,z,.294,.875,.419,z< -5?0x854332:0xd58757,'lamp')
    }
  }
  // The low guard about the island lies between the two car clearance boxes.
  d.block(0,0,-5.634,2.117,.423,11.672,indigo,'stone',.201)
  signals(ctx,d,west?-1:1)
  for(const z of [.018,-4.127,-7.037]) {
    d.block(0,.423,z,.448,6.206,.399,soot,'metal',.064)
    d.block(0,.428,z,.699,.591,.527,copper,'metal',.068)
    for(const s of [-1,1]) d.rod([0,4.178,z],[s*2.912,6.539,z],.107,copper,'metal',4)
    if(z<0) {
      d.column(0,2.413,z,.29,1.031,z< -6?0x543229:0xa55530,'diffuser',.299,8)
      for(const y of [2.392,2.701,3.119,3.406])d.column(0,y,z,.324,.076,soot,'metal',.324,8)
      for(const s of [-1,1])d.panel(s*.122,2.423,z+.31,.036,1.017,copper,'metal')
    }
  }
  for(const s of [-1,1]) {
    for(let i=0;i<4;i++) {
      const u=s*(.29+i*.191)
      d.block(u,.431,.183,.052,.819,.081,copper,'metal')
    }
    d.block(s*.478,1.244,.176,1.098,.083,.107,brass,'metal')
  }
  lamp(ctx,...d.world(0,3.953,.418),0xffb96b,2.513,.114,5.22,.762)
  lamp(ctx,...d.world(0,6.612,.291),0xffbb6b,6.681,.336,10.738,1.262)
}

export function* lineStations(ctx) {
  gradient(ctx)
  transitInk(ctx)
  for(const s of [-1,1]) {
    const x=s*street, z=24
    const name=s<0?'West Station':'East Gate'
    const d=new Draft(ctx.materials,name+' • Line 24')
    d.at(x,0,z,-s*HALF,()=>{
      platform(ctx,d,s<0)
      if(s<0)westHall(ctx,d)
      else eastHall(ctx,d)
    })
    const group=d.finish(ctx.scene)
    ctx.reflectionLimits.push({mesh:group,x,z,range:95})
    ctx.nav.air(s*187,0,z,21.241,26.644,22.306)
    ctx.nav.air(s*198.886,0,z,4.138,8.9,15.068)
    yield s<0?.48:.79
  }
  if(ctx.art){
    outerShops(ctx)
    crownFronts(ctx)
  }
}
