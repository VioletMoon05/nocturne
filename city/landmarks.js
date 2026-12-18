import { sin, cos, tint, rectangle, oval, HALF } from './draft.js'
import { dressTier, frieze } from './masonry.js'
import { serviceRoof } from './roofs.js'
import { foundry } from './foundry.js'

// Major towers keep their crowns and their shoulders in different planes.
// A dark rib returns down the corner between adjoining rows of light. The
// red horizon is visible between the setbacks, even on a very oblique view.
const ink=0x050b16, pier=0x081022, sodalite=0x14203c, blue=0x111c31
const midnight=0x0e172d, crest=0x243152, sky=0x293c63, cold=0x374a70
const seam=0x0b1123
const amber=0xffba60, flame=0xffde93

const plans=new Map([
  ['2,-1',1], ['-2,-2',1], ['3,3',1], ['-4,-2',1],
  ['-1,1',2], ['0,-3',2], ['3,-1',2], ['-2,3',2],
  ['0,1',3], ['1,-2',3], ['-3,0',3], ['4,0',3],
  ['1,2',4], ['3,-2',4], ['-3,2',4], ['4,-3',4],
  ['4,1',6], ['4,2',7], ['-3,3',7],
  ['2,-2',5], ['-1,0',5], ['0,-1',5], ['3,0',5], ['-3,-3',5],
])

class Plot {
  constructor(ctx,b,i,j,h,seed,roofs) {
    this.ctx=ctx;this.b=b;this.i=i;this.j=j
    this.x=i*48;this.z=j*48;this.h=h;this.seed=seed;this.roofs=roofs
    this.alt=i<0||j>=2
    this.near=Math.max(Math.abs(i),Math.abs(j))<3
  }
  shaft(y,end,w,d,role,tone,cut,span,x=0,z=0,flags={}){
    if(end<=y)return
    const {cap=true,ribs=true,scale=1,grade,story=3.32,offset=0}=flags
    const b=this.b,h=end-y,tx=this.x+x,tz=this.z+z
    const seed=this.seed+y*.061+offset
    b.band(tx,y,tz,rectangle(w,d,cut),h,tone,role,seed,span,story)
    this.ctx.nav.tower(tx,y,tz,w,h,d,cut)
    if(cap){
      const detail=this.near&&scale>1?0:1
      frieze(b,tx,tz,end,w,d,cut,seed,detail,scale)
      b.nav.air(tx,end-.72*scale,tz,w+.8*scale,.77*scale,d+.8*scale)
    }
    if(ribs&&h>5.91&&w>4&&d>4) {
      dressTier(b,{x:tx,z:tz,y,h,w,d,cut,role,angle:0,seed,bay:span,grade:grade??(this.near?1:0),hotel:false})
    }
  }
  courses(x,z,y,stages) {
    for(const [w,d,h,role,color,upper=1,cut=.16,span=1.661,stories=3.38,salt=0] of stages) {
      if(h<=0)continue
      const plan=cut<0?oval(w*.5,d*.5,-cut,Math.PI/-cut):rectangle(w,d,cut)
      this.b.band(this.x+x,y,this.z+z,plan,h,color,role,this.seed+salt,span,stories,upper)
      y+=h
    }
    return y
  }
  pin(x,z,foot,width,rise,tone,glow=false){
    if(!this.near||!glow){
      this.courses(x,z,foot,[
        [width,width,rise,22,tone,.172,0],
        [width*.425,width*.425,.176,11,0xeb5053,.894,0]
      ])
      return
    }
    // A weathered metal collar holds the glass to the tapering mast.
    // Its stepped cap remains legible against a nearby dark tower.
    const peak=this.courses(x,z,foot,[
      [width,width,rise-.228,22,tone,.402,0],
      [.167,.167,.08,21,cold,1,-8],
      [.126,.126,.106,22,crest,1,-8],
      [.201,.201,.042,21,sky,1,-8],
      [.155,.155,.123,11,0xed4a51,.857,-8],
      [.189,.189,.053,22,cold,.417,-8]
    ])
    this.ctx.glow(this.x+x,peak-.099,this.z+z,0xff6d53,1.367,.403)
  }
  terrace(side,along,off,y,end,width,depth,floors,tone,cap){
    const u=sin(side*HALF),v=cos(side*HALF)
    const x=along*v+off*u,z=off*v-along*u
    const w=side%2?depth:width,d=side%2?width:depth
    this.shaft(y,end,w,d,floors,tone,.27,1.517,x,z,{cap:false,ribs:false})
    this.courses(x,z,end,[[w+.237,d+.237,.29,21,crest,1,.32,.44],
      [w-.492,d-.492,.794,cap?8:20,midnight,.931,.23,.497],
      [w-.917,d-.917,.232,22,sky,1,.17]])
  }
}

