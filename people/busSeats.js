import * as THREE from 'three'
import { Form, cos, sin, max, smooth, tint, TAU } from './form.js'
import { occupant } from './towncar.js'
import { busSeats, seatPose, headMark } from './seating.js'
import { roadPortraits, seatedFace } from './tramPortraits.js'

const sides=[-1,1]
const black=0x100f1a,linen=0xf4dec2,gilt=0xf1b967,leather=0x5e2830,teak=0x7b4330
const uniforms=0x1b3542

function driver(f) {
  // The cab is high above the front axle. Move the driver, hands and
  // entire column together, preserving the two contact points on the rim.
  const begin=f.positions.length
  const wheel=(a,r)=>[.329+r*sin(a),1.016+r*cos(a)*.871,.359+r*cos(a)*.492]
  f.sweep(Array.from({length:29},(_,i)=>wheel(i*TAU/28,.207)),.014,teak,7,false,[0,-.492,.871])
  f.sweep([[.329,.576,.637],wheel(0,0)],.034,black,8)
  for(const a of [1.336,-1.336,Math.PI])f.stroke([wheel(a,.201),wheel(a,0)],.012,gilt,6)
  f.oval(...wheel(0,0),.039,.031,.039,gilt,8,4)
  const p=f.positions
  for(let j=begin;j<p.length;j+=3) {
    p[j]+=.171
    p[j+1]+=.618
    p[j+2]+=1.682
  }
  f.loft([[.823,.152,.139,1.591,.49],[1.11,.157,.143,1.591,.49],[1.149,.282,.298,1.59,.49],
    [1.224,.273,.282,1.59,.49]],leather,10)
  f.loft([[1.179,.235,.085,1.467,.488],[1.681,.251,.068,1.405,.488],
    [1.744,.212,.05,1.405,.488]],leather,10)
}

// The outer 4 cm of the column is rolled into the reader's fingers. Work
// in the page frame, following the pitch and curve of eveningPaper so the
// knuckles wrap over the edge and the thumb stays on the facing page.
function paperGrip(f,at,s,skin) {
  const point=(u,v,d,r,h)=>at([s*(.211-u),.244+v,
    .329+.337*u+.373*v+.011*sin(max(0,u)*Math.PI/.211)+d,r,h])
  const low=tint(skin,0x361721,.39),high=tint(skin,linen,.19)
  const pad=(a,j)=>tint(low,high,.51+.19*cos(a)+.029*j)
  f.sweep([point(-.013,-.015,-.062,.028,.023),point(-.015,-.007,-.04,.034,.02),
    point(-.017,.001,-.009,.037,.018),point(-.011,.002,.008,.034,.011)],
    .02,pad,8,true,[0,1,0])
  for(let j=0;j<4;j++) {
    const v=(1.5-j)*.016,reach=[.051,.056,.049,.036][j]
    f.sweep([point(-.024,v,-.013,.01),point(-.018,v,.008,.01),
      point(-.006,v+.002,.016,.009),point(.013,v+.001,.014,.008),
      point(reach-.009,v-.002,.01,.008),point(reach,v-.003,.007,.005)],
      .009,pad,6)
    if(j===2&&s<0)f.sweep([point(-.008,v+.002,.016),point(-.003,v+.002,.016)],.0101,gilt,7,false)
  }
  f.sweep([point(-.01,.016,-.046,.014),point(.007,.036,-.031,.013),
    point(.028,.046,-.019,.011),point(.037,.047,-.014,.008)],.011,pad,6)
}

