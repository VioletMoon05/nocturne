import * as THREE from 'three'
import { capture } from './coachParts.js'
import { TAU, abs, clamp, cos, max, mix, sin, tint } from './form.js'
import { disc, lettering, numberPlate, stripe } from './coachTrim.js'
import { carrier } from './coachDeck.js'

export const models = [
  { name:'Velour coupé',body:0x4d1122,wing:0x170e1e,line:0xe4a977,seats:0x3b111e,roof:0x0b101e },
  { name:'Marlowe taxi',body:0xa46627,wing:0x11131e,line:0xffd486,seats:0x351c1e,roof:0x171624,taxi:true },
  { name:'Opal roadster',body:0x162e50,wing:0x30466a,line:0xf7d7a8,seats:0x5d2a21,roof:0x101425,open:true },
  { name:'Royal Post',body:0x821327,wing:0x18131e,line:0xf1b764,seats:0x371a1d,roof:0xb88b59,post:true }
]
export const hubs=[-1.532,1.531]
export const wheelRadius=.413
const black=0x060811, rubber=0x0c0c13, steel=0x344368, white=0xc8b7a0
const chrome=0x8899b7, silver=0x53637c, gold=0xb48050
const nickel=0xadb4bc
const sides=[-1,1]
const pow=(x,n)=>Math.sign(x)*abs(x)**n
const sweepEdge=(profile,n)=>new THREE.CatmullRomCurve3(profile.map(v=>new THREE.Vector3(...v))).getPoints(n).map(p=>p.toArray())

// Transverse hull sections perpendicular to the car's local +Z axis.
// A superellipse gives the pressed panels a smooth but fairly firm shoulder.
function shell(f,rows,color,n=20,ex=.64,ey=.64) {
  f.grid(n,rows.length-1,(a,j)=>{
    const [z,w,b,t,x=0]=rows[j]
    return [x-pow(sin(a),ex)*w,mix(b,t,.5+.5*pow(cos(a),ey)),z]
  },color,true,true)
}

export function wheel(f,x=0,y=0,z=0,side=1,detail=true) {
  const n=detail?28:12
  const sections=[[-.116,.024],[-.12,.336],[-.065,.412],[.064,.413],[.107,.389],
    [.126,.342],[.128,.333],[.131,.266],[.13,.255],[.126,.232],[.139,.222],
    [.139,.211],[.098,.194],[.096,.109],[.099,.033]]
  const reduced=[[-.08,.38],[.08,.41],[.121,.335],[.13,.255],[.115,.211],[.117,.003]]
  const rows=detail?sections:reduced
  f.grid(n,rows.length-1,(a,j)=>{
    const [dx,r]=rows[j]
    return [x+side*dx,y+r*cos(a),z+side*r*sin(a)]
  },(a,j)=>{
    if(!detail)return j===2||j===3?white:j>3?steel:black
    return j===6||j===7?white:j===10?chrome:j===11?silver:j>11?0x121522:rubber
  })
  if(!detail) return
  const place=d=>(u,v)=>[x+d*side,y+v,z-side*u]
  // Pressed hub, lip and enamel centre share a lathe. The radial spokes
  // use flat polished strips instead of round wire hidden inside the tyre.
  const hub=[[.098,.103],[.143,.123],[.165,.114],[.19,.064],[.193,.054],[.196,.002]]
  f.grid(16,hub.length-1,(a,j)=>place(hub[j][0])(hub[j][1]*cos(a),hub[j][1]*sin(a)),
    (a,j)=>j===0?silver:j>3?black:chrome)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    const spoke=(r,t)=>[r*sin(a+t),r*cos(a+t)]
    stripe(f,place(.117),[spoke(.092,-.055),spoke(.207,.092)],.011,silver)
    stripe(f,place(.114),[spoke(.097,.059),spoke(.202,-.26)],.008,steel)
    if(i%2===0)disc(f,place(.123),...spoke(.148,.012),.013,.013,chrome,6)
  }
  stripe(f,place(.198),[[-.045,.016],[0,-.009],[.045,.016]],.009,gold)
  disc(f,place(.2),0,.006,.013,.013,chrome,6)
}