// Near the upper gallery the warm light rains down through a comb of black
// copper flutes. The tallest fin sits over the corner of the window shaft.
function comb(p,x,z,y,w,rise) {
  const top=w*.621
  p.courses(x,z,y,[
    [w*1.013,w*1.013,.293,21,ink,1,.287,.336],
    [w,w,.282,11,tint(amber,.984),1,.221],
    [w-.106,w-.106,rise,8,midnight,.622,.209,w/9],
    [top+.238,top+.238,.358,22,blue,1,.131],
  ])
  for(let side=0;side<4;side++){
    const si=sin(side*HALF),co=cos(side*HALF)
    const lip=w*.5+.123
    for(let j=0;j<=7;j++){
      const corner=j===0
      const u=(j/8-.5)*w
      const reach=corner?lip-.097:lip-.143
      const speed=corner?1.067:.921+.08*sin(j*.814)
      const radial=(h,a)=>[x+co*u*h+si*(reach*h+a),z+co*(reach*h+a)-si*u*h]
      const radialBase=radial(1,0)
      const a=radialBase[0],b=radialBase[1]
      const plan=rectangle(corner?.53:.119,corner?.53:.119)
      const shape=plan.map(([X,Z])=>[a-x+X,b-z+Z])
      p.b.band(p.x+x,y+.46,p.z+z,shape,rise*speed,corner?ink:seam,22,p.seed,.316,3,.618)
    }
  }
  const h=y+rise+.783
  const r=w*.472
  const peak=p.courses(x,z,h,[
    [r,r,.472,22,crest,.969,.128],
    [r*.971,r*.971,r*.584,8,blue,.84,.171,r*.172],
    [r*.842,r*.842,.579,7,blue,.87,.132,.968],
    [r*.756,r*.756,.883,22,midnight,.319],
    [r*.237,r*.237,.167,11,tint(amber,.782)]
  ])
  p.pin(x,z,peak,.314,rise*1.564,midnight,true)
  if(p.near)p.ctx.glow(p.x+x,y+.724,p.z+z,0xffac5d,w*1.479,.174)
}

function gallery(p) {
  const h=p.h
  const cross=p.alt?-.93:.462
  const above=23.91,second=.47*h,third=.668*h,first=h*.739
  p.shaft(8.49,above,26,26,3,blue,1.071,2.591,0,0,{grade:p.near?2:1,scale:1.33})
  p.shaft(above,second,23.782,22.437,4,midnight,.619,2.21,0,-.57)
  for(const side of [0,1,2,3]) {
    const high=(side%2?.459:.484)*h
    for(const hand of [-1,1]){
      const t=side%2?10.896:10.049
      p.terrace(side,7.541*hand,t,above-.224,high+(side%2?hand*1.426:0),3.952,2.981,4,hand>0?ink:blue,side<2)
    }
  }
  p.shaft(second,third,20.341,19.826,1,midnight,.64,2.34,cross,-.339,{scale:1.284})
  for(const side of [0,1,2,3]) {
    p.terrace(side,-1.73,side%2?9.623:9.486,second-.331,third-.23,3.127,2.053,0,ink,false)
  }
  p.shaft(third,first,16.581,16.723,1,ink,.512,2.107,cross,0,{grade:1})
  const neck=p.courses(cross,0,first,[
    [14.821,14.663,2.121,7,ink,1,.451,1.86],
    [15.034,15.019,.232,22,crest,1,.478],
    [14.298,14.299,2.816,8,pier,.957,.461,1.19],
    [13.781,13.781,.487,21,sky,1,.413,.589]
  ])
  p.shaft(neck,h,10.953,10.614,1,midnight,.31,2.069,cross,0,{story:2.592,grade:0})
  for(const i of [-1,1])for(const j of [-1,1]){
    p.courses(cross+i*5.249,j*5.052,neck-.15,[
      [.669,.669,h-neck+.366,20,ink,1,.063,.198],
      [.752,.752,.247,21,crest,1,.112]
    ])
  }
  comb(p,cross,0,h,9.873,5.211)
}

