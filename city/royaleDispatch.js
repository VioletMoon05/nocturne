import { TAU, cos, sin, rounded, tint } from './draft.js'
import { print } from './mercerPrint.js'
import { paint } from './lapidary.js'

// Paired collection points of the Mercer cable office. Their street
// faces carry tonight's sailing and telegram posters. On the inside the
// brass rain flap shades a narrow slot above the night collection plate.
const scarlet=0x9c2431,moss=0x114247,ink=0x10111d,black=0x161521
const step=0x332134,bronze=0x98513a,brass=0xd48b42,honey=0xffcb74,cream=0xffebc1
const metal='metal',sides=[-1,1]

function stamp(d,x,y,z){
  d.rod([x,y,z-.007],[x,y,z],.008,brass,metal,7,.006,true)
  d.rod([x-.003,y-.003,z],[x+.003,y+.003,z],.0012,ink,metal,4)
}

function courier(d,w,y,z){
  // The same swallow as the projecting Mercer's wire over the arch.
  const p=(x,h,t)=>[x*w,y+h*w,z+t*w]
  for(const s of sides){
    const q=(x,h,t=0)=>p(s*x,h,t)
    const cell=(pts,colors)=>{
      const [a,b,c]=pts
      const flip=(b[0]-a[0])*(c[1]-a[1])<(c[0]-a[0])*(b[1]-a[1])
      paint(d,flip?pts.reverse():pts,flip?colors.reverse():colors,'shade')
    }
    for(let i=0;i<3;i++){
      const tail=q(.083,.081-i*.118,.011),tip=q(.978-.163*i,.282-.257*i,.017)
      const lip=q(.914-.178*i,.107-.218*i,.039),fold=q(.446-.093*i,.077-.16*i,.091)
      cell([tail,tip,fold],[bronze,cream,i===1?brass:honey])
      cell([fold,tip,lip],[bronze,brass,cream])
      cell([tail,fold,lip],[black,brass,bronze])
    }
    const c=p(0,0,.201),a=p(0,.302,.046),b=q(.211,-.012,.038),l=p(0,-.312,.038)
    cell([a,b,c],[brass,cream,honey]);cell([b,l,c],[bronze,brass,cream])
  }
}