// Portraits placed along the two inward-facing benches. A separate yaw
// for the head lets one reader look down, another look along the aisle.
function sitter(f,x,y,z,yaw,turn,coat,hat,kind,skin,hair) {
  const passenger=kind!=='conductor',lady=kind==='cloche'||kind==='scarf'
  const reader=kind==='paper'
  const accent=tint(coat,linen,.16),shade=tint(skin,0x401824,.62)
  const transform=a=>{
    const u=cos(a),v=sin(a)
    return ([b,h,d,r,w])=>[x+b*u+d*v,y+h,z+d*u-b*v,r,w]
  }
  const at=transform(yaw),head=transform(yaw+turn)
  const line=(points,c,n=6)=>f.sweep(points.map(at),.03,c,n)
  const profile=(p,c,n=9)=>f.loft(p,c,n,at)
  const features=([a,b,d,r,w])=>head([a,b-(reader?.235*d:0),d+(reader?.235*(b-.716):0)+.043,r,w])
  const skull=(p,c,n=11)=>f.loft(p,c,n,features)
  const cheek=(p,c)=>f.patch(p.map(features),c)
  const bead=(p,w,h,c)=>f.oval(...features(p).slice(0,3),w,h,w,c,6,3)
  const badge=(p,w,h,c)=>f.oval(...at(p).slice(0,3),w,h,w,c,7,4)

  if(passenger) {
    for(const s of sides) {
      const a=s*.092
      line([[a,.061,.014,.094],[a,.095,.281,.098],[a,.062,.372,.084],
        [a,.016,.403,.072],[a,-.268,.419,.051],[a,-.323,.426,.044]],lady?0x845136:0x27202b,7)
      badge([a,-.339,.481],.066,.046,black)
    }
    if(lady)profile([[.004,.171,.221,.169],[.108,.187,.212,.164],[.18,.141,.119,.037]],coat,10)
  } else {
    for(const s of sides) {
      line([[s*.081,.065,0,.101],[s*.11,-.184,.012,.089],[s*.131,-.564,s*.041,.064]],uniforms,9)
      f.oval(...at([s*.128,-.598,.056+s*.041]).slice(0,3),.135,.05,.073,black,8,4)
    }
  }
  // A rolled shoulder, fitted lapels and a flexible stand collar leave
  // the neck free to turn. Each panel follows the changing chest radius.
  const upperStart=f.positions.length
  const chest=lady?.949:1
  profile([[.006,.174,.121],[.124,.156,.112],[.232,.139,.101],
    [.327,.167*chest,.119],[.381,.178*chest,.128],[.413,.175*chest,.114],
    [.437,.15*chest,.097],[.46,.091,.077],[.472,.063,.062]],
    (a,j)=>tint(coat,accent,(j>2?.32:.14)*max(0,cos(a-.57))),16)
  const width=lady?.046:.051
  profile([[.454,.069,.069,.009],[.495,width,.051,.01],[.551,width,.052,.013],
    [.641,width+.006,.054,.017]],(a,j)=>tint(shade,skin,[.24,.67,.5,.08][j]*max(0,cos(a*.5)**2)),14)
  profile([[.439,.086,.089],[.477,.077,.08],[.491,.067,.072]],
    (a,j)=>lady?tint(coat,accent,j*.34):tint(0xc69981,linen,j*.45),14)

  // These gloves meet in the lap. The conductor's right hand instead
  // closes over his transfer book, the left rests against his cash bag.
  function hand(s,g) {
    const leather=lady?(kind==='scarf'?0xe7cda2:0x5f2732):passenger?skin:0x9a613d
    const shade=tint(leather,0x1e151b,.42)
    const light=(a,j)=>tint(shade,leather,.62+.22*cos(a)+.024*j)
    const p=(u,v,d,r,h)=>at([s*(g[0]-u),g[1]+v,g[2]+d,r,h])
    f.sweep([p(-.011,0,-.006,.022,.026),p(.012,.004,.011,.029,.024),
      p(.038,.006,.02,.032,.016),p(.048,.003,.021,.029,.012)],
      .024,light,9,true,[0,1,0])
    for(let i=0;i<4;i++){
      const v=(1.5-i)*.015,l=[.093,.098,.091,.078][i]
      f.sweep([p(.036,v+.004,.021,.009),p(.058,v+.003,.024,.0086),
        p(l*.83,v,.02,.008),p(l,v-.005,.011,.0055)],.008,light,6)
    }
    f.sweep([p(.002,.018,.002,.011),p(.018,.032,.008,.012),p(.041,.036,.004,.009),
      p(.055,.034,-.002,.007)],.01,light,6)
  }
  for(const s of sides) {
    const mirrored=([a,h,d])=>at([a*s,h,d])
    const panel=(points,c)=>f.patch(points.map(mirrored),c,s<0)
    const dart=(points,w,c)=>f.sweep(points.map(mirrored),w,c,6)
    const facing=tint(coat,accent,lady?.72:.49)
    if(!lady) {
      // Three overlapping sections arch over the breast without cutting
      // through the wool around the knot.
      panel([[0,.492,.085],[.065,.45,.099],[.056,.405,.126],[0,.405,.14]],linen)
      panel([[0,.406,.14],[.056,.406,.131],[.043,.357,.13],[0,.357,.142]],linen)
      panel([[0,.358,.142],[.043,.358,.13],[.009,.278,.116],[0,.278,.12]],linen)
      panel([[.003,.484,.092],[.057,.484,.075],[.069,.476,.089],[.04,.416,.146],[.014,.444,.127]],0xffebd7)
    }
    panel([[.063,.482,.073],[.146,.442,.062],[.09,.411,.123],[.059,.423,.136]],
      tint(facing,accent,.2))
    panel([[.059,.425,.136],[.134,.408,.1],[.09,.345,.127],[.021,.262,.109],
      [.046,.363,.145]],facing)
    dart([[.063,.482,.074],[.059,.425,.137],[.046,.363,.146],[.021,.262,.11]],.0021,accent)
    if(!passenger) {
      for(let i=0;i<3;i++)badge([s*.067,.205+i*.058,.123],.01,.01,gilt)
      dart([[.084,.46,.042],[.165,.432,.041]],.009,gilt)
    }
    const grip=reader?[.224,.229,.266]:!passenger?
      (s<0?[.157,.203,.197]:[.184,.294,.238]):
      [.089,.173+.019*s,.281+.017*s]
    const elbow=lady?.18:.204,high=passenger?.17:.193
    const fore=(t,r)=>[s*(elbow+(grip[0]-elbow)*t),
      high+(grip[1]-high)*t,.09+(grip[2]-.09)*t,r]
    const upper=(a,h,d,r)=>[s*a*chest,h,d,lady?r*.92:r]
    const sleeve=(a,j)=>tint(coat,accent,
      (.14+.245*max(0,cos(a-.67))**3)*([5,9].includes(j)?.43:1))
    line([upper(.133,.408,-.004,.041),upper(.16,.405,0,.056),
      upper(.181,.387,.005,.061),upper(.192,.354,.012,.059),
      upper(.199,.302,.021,.055),upper(.195,.288,.027,.051),
      upper(.201,.281,.028,.056),upper(.205,high+.046,.039,.052),
      [s*elbow,high+.013,.059,.05],fore(0,.049),fore(.13,.051),
      fore(.29,.048),fore(.68,.043),fore(.898,.036)],sleeve,10)
    line([fore(.87,.037),fore(.985,.032)],lady?facing:linen,9)
    line([fore(.761,.043),fore(.798,.043)],!passenger?gilt:facing,9)
    if(reader)paperGrip(f,at,s,skin)
    else hand(s,grip)
  }
  if(!lady){
    const tie=passenger?0x722330:0x122335
    f.patch([[-.012,.454,.126],[.012,.454,.126],[.019,.395,.153],[-.019,.395,.153]].map(at),tie)
    f.patch([[-.019,.395,.153],[.019,.395,.153],[.022,.339,.149],[0,.277,.126],[-.022,.339,.149]].map(at),tie)
    f.patch([[-.02,.483,.101],[.02,.483,.101],[.011,.449,.138],[-.011,.449,.138]].map(at),tint(tie,accent,.23))
    f.sweep([at([-.021,.355,.154]),at([.021,.36,.154])],.0028,gilt,6)
    if(passenger){
      for(let i=0;i<2;i++)badge([.009,.23-.046*i,.112],.008,.008,gilt)
      f.patch([[-.143,.343,.089],[-.131,.365,.106],[-.117,.354,.116],
        [-.106,.363,.12],[-.094,.342,.132]].map(at),linen)
      f.sweep([at([-.145,.341,.093]),at([-.117,.341,.118]),at([-.089,.341,.137])],.005,accent,6)
    }
  }else{
    for(let k=-5;k<=5;k++)badge([.016*k,.39+.0036*k*k,.148-.0029*k*k],.006,.006,linen)
    badge([0,.372,.15],.009,.013,gilt)
  }
  if(!passenger){
    line([[-.14,.447,.069,.016],[-.11,.423,.115,.016],[-.008,.343,.164,.015],
      [.124,.217,.162,.016]],teak,7)
    profile([[.066,.127,.051,.141,.021],[.179,.129,.059,.141,.021],
      [.231,.125,.047,.141,.021]],0x673325,10)
    line([[-.09,.166,.18,.007],[.018,.152,.208,.007],[.139,.166,.18,.007]],teak,6)
    badge([.026,.15,.211],.016,.019,gilt)
    const card=(x,y,d=0)=>at([x,y,.251-.344*(y-.29)+d])
    const strip=(a,b,w,h,c,d)=>f.patch([card(a,b,d),card(a+w,b,d),card(a+w,b+h,d),card(a,b+h,d)],c)
    strip(.104,.28,.083,.126,teak,0)
    strip(.107,.286,.077,.119,linen,.002)
    strip(.11,.381,.071,.017,0x941823,.003)
    for(let i=0;i<5;i++)strip(.113,.339+.008*i,i===3?.04:.061,.002,black,.003)
    for(let i=0;i<4;i++)strip(.113+i*.016,.326,.013,.008,i%2?teak:uniforms,.003)
  }
  // Raise the shoulder seam beneath the fitted GLB collar. The page
  // corners and folded hands below the elbows must remain unchanged.
  const shape=f.positions
  for(let i=upperStart+1;i<shape.length;i+=3) {
    const h=shape[i]-y
    shape[i]+=(lady?.071:.061)*smooth((h-.268)/.193)*(1-smooth((h-.49)/.177))
  }
  const collar=f.triangles.length
  skull([[.602,.031,.036,.055],[.617,.052,.059,.037],[.652,.071,.077,.014],
    [.682,.079,.087,.005],[.702,.082,.092],[.721,.086,.091],[.749,.088,.096],
    [.785,.081,.084],[.823,.058,.071],[.84,.026,.029]],
    (a,j)=>tint(shade,skin,(j===4?.25:.61)+.29*max(0,cos(a-.351))**2),12)
  skull([[.66,.014,.01,.086],[.674,.015,.018,.106],[.706,.009,.012,.089]],
    (a,j)=>j===0?shade:skin,6)
  f.loft([[.628,.05,.054,-.042],[.691,.089,.09,-.024],
    [.745,.097,.105,-.012],[.809,.089,.097,-.002],[.851,.062,.07],[.855,.026,.034]],
    hair,10,([a,b,d],angle,j)=>features([a,b+max(0,cos(angle))**2*[.132,.088,.039,0,0,0][j],d]))
  for(const s of sides) {
    bead([.078*s,.678,-.011],.016,.027,skin)
    cheek([[.011*s,.704,.092],[.03*s,.711,.089],[.059*s,.706,.066],[.041*s,.701,.083]],black)
    cheek([[.013*s,.717,.093],[.036*s,.729,.086],[.062*s,.724,.065],[.032*s,.722,.089]],hair)
    if(lady) {
      bead([s*.086,.648,.003],.012,.013,gilt)
      bead([s*.073,.698,-.059],.044,.068,hair)
    }
    if(reader) {
      const at=(u,v)=>features([s*(.037+u),.701+v,.108-u*.465])
      const lens=Array.from({length:11},(_,i)=>at(.029*cos(i*TAU/10),.023*sin(i*TAU/10)))
      f.sweep(lens,.0023,gilt,4,false)
      f.sweep([at(.029,0),features([s*.085,.691,-.006])],.0025,gilt,4)
    }
  }
  cheek([[-.023,.644,.087],[0,.649,.095],[.023,.644,.087],[0,.64,.095]],lady?0x9b2836:0x4a2027)
  if(kind==='curls'){
    for(let i=0;i<5;i++){
      const b=.75+i*.016
      f.sweep([[-.067,b-.013,.048,.011],[-.012,b,.082,.018],[.031,b+.006,.076,.021],
        [.072,b-.014,.037,.016],[.08,b-.025,-.026,.011]].map(features),
        .012,i===3?0x613925:hair,5)
    }
  } else if(kind==='scarf'){
    skull([[.738,.108,.119],[.783,.109,.124],[.838,.082,.096],[.872,.045,.048]],hat,11)
    line([[-.077,.581,.024,.044],[-.016,.528,.103,.051],[.094,.451,.104,.039],[.128,.247,.101,.024]],hat)
  } else if(kind==='cloche') {
    skull([[.731,.134,.149,.007],[.75,.119,.135],[.818,.103,.116,-.012],
      [.867,.067,.084,-.019],[.885,.023,.04,-.024]],(a,j)=>j===1?black:hat,14)
    bead([-.113,.757,.021],.023,.022,gilt)
    for(let i=0;i<3;i++)
      f.sweep([[-.11,.762,.02,.004],[-.112,.801-.006*i,-.018,.012],
        [-.087,.841-.018*i,-.078-.013*i,.002]].map(features),.009,i===1?0xc33932:gilt,5)
  } else if(kind!=='curls'){
    const cap=!passenger
    const size=cap?.101:.16
    skull([[.752,.091,.106,.014],[.759,size,.173,cap?.048:.017],
      [.766,size,.174,cap?.049:.017],[.776,.103,.113],[.798,.105,.115],
      [.86,cap?.128:.093,.119],[.876,.091,.103],[.887,.048,.059]],
      (a,j)=>j===3?black:hat,14)
    if(cap)bead([0,.826,.112],.018,.017,gilt)
  }
  return collar
}