// Side sections between the wheel housings. A flat central field takes
// the enamel, with a turned lip at the top and a rolled sill underneath.
const coachSide=[
  [-1.518,.676,1.054],[-1.183,.733,1.054],[-.918,.768,1.049],[-.427,.794,1.048],
  [.172,.803,1.052],[.548,.783,1.063],[.707,.738,1.078],[.824,.653,1.087]
]
export function atSide(z) {
  let i=1
  while(i<coachSide.length-1 && z>coachSide[i][0])i++
  const [a,x,y]=coachSide[i-1],[b,u,v]=coachSide[i]
  const t=clamp((z-a)/(b-a))
  return [mix(x,u,t),mix(y,v,t)]
}

// Each barrel and its pressed escutcheon sit on the moving skin, clear
// of the checker band. Keep the original grip centre and projection.
function doorPull(f,c,point,z) {
  const cap=(t,y,d,r,h,col)=>disc(f,(u,v)=>point(t+u,y+v,d),0,0,r,h,col,10)
  const edge=c.open?nickel:gold
  cap(z-.076,.833,.007,.033,.046,black)
  cap(z-.076,.833,.009,.028,.042,silver)
  cap(z-.076,.833,.012,.023,.038,edge)
  cap(z-.076,.815,.014,.012,.012,black)
  cap(z-.076,.815,.016,.008,.008,nickel)
  stripe(f,(u,v)=>point(z-.076+u,.815+v,.017),[[0,-.005],[0,.004]],.004,black)
  cap(z+.084,.853,.007,.023,.018,silver)
  f.sweep([[-.081,.848,.012,.017],[-.073,.856,.036,.017],[-.06,.858,.046,.014],
    [.062,.859,.046,.012],[.077,.859,.039,.012],[.086,.856,.007,.013]].map(([u,v,d,r])=>
      [...point(z+u,v,d),r]),.014,(a,j)=>j===1||j===4?nickel:chrome,6)
  stripe(f,(u,v)=>point(z+u,.856+v,.06),[[-.056,0],[.062,.001]],.004,steel)
}

function wingMirror(f,s,close) {
  f.sweep([[s*.708,1.026,.631,.02],[s*.745,1.04,.623,.013],[s*.833,1.076,.598,.01],
    [s*.873,1.146,.574,.012]],.011,silver,6)
  // Nickel rolled over a narrow gasket, with a shallow convex back.
  // The live cockpit reflector has the same aperture at z = .547.
  const rim=[[.599,.001,steel],[.596,.43,silver],[.586,.81,chrome],[.572,1,chrome],
    [.56,1,nickel],[.556,.938,steel],[.556,.893,0x314965],[.552,.001,0x263750]]
  f.grid(close?14:10,rim.length-1,(a,j)=>[s*.874+.067*rim[j][1]*cos(a),1.164+.055*rim[j][1]*sin(a),rim[j][0]],
    (a,j)=>rim[j][2])
}