// The dark tower below the western hornist has a narrow lantern on a
// blue-black sleeve. Small, brilliant openings keep the top legible when
// looking into fog. Its light wells stop one floor below a continuous cill.
function needle(p) {
  const h=p.h
  const bend=p.alt?1.21:-.83
  const street=19.178
  const lower=h*.53,upper=h*.826
  p.shaft(8.49,street,26,26,2,midnight,.971,2.231,0,0,{scale:1.174,grade:p.near?2:1})
  const lark=p.ctx.art&&p.i===-1&&p.j===1
  if(lark){
    // At the platform the attached eastern stair and the north return keep
    // their old sockets. A narrower western shoulder leaves a second line
    // of sky and an exposed set of stepped clerestories behind the gallery.
    p.shaft(street,26.917,23.17,23.49,1,blue,1.19,2.214)
    p.shaft(26.917,lower,19.948,19.871,3,ink,2.351,2.271,1.603,.181,
      {story:4.331,grade:1})
    p.shaft(26.917,35.283,5.447,11.617,5,midnight,1.192,1.501,-8.614,1.963,
      {story:4.18,grade:1})
    p.courses(-8.233,1.921,35.283,[
      [4.612,10.687,3.811,48,pier,1,.621,1.419,3.811],
      [4.914,10.914,.439,21,sky,1,.811,.548],
      [3.317,9.531,.901,20,ink,1,.289,.377],
    ])
    p.courses(2.054,9.435,26.917,[
      [8.486,3.661,11.421,3,pier,1,.41,2.053,3.716],
      [8.774,3.951,.512,21,crest,1,.46,.419],
      [8.229,3.568,.811,9,blue,1,.43,.413],
    ])
    for(let k=-2;k<=2;k++) {
      const h=5.89-.881*Math.abs(k)
      p.courses(-10.513,1.882+2.11*k,35.279,[
        [.633,.378,h,22,crest,1,.071,.42],
        [.411,.311,.614,23,ink,1,.031,.326],
      ])
    }
  }else p.shaft(street,lower,23.17,23.49,1,blue,1.19,2.214)
  for(const side of lark?[1,2]:[0,1,2,3]){
    const py=lower-3.68*(side%2)
    const u=side<2?2.533:-2.533
    p.terrace(side,u,10.369,street-.172,py,9.431,4.23,4,sodalite,side%2===1)
  }
  p.shaft(lower,upper,18.618,18.42,1,ink,2.038,2.42,bend,.416,{story:3.378,grade:1})
  p.courses(bend,.416,upper,[
    [17.841,17.773,1.331,8,midnight,.921,2.417,.764],
    [16.617,16.611,.227,22,cold,1,2.429],
  ])
  p.shaft(upper+1.551,h,13.863,14.421,1,pier,1.981,2.418,bend,.416,{grade:0,story:3.141})
  const y=p.courses(bend,.416,h,[
    [10.811,10.817,4.286,7,ink,.883,2.018,1.634,2.164],
    [9.84,9.84,.422,21,sky,1,1.927,.368],
    [8.01,8.01,2.514,22,blue,.896,-8],
    [7.311,7.311,.367,11,tint(amber,.792),1,-8],
    [6.958,6.958,4.917,22,midnight,.647,-8],
    [4.591,4.591,1.87,11,tint(flame,1.769),.597,-8],
    [2.791,2.791,.133,22,ink,.982,-8],
    [2.711,2.711,1.714,11,tint(amber,.877),.359,-8],
    [.971,.971,.288,21,crest,.531,-8]
  ])
  p.pin(bend,.416,y,.363,5.442,ink,true)
  if(p.near)p.ctx.glow(p.x+bend,y-3.36,p.z+.416,0xff9645,10.243,.324)
}

