import { Form, TAU, cos, sin, max, tint } from './form.js'
import { disc } from './coachTrim.js'
import { faces, suits, millinery, tailoring, cheeks, ear, eyelids } from './coachWardrobe.js'
import { panel, trimFor } from './coachFinish.js'
import { finishes } from './coachCabinet.js'

const ink=0x090c19, nickel=0x8490a7, gilt=0xd49e56, linen=0xdeccac
const sides=[-1,1]
const wardrobe=[
  {skin:0xc67d57,shade:0x783b38,hair:0x21161e,coat:0x141f33,lapel:0x353c54,hat:0x172138,
    jaw:1.066,bridge:1.052,brow:-.002},
  {skin:0xbe805f,shade:0x663535,hair:0x24171c,coat:0x413532,lapel:0x675041,hat:0x413837,cap:true,flat:true,
    jaw:.966,bridge:.993,brow:.002,iris:0x463e39},
  {skin:0xc97f5c,shade:0x78413c,hair:0x76655f,coat:0x473329,lapel:0x684638,hat:0x191727,
    jaw:1.078,bridge:1.094,brow:.004,beard:0x9b9391},
  {skin:0xdf9c73,shade:0x955047,hair:0x723526,coat:0x841830,lapel:0xca4b47,hat:0x89203b,lady:true},
  {skin:0xb87452,shade:0x573234,hair:0x311a20,coat:0x591528,lapel:0x87303a,hat:0x151522,cap:true,
    jaw:.943,bridge:1.031,brow:-.004}
]