function doors(f,c,s,detail,panel,parts,street) {
  const first=f.points.length/3
  const section=panel?[[.352,-.092],[.356,-.042],[.403,-.014],[.517,-.001],[.603,0],[.683,0],[.753,0],[.851,0],[.935,0],
    [.963,-.008],[.987,-.027],[1,-.052],[.997,-.09],[.963,-.111],[.374,-.106]]:
    detail?[[.352,-.092],[.356,-.042],[.403,-.014],[.517,-.001],[.935,0],
    [.963,-.008],[.987,-.027],[1,-.052],[.997,-.09],[.963,-.111],[.374,-.106]]:
    [[.351,-.087],[.395,-.013],[.941,0],[1,-.051],[.978,-.094]]
  const wall=panel?[-1.518,-1.183,-.918,-.72,-.577,-.427,-.24,-.082,.039,.172,.33,.438,.548,.707,.824].map(z=>[z,...atSide(z)]):coachSide
  f.grid(section.length,wall.length-1,(a,j,i)=>{
    const [z,x,h]=wall[j],[y,k]=section[s===1?i:section.length-1-i]
    return [s*(x+k),y<.93?y:y+h-1,z]
  },(a,j,i,p)=>tint(c.body,c.wing,p[1]<.421?.43:p[1]<.72?.16:0),true,true)
  if(panel) {
    // The two end samples form the flat inner return below the sill.
    // The moving door replaces this span with a fitted inner frame.
    const last=f.points.length/3,n=section.length
    panel.backing=i=>i>=first&&i<last&&(s>0?(i-first)%n>=n-2:(i-first)%n<2)
  }
  const point=(z,y,d=.005)=>[s*(atSide(z)[0]+d),y,z]
  const belt=coachSide.map(([z,x,h])=>[s*(x-.006),h-.042,z])
  if(detail) {
    f.stroke(belt,.012,c.line,5)
    f.stroke(coachSide.slice(1).map(([z,x,h])=>[s*(x+.003),h-.069,z]),.005,c.wing,4)
    f.stroke(coachSide.slice(1,7).map(([z])=>point(z,.472)),.008,c.line,4)
    const seam=(points,color=black,r=.006)=>f.sweep(points.map(([z,y])=>point(z,y)),r,color,4,false)
    seam([[.544,.991],[.54,.674],[.506,.533],[.458,.483],[.172,.48],
      [-.427,.48],[-.607,.487],[-.737,.559],[-.872,.744],[-.889,.982]])
    if(c.taxi)seam([[-.442,.992],[-.449,.742],[-.431,.481]])
    const handle=z=>doorPull(f,c,point,z)
    if(c.taxi) {handle(-.619);handle(-.268)}
    else handle(c.post?-.282:-.61)
    const mirror=capture(f,parts,'mirror',s)
    wingMirror(f,s,!!panel)
    mirror()
    // A swept, double hairline follows the lower return of the pressed
    // panel. Thin the second line out before the curve of the wings.
    const inlay=(u,v)=>point(u,v,.007)
    const shade=tint(c.line,c.body,.306)
    stripe(f,inlay,[[-.732,.615],[-.65,.538],[-.574,.514],[-.427,.509],[.172,.509],[.426,.518],[.48,.568]],.006,shade)
    stripe(f,inlay,[[-.6,.533],[-.427,.528],[.172,.528],[.392,.536]],.0038,shade)
    if(!c.taxi) {
      // A long teardrop of contrasting enamel under the waist.
      const spear=[[-.838,.963],[-.427,.967],[.172,.971],[.482,.974],[.218,.955],[-.427,.959],[-.838,.963]]
      stripe(f,inlay,spear,.005,c.line)
    }
  } else {
    for(let i=1;i<belt.length;i++){
      const a=belt[i-1],b=belt[i]
      f.patch([a,b,[b[0],b[1]+.016,b[2]],[a[0],a[1]+.016,a[2]]],gold,s>0)
    }
    f.patch([[s*.73,1.036,.646],[s*.882,1.159,.574],[s*.857,1.164,.577]],silver,s<0)
    disc(f,(u,v)=>[u,v,.577],s*.874,1.163,.067,.054,chrome,7)
  }
  if(!c.taxi)return
  // A continuous chess band follows both doors and ends at the cowl.
  const start=-1.168,end=.588,n=30
  for(let i=0;i<n;i++) {
    const a=mix(start,end,i/n),b=mix(start,end,(i+1)/n)
    const paint=(h,y,col)=>f.patch([point(a,h),point(b,h),point(b,y),point(a,y)],col,s>0)
    paint(.88,.927,i%2?black:0xeeb763)
    paint(.927,.974,i%2?0xeeb763:black)
  }
  if(!detail&&!street)return
  const badge=d=>(u,v)=>point(.076-s*u,.69+v,d)
  if(detail) {
    disc(f,badge(.005),0,0,.141,.141,0x331827,24)
    disc(f,badge(.008),0,0,.13,.13,0xd39a51,24)
    const key=(u,v)=>badge(.015)(u,v)
    for(const direction of sides){
      stripe(f,key,[[.145*direction,.043],[.249*direction,.043]],.006,0xeebe79)
      stripe(f,key,[[.148*direction,.014],[.196*direction,.014]],.005,0xefd093)
      disc(f,key,.094*direction,-.019,.006,.006,0xe9ad59,6)
    }
  }
  const r=detail?.12:.136
  disc(f,badge(.01),0,0,r,r,0x281b25,detail?24:12)
  for(const sign of sides)for(let j=0;j<(detail?3:1);j++) {
    const r=.12+.03*j
    stripe(f,badge(.006),[[r*sign,.061-.03*j],[(.262-j*.041)*sign,.061-.03*j]],.012,0x472431)
  }
  lettering(f,badge(.013),'M',0,0,.133,.143,.019,0xffd679)
  if(detail) {
    const ink=badge(.016)
    for(const d of sides) {
      stripe(f,ink,[[d*.049,-.072],[d*.085,-.072]],.009,0xffd679)
      stripe(f,ink,[[d*.05,.069],[d*.079,.069]],.009,0xffd679)
    }
    stripe(f,ink,[[-.018,-.061],[0,-.041],[.018,-.061],[0,-.081],[-.018,-.061]],.006,0xe1a469)
  }
}