// The raised parapet of the older exchange is built up in layers of
// smooth stone, fine vertical cuts and a pair of taller gate piers. This
// lower building is visible in elevation across the street from the lift.
function exchange(p) {
  const h=p.h
  const sign=p.alt?1:-1
  const x=.926*sign,z=.421
  const entry=18.843
  const sill=.683*h
  p.shaft(8.49,entry,26,26,3,blue,.933,2.624,0,0,{grade:p.near?2:1,scale:1.282,story:4.79})
  p.shaft(entry,sill,25.071,25.126,3,midnight,.88,2.658,0,0,{scale:1.641,story:4.133})
  const rim=p.courses(0,0,sill,[
    [24.891,24.891,.761,20,sodalite,1,.814,.291],
    [25.781,25.71,.247,21,crest,1,.92,.247],
    [24.276,24.61,.489,22,blue,1,.707],
    [23.973,23.917,2.817,4,midnight,1,.691,2.24,2.818],
    [24.33,24.29,.431,21,sky,1,.727,.548]
  ])
  // Each outer fin sits over a heavier corner whose depth remains visible
  // in three-quarter views. Quiet dark sections separate adjacent lamps.
  for(const side of [0,1,2,3]) {
    const si=sin(side*HALF),co=cos(side*HALF)
    for(const pos of [-10.95,-7.633,7.633,10.95]) {
      const X=pos*co+si*11.511,Z=co*11.511-si*pos
      const tall=Math.abs(pos)>9
      const w=tall?.841:.488
      // Stepped caps turn the corner with a small rise on the return.
      p.courses(X,Z,entry-.133+(side%2&&tall?.038:0),[
        [w,.949+w,rim-entry+.339,20,ink,1,.091,.268],
        [w+.22,w+.263,.213,21,crest,1,.066,.307],
        [w-.114,w-.117,tall?.987:.45,22,sodalite,1,.116],
        [w+.08,w+.18,.16,21,sky],
        [w,w,tall?.897:.544,22,midnight,.183,.078]
      ])
    }
  }
  const top=h-4.632
  p.shaft(rim,top,19.488,19.671,3,blue,1.061,2.612,x,z,{story:4.711,grade:2})
  p.courses(x,z,top,[
    [17.4,18.427,3.217,4,midnight,1,1.031,1.983],
    [18.021,18.677,.478,21,crest,1,1.161,.477],
    [17.561,18.346,.944,20,midnight,1,1.028,.364]
  ])
  if(p.i===0||p.i===4){
    serviceRoof(p.ctx,p.b,p.roofs,p.x+x,h,p.z+z,14.281,17.132,p.seed,p.i===0?2:1)
  }else{
    const foot=p.courses(x,z,h,[
      [14.719,16.869,.938,20,blue,1,.991,.447],
      [13.173,14.48,3.611,1,ink,1,.88,1.872],
      [13.881,14.972,.647,21,sky,1,.773,.491],
      [9.813,10.463,2.383,4,midnight,1,.717,1.487],
      [10.029,10.846,.238,21,crest,1,.712,.489]
    ])
    for(const hand of [-1,1])p.courses(x+hand*2.493,z-1.617,foot,[
      [.946,1.07,2.974,22,pier,1,.091],
      [1.064,1.18,.267,21,cold,1,.095],
    ])
  }
}

