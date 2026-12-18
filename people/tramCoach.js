import { Form, tint } from './form.js'
import { facing, sidePaint, doorPaint, roll, ink, iron, steel, wine, wood, copper, brass, gold, cream } from './tramPaint.js'
import { fittings } from './tramGear.js'
import { saloon } from './tramRiders.js'

const sides=[-1,1]
const outline=[
  [-.584,5.052],[.584,5.052],[.93,4.852],[1.084,4.525],[1.084,-4.525],[.93,-4.852],
  [.584,-5.052],[-.584,-5.052],[-.93,-4.852],[-1.084,-4.525],[-1.084,4.525],[-.93,4.852]
]

function shell(f,fine) {
  const point=([x,z],y,r)=>[x*r,y,z*(1+(r-1)*.22)]
  // A separate normal per turn lets the light run around the bowed ends
  // without washing a broad reflection over the whole side of the coach.
  function band(lo,hi,r,c,t=r) {
    for(let i=0;i<outline.length;i++){
      const a=outline[i],b=outline[(i+1)%outline.length]
      f.patch([point(a,lo,r),point(b,lo,r),point(b,hi,t),point(a,hi,t)],c)
    }
  }
  const plate=(h,r,c)=>f.patch(outline.map(p=>point(p,h,r)),c)
  plate(.497,.89,ink)
  band(.496,.565,.89,iron,1.012)
  band(.565,.685,1.012,copper)
  band(.685,.718,1.014,gold)
  band(.718,1.57,1,wine)
  band(1.57,1.638,1.014,gold)
  band(1.637,1.704,1.023,wood,.988)
  plate(1.703,.988,0x643329)
  plate(2.745,.997,0xa35632)
  band(2.736,2.806,.997,wood)
  band(2.805,2.874,1.012,brass)
  band(2.873,2.991,1.015,iron,1.086)
  band(2.99,3.045,1.089,brass)
  band(3.044,3.089,1.095,iron)
  band(3.088,3.242,1.095,0x212c45,.921)
  band(3.241,3.297,.921,iron,.79)
  plate(3.296,.79,0x273046)
  if(fine){
    band(.594,.608,1.015,brass)
    band(.716,.757,1.008,copper,1.003)
    band(1.489,1.509,1.005,brass)
    band(1.536,1.571,1.006,wood,1.014)
    band(1.612,1.634,1.024,cream)
    band(1.664,1.683,1.021,copper)
    band(2.773,2.795,1.006,gold)
    band(2.873,2.894,1.03,ink,1.034)
    band(2.963,2.981,1.081,ink,1.091)
    band(3.012,3.033,1.096,gold)
  }
}

function pillar(f,face,u,w,fine) {
  const a=u-w*.5,b=u+w*.5
  face.panel(u,2.214,w,1.142,wood,.008)
  for(const [x,k] of [[a,-1],[b,1]]) {
    f.patch([face.at(x,1.673,.01),face.at(x,2.761,.01),
      face.at(x,2.761,-.108),face.at(x,1.673,-.108)],k<0?0x381c23:0x582826)
  }
  face.panel(u,2.219,w*.63,1.141,brass,.015)
  if(!fine)return
  face.panel(u-w*.21,2.219,w*.124,1.141,gold,.02)
  face.panel(u,1.761,w*.89,.164,copper,.024,.014)
  for(const y of [1.741,2.691])face.disc(u,y,.013,gold,.028,7)
}

// Clipped sash corners, an opening transom and the narrow steel catch at
// the foot of the pane. The passenger compartment behind the sash is open.
function sash(f,face,u,w,fine,front=false) {
  const a=u-w*.5,b=u+w*.5
  face.panel(u,2.546,w,.048,iron,.001)
  face.panel(u,2.76,w,.093,0x321c24,.001)
  face.panel(u,1.696,w,.064,wood,.002)
  if(!fine)return
  face.panel(u,2.561,w,.011,brass,.005)
  face.panel(u,1.718,w,.015,brass,.005)
  f.patch([face.at(a,2.531),face.at(b,2.531),face.at(b,2.531,-.058),face.at(a,2.531,-.058)],0x442628)
  for(const [x,k] of [[a,1],[b,-1]]) {
    const r=Math.min(.073,w*.36)
    face.shape([[x,2.625],[x+k*r*.37,2.69],[x+k*r,2.719],[x,2.729]],wood,.007)
    face.shape([[x,1.723],[x+k*r*.685,1.723],[x,1.771]],brass,.006)
  }
  if(w>.43) {
    face.panel(u,1.737,.071,.032,iron,.009,.009)
    face.line([[u-.022,1.742],[u+.022,1.742]],.007,gold,.017,4)
  }
  if(front&&u<0) {
    face.disc(u-.093,2.565,.033,copper,.029)
    face.disc(u-.093,2.565,.014,gold,.034)
    face.line([[u-.093,2.561],[u-.164,1.95]],.008,iron,.038)
    face.line([[u-.232,2.12],[u-.11,1.783]],.012,ink,.051,4)
  }
}