function bonnetFlutes(f,c,s) {
  // Raised side covers and lapped vent blades. The lower edge tucks behind
  // the arc of the wing while the top seams run to the radiator shoulders.
  const line=[[.802,.664,1.031],[.949,.611,1.035],[1.14,.564,1.02],
    [1.722,.493,.988],[2.114,.412,.945],[2.267,.339,.916]]
  const lip=(i,j)=>{
    const [z,x,h]=line[j]
    return [s*(x-[.03,0,.011,.039,.096][i]),[.424,.571,.872,h,h+.028][i],z]
  }
  f.grid(4,line.length-1,(a,j,i)=>lip(s===1?4-i:i,j),(a,j,i,p)=>
    tint(c.body,c.wing,p[1]<.85?.27:.027),false)
  f.stroke(line.map((v,j)=>lip(3,j)),.008,c.line,5)
  for(let i=0;i<11;i++) {
    const z=.992+i*.062
    const pt=(dz,y,d=0)=>{
      const t=z+dz
      const x=t<1.14?.611-(t-.949)*.246:.564-(t-1.14)*.122
      const h=1.02-(t-1.14)*.055
      return [s*(x-.011-clamp((y-.872)/(h-.872))*.028+d),y,t]
    }
    const ys=[.804,.872,.992-(z-1)*.056]
    f.grid(1,2,(a,j,k)=>pt(.01*j+.031*k,ys[j],.009),0x120f1a,false)
    f.grid(1,2,(a,j,k)=>pt(.01*j-.009*k,ys[j],.009+.006*k),c.line,false)
  }
  f.stroke([[s*.665,.654,.828],[s*.639,.878,.834],[s*.581,1.029,.83]],.008,c.wing,5)
}