function portrait(f,c,x,z,rear) {
  const {skin,shade,hair,hat,lady,cap}=c
  const turn=c.gaze??(lady?(rear?-.517:.446):cap?-.043:.081)
  const u=cos(turn),v=sin(turn)
  const face=([a,b,d,r])=>{
    if(c.jaw){
      a*=1+(c.jaw-1)*max(0,1-Math.abs(b-1.232)*8)
      if(b<1.324&&b>1.257&&d>.09)d*=1+(c.bridge-1)*max(0,1-Math.abs(a)*48)
      if(b>1.318&&b<1.341&&d>.062)b+=c.brow
    }
    const y=b-(lady?.031:c.cut?.026:0)
    return [x+u*a+v*d+(lady?-.108:.018)*(b-1.124),y,z+u*d-v*a+.121*(b-1.21),r]
  }
  const local=(rows,color,n=12,caps=true)=>f.loft(rows,color,n,face,caps)
  const stroke=(pts,color)=>f.sweep(pts.map(face),.002,color,3,false)
  // A tilted jaw closes against the neck behind the ear. The brow, cheek,
  // chin and bridge are lit by the street, with the brim casting a dark band.
  local([[1.098,.073,.058,-.038],[1.186,.059,.057,-.025],[1.274,.059,.061,-.021]],
    (a,j)=>tint(shade,skin,.39*max(0,cos(a-.57))),10,false)
  cheeks(f,c,face)
  const tip=lady?.105:.109
  local([[1.264,.011,.008,.096],[1.269,.017,.013,.102],[1.276,.013,.014,tip],
    [1.286,.012,.013,.104],[1.315,.01,.009,.095],[1.332,.014,.007,.091]],
    (a,j)=>tint(shade,skin,j<2?.26:.58+.34*cos(a-.37)),7)
  for(const s of sides) {
    const w=s*(lady?.94:1)
    const eye=points=>points.map(([a,b,d,r])=>[w*a,b,d,r])
    eyelids(f,c,face,w)
    stroke(eye([[.014,1.323,.102,.0023],[.03,1.327,.098,.0048],
      [.052,1.33,.082,.0036],[.067,1.325,.061,.0011]]),hair)
    stroke(eye([[.005,1.268,.114,.001],[.011,1.269,.112,.0015],[.017,1.272,.104,.001]]),shade)
    ear(f,c,face,w)
    if(lady)f.oval(...face([s*.094,1.241,.016]).slice(0,3),.008,.016,.01,0xffdfa4,6,4)
  }
  const lip=lady?0xa51a34:0x622d2d
  stroke([[-.024,1.247,.094,.0012],[-.009,1.249,.101,.0032],[0,1.248,.102,.0037],
    [.008,1.249,.101,.0032],[.023,1.247,.094,.001]],lip)
  stroke([[-.021,1.246,.095,.001],[0,1.242,.101,.0039],[.019,1.246,.095,.001]],lady?0xd23f47:0x854340)
  // Trim the hairline above the eyebrow and let the back follow the nape.
  const crop=[[1.236,.059,.05,-.043],[1.272,.083,.084,-.029],[1.331,.089,.102,-.011],
    [1.373,.093,.104,-.005]]
  if(c.cut)crop.push([1.409,.076,.091,-.009],[1.436,.039,.05,-.011])
  f.loft(crop,
    (a,j)=>tint(hair,0x976b55,j>1?.168*max(0,cos(a-1.4))**3:0),12,
    ([a,b,d],t,j)=>face([a,b+max(0,cos(t))**2*[.126,.082,.034,0,0,0][j]
      +(j===0?.015*sin(t)**4:0),d]))
  if(c.cut)millinery(f,c,face)
  else if(lady) {
    for(const s of sides) {
      for(let i=0;i<3;i++){
        const y=1.344-.037*i,wave=.014*sin(i*2.1)
        f.sweep([[s*.066,y-.028,.052-.016*i,.002],[s*.086,y-.008+wave,.016-.019*i,.024],
          [s*.083,y-.016,-.041,.026],[s*.071,y-.041,-.074,.026],
          [s*.044,y-.042+wave,-.102,.031],[s*.006,y-.029,-.105,.029]].map(face),
          .023,(a,j)=>tint(hair,0xd28a53,.36*max(0,sin(a))**3*(j===1||j===2?1:.21)),6,false,[0,1,0])
      }
    }
    f.loft([[1.329,.123,.137,-.009],[1.342,.127,.143,-.008],[1.358,.107,.123,-.012],
      [1.402,.1,.116,-.015],[1.451,.083,.092,-.026],[1.474,.054,.064,-.032],[1.481,.022,.027,-.031]],
      (a,j)=>j===2?0x381326:tint(hat,0xcd4156,.31*max(0,cos(a+.73))**4),16,
      ([a,b,d],t,j)=>face([a,b+.027*cos(t)/(j+1)-a*.146,d]))
    for(let i=0;i<3;i++)
      stroke([[-.119,1.372,-.009,.004],[-.112,1.395-i*.006,-.036,.007],
        [-.09,1.441-i*.017,-.068-.015*i,.001]],gilt)
    f.oval(...face([-.118,1.37,-.009]).slice(0,3),.012,.014,.014,0xffe4ae,6,4)
  } else if(c.flat) {
    // A low tweed crown and stitched peak for the Marlowe cabbie.
    f.loft([[1.347,.081,.069,.081],[1.354,.094,.082,.072],[1.368,.093,.101,.009]],
      ink,14,([a,b,d])=>face([a,b-.123*d+.82*a*a,d]))
    f.loft([[1.35,.095,.111,-.002],[1.372,.116,.14,.006],[1.405,.12,.15,.003],
      [1.443,.081,.095,-.015],[1.456,.023,.025,-.026]],
      (a,j,i)=>j===0?ink:tint(hat,i%4===0?ink:0x977555,i%4===0?.24:.136*max(0,cos(a-.4))),16,
      ([a,b,d],t,j)=>face([a,b-.14*d-(j===2?.004*cos(4*t):0),d]))
  } else if(cap) {
    f.loft([[1.352,.09,.095,.058],[1.36,.103,.105,.057],[1.369,.092,.105,.005]],
      ink,14,([a,b,d])=>face([a,b-.11*d+.72*a*a,d]))
    local([[1.348,.096,.108],[1.373,.101,.114],[1.41,.123,.144,.006],
      [1.432,.114,.137,.01],[1.45,.067,.096,-.012],[1.451,.027,.037,-.018]],
      (a,j)=>j===0?ink:hat,16)
    local([[1.36,.103,.118],[1.367,.105,.121]],gilt,16,false)
    f.oval(...face([0,1.398,.143]).slice(0,3),.016,.018,.007,gilt,7,4)
  } else {
    const felt=([a,b,d])=>face([a,b-.102*d-.081*a,d])
    f.loft([[1.357,.092,.109,.014],[1.358,.166,.186,.014],[1.364,.171,.189,.014],
      [1.371,.16,.173,.014],[1.375,.099,.114,.014]],(a,j)=>j===1?ink:hat,20,
      ([a,b,d])=>felt([a,b+.846*a*a,d]),false)
    f.loft([[1.366,.102,.117,.006],[1.39,.104,.119,.006],[1.461,.096,.111,.001],
      [1.479,.091,.106,-.005],[1.481,.079,.093,-.008],[1.463,.041,.069,-.011]],
      (a,j)=>j<2?ink:hat,16,([a,b,d],t,j)=>felt([j>1?a*(1-.4*max(0,cos(t))**3):a,b,d]))
  }
}