// The shaft and return of a tall bank. The lower wing faces the viewer on
// the south approach, and the lit belvedere is read edge-on from the air.
function belvedere(p) {
  const h=p.h,sign=p.alt?1:-1
  const shoulder=.541*h,landing=.733*h
  const x=4.21*sign,z=-1.738
  p.shaft(8.49,27.664,26,26,4,blue,1.439,2.263,0,0,{grade:p.near?2:1,scale:1.429})
  p.shaft(27.664,shoulder,23.779,23.89,4,ink,1.031,2.071)
  p.shaft(shoulder,landing,21.967,21.317,6,midnight,.863,1.992,0,0,{grade:1})
  for(const hand of [-1,1]){
    p.terrace(0,8.84*hand,10.317,27.328,shoulder+(hand>0?1.731:6.813),3.72,3.317,4,blue,true)
    p.terrace(2,7.197*hand,10.43,27.327,shoulder+8.26,4.67,3.1,1,pier,false)
  }
  const small=-6.428*sign
  p.shaft(landing,h-14.61,6.921,10.644,1,midnight,.719,1.712,small,2.693,{grade:1})
  p.courses(small,2.693,h-14.611,[
    [6.831,10.291,2.4,7,ink,1,.694,1.467],
    [7.106,10.71,.519,21,sky,1,.712,.411],
    [6.179,8.733,3.898,22,pier,.557,.621],
    [3.492,4.891,.283,11,tint(amber,.658),1,.492],
    [2.931,4.378,3.081,22,midnight,.247,.379]
  ])
  p.shaft(landing,h,11.133,14.627,1,ink,.689,1.786,x,z,{grade:1,story:3.187,scale:1.231})
  const lantern=p.courses(x,z,h,[
    [10.958,14.248,3.723,7,midnight,1,.678,1.584],
    [11.381,14.773,.478,21,sky,1,.679,.491],
    [8.466,9.748,3.432,8,pier,.726,.626,.561],
    [6.011,7.063,3.331,6,ink,1,.52,1.319],
    [6.28,7.310,.462,21,cold,1,.55,.323]
  ])
  comb(p,x,z,lantern,5.831,3.623)
}


// Lower hotel with two asymmetrical service blocks on a deep parapet.
// Mobile silhouettes remain broad at the base and split near the horizon.
function twinCourt(p) {
  const h=p.h,sign=p.alt?1:-1
  const shell=8.49+.319*(h-8.49),ledge=8.49+.71*(h-8.49)
  const side=5.863*sign
  const old=p.i===-1&&p.j===0
  p.shaft(8.49,shell,26,26,3,midnight,.922,2.617,0,0,{grade:p.near?2:1,story:3.774,scale:1.41})
  p.shaft(shell,ledge,23.913,24.116,1,ink,1.376,2.468,0,0,{story:3.29,scale:1.212})
  p.shaft(ledge,h,10.453,16.378,4,blue,.513,2.074,side,-1.151,{grade:1})
  p.shaft(ledge,h-3.341,9.837,17.934,2,pier,.688,2.091,-side,1.196,{grade:1})
  p.courses(0,-3.68,ledge,[
    [6.941,8.837,Math.max(3.2,h-ledge-5.726),3,blue,1,.42,2.024],
    [7.441,9.411,.392,21,crest,1,.49,.47],
  ])
  p.courses(-side,1.196,h-3.341,[
    [9.42,17.447,1.046,20,midnight,1,.612,.347],
    [8.138,14.969,2.317,0,ink,1,.417,1.557],
    [8.531,15.271,.491,21,crest,1,.482,.425],
    [5.681,8.316,1.349,22,blue,.466,.481],
  ])
  const roof=p.courses(side,-1.151,h,[
    [10.082,15.882,.468,20,blue,1,.511,.277],
    [9.487,13.89,3.27,3,pier,.967,.572,1.992],
    [9.447,13.642,.298,21,sky,1,.571,.447],
    [8.116,11.842,1.917,8,blue,.621,.536,.441],
    [4.996,7.311,.472,22,midnight,1,.329],
  ])
  if(old)comb(p,side,-1.151,roof,4.741,2.169)
  else {
    const cupola=p.courses(side,-1.151,roof,[
      [4.481,6.286,3.037,6,midnight,1,.344,1.352],
      [4.821,6.639,.491,21,crest,1,.388,.347],
      [4.317,6.238,4.618,22,pier,.322,.361],
      [1.483,1.918,.643,11,tint(amber,.918),.53,.196]
    ])
    p.pin(side,-1.151,cupola,.326,4.573,ink,false)
  }
}