function torpedo(f,c,detail,panels,street) {
  const hull=[
    [-2.416,.393,.46,.667],[-2.354,.577,.391,.78],[-2.137,.672,.312,.887],
    [-1.677,.698,.287,.997],[c.taxi?-1.459:-1.155,.739,.265,1.034],
    [c.taxi?-1.334:-1.02,.75,.266,.621],
    [-.589,.775,.271,.584],[.214,.778,.27,.584],[.71,.733,.272,.584],[.727,.732,.282,.652],
    [.844,.662,.297,1.114],[1.111,.562,.339,1.112],[1.794,.472,.372,1.076],
    [2.17,.392,.419,1.033],[2.241,.337,.485,1.017]
  ]
  if(panels) {
    // Intermediate rings fold back on themselves under a frontal load.
    const rings=[1.307,1.47,1.595,1.694,1.86,1.963,2.068]
    for(const z of rings) {
      const i=hull.findIndex(a=>a[0]>z),a=hull[i-1],b=hull[i]
      hull.splice(i,0,a.map((x,k)=>mix(x,b[k],(z-a[0])/(b[0]-a[0]))))
    }
  }
  const skin=capture(f,panels?.parts,'hull')
  shell(f,hull,(a,j)=>tint(c.body,black,.57*(1-max(0,cos(a)))**2),detail?20:street?14:10)
  skin()
  if(detail&&c.open)carrier(f,hull,!!panels)
  for(const s of sides) {
    const start=f.triangles.length
    doors(f,c,s,detail,panels?.[s],panels?.parts,street)
    if(panels)panels[s].skin=[start,f.triangles.length]
    if(detail)bonnetFlutes(f,c,s)
    else if(street){
      f.stroke([[s*.659,1.022,.81],[s*.542,1.013,1.147],[s*.41,.941,2.147]],.009,c.line,4)
      for(let i=0;i<7;i++){
        const z=.979+i*.087
        const edge=(u,y)=>[s*(.602-.122*(z+u-.972)-.091*(y-.804)),y,z+u]
        f.patch([edge(0,.811),edge(.018,.811),edge(.035,.987),edge(.017,.987)],black)
      }
      const u=c.taxi||c.post?-.26:-.612
      f.stroke([[s*(atSide(u)[0]+.02),.858,u-.076],[s*(atSide(u)[0]+.02),.858,u+.076]],.014,chrome,4)
    }
  }
  // The sweeping wings dip to running boards between the two wheel arches.
  const curve=[
    [-2.362,.496,.169],[-2.184,.712,.196],[-1.809,.904,.212],[-1.493,.949,.221],
    [-1.17,.899,.211],[-.884,.684,.187],[-.658,.428,.17],[-.352,.35,.143],
    [.248,.35,.148],[.62,.473,.166],[.908,.73,.189],[1.181,.916,.211],
    [1.54,.994,.222],[1.87,.934,.219],[2.157,.773,.19],[2.327,.487,.153]
  ]
  const arc=detail?sweepEdge(curve,32):street?sweepEdge(curve,22):curve
  for(const s of sides) {
    const wing=capture(f,panels?.parts,'wing',s)
    const n=detail?(panels?12:10):street?8:6
    const stretch=n===10?1/sin(TAU/5)**.81:n===6?1.11:1
    f.grid(n,arc.length-1,(a,j)=>{
      const [z,Y,r]=arc[j]
      // Keep the outer bead in contact even on the simpler traffic mesh.
      const x=.806-pow(sin(a),.81)*r*s*stretch
      return [s*x,Y-.078+.078*pow(cos(a),.89),z]
    },(a,j)=>tint(c.wing,c.body,.25*max(0,cos(a-.4))**2),true,detail)
    const lip=arc.map(([z,Y,r])=>[z,Y-.068,r])
    f.grid(1,lip.length-1,(a,j,i)=>[s*(.806+lip[j][2]+.001),lip[j][1]+(i-.5)*.014*s,lip[j][0]],c.line,false)
    if(detail&&panels){
      // The second lip curls beneath the outer highlight, leaving a
      // dark edge between the painted wing and the tyre.
      f.grid(1,lip.length-1,(a,j,i)=>[s*(.806+lip[j][2]+.001),lip[j][1]-.022+(i-.5)*.007*s,lip[j][0]],
        tint(c.wing,c.line,.356),false)
    }
    wing()
    if(!detail)continue
    for(let i=0;i<3;i++) {
      const x=s*(.822+i*.041),drop=.006*i*i
      f.sweep([[x,.379-drop,-.502],[x,.35-drop,-.273],[x,.35-drop,.238],[x,.384-drop,.429]],.007,silver,4,false)
    }
    for(const z of [-.257,.224])for(const u of [.822,.904])
      disc(f,(x,v)=>[x,u>.883?.333:.358,v],s*u,z,.009,.009,nickel,6)
    f.oval(s*.807,.981,1.489,.021,.028,.13,c.line,7,4)
  }
}