const rake=.514
const rim=(x,y,z)=>[.329+x,1.016+y*cos(rake)-z*sin(rake),.359+y*sin(rake)+z*cos(rake)]

function drivingArm(f,c,x,z,s) {
  // The glove, cuff and forearm share the rake and centre of the wheel.
  // One coordinate runs along the rim, one outwards, and one through it.
  const a=s>0?1.094:-.991
  const grip=(t,r,d,w,h)=>[...rim(t*cos(a)+(.207+r)*sin(a),(.207+r)*cos(a)-t*sin(a),d),w,h]
  const shoulder=[x+s*.143,1.079,z-.074]
  const wrist=grip(0,-.012,-.088)
  const along=(q,w)=>[x+s*.239*(1-q)+q*(wrist[0]-x),.906+(wrist[1]-.906)*q,
    z+.123+(wrist[2]-z-.123)*q,w]
  f.sweep([[...shoulder,.059,.072],[x+s*.195,1.088,z-.042,.076,.079],
    [x+s*.219,1.059,z-.013,.078,.079],[x+s*.235,.964,z+.028,.071,.068],
    [x+s*.239,.915,z+.074,.064,.065],along(0,.065),along(.21,.067),along(.68,.054),along(.959,.045)],
    .067,(a,j)=>tint(c.coat,c.lapel,.46*max(0,cos(a-.61))**4+.13*(j===6)),9)
  const uniform=c.cap&&!c.flat
  f.sweep([along(.932,.043),along(1.052,.039)],.04,uniform?0xa88250:0xbdac98,8)
  f.sweep([along(.83,.051),along(.857,.05)],.05,uniform?gilt:c.lapel,8,false)
  const palm=uniform?0x422428:tint(c.shade,c.skin,.46),pad=uniform?0x986748:c.skin
  f.sweep([grip(0,-.012,-.089,.033,.031),grip(0,.012,-.058,.039,.031),
    grip(0,.024,-.019,.047,.025),grip(0,.023,.006,.045,.018)],
    .04,(a,j)=>tint(palm,pad,.28*max(0,cos(a))**3+.046*j),8,true,[cos(a),-sin(a)*cos(rake),-sin(a)*sin(rake)])
  for(let i=0;i<4;i++) {
    const t=(i-1.5)*.021
    f.sweep([grip(t,.029,-.009,.012),grip(t,.027,.011,.012),
      grip(t,.011,.023,.011),grip(t,-.009,.021,.009),grip(t,-.016,.009,.008)],
      .011,j=>tint(palm,pad,.36*max(0,cos(j))**3),5,false)
  }
  f.sweep([grip(-s*.027,.006,-.053,.014),grip(-s*.04,-.011,-.028,.015),
    grip(-s*.046,-.016,-.008,.012),grip(-s*.048,-.01,.015,.009)],.012,palm,6)
}

// The cab has a deep rear compartment. The open coach carries a small
// second seat between its folded hood and the front passenger seat.
export const fares={
  1:{x:-.109,z:-1.164,leather:0x351c1e},
  2:{x:-.134,z:-.569,leather:0x5d2a21}
}