function vestibule(f,s,k,fine) {
  const z=k*4.087
  const face=facing(f,s*1.112,z,s,0)
  // The upper leaves carry real glass. Keep each frame physical so a
  // side view of the motorman is as usable as the front windscreen.
  face.panel(0,1.208,.786,1.088,ink)
  face.panel(0,2.712,.786,.108,ink)
  face.panel(0,2.21,.067,.955,wood)
  for(const sign of sides) {
    const u=sign*.179
    face.panel(u,1.248,.347,1.047,wood,.005)
    face.panel(u,2.694,.347,.11,wood,.005)
    face.panel(sign*.347,2.208,.093,.943,wood,.005)
    for(const side of sides){
      const b=u+side*.13
      face.panel(b,2.209,.021,.898,ink,.009)
      if(fine) {
        face.panel(b,2.209,.01,.898,brass,.015)
        face.shape([[b,1.762],[b-.041*side,1.762],[b,1.812]],copper,.014)
        face.shape([[b,2.643],[b-.047*side,2.643],[b,2.591]],copper,.014)
        f.patch([face.at(b,1.76,.012),face.at(b,2.66,.012),
          face.at(b,2.66,-.085),face.at(b,1.76,-.085)],wood)
      }
    }
    for(const y of [1.766,2.644])face.panel(u,y,.257,.021,brass,.017)
    face.panel(u,1.093,.272,.599,0x291420,.01,.021)
    face.panel(u,1.091,.242,.572,wine,.014,.016)
    face.panel(u,1.469,.294,.042,brass,.017)
    if(fine) {
      face.panel(u,2.506,.247,.025,copper,.018)
      face.panel(u,2.564,.247,.011,brass,.019)
      face.panel(u,1.523,.247,.051,ink,.018)
      for(const y of [.869,1.238,1.873,2.604]) {
        face.line([[sign*.355,y-.039],[sign*.355,y+.039]],.018,copper,.019)
        face.disc(sign*.305,y,.009,gold,.02,6)
      }
      const a=sign*.417
      face.line([[a,1.155,-.028],[a,1.223,.062],[a,1.857,.062],[a,1.913,-.028]],.015,gold)
      face.line([[a,1.359,.062],[a,1.721,.062]],.017,wood)
    }
  }
  face.line([[0,.68],[0,2.741]],.018,brass,.02)
  doorPaint(facing(f,s*1.153,z,s,0),k===1,fine)
  for(const [y,d,w] of [[.273,.113,.774],[.459,.054,.751]]) {
    face.panel(0,y,w,.089,steel,d)
    face.panel(0,y+.029,w,.017,brass,d+.004)
    f.patch([face.at(-w*.5,y+.043,d),face.at(w*.5,y+.043,d),face.at(w*.5,y+.043,-.3),
      face.at(-w*.5,y+.043,-.3)],iron)
    if(fine)for(const a of [-.327,.327])face.line([[a,y,d],[a,.591,-.193]],.024,iron)
  }
}

function windows(f,s,dir,fine) {
  const side=facing(f,s*1.077,0,s,0)
  for(let i=-4;i<=4;i++)sash(f,side,i*.817,.744,fine)
  for(let i=-5;i<=4;i++)pillar(f,side,(i+.5)*.817,.08,fine)
  for(const k of sides)vestibule(f,s,k,fine)
  sidePaint(facing(f,s*1.085,0,s,0),dir,fine)
  // The upper side blind is hung over the leading entrance.
  const sign=facing(f,s*1.154,3.081,s,0)
  sign.panel(0,2.879,1.483,.318,iron,.004,.029)
  roll(sign,dir,2.879,1.389,.251,fine)
  for(const k of sides) {
    const x=k*.757,z=s*4.952
    const nx=k*.5,nz=s*.866
    const corner=facing(f,x,z,nx,nz)
    sash(f,corner,0,.392,fine)
    const edge=facing(f,k*1.007,s*4.6885,k*.905,s*.426)
    sash(f,edge,0,.355,fine)
    for(const [X,Z] of [[.584,5.052],[.93,4.852],[1.084,4.525]]){
      f.stroke([[k*X,1.647,s*Z],[k*X,2.791,s*Z]],.052,wood,6)
      if(fine)f.stroke([[k*X+nx*.014,1.646,s*Z+nz*.019],[k*X+nx*.016,2.798,s*Z+nz*.019]],.038,brass,6)
    }
  }
  const end=facing(f,0,s*5.046,0,s)
  for(const k of sides)sash(f,end,k*.292,.548,fine,s>0)
  pillar(f,end,0,.07,fine)
  const signFace=facing(f,0,s*5.196,0,s)
  for(const y of [2.747,3.122])f.patch([signFace.at(-.734,y),signFace.at(.734,y),
    signFace.at(.734,y,-.314),signFace.at(-.734,y,-.314)],iron)
  for(const k of sides)f.patch([signFace.at(.734*k,2.747),signFace.at(.734*k,3.122),
    signFace.at(.734*k,3.122,-.314),signFace.at(.734*k,2.747,-.314)],0x111626)
  signFace.panel(0,2.934,1.473,.38,iron,0,.028)
  roll(signFace,dir,2.934,1.392,.294,fine)
}

// Both viewing distances share one profile, the same signs and seat plan.
// Each of the two directions shares its two indexed surfaces between cars.
export function streetcar(dir,fine) {
  const f=new Form()
  shell(f,fine)
  for(const s of sides)windows(f,s,dir,fine)
  fittings(f,fine)
  saloon(f,dir,fine)
  return f.surface()
}