// Radiator surround, louvres and headlamps use stepped sections. The
// polished edge and the recess are opaque so the road never shows through.
function radiator(f,c,detail,parts,street) {
  const grille=capture(f,parts,'grille')
  const face=[[-.27,.423],[-.289,.789],[-.275,.916],[-.237,.981],[-.134,1.023],[-.051,1.042],
    [.051,1.042],[.134,1.023],[.237,.981],[.275,.916],[.289,.789],[.27,.423],
    [.203,.354],[0,.319],[-.203,.354]]
  const front=(x,y)=>2.364-abs(x)*.138-(y-.44)*.058
  const edge=(i,r,d)=>{
    const [x,y]=face[i]
    // Only the flanks flare into the bonnet. Keep the crown below the
    // driver's lower sight line as the top rolls into the mascot's plinth.
    const rise=r>1?1+(r-1)*.177:r
    return [x*r,.689+(y-.689)*rise,front(x,y)+d]
  }
  const surround=detail?[[1.24,-.154],[1.085,-.029],[1.046,.003],[1,.009],[.951,.002],[.946,-.019]]:[[1.15,-.101],[1.061,0],[.944,.003]]
  f.grid(face.length,surround.length-1,(a,j,i)=>edge(i,...surround[j]),
    (a,j)=>!j?c.body:j===1&&detail?silver:j===3?0xc9cfce:chrome)
  // Follow the shallow central V behind the blades instead of spanning
  // it with a single diagonal which can cut back through the bonnet.
  const centre=[0,.685,front(0,.685)-.019]
  for(let i=0;i<face.length;i++)
    f.patch([centre,edge((i+1)%face.length,.958,-.019),edge(i,.958,-.019)],black)
  const n=detail?11:6
  for(let i=-n;i<=n;i++) {
    const x=i*.244/n,y=.351+.048*(i/n)**2,t=1.017-.094*(i/n)**2
    const w=i?(detail?.0046:.008):.012
    const z=front(x,y)-.007,end=front(x,t)-.007
    f.patch([[x-w,y,z],[x+w,y,z],[x+w,t,end],[x-w,t,end]],i?silver:chrome)
    if(detail)f.patch([[x-w,y,z],[x,y,z+.006],[x,t,end+.006],[x-w,t,end]],i?chrome:c.line)
  }
  grille()
  if(street){
    f.stroke([[0,1.124,.86],[0,1.118,1.123],[0,1.086,1.767],[0,1.046,2.27]],.01,chrome,4)
    f.patch([[-.042,1.154,1.986],[0,1.064,2.169],[.042,1.154,1.986]],c.line)
  }
  if(!detail)return
  const crest=(x,y)=>[x,y,front(x,y)+.017]
  disc(f,crest,0,.931,.034,.052,gold,14)
  disc(f,(x,y)=>[x,y,front(x,y)+.024],0,.931,.025,.042,c.body,14)
  stripe(f,(x,y)=>[x,y,front(x,y)+.028],[[-.017,.946],[0,.921],[.017,.946]],.006,c.line)
  const spine=[[0,1.079,.767],[0,1.126,.856],[0,1.122,1.125],[0,1.087,1.76],[0,1.045,2.282]]
  if(parts)spine.splice(3,1,[0,1.109,1.37],[0,1.103,1.491],[0,1.099,1.595],[0,1.093,1.698],[0,1.085,1.794],[0,1.079,1.873],[0,1.067,2.012],[0,1.054,2.155])
  f.stroke(spine,.011,chrome,6)
  const bird=capture(f,parts,'bird')
  f.oval(0,1.06,2.132,.033,.031,.114,chrome,9,4)
  f.stroke([[0,1.061,2.102,.02],[0,1.114,2.146,.013],[0,1.135,2.185,.009],[0,1.132,2.219,.004]],.01,c.line,6)
  for(const s of sides) {
    f.patch([[0,1.08,2.116],[s*.041,1.169,1.983],[s*.032,1.141,2.094],[0,1.116,2.154]],c.line,s<0)
    f.stroke([[s*.014,1.103,2.134],[s*.036,1.128,2.065],[s*.051,1.143,1.97]],.003,chrome,4)
  }
  bird()
}

function lamps(f,c,s,detail,parts,street) {
  const x=s*.563
  const head=detail?[[1.768,.022,c.wing],[1.95,.097,c.wing],[2.113,.132,c.wing],
    [2.15,.134,c.wing],[2.16,.136,chrome],[2.198,.136,chrome],[2.216,.127,0xe1d8bd],
    [2.218,.116,c.line],[2.221,.111,0xffc678],[2.238,.068,0xffe6b3],[2.243,.001,0xfff4da]]:
    [[1.799,.044,c.wing],[2.145,.129,silver],[2.21,.131,chrome],[2.221,.113,0xffd493],[2.24,.001,0xffdd99]]
  function lens(rows,x,y,n,sign=1,h=1) {
    f.grid(n,rows.length-1,(a,j)=>[x+rows[j][1]*sin(a)*sign,y+rows[j][1]*cos(a)*h,rows[j][0]],(a,j)=>rows[j][2])
  }
  const lamp=capture(f,parts,'head',s)
  lens(head,x,.849,detail?18:street?14:8)
  lamp()
  if(detail) {
    f.stroke([[s*.301,.783,2.014],[x,.756,2.014],[s*.743,.716,2.012]],.018,silver,6)
    f.stroke([[s*.339,.434,2.159],[s*.368,.517,2.222]],.014,steel,5)
    lens([[2.15,.021,steel],[2.222,.062,silver],[2.277,.065,chrome],[2.289,.052,0xff972e],[2.301,.003,0xffca64]],
      s*.369,.531,10)
  } else disc(f,(a,b)=>[a,b,2.292],s*.369,.531,.052,.053,0xffb047)
  const tail=detail?[[-2.189,.044,c.wing],[-2.262,.097,silver],[-2.316,.094,chrome],[-2.337,.081,chrome],
    [-2.342,.074,0x961324],[-2.361,.056,0xd61127],[-2.368,.002,0xff4729]]:
    [[-2.201,.053,c.wing],[-2.318,.094,chrome],[-2.347,.073,0xc9121f],[-2.365,.002,0xf5231f]]
  const back=capture(f,parts,'tail',s)
  lens(tail,s*.709,.638,detail?12:8,-1,.592)
  back()
}

