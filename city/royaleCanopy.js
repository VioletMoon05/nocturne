import { BRASS, HALF, TAU, cos, sin } from './draft.js'
import { paint } from './lapidary.js'
import { enamel, cameo, uv } from './royalePrint.js'
import { castName } from './royaleType.js'

const ochre=0xb67043, brass=0xe89b56, iron=0x1d1929, wine=0x60202a, copper=0x764338

// Deep folded petals stand proud of the enamel. Every ridge is a separate
// fold with a shadow side and a thin bead of gilt along its crest.
function petal(d,x,y,z,w,h,lean,red=false) {
  const root=[x,y,z],left=[x+lean*.54-w*.5,y+.52*h,z+.016]
  const right=[x+lean*.54+w*.5,y+.52*h,z+.016]
  const tip=[x+lean,y+h,z-.028],keel=[x+lean*.64,y+.66*h,z+.128]
  const a=red?0xb43937:0x24516c,b=red?0x57142b:0x122841,c=red?0xff6936:0x59bbd4
  paint(d,[root,left,keel],[b,b,c])
  paint(d,[left,tip,keel],[a,c,a])
  paint(d,[right,root,keel],[b,b,a])
  paint(d,[tip,right,keel],[c,b,a])
  d.chain([root,left,tip,right,root],.014,brass,'metal',4)
  d.rod(keel,tip,.011,BRASS,'metal',4)
  const line=[x+lean*.68,y+.68*h,z+.146]
  d.rod(line,[x+lean,y+h,z-.014],.029,0xffbd73,'shade',4,.006)
}

function diadem(ctx,d,bulb) {
  const z=16.492
  for(let i=0;i<3;i++){
    const w=8.24-i*2.09
    d.block(0,5.79+.099*i,z,w,.119,.291-.022*i,i%2?iron:wine,'marble',.035)
    d.block(0,5.836+.099*i,z+.152-.011*i,w,.021,.026,ochre,'metal')
  }
  for(const s of [-1,1]){
    const a=s*4.672
    for(let j=-2;j<=2;j++){
      const h=.629-.162*Math.abs(j)
      petal(d,a,5.742,z+.214,.34,h,.296*j,j%2===0)
    }
    bulb(d,a,5.932,z+.35,.086,-1,1.06)
    for(let i=0;i<4;i++){
      const h=1.42-.193*i
      petal(d,.243*s,5.771,z+.179-i*.018,.563,h,s*(.439+i*.531),i%2>0)
      d.rod([s*.79,5.868,z+.259],[s*(1.36+i*.397),6.741-.199*i,z+.249],.022,brass,'metal',4,.006)
    }
  }
  petal(d,0,5.77,z+.113,.674,1.681,0,true)
  // Heart of the orchid. The small dark eye is part of the panel print.
  const rim=(u,a,b)=>[u*cos(a)*.971,6.227+u*sin(a)*.465,z+b]
  for(let j=0;j<24;j++){
    const a=TAU*j/24,b=TAU*(j+1)/24
    d.face([rim(1,a,.216),rim(1,b,.216),rim(1,b,.351),rim(1,a,.351)],copper,'metal')
    paint(d,[rim(1,a,.351),rim(1,b,.351),rim(.924,b,.375),rim(.924,a,.375)],
      [ochre,copper,brass,brass])
  }
  cameo(d,'arch',0,6.227,z+.381,1.831,.873)
  d.rod([0,6.227,z+.383],[0,6.227,z+.408],.156,copper,'metal',16,.143,true)
  for(let i=0;i<12;i++){
    const p=j=>[.139*cos(j*TAU/12),6.227+.139*sin(j*TAU/12),z+.411]
    paint(d,[p(i),p(i+1),[0,6.227,z+.494]],
      [i%3?0x173347:0x309095,i%2?0x48c7ba:0x185785,0x0e1629])
  }
  for(const s of [-1,1])paint(d,[[.072*s,6.227,z+.475],[0,6.128,z+.479],[0,6.227,z+.509],[0,6.326,z+.479]],
    [0xffb462,0xffdd9c,0xfff7d9,0xffdda3])
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)bulb(d,s*(.879+i*.234),6.355-.069*i,z+.283,.035,i,.87)
  }
  ctx.nav.wall(...d.world(0,5.791,16.528),5.032,1.39,.676)
}