function eveningGloves(f,v,s,{coat,lapel,glove}) {
  const upper=s<0?3:6,elbow=upper+1,wrist=upper+2
  const sleeve=(q,b,d,w,bone)=>[...v(q*s,b,d),w,w,bone]
  f.sweep([sleeve(.146,1.081,-.022,.062,1),sleeve(.185,1.071,-.019,.069,[1,upper,.58]),
    sleeve(.216,.985,-.008,.062,upper),sleeve(.232,.889,.009,.054,upper),
    sleeve(.233,.874,.012,.05,[upper,elbow,.5]),sleeve(.183,.884,.052,.046,elbow),
    sleeve(.115,.917,.109,.035,elbow),sleeve(.104,.921,.119,.031,elbow)],.057,
    (a,j)=>tint(coat,lapel,.38*max(0,cos(a-.57))**4+.06*(j===4)),8)
  f.at(elbow)
  f.sweep([sleeve(.132,.909,.094,.041),sleeve(.122,.914,.103,.04)],.04,gilt,8,false)
  f.at(wrist)
  const p=(a,h,d,r)=>[...v((.104-a)*s,.921+h,.119+d),r]
  f.sweep([p(-.011,0,0,.029),p(.014,.005,.005,.033),p(.04,.009,.009,.029)],.027,glove,8)
  for(let j=0;j<4;j++){
    const d=.015*(j-1.5),l=.093-.006*(j-1.05)**2
    f.sweep([p(.032,.009+d,.011,.009),p(.059,.012+1.06*d,.008,.008),
      p(l-.01,.012+1.19*d,-.004,.007),p(l,.012+1.22*d,-.016,.005)],.008,glove,5)
  }
  f.sweep([p(.003,.014,.009,.013),p(.028,.033,.007,.012),p(.047,.039,-.009,.009)],.012,glove,5)
  f.at(1)
}