function bumper(f,c,s,detail,parts,street) {
  const bar=capture(f,parts,'bar',s)
  const end=s>0?2.461:-2.512
  const path=[[-.937,.409,.179],[-.893,.372,.091],[-.584,.336,.032],[-.256,.338,0],
    [.256,.338,0],[.584,.336,.032],[.893,.372,.091],[.937,.409,.179]]
  const section=detail||street?[[-.031,-.018],[-.041,.009],[-.029,.026],[.021,.026],[.04,.007],[.033,-.021]]:
    [[-.038,-.019],[-.035,.018],[.038,.016],[.039,-.019]]
  f.grid(section.length,path.length-1,(a,j,i)=>{
    const [x,y,d]=path[j], [dy,dz]=section[s>0?i:section.length-i-1]
    return [x,y+dy,end+s*(dz-d)]
  },(a,j,i)=>i===0?silver:chrome,true,true)
  const rail=bar()
  if(street) {
    for(const sign of sides) {
      const x=sign*.532
      f.sweep([[x,.243,end,.019],[x,.34,end+s*.019,.036],[x,.468,end,.021]],.032,silver,5)
    }
    numberPlate(f,s,c)
    return
  }
  if(!detail) {
    const h=s>0?.259:.489
    f.patch([[-.197,h-.074,end+s*.026],[.197,h-.074,end+s*.026],
      [.197,h+.074,end+s*.026],[-.197,h+.074,end+s*.026]],black,s<0)
    for(const sign of sides) {
      const x=sign*.532
      f.patch([[x-.023,.236,end+s*.017],[x+.026,.236,end+s*.017],
        [x+.021,.483,end+s*.018],[x-.022,.483,end+s*.018]],silver,s<0)
      f.patch([[x,.325,end],[x,.366,end],[x,.462,end-s*.434],[x,.411,end-s*.434]],black)
    }
    return
  }
  for(const sign of sides) {
    const x=sign*.532
    const guard=capture(f,parts,'guard',sign*(s>0?1:2))
    f.sweep([[x,.236,end-s*.015,.022],[x,.341,end+s*.008,.037],[x,.478,end-s*.019,.02]],.033,silver,7)
    f.stroke([[x,.281,end+s*.015],[x,.344,end+s*.037],[x,.448,end+s*.006]],.011,chrome,5)
    guard()
    const anchor=f.points.length/3,x0=sign*.398
    f.stroke([[x0,.342,end],[sign*.399,.341,end-s*.22],[sign*.402,.437,end-s*.43]],.026,black,5)
    if(rail) {
      // Retain the location of this stay's weld on the bumper ribbon.
      const j=path.findIndex(p=>p[0]>x0)-1,width=section.length
      const weight=(x0-path[j][0])/(path[j+1][0]-path[j][0])
      rail.welds??=[]
      rail.welds.push({anchor,size:5,from:rail.first+j*width,width,weight})
    }
    f.stroke([[sign*.134,.344,end],[sign*.134,s>0?.275:.496,end]],.011,black,4)
  }
  const plate=capture(f,parts,'plate',s)
  numberPlate(f,s,c)
  plate()
}

export function exterior(f,c,detail,panels,street=false) {
  torpedo(f,c,detail,panels,street)
  radiator(f,c,detail,panels?.parts,street)
  for(const s of sides) {
    lamps(f,c,s,detail,panels?.parts,street)
    bumper(f,c,s,detail,panels?.parts,street)
  }
}