function rail(d,bulb,w,front,side,facet) {
  // Nested end returns bury the cut rails inside each bevel instead
  // of leaving every overlapping course on the same side plane.
  const run=(y,h,depth,c,kind='metal')=>{
    const lip=depth===.005?.026:depth>.079?.036:depth<.038?.003:.013
    d.block(0,y,-.083,w+lip,h,.166+depth,c,kind)
  }
  run(3.256,2.504,.005,wine,'marble')
  run(3.289,.667,.04,iron)
  run(4.011,.744,.061,ochre)
  run(4.74,.984,.036,iron)
  run(5.698,.197,.071,iron)
  for(const [y,h,k,col] of [
    [3.259,.076,.118,ochre],[3.39,.033,.093,iron],[3.87,.029,.082,brass],
    [3.975,.082,.149,copper],[4.071,.034,.094,brass],[4.717,.041,.098,ochre],
    [5.671,.023,.073,brass],[5.847,.052,.116,ochre]
  ])run(y,h,k,col)
  if(facet){
    enamel(d,'pilaster',0,3.373,.111,w,2.276)
    for(const x of [-.217,.217])d.block(x,3.405,.135,.029,2.192,.076,brass,'metal')
    enamel(d,'rose',0,4.374,.143,.462,.543)
    for(let i=0;i<4;i++)bulb(d,0,3.568+i*.236,.117,.053,i)
    for(let i=0;i<3;i++)bulb(d,0,5.172+i*.25,.117,.053,i)
    return
  }
  enamel(d,front?'fascia':'return',0,4.751,.027,w,.925)
  castName(d,w,front)
  enamel(d,front?'board':'late',0,4.105,.038,w,.608)
  const lamps=front?48:14
  enamel(d,'chase',0,3.34,.026,w,.644)
  for(const y of [3.438,3.803])d.block(0,y,.051,w+.012,.023,.022,0xde4434,'lamp')
  // The chase bulbs sit in separate punched brass sockets. The deep
  // metallic return under each lens stays dark between circuits.
  for(const y of [3.357,3.923,5.622]){
    d.block(0,y,.047,w-.051,.035,.044,copper,'metal')
    d.panel(0,y+.026,.074,w-.065,.009,brass,'shade')
  }
  for(let i=0;i<lamps;i++){
    const x=w*((i+.5)/lamps-.5)
    const circuit=front?Math.abs(i-23.5):side<0?lamps-i+22:i+23
    const seat=(r,t,z)=>[x+cos(t)*r,3.633+sin(t)*r,z]
    for(let j=0;j<8;j++){
      const a=j*TAU/8,b=a+TAU/8
      paint(d,[seat(.089,a,.033),seat(.089,b,.033),seat(.057,b,.054),seat(.057,a,.054)],
        [iron,copper,j<4?ochre:brass,j<4?copper:ochre])
    }
    bulb(d,x,3.633,.026,.054,circuit,.94)
    bulb(d,x,5.776,.037,.046,circuit,.86)
  }
  for(const gap of front?[-.5,-.302,-.251,.251,.302,.5]:[-.5,.5]){
    const a=gap*(w-.028)
    d.block(a,4.094,.045,.017,.628,.026,copper,'metal')
    d.block(a,4.705,.077,.085,.045,.031,brass,'metal')
  }
}