export function occupant(f,type,x=.329,z=-.047,far=false,order=0,head=true) {
  const c=wardrobe[type],{lady}=c
  const dress=lady?suits[order]:c
  const {coat,lapel}=dress
  const y=lady?-.031:0,rear=z<-.82
  const seat=lady?fares[rear?1:2]:null
  if(seat){x=seat.x;z=seat.z}
  if(far) {
    f.loft([[.944,.22,.112,z-.026,x],[1.105+y,.236,.116,z-.033,x],
      [1.17+y,.077,.084,z-.048,x]],coat,7)
    f.loft([[1.154+y,.051,.066,z,x],[1.288+y,.084,.1,z,x],[1.364+y,.084,.104,z,x]],c.shade,8)
    f.loft([[1.348+y,.158,.169,z,x],[1.365+y,.157,.168,z,x],
      [1.371+y,.109,.12,z,x],[1.464+y,.091,.104,z,x]],c.hat,9)
    if(!lady)for(const s of sides)f.sweep([[x+.181*s,1.086,z-.032,.073],
      [x+.22*s,.942,z+.131,.063],[x+.189*s,1.105,.4,.039]],.052,coat,4)
    return
  }
  if(lady){
    const extra=order%2?.016:0
    f.at(1)
    f.loft([[.678,.146,.091,z,x,rear?9:0],[.836,.167,.102,z-.009,x,rear?[9,1,.54]:1],
      [1.005,.182+extra,.108,z-.011,x],[1.073,.195+extra,.1,z-.012,x],
      [1.111,.167+extra,.084,z-.018,x],[1.145,.073,.061,z-.024,x]],
      (a,j)=>tint(coat,lapel,.31*max(0,cos(a-.63))**5+.11*(j===4)),12)
    if(extra)f.loft([[1.108,.085,.075,z-.015,x],[1.15,.086,.081,z-.009,x],
      [1.164,.084,.079,z-.008,x]],linen,14)
  }else f.loft([[.661,.159,.124,z-.045,x],[.893,.189,.137,z-.037,x],
    [1.036+y,.221,.142,z-.041,x],[1.104+y,.233,.126,z-.049,x],
    [1.142+y,.188,.11,z-.052,x],[1.176+y,.078,.084,z-.053,x]],
    (a,j)=>tint(coat,lapel,.25*max(0,cos(a-.46))**5+.059*(j>3)),12)
  const v=(a,b,d)=>[a+x,b+y,d+z]
  if(!lady) {
    const shirt=[[.941,.009,.114],[1.029,.045,.117],[1.101,.081,.105],[1.158,.068,.068]]
    f.grid(2,shirt.length-1,(a,j,i)=>{
      const [h,w,d]=shirt[j]
      return v((i-1)*w,h,d-(i-1)**2*.01)
    },linen,false)
  }
  f.loft([[1.133+y,.094,.082,z-.036,x],[1.182+y,.076,.079,z-.028,x]],lady?lapel:linen,12)
  if(!lady&&!head){
    // A short fabric collar covers the nape as the portrait bends down.
    // The open front lets the chin turn without hitting a rigid shirt ring.
    f.loft([[1.144,.098,.096,z-.041,x],[1.168,.086,.086,z-.035,x],
      [1.196,.079,.083,z-.021,x],[1.201,.071,.075,z-.019,x]],
      (a,j)=>tint(coat,lapel,.21+.44*(j===2)+.18*max(0,cos(a-.31))),
      18,([u,h,d],a,j)=>[u,h-(j>1?.049:.015)*max(0,cos(a))**2,d],false)
  }
  for(const s of sides) {
    const notch=v(s*.116,1.102,.085)
    f.patch([v(s*.077,1.168,.048),v(s*.162,1.11,.052),notch,
      v(s*.043,1.059,.116)],lapel,s<0)
    f.patch([v(s*.043,1.059,.116),notch,v(s*.148,1.084,.076),
      v(s*.066,.989,.114),v(0,.93,.115)],lapel,s<0)
    if(lady) {
      eveningGloves(f,v,s,dress)
      tailoring(f,v,s,dress)
    } else {
      f.patch([v(0,1.136,.089),v(s*.068,1.174,.051),v(s*.084,1.14,.087),
        v(s*.042,1.091,.119)],0xf5e8cc,s>0)
      drivingArm(f,c,x,z,s)
      f.sweep([v(s*.086,.728,-.068),v(s*.096,.748,.139),v(s*.119,.715,.352),
        v(s*.115,.616,.411),v(s*.122,.482,.534)],.086,c.coat,7)
    }
  }
  if(!lady) {
    const tie=c.cap?ink:0x9d2438
    f.patch([v(-.026,1.136,.099),v(.026,1.136,.099),v(.016,1.101,.121),v(-.016,1.101,.121)],tie,true)
    f.patch([v(-.015,1.101,.121),v(.015,1.101,.121),v(.025,.977,.125),v(0,.94,.119),v(-.025,.977,.125)],tie,true)
    for(let i=0;i<3;i++)disc(f,(u,h)=>v(u,h,.104),-.075,1.066-i*.063,.008,.008,gilt,7)
  } else {
    f.at(rear?9:0)
    const floor=rear?.616:.59
    const pad=x-.033
    f.loft([[floor,.266,.098,z,pad],[.634,.282,.111,z+.005,pad],
      [.658,.319,.122,z+.012,pad],[.675,.322,.122,z+.013,pad],
      [.695,.306,.117,z+.014,pad],[.703,.244,.105,z+.014,pad]],
      (a,j)=>j===2?0x9b6346:seat.leather,16)
    if(rear)f.loft([[.657,.294,.021,z-.142,pad],[.983,.291,.034,z-.177,pad,[9,0,.71]],
      [1.082,.256,.03,z-.186,pad,0],[1.094,.233,.024,z-.187,pad,0]],seat.leather,14)
    // Knees turn inwards, clear of the door and the near aisle.
    const drape=tint(coat,ink,.35)
    f.loft([[.682,.196,.104,z+.016,x+.061],[.742,.226,.122,z+.019,x+.075],
      [.797,.203,.099,z+.017,x+.058],[.833,.158,.081,z+.014,x+.023]],
      a=>tint(drape,coat,.14+.23*cos(a*7)),16)
    f.loft([[floor+.016,.061,.089,z+.021,x+.334],[.682,.087,.097,z+.024,x+.31],
      [.769,.127,.11,z+.029,x+.262],[.844,.118,.097,z+.036,x+.24],
      [.856,.073,.081,z+.037,x+.227]],a=>tint(drape,coat,.19+.21*cos(a*8)),14)
    for(const s of sides)f.loft([[rear?.616:.585,.077,.036,z+.056*s+.024,x+.371],
      [floor+.021,.082,.039,z+.056*s+.024,x+.369],[.661,.055,.036,z+.052*s+.024,x+.348]],ink,8)
    f.at(0)
    return
  }
  const collar=f.triangles.length
  if(head)portrait(f,c,x,z+.021,rear)
  return collar
}