// At the eastern end of the avenue, the wool exchange turns through an
// eighth of a circle above its lower shops. Two rows of orange clerestory
// windows, a black corner shaft and a pair of pierced lanterns are also
// visible from the opposite side of the river.
function guildHall(p){
  const h=177.3,first=34.163,second=92.581
  const angle=.342,c=cos(angle),s=sin(angle)
  const face=(x,z,y,w,d,height,role,tone,cut=.16,cell=2.23,story=3.441,taper=1)=>{
    const shape=rectangle(w,d,cut)
    for(const pt of shape){
      const a=pt[0],b=pt[1]
      pt[0]=c*a+s*b
      pt[1]=c*b-s*a
    }
    const X=p.x+c*x+s*z,Z=p.z+c*z-s*x
    p.b.band(X,y,Z,shape,height,tone,role,p.seed+2.11*y,cell,story,taper)
    if(height>3.4&&w*d>18){
      p.ctx.nav.tower(X,y,Z,w*c+d*s,height,d*c+w*s,.524)
    }
  }
  p.shaft(8.49,first,26,26,3,ink,.99,2.56,0,0,{scale:1.37,grade:1})
  p.shaft(first,second,23.69,23.111,4,blue,1.76,2.169,0,0,{scale:1.178})
  for(let side=0;side<4;side++){
    p.terrace(side,-.271,10.986,first-.511,74.331,7.347,3.441,2,pier,true)
    p.terrace(side,-.271,10.386,74.33,93.214,5.436,2.452,7,ink,false)
  }
  face(0,0,second-.84,20.678,20.678,.91,21,crest,2.181,.832)
  const middle=126.1,neck=139.17
  face(0,0,second,18.233,18.233,middle-second,2,ink,.762,1.888,3.91)
  face(0,0,middle-.215,18.51,18.514,.55,21,crest,.742,.477)
  face(0,0,middle+.335,16.661,16.661,5.357,2,pier,.518,2.352,2.712)
  face(0,0,middle+5.692,15.817,15.817,.581,22,ink)
  face(0,0,middle+6.273,15.68,15.68,2.689,26,midnight,.526,1.861)
  face(0,0,middle+8.962,15.736,15.736,.411,21,blue,.536,.722)
  face(0,0,middle+9.373,15.564,15.564,3.697,26,midnight,.466,1.898,4.12,.933)
  face(0,0,neck,14.692,14.692,.69,22,ink)
  face(0,0,neck+.69,11.47,11.47,h-neck-.69,1,midnight,.373,2.276,2.612)
  for(const a of [-1,1])for(const b of [-1,1]){
    const high=106.152+2.184*a-2.145*b
    face(a*8.861,b*8.861,second-.875,3.051,3.023,high-second+.875,25,blue,.39,1.179,3.19)
    face(a*8.861,b*8.861,high,3.147,3.087,1.742,26,ink,.328,.86)
    face(a*8.494,b*8.494,high+1.742,1.947,1.948,middle-high-.513,22,ink)
    face(a*8.146,b*8.146,middle+1.227,1.377,1.376,10.937,20,pier)
    face(a*7.164,b*7.164,middle+6.113,1.611,1.612,8.356,22,ink)
    face(a*5.511,b*5.511,neck+.277,.717,.717,h-neck+.743,22,ink,.111)
    face(a*5.511,b*5.511,h+.981,.947,.959,1.981,22,ink,.177,.52,2,.13)
  }
  face(0,0,h-.221,12.16,12.16,.379,22,crest,.412)
  face(0,0,h+.158,11.684,11.684,5.726,27,midnight,.423,1.417,4,.536)
  face(0,0,h+5.884,6.422,6.422,.684,22,pier,.218)
  face(0,0,h+6.568,6.183,6.183,3.338,26,pier,.218,1.092,4.187,.921)
  face(0,0,h+9.906,5.801,5.801,2.161,22,blue,.212,1.41,2,.531)
  for(let i=-3;i<=3;i++){
    const u=i*1.431
    for(const j of [-1,1])for(let k=0;k<2;k++){
      const a=k?u:j*5.841,b=k?j*5.841:u
      const corners=1.-Math.abs(i)/3
      const rib=rectangle(.297,.298).map(([x,z])=>[(a+x)*c+(b+z)*s,(b+z)*c-(a+x)*s])
      p.b.band(p.x,h+.129,p.z,rib,4.873+corners*1.426,ink,22,p.seed,1.,4,.536)
    }
  }
  p.pin(0,0,h+12.059,.419,9.734,ink)
}

