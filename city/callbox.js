import * as THREE from 'three'
import { Draft, HALF, TAU, sin, cos, rectangle } from './draft.js'
import { callSign } from './tradePrint.js'
import { lamp } from './ornament.js'

const ink=0x07101c,black=0x020610,glint=0x39456b
const bakelite=0x141225,edge=0x936049,brass=0xc58e61,pearl=0xffdea0
const bronze=0x563437
const sides=[-1,1]
const disc=(d,x,y,z,r,depth,color,n=20,taper=r)=>
  d.rod([x,y,z],[x,y,z+depth],r,color,'metal',n,taper,true)

function casework(d,send,dark) {
  // Opal glass fascia seen down both sides of the street. The stepped
  // cap masks the lamp itself from a standing eye at the pavement.
  d.block(0,-.004,0,1.454,.009,1.137,ink,'metal',.048)
  d.block(0,.005,.51,1.394,.007,.032,edge,'metal',.003)
  for(let k=0;k<18;k++)d.block((k-8.5)*.068,.005,-.008,.054,.004,.978,black,'metal')
  for(const side of sides)for(const j of sides){
    const x=side*.637,z=j*.483
    d.block(x,.108,z,.106,1.952,.109,send,'metal',.018)
    d.block(x,.009,z,.136,.273,.14,dark,'metal',.016)
    d.block(x,.275,z,.135,.018,.141,edge,'metal',.016)
    d.block(x,1.922,z,.117,.097,.119,dark,'metal',.012)
    d.block(x,2.011,z,.129,.019,.129,edge,'metal',.014)
    d.block(x+side*.043,.43,z+j*.043,.015,1.415,.015,edge,'metal',.006)
  }
  const faces=[HALF,2*HALF,-HALF,0]
  faces.forEach((yaw,j)=>d.at(0,0,0,yaw,()=>{
    const width=j%2?1.304:1.033
    const z=j%2?.503:.648
    if(j!==3) {
      // A sprung fanlight and four panes on the returns. The opening
      // faces the shop, with no glass or bar drawn across the caller.
      d.block(0,.012,z,width-.047,.62,.061,send,'metal')
      d.block(0,.171,z,width-.199,.36,.071,dark,'metal')
      d.block(0,.218,z,width-.266,.269,.083,send,'metal')
      for(let i=0;i<4;i++){
        const x=(i-1.5)*(width-.152)*.25
        d.block(x,.257,z,.028,.19,.1,bronze,'metal',.007)
      }
      d.block(0,.604,z,width-.013,.051,.101,edge,'metal',.011)
      d.panel(0,.641,z,width-.128,1.362,j===1?0x45618d:0x8194be,'glass')
      for(let i=-1;i<=1;i++) {
        const x=i*(width-.119)*.249
        d.block(x,.652,z,.016,1.37,.027,dark,'metal')
        d.block(x,.652,z+.014,.005,1.368,.005,edge,'metal')
      }
      d.block(0,1.082,z,width-.055,.032,.054,send,'metal')
      d.block(0,1.738,z,width-.055,.037,.054,send,'metal')
      for(const side of sides) {
        const rail=side*(width-.114)*.489
        d.chain([[rail,1.572,z],[rail*.33,1.951,z],[0,2.014,z]],.013,edge,'metal',4)
        d.chain([[rail*.619,1.757,z],[0,1.943,z]],.011,send,'metal',4)
      }
    } else for(const side of sides){
      const x=side*.581
      d.face([[x,1.732,z],[x,2.048,z],[x*.63,2.048,z]],send,'metal')
      d.chain([[x,1.727,z+.019],[x*.62,2.026,z+.019]],.019,edge,'metal',5)
    }
    d.block(0,2.042,z+.014,width+.046,.237,.074,dark,'metal')
    d.panel(0,2.089,z+.056,width-.103,.154,pearl,'lamp')
    callSign(d,0,2.093,z+.061,width-.128,.14,'phone')
    for(const y of [2.055,2.259])d.block(0,y,z+.039,width+.08,.016,.037,brass,'metal')
  }))
  d.block(0,2.014,0,1.438,.052,1.143,dark,'metal',.047)
  d.block(0,2.28,0,1.478,.052,1.189,send,'metal',.053)
  d.block(0,2.334,0,1.503,.019,1.221,edge,'metal',.061)
  d.solid(0,2.354,0,rectangle(1.514,1.224,.089),.104,send,'metal',.779)
  d.block(0,2.458,0,1.139,.033,.918,ink,'metal',.059)
  d.block(0,2.491,0,.978,.019,.808,edge,'metal',.041)
  for(let i=-2;i<=2;i++)d.block(i*.177,2.501,0,.047,.036,.786,bronze,'metal',.014)
  d.column(0,1.953,.046,.181,.051,brass,'metal',.207,16)
  d.ball(0,1.961,.046,.148,.074,.148,0xffdda3,'lamp',14)
}