export function farePortrait(f,order,x=0,z=0){
  f.at(2)
  portrait(f,faces[order],x,z+.021,true)
  f.at(0)
}

export function pilot(variant=0) {
  const f=new Form()
  occupant(f,variant===3?4:variant)
  // Express the fixed grip in the movable pilot's seat coordinates.
  return f.surface().translate(-.328,-.008,.033)
}

export function hire(f,variant,c,sitters) {
  occupant(sitters,c.post?4:variant)
  const trim=trimFor(c)
  for(const s of sides) {
    const x=s*.329
    f.loft([[.552,.295,.284,.006,x],[.643,.305,.298,-.009,x],[.699,.258,.252,-.011,x]],trim.hide,8)
    f.loft([[.66,.296,.083,-.254,x],[1.046,.28,.084,-.324,x],
      [1.107,.271,.076,-.339,x],[1.153,.218,.062,-.343,x]],trim.hide,10)
    // Keep the lower-cost traffic insert and the parked car's pleats
    // in step in the moments before the door can be opened.
    const count=c.open?7:c.taxi?5:6
    panel(f,count,()=>f.grid(count,2,(a,j,i)=>{
      const u=i/count*2-1
      return [x+u*(j===2?.18:.206),[.711,.88,1.072][j],[-.154,-.186,-.237][j]-.016*u*u]
    },trim.hide,false),count,2)
    f.sweep([[x-.251,1.074,-.29],[x-.208,1.128,-.284],[x+.208,1.128,-.284],
      [x+.251,1.074,-.29]],.006,trim.welt,4,false)
    const end=c.taxi?-1.315:-.845
    f.patch([[s*.646,.531,.67],[s*.653,.514,end],[s*.656,1.011,end],[s*.637,1.013,.67]],trim.edge,s>0)
    f.sweep([[s*.646,.993,.615],[s*.65,.977,end]],.011,trim.alloy,4,false)
  }
  if(!c.post){
    const rear=c.taxi?-1.402:c.open?-.852:-.952
    f.loft([[.68,.61,.11,rear],[1.049,.574,.115,rear-.043],[1.103,.52,.079,rear-.066]],trim.hide,10)
  }
  f.loft([[.719,.635,.121,.683],[1.02,.664,.127,.679],[1.056,.622,.068,.675]],trim.wood,10)
  f.sweep([[-.623,1.002,.622],[0,1.024,.534],[.623,1.002,.622]],.012,trim.alloy,5,false)
  const paint=finishes[variant]
  const spoke=(a,r)=>rim(r*sin(a),r*cos(a),0)
  const circle=Array.from({length:25},(_,i)=>spoke(i*TAU/24,.207))
  f.sweep(circle,.014,paint.rim,5,false,[0,-sin(rake),cos(rake)])
  f.sweep([[.329,.778,.585],rim(0,0,0)],.032,ink,7,false)
  for(const a of [Math.PI,1.296,-1.296]) {
    for(const offset of [-.036,.036])f.sweep([spoke(a,.039),spoke(a+offset,.204)],.005,nickel,4,false)
  }
  const hub=[[.033,.021,ink],[.058,.002,nickel],[.05,-.03,paint.edge],[.039,-.036,paint.boss],[.001,-.042,paint.boss]]
  f.grid(10,4,(a,j)=>rim(hub[j][0]*sin(a),hub[j][0]*cos(a),hub[j][1]),(a,j)=>hub[j][2])
}