function ceiling(ctx,d,bulb) {
  const z=14.789,y=3.26
  d.block(0,y,z,11.314,.167,3.567,iron,'metal',.169)
  const w=5.487,h=1.649
  d.face([[-w,y-.005,z-h],[w,y-.005,z-h],[w,y-.005,z+h],[-w,y-.005,z+h]],0xffffff,'royaleInlay',uv('sky'))
  // Inlaid elliptical brass orbits use the same centres as the engraved sky.
  for(const j of [-1,0,1]){
    const x=j*2.981,n=j?14:23,r=j?.807:1.431
    d.ring(x,3.224,z,r,.027,0x9b5a3e,'metal',24)
    d.ring(x,3.227,z,r-.113,.013,brass,'metal',24)
    for(let i=0;i<n;i++){
      const a=(i+.5)*TAU/n
      bulb(d,x+sin(a)*(r-.064),3.255,z+cos(a)*(r-.064),.05,-1,.705,true)
    }
    if(j) {
      d.column(x,3.194,z,.25,.059,ochre,'metal',.302,12)
      d.column(x,3.081,z,.117,.115,0xffca82,'shade',.234,12)
      d.column(x,3.057,z,.093,.032,copper,'metal',.124,12)
      for(let i=0;i<6;i++){
        const a=TAU*i/6
        d.rod([x+sin(a)*.117,3.083,z+cos(a)*.117],[x+sin(a)*.243,3.194,z+cos(a)*.243],.013,copper,'metal',4)
      }
      ctx.glow(...d.world(x,3.05,z),0xffb458,1.79,.241)
    }else d.ring(0,3.215,z,.649,.041,ochre,'metal',28)
  }
  for(const s of [-1,1]){
    for(const x of [1.672,4.286,5.439]){
      d.block(s*x,3.194,z,.074,.066,3.32,iron,'metal')
      d.block(s*x,3.186,z,.022,.022,3.32,ochre,'metal')
    }
    for(const k of [-1,1]) {
      const v=z+1.668*k
      if(s>0){
        d.block(0,3.172,v,11.077,.092,.092,iron,'metal')
        d.block(0,3.161,v,11.041,.024,.042,ochre,'metal')
      }
      for(let i=0;i<18;i++)bulb(d,s*(.148+.304*i),3.255,z+1.496*k,.044,i,.69,true)
    }
    for(let j=-3;j<=3;j++){
      const v=z+j*.397
      for(const t of [-1,1])d.rod([s*4.339,3.228,v],[s*5.381,3.228,v+.196*t],.02,copper,'metal',4)
      bulb(d,4.867*s,3.253,v,.067,-1,.86,true)
    }
    for(const t of [-1,1]){
      // Stamped iron brackets and expanding joints at the masonry.
      const a=s*4.976+t*.09
      d.chain([[a,2.707,13.133],[a,2.922,13.512],[a,3.082,13.927],[a,3.191,14.381]],.023,ochre,'metal',5)
      d.chain([[a,2.669,13.144],[a,3.155,13.156],[a,3.179,14.365]],.041,iron,'metal',5)
    }
    ctx.nav.wall(...d.world(s*4.976,2.701,13.616),.298,.521,1.04)
  }
}

function roof(d) {
  // Lead sheets return into the wall under the fascia. Hold-down straps
  // run to the existing diagonal tie rods, with a drain behind each corner.
  d.block(0,4.071,14.729,10.896,.045,3.263,0x20243b,'marble')
  for(let i=-7;i<=7;i++)d.block(.724*i,4.116,14.735,.028,.034,3.312,copper,'metal')
  for(const s of [-1,1]){
    d.block(5.236*s,4.081,14.602,.164,.108,3.019,iron,'metal')
    d.column(5.236*s,4.082,13.484,.148,.121,iron,'metal',.133,8)
    d.rod([s*3.711,6.317,13.16],[s*3.711,5.725,16.624],.039,copper,'metal',6)
    for(const z of [13.198,16.326])d.block(s*3.711,z<14?6.182:5.653,z,.196,.229,.167,iron,'metal')
    for(const k of [1.878,4.746]){
      d.rod([s*k,4.101,15.58],[s*k,5.683,16.418],.04,iron,'metal',5)
      d.block(s*k,4.109,16.531,.094,1.677,.144,ochre,'metal')
    }
  }
}

export function canopy(ctx,d,bulb) {
  d.at(0,0,16.711,0,()=>rail(d,bulb,10.708,true,1,false))
  for(const s of [-1,1]) {
    d.at(s*5.543,0,16.522,s*HALF*.5,()=>rail(d,bulb,.535,false,s,true))
    d.at(s*5.732,0,14.746,s*HALF,()=>rail(d,bulb,3.174,false,s,false))
    ctx.nav.wall(...d.world(s*5.683,4.029,14.845),.316,1.891,3.48)
  }
  ceiling(ctx,d,bulb)
  roof(d)
  diadem(ctx,d,bulb)
  ctx.nav.wall(...d.world(0,3.057,14.882),11.58,1.018,3.939)
  ctx.nav.wall(...d.world(0,4.022,16.594),11.25,1.895,.521)
}