export function passengers(f) {
  driver(f)
  // Long buttoned bench seats, leather loops and a brass bell cord.
  for(const s of sides){
    const x=s*.768
    f.sweep([[x,1.121,-2.202,.216,.071],[x,1.121,-2.087,.251,.091],
      [x,1.121,.912,.251,.091],[x,1.121,1.047,.226,.069]],.09,a=>cos(a)>.201?black:leather,11)
    f.sweep([[s*.941,1.354,-2.202,.066,.23],[s*.941,1.354,1.067,.066,.23]],
      .08,leather,9)
    f.stroke([[s*.943,1.58,-2.196],[s*.943,1.58,1.079]],.015,teak,5)
    f.stroke([[s*.507,2.357,-2.218],[s*.507,2.357,1.126]],.016,gilt,6)
    for(let i=0;i<5;i++) {
      const z=-2.084+i*.737
      f.stroke([[s*.507,2.348,z],[s*.512,2.207,z-.043],
        [s*.512,2.148,z-.068],[s*.512,2.143,z+.044],[s*.507,2.348,z]],.01,teak,5)
    }
    for(const z of [-2.189,1.055])
      f.stroke([[s*.518,.756,z],[s*.518,2.463,z]],.019,gilt,6)
  }
}

// Keep the original hand positions on the steering wheel and baggage.
// Only the seated figures move, independently of the bench and controls.
export function busCompany(group,lining,scene) {
  const styles=[
    [8,0],
    [1,-.145,0x5d4a44,0x58433a,'paper',0xbf8662,0x8b725c],
    [2,-.811,0xbd492d,0xe8a348,'cloche',0xad6547,0x291617],
    [5,.29,0x872237,0xac3659,'scarf',0xe5a57b,0x673422],
    [4,-.71,0x364669,0x253041,'curls',0xd59468,0x36242a],
    [0,.233,uniforms,uniforms,'conductor',0x99543e,0x24131b]
  ]
  const stock=roadPortraits(scene)
  const riders=busSeats.map(({x,z,eye,turn},id)=>{
    const f=new Form(),[role,...look]=styles[id]
    const collar=id===0?occupant(f,1):sitter(f,x,eye-.716,z,turn,...look)
    const body=new THREE.Mesh(f.surface(),lining)
    if(!id)body.geometry.translate(.171,.618,1.682)
    const hinge=eye-(id===0?.363:.627)
    const pivot=new THREE.Group()
    pivot.position.set(x,hinge,z)
    body.position.copy(pivot.position).negate()
    body.userData.cabinOccupant=true
    pivot.add(body)
    group.add(pivot)
    const u=sin(turn),v=cos(turn)
    const joint=new THREE.Group()
    joint.position.set(0,eye-hinge-.154,0)
    pivot.add(joint)
    let face,paper
    return (c,time)=>{
      const source=stock[role]
      if(id===1&&!paper&&stock.newspaper){
        // Same edition as the late tram. Keep the crease between the two
        // hands and share the curved, printed pages and their material.
        paper=stock.newspaper.clone()
        paper.userData.cabinOccupant=paper.userData.borrowedPortrait=true
        paper.name='Motorbus • Evening Star'
        paper.position.set(-.062,.155,0)
        paper.rotation.set(0,turn,0)
        pivot.add(paper)
      }
      if(!face&&source){
        face=new THREE.Mesh(source.geometry,source.saloon??source.material)
        face.userData.cabinOccupant=face.userData.borrowedPortrait=true
        face.matrixAutoUpdate=false
        face.matrix.copy(source.rest)
        joint.add(face)
        body.geometry.setDrawRange(0,collar)
      }
      const pose=seatPose(c,id),fall=pose?.fall||0,guard=pose?.guard||0
      if(face)seatedFace(face,pose)
      const pitch=(id===1?.165:.025)*(1-fall)+.328*guard+.778*fall
      const glance=(look[0]+.146*sin(time+3.261*id))*(1-fall)
      const bend=guard*.22+(id===0?.46:.84)*fall
      const lean=(pose?.side||1)*(.085*guard+.18*fall)
      pivot.rotation.set(v*bend+u*lean,0,-u*bend+v*lean)
      joint.rotation.set(pitch,turn+glance,.073*lean,'YXZ')
      if(pose&&!pose.down)headMark(pose).set(0,.154,0).applyQuaternion(joint.quaternion)
        .add(joint.position).applyQuaternion(pivot.quaternion).add(pivot.position)
    }
  })
  return (c,time)=>{for(const ride of riders)ride(c,time)}
}