function machine(d) {
  // The combination coin station faces the caller, facing local +Z.
  d.block(.079,.866,.685,.638,.986,.131,edge,'metal',.031)
  d.block(.079,.88,.647,.617,.948,.074,ink,'metal',.027)
  d.block(.099,.941,.589,.451,.729,.14,bakelite,'metal',.026)
  d.block(.099,.956,.55,.471,.668,.119,black,'metal',.019)
  d.block(.099,1.445,.545,.453,.014,.155,brass,'metal')
  d.block(.099,1.029,.537,.453,.014,.129,edge,'metal')
  d.block(.099,1.666,.568,.449,.024,.128,bronze,'metal',.009)
  d.block(.099,1.691,.575,.348,.044,.084,bakelite,'metal',.008)
  for(let k=0;k<3;k++) {
    const x=.108+(k-1)*.133
    disc(d,x,1.545,.491,.045,-.015,brass,16,.041)
    disc(d,x,1.545,.474,.036,-.005,glint,16)
    d.block(x,1.541,.465,.049,.009,.009,black,'metal')
    d.block(x,1.59,.481,.056,.012,.012,edge,'metal')
  }
  d.block(.106,.978,.488,.149,.069,.047,bronze,'metal',.008)
  d.block(.106,.994,.462,.114,.032,.012,ink,'metal')
  d.block(.106,.951,.442,.15,.021,.079,brass,'metal',.006)
  d.block(.105,.763,.597,.641,.045,.302,bronze,'metal',.023)
  d.block(.105,.807,.597,.661,.014,.311,edge,'metal',.026)
  // Bolts, coin chute, cradle and the fixed finger stop.
  for(const x of [-.092,.291])for(const y of [.967,1.412])
    disc(d,x,y,.49,.009,-.01,brass,8)
  for(const x of [-.228,-.145]) {
    d.chain([[x,1.419,.646],[x,1.447,.546],[x,1.504,.537]],.009,edge,'metal',7)
    d.ball(x,1.505,.536,.011,.011,.011,brass,'metal',7)
  }
  d.block(-.184,.985,.58,.077,.046,.086,black,'metal',.011)
  disc(d,-.184,1.008,.536,.022,-.039,brass,9)
  disc(d,.105,1.249,.49,.163,-.018,bronze,28,.149)
  disc(d,.105,1.249,.471,.144,-.011,0xdbc493,28)
  d.chain([[-.046,1.201,.49],[-.028,1.207,.415],[.007,1.194,.408]],.011,brass,'metal',6)
}