// A broad pitched arcade below the summit, with an occupied setback on
// only one side. The taller stair block projects above the parapet and
// the bronze ribs on the far return run down to the shopping gallery.
function crescent(p){
  const high=p.i<0?128.261:98.61
  const sign=p.i<0?-1:1
  const elbow=high*.68,neck=high*.796
  p.shaft(8.49,25.717,26,26,3,pier,1.13,2.293,0,0,{grade:0})
  p.shaft(25.717,elbow,24.788,24.934,2,midnight,.79,2.361,0,0,{scale:1.21})
  for(const side of [0,1,2,3]){
    const rise=elbow+(side===3?5.63:1.867)
    p.terrace(side,(side===1?5.17:-4.118)*sign,11.839,25.412,rise,3.671,2.267,25,ink,false)
  }
  p.shaft(elbow,neck,20.363,22.388,0,ink,1.266,1.853,0,-.291)
  p.shaft(neck,high,15.677,19.346,4,midnight,.286,2.194,2.14*sign,-.742,{grade:1})
  const stair=p.courses(-5.626*sign,.318,neck,[
    [7.513,9.583,high-neck+2.116,25,pier,1,.487,1.651,3.284],
    [7.774,9.886,.47,21,crest,1,.518,.489],
    [7.514,9.634,1.861,26,ink,.872,.437,1.876],
    [6.471,8.464,6.487,22,blue,.913,.418],
    [5.927,8.018,.398,21,crest,1,.365,.392]
  ])
  for(let k=-1;k<=1;k++){
    p.courses(-5.62*sign,3.249*k,stair,[
      [5.613,1.771,3.866-Math.abs(k)*1.417,25,pier,.878,.378,1.477],
      [4.826,1.524,.385,22,sky,1,.187],
    ])
  }
  p.courses(2.427*sign,-.672,high,[
    [14.883,18.264,.441,21,crest,1,.281,.647],
    [14.392,17.741,3.432,26,midnight,1,.264,2.141],
    [14.631,17.849,.513,22,crest,1,.176],
    [13.976,17.498,.982,9,blue,1,.279],
    [14.174,17.572,.312,21,sky,1,.241,.613],
    [12.315,13.914,2.547,25,ink,.913,.271],
  ])
  for(const a of [-1,1])for(const b of [-1,1]){
    p.courses((2.51+a*6.864)*sign,-.74+b*8.429,high-.581,[
      [.834,.849,6.284,22,ink,1,.114],
      [1.187,1.112,.364,21,sky,1,.113],
      [.882,.876,1.482,22,pier,.249]
    ])
  }
}

export function landmark(ctx,b,i,j,h,seed,roofs){
  if(ctx.art&&i===-1&&j===2){foundry(ctx);return true}
  const plan=plans.get(i+','+j)
  if(!plan)return false
  const p=new Plot(ctx,b,i,j,h,seed,roofs)
  if(plan===1)gallery(p)
  if(plan===2)needle(p)
  if(plan===3)exchange(p)
  if(plan===4)belvedere(p)
  if(plan===5)twinCourt(p)
  if(plan===6)guildHall(p)
  if(plan===7)crescent(p)
  return true
}