function post(d,wide){
  const w=wide?.478:.392,z=wide?.177:.155,painted=wide?scarlet:moss
  // Flared spindle, slotted mounting flange and cast heel. The pressing
  // is bronze with a porcelain surface, sharing the street iron scans.
  for(const [y,h,r,t,c] of [
    [.001,.034,.174,.178,ink],[.034,.014,.171,.163,brass],
    [.048,.088,.158,.112,painted],[.136,.035,.111,.081,bronze],
    [.171,.232,.081,.068,painted],[.401,.068,.081,.136,brass]
  ])d.column(0,y,0,r,h,c,metal,t,12)
  for(let i=0;i<8;i++){
    const a=i*TAU/8,x=sin(a),v=cos(a)
    d.column(x*.153,.036,v*.153,.012,.022,brass,metal,.009,6)
    d.rod([x*.079,.159,v*.079],[x*.069,.419,v*.069],.007,brass,metal,4)
  }
  const ledge=(y,l,h,t,c,u=1)=>d.solid(0,y,0,rounded(w+l,2*z+t,.044,3),h,c,metal,u)
  ledge(.445,-.044,.024,-.029,step)
  ledge(.468,.016,.04,.014,bronze)
  ledge(.505,.007,.016,.008,brass)
  ledge(.52,0,.556,0,painted)
  ledge(1.071,.012,.023,.011,brass)
  ledge(1.093,.019,.029,.019,ink)
  ledge(1.119,.014,.054,.015,painted,.813)
  ledge(1.169,-.081,.017,-.048,brass)
  ledge(1.183,-.112,.014,-.089,painted)
  d.column(0,1.189,0,.042,.026,brass,metal,.026,9)
  if(wide){
    // The older pillar on Star has a swept cap and the ridged crown.
    d.rod([-.201,1.208,0],[.201,1.208,0],.019,bronze,metal,8,.019,true)
    d.rod([0,1.175,-.032],[0,1.175,.032],.081,bronze,metal,12,.081,true)
    d.rod([0,1.175,-.037],[0,1.175,.037],.066,ink,metal,12,.066,true)
    for(const s of sides){
      for(let j=0;j<3;j++){
        const a=.169-j*.037
        d.block(s*(.052+a*.5),1.138+j*.026,0,a,.024,.047,j===1?bronze:brass,metal,.009)
      }
      d.at(0,0,s*.038,s>0?0:Math.PI,()=>courier(d,.062,1.174,0))
    }
  }else d.ball(0,1.22,0,.033,.029,.033,honey,metal,9)
  for(const s of sides)for(const f of sides){
    const x=s*(w*.5-.027),v=f*(z-.004)
    d.column(x,.505,v,.013,.578,bronze,metal,.013,7)
    for(const y of [.528,1.028])d.column(x,y,v,.018,.024,brass,metal,.018,7)
  }
  // Two return panels give the office's street address at eye level.
  for(const s of sides)d.at(s*w*.5,.52,0,s*Math.PI*.5,()=>{
    d.block(0,.033,0,.239,.489,.021,bronze,metal,.008)
    d.block(0,.04,.013,.221,.472,.014,black,metal,.005)
    for(const t of sides){
      const x=t*.113
      d.rod([x,.07,.026],[x,.459,.026],.006,brass,metal,5)
      d.block(x,.436,.019,.018,.046,.022,brass,metal,.005)
    }
    for(let k=-2;k<=2;k++)d.block(k*.041,.445,.025,.011,.051-.017*Math.abs(k),.009,brass,metal,.003)
    print(d,'merchant',0,.064,.028,.201,.064)
    print(d,wide?'telegram':'liner',0,.151,.033,.204,.283,tint(cream,.65))
    for(const t of sides)for(const y of [.065,.489])stamp(d,t*.083,y,.03)
  })
  d.at(0,.521,-z,Math.PI,()=>{
    d.block(0,.015,0,w-.091,.518,.013,ink,metal,.007)
    print(d,wide?'board':'telegram',0,.037,.015,.277,.383,tint(cream,.879))
    print(d,wide?'line':'mail',0,.445,.016,w-.146,.055)
    for(const s of sides)for(const y of [.029,.51])stamp(d,s*(w*.5-.063),y,.016)
  })
  d.block(0,.546,z+.004,w-.083,.461,.019,bronze,metal,.007)
  d.block(0,.557,z+.015,w-.098,.438,.013,painted,metal,.006)
  d.block(0,.571,z+.021,w-.122,.362,.014,step,metal,.005)
  // A spoon-shaped escutcheon and a single lock on the collection side.
  const x=w*.5-.067
  for(const y of [.601,.71,.824]){
    d.column(-x,y,z+.026,.012,.055,brass,metal,.012,8)
    stamp(d,-x+.028,y+.03,z+.034)
  }
  d.rod([x,.76,z+.021],[x,.76,z+.041],.026,brass,metal,10,.021,true)
  d.rod([x,.767,z+.04],[x,.767,z+.045],.007,ink,metal,8,.006,true)
  d.panel(x,.749,z+.045,.007,.014,black,metal)
  print(d,'wires',0,.593,z+.044,w-.176,.081,tint(cream,.559))
  courier(d,w*.291,.761,z+.034)
  d.block(0,.858,z+.036,w-.151,.056,.027,brass,metal,.006)
  d.block(0,.871,z+.055,w-.167,.033,.013,ink,metal,.003)
  for(const t of sides){
    const a=t*(w*.5-.075)
    d.rod([a,.559,z+.033],[a,.69,z+.033],.006,bronze,metal,6)
    d.rod([a,.559,z+.033],[a-t*.024,.536,z+.038],.005,bronze,metal,6)
    d.rod([a-t*.024,.536,z+.038],[0,.536,z+.038],.005,brass,metal,6)
  }
  d.block(0,.916,z+.043,w-.109,.021,.062,bronze,metal,.008)
  d.block(0,.922,z+.073,w-.119,.016,.012,honey,metal,.003)
  for(const s of sides)d.rod([s*x,.889,z+.019],[s*x,.916,z+.073],.008,brass,metal,6)
  d.rod([-x,.952,z+.026],[x,.952,z+.026],.011,brass,metal,8,.011,true)
  print(d,'merchant',0,.972,z+.024,w-.143,.081)
}

export const boxes=[
  [82.161,30.16,.999,true],
  [57.74,16.25,-1.683,false]
]
export function dispatch(ctx,d){
  for(const [x,z,a,wide] of boxes){
    d.at(x,.12,z,a,()=>post(d,wide))
    const r=wide?.314:.273
    ctx.nav.wall(x,.12,z,r*2,1.254,r*2,true)
  }
}