// A seven-stroke enamel numeral on each finger hole. The disc faces
// local -Z, so positive x in the character advances to the viewer's left.
function numeral(d,n,x,y,z,r,col) {
  const code=[63,6,91,79,102,109,125,7,127,111][n]
  const marks=[[-1,2,1,2],[1,2,1,0],[1,0,1,-2],[-1,-2,1,-2],
    [-1,-2,-1,0],[-1,0,-1,2],[-1,0,1,0]]
  for(let k=0;k<marks.length;k++){
    if(!(code&(1<<k)))continue
    const [a,b,c,e]=marks[k]
    d.rod([x-r*a,y+r*b,z],[x-r*c,y+r*e,z],r*.233,col,'metal',4)
  }
}

function dial(d) {
  disc(d,0,0,.018,.139,-.019,0x241726,36)
  disc(d,0,0,.002,.136,-.005,edge,36)
  disc(d,0,0,-.003,.091,-.009,ink,26)
  disc(d,0,0,-.012,.071,-.004,brass,24)
  disc(d,0,0,-.016,.058,-.004,0xdec895,24)
  for(let i=0;i<10;i++){
    const angle=.271+i*.519
    const x=.111*sin(angle),y=.111*cos(angle)
    disc(d,x,y,-.003,.0196,-.0024,0xe6bd7f,12)
    disc(d,x,y,-.0055,.0163,-.0029,black,12)
    disc(d,x,y+.001,-.0086,.0127,-.0012,0xecce99,11)
    numeral(d,(10-i)%10,x,y+.001,-.0104,.00409,ink)
  }
  for(const y of [-.018,.017])d.block(0,y,-.022,.076,.0025,.002,bronze,'metal')
  const number=[3,8,6,1,4]
  number.forEach((n,i)=>numeral(d,n,(2-i)*.014,0,-.022,.00441,ink))
}

function handset(d) {
  d.chain([[0,-.117,.023],[0,-.092,-.011],[0,-.054,-.022],
           [0,.049,-.022],[0,.095,-.011],[0,.117,.023]],.016,black,'metal',9)
  d.rod([0,-.071,-.021],[0,.078,-.021],.02,bakelite,'metal',12,.019)
  d.rod([.011,-.065,-.037],[.011,.063,-.037],.002,glint,'metal',4)
  for(const s of sides) {
    const y=.116*s
    d.ball(0,y,.005,.038,.039,.033,bakelite,'metal',12)
    disc(d,0,y,.018,.033,.024,black,12,s>0?.042:.052)
    disc(d,0,y,.041,s>0?.042:.052,.007,edge,16)
    disc(d,0,y,.048,s>0?.044:.056,.011,black,16)
    disc(d,0,y,.059,s>0?.032:.041,.003,bakelite,14)
    for(let j=0;j<9;j++)disc(d,.021*sin(j*TAU/9),y+.021*cos(j*TAU/9),.062,.003,.0013,black,5)
  }
}

export function booth(ctx,lot,body) {
  const {x,z,yaw,index}=lot
  const d=new Draft(ctx.materials,'Calls • iron and amber')
  const palette=[[0x591629,0x2b1320],[0x10303a,0x101826],[0x62152c,0x331422],[0x223047,0x0a1623]]
  casework(d,...palette[index%4])
  d.finish(body)
  const station=new THREE.Group()
  station.position.set(-.133,.006,.009)
  station.rotation.y=HALF
  body.add(station)
  const m=new Draft(ctx.materials,'Calls • coin-operated exchange')
  machine(m)
  const detail=m.finish(station)
  const a=new Draft(ctx.materials,'Calls • rotary')
  dial(a)
  const wheel=a.finish(detail)
  wheel.position.set(.105,1.249,.444)
  const h=new Draft(ctx.materials,'Calls • Bakelite receiver')
  handset(h)
  const phone=h.finish(detail)
  phone.position.set(-.187,1.421,.55)
  phone.rotation.y=2*HALF
  lamp(ctx,x+.181*sin(yaw),2.023,z+.181*cos(yaw),0xffbb72,1.525,.124,2.086,1.467,'sconce')
  lot.station=station
  lot.detail=detail
  lot.receiver=phone
  lot.wheel=wheel
}
