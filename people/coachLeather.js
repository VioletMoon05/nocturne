import { cos, sin, mix, tint } from './form.js'
import { stripe, disc } from './coachTrim.js'
import { bright, cloth, hide, panel, trimFor, veneer } from './coachFinish.js'

const black=0x0d0d18, lining=0x281620, ivory=0xe8c589
const signs=[-1,1]
const turn=v=>Math.sign(v)*Math.abs(v)**.62
const soft=(p,a,j,rows)=>{
  const [y,w,d,z,x=0]=rows[j]
  return [x+w*turn(sin(a)),y,z+d*turn(cos(a))]
}
function cushion(f,rows,colors,n=16) {
  panel(f,hide,()=>f.loft(rows,(a,j)=>colors[j],n,(p,a,j)=>soft(p,a,j,rows)))
}

// Each row follows the compressed face of the cushion. Leave a real
// crease between the rolls and let them flatten underneath the binding.
// The driver, rear fare and steering wheel keep the same seat coordinates.
function insert(f,trim,at,rows,count,crown=.008) {
  const recess=tint(trim.edge,black,.29),centre=tint(trim.hide,trim.welt,.051)
  const cols=count*3,last=rows.length-1
  function spot(i,j,relief) {
    const [t,w,d,press]=rows[j]
    const u=2*i/cols-1
    return at(w*u,t,d+press*relief-crown*u*u)
  }
  panel(f,count,()=>f.grid(cols,last,(a,j,i)=>spot(i,j,i%3===0?0:1),
    (a,j,i)=>!j||j===last?trim.edge:i%3===0?recess:i%3===1?trim.hide:centre,false),
    cols,last)
  const side=(i,start,end)=>rows.slice(start,end).map((_,j)=>spot(i,j+start,.27))
  const rim=[...side(0,0,last+1),spot(cols/2,last,.27),...side(cols,0,last+1).reverse(),
    spot(cols/2,0,.27),spot(0,0,.27)]
  const cord=tint(trim.hide,trim.welt,.446)
  panel(f,hide,()=>f.sweep(rim,.0038,cord,4,false))
}

function front(f,c,x) {
  const trim=trimFor(c),{edge,welt}=trim,grain=trim.hide
  const shadow=tint(black,edge,.47),high=tint(edge,grain,.68)
  // A low rail tucks under the rounded front of each base. The broad
  // sides wrap over the piping in one section, without an extra draw.
  // Low seat pan, with the centre held just clear of the carpet.
  // The rolled edge compresses into the pad below a seated thigh.
  const base=[[.496,.268,.267,-.003,x],[.514,.29,.311,-.004,x],
    [.538,.311,.322,-.008,x],[.553,.31,.324,-.011,x],[.566,.303,.32,-.015,x],
    [.569,.303,.32,-.015,x],[.585,.293,.309,-.016,x],[.599,.255,.277,-.022,x],
    [.597,.168,.241,-.024,x]]
  cushion(f,base,[shadow,shadow,edge,high,edge,tint(grain,welt,.336),grain,high,edge])
  const channels=c.open?7:c.taxi?5:6
  insert(f,trim,(a,t,d)=>[x+a,d,-t],[
    [-.257,.158,.601,.003],[-.239,.184,.601,.005],[-.177,.195,.601,.006],
    [.086,.202,.601,.005],[.145,.198,.601,.005],[.173,.183,.601,.002]
  ],channels,.002)
  const backStart=f.positions.length
  // Rake is taken at the same three stations as the driver's spine.
  const back=[[.564,.271,.083,-.244,x],[.695,.296,.087,-.257,x],
    [.876,.302,.089,-.285,x],[1.053,.29,.084,-.326,x],
    [1.107,.274,.079,-.339,x],[1.136,.254,.071,-.342,x],
    [1.151,.212,.055,-.343,x],[1.153,.17,.031,-.342,x]]
  cushion(f,back,[shadow,edge,high,high,grain,grain,high,edge])
  insert(f,trim,(a,t,d)=>[x+a,t,d],[
    [.708,.197,-.158,.002],[.739,.211,-.161,.009],[.875,.207,-.187,.012],
    [1.024,.199,-.227,.011],[1.057,.191,-.236,.008],[1.075,.172,-.242,.002]
  ],channels)
  // The same cord turns over the outside shoulder and along the back,
  // where it catches light in a chase view of the open car.
  const cord=(rear,color)=>{
    // Follow actual edges of the rolled shell. Interpolating the whole
    // superellipse would bury a thread in the turn below the shoulder.
    const face=(i,j)=>soft(null,(i+(rear?8:0))*Math.PI/8,j,back)
    const left=[1,2,3,4].map(j=>face(-3,j))
    const right=[4,3,2,1].map(j=>face(3,j))
    const arc=[-3,-2,-1,0,1,2,3].map(i=>face(i,5))
    panel(f,hide,()=>f.sweep([...left,...arc,...right],rear?.004:.0054,color,5,false))
  }
  cord(false,welt)
  cord(true,tint(grain,welt,.49))
  if(!c.post){
    // The back of each squab carries a shallow envelope pocket. Its
    // edges follow the vertices of the original rake, including the
    // pressed corners, so a rear passenger keeps the same leg room.
    const flap=(i,j,d)=>{
      const a=(i+6)*Math.PI/8
      const p=soft(null,a,Math.min(j+1,2),back)
      const q=soft(null,a,Math.min(j+2,3),back)
      const t=j===0?.14:j===1?0:.66+.107*Math.abs(i-2)
      return [mix(p[0],q[0],t),mix(p[1],q[1],t),mix(p[2],q[2],t)-d]
    }
    panel(f,hide,()=>f.grid(4,2,(a,j,i)=>flap(i,j,i===0||i===4?.002:.005),
      (a,j)=>j===1?high:edge,false))
    const seam=[0,1,2,3,4].map(i=>flap(i,2,.007))
    f.grid(1,4,(a,j,i)=>{
      const [x,y,z]=seam[j]
      return [x,y-i*.008,z-.002]
    },tint(welt,grain,.36),false)
    const [mx,my,mz]=seam[2]
    disc(f,(u,v)=>[mx+u,my+v,mz-.005],0,-.022,.008,.008,trim.alloy)
  }
  const badge=d=>(u,v)=>[x+u,1.114+v,-.258-.47*v+d]
  for(const s of signs) {
    stripe(f,badge(.004),[[s*.01,.007],[s*.056,.009],[s*.079,.016]],.004,trim.alloy)
    stripe(f,badge(.004),[[s*.015,-.001],[s*.051,.001]],.003,trim.alloy)
  }
  disc(f,badge(.004),0,.003,.013,.014,trim.alloy,8)
  disc(f,badge(.006),0,.003,.008,.008,edge,8)
  // A small hinge cap sits on each outboard cheek, well below the arm.
  const side=Math.sign(x)
  const hub=d=>(u,v)=>[x+side*d,.714+v,-.243+u]
  const cap=[[.28,.039,black],[.296,.041,shadow],[.299,.035,trim.alloy],
    [.301,.027,shadow],[.302,.019,black],[.305,.016,trim.alloy],[.306,.001,trim.alloy]]
  panel(f,bright,()=>f.grid(10,cap.length-1,(a,j)=>hub(cap[j][0])(cap[j][1]*cos(a),cap[j][1]*sin(a)),
    (a,j)=>cap[j][2]))
  stripe(f,hub(.3065),[[-.008,-.003],[.008,.003]],.003,black)
  // Leave space for the belted coat at the small of the back. Move
  // trim and upholstery together so the piping stays on the rolls.
  const points=f.positions
  for(let i=backStart+2;i<points.length;i+=3)points[i]-=.036
}

function bench(f,c) {
  if(c.post)return
  const trim=trimFor(c),{edge,welt}=trim,grain=trim.hide
  const shadow=tint(black,edge,.53)
  // The taxi seat belongs at the back of the long compartment. Leave
  // the centre of the pad below the live fare's moving seat cushion.
  const z=c.taxi?-1.378:c.open?-.852:-.952
  const w=c.taxi?.552:.606
  const d=c.taxi?.074:.115
  const rows=[[.632,w,d,z],[.873,w,d,z-.02],[1.041,w-.022,d-.012,z-.051],
    [1.084,w-.04,d-.019,z-.063],[1.103,w-.08,d-.038,z-.069]]
  cushion(f,rows,[shadow,edge,grain,tint(grain,welt,.14),edge])
  const y=c.taxi?.646:.623,lip=c.taxi?-.911:c.open?-.469:-.516
  const depth=(lip-z-d)*.49,middle=lip-depth
  cushion(f,[[.557,w-.068,depth,middle],[y-.029,w,depth+.027,middle],
    [y,w-.017,depth+.016,middle],[y+.008,w-.048,depth,middle]],
    [shadow,edge,tint(edge,grain,.64),grain],12)
  const count=c.open?12:10
  const cols=count*2
  panel(f,count,()=>f.grid(cols,3,(a,j,i)=>{
    const u=i/cols*2-1,x=(w-[.059,.042,.061,.088][j])*u
    return [x,[.678,.771,1.007,1.055][j],
      z+d+[.012,.005,-.036,-.045][j]+.009*(i%2)-.016*u*u]
  },(a,j,i)=>i%2?grain:edge,false),cols,3)
  panel(f,hide,()=>f.sweep(signs.flatMap(s=>{
    const half=[[s*(w-.062),.713,z+d-.009],[s*(w-.067),1.011,z+d-.053],
      [s*(w-.1),1.069,z+d-.059],[s*(w-.191),1.077,z+d-.056]]
    return s<0?half:half.reverse()
  }),.005,tint(grain,welt,.59),4,false))
  // Keep the upholstered panel dry behind the driver's elbows.
  const floor=c.taxi?-1.298:lip
  panel(f,cloth,()=>f.grid(8,1,(a,j,i)=>[(i-4)*.16,.599-.041*((i-4)/4)**4,j?floor:-.337],
    tint(lining,trim.edge,.148),false))
}

function quarter(f,c,s) {
  if(c.post)return
  const trim=trimFor(c)
  const start=c.taxi?-1.425:c.open?-1.047:-1.181,end=c.taxi?-.456:-.898
  const wall=(t,y,d)=>{
    const x=mix(c.taxi?.562:.607,.656,t)
    return [s*(x-d),y,mix(start,end,t)]
  }
  panel(f,6,()=>f.grid(12,2,(a,j,i)=>wall(i/12,[.548,.783,.944][j],.005*(i%2)),
    (a,j,i)=>!j?lining:i%2?trim.hide:trim.edge,false),12,2)
  panel(f,veneer,()=>f.grid(4,3,(a,j,i)=>wall(i/4,[.932,.953,1.011,1.034][j],[-.003,.01,.01,-.014][j]),
    (a,j)=>j===0?trim.edge:trim.wood,false))
  for(const height of [.952,.995])
    f.grid(1,1,(a,j,i)=>wall(j,height+.006*i,.011),trim.alloy,false)
  if(c.taxi) {
    const path=[wall(.168,.802,.004),wall(.24,.826,.071),wall(.693,.83,.071),wall(.773,.819,.002)]
    panel(f,hide,()=>f.sweep(path,.031,trim.hide,6))
    f.stroke(path.map(([x,y,z])=>[x,y+.027,z]),.0038,trim.welt,4)
  }
}

function interiorLight(f,c,s) {
  const trim=trimFor(c),top=c.taxi?1.672:1.566
  const rear=c.taxi?-1.478:-1.229
  // Short hanging leather straps, set beside the fixed rear quarter
  // lights and behind the riders. The front and vent openings stay free.
  const z=rear+.184,x=.523*s
  const at=d=>(u,v)=>[x+s*d-.14*s*v,top+v,z+u]
  panel(f,bright,()=>f.sweep([at(.071)(-.016,-.023),at(.03)(-.016,-.038),
    at(.03)(.034,-.038),at(.071)(.034,-.023)],.014,trim.alloy,5,false))
  const path=[[-.006,-.043],[-.007,-.098],[-.039,-.184],[-.027,-.223],[.006,-.236],
    [.041,-.22],[.048,-.19],[.012,-.107],[.011,-.042]]
  panel(f,hide,()=>f.sweep(path.map(([u,v])=>[...at(.016)(u,v),.009,.006]),
    .009,trim.hide,5,false,[0,0,1]))
  f.sweep([at(.018)(.001,-.108),at(.018)(.001,-.09)],.014,trim.alloy,6)
  const lamp=d=>(u,v)=>at(d)(u-.092,v-.112)
  disc(f,lamp(.022),0,0,.042,.066,trim.wood,10)
  disc(f,lamp(.016),0,0,.033,.056,trim.alloy,10)
  disc(f,lamp(.011),0,0,.026,.048,ivory,10)
  for(const y of [-.033,.033])stripe(f,lamp(.008),[[-.024,y],[.024,y]],.005,trim.alloy)
}

export function salon(f,c,roof) {
  if(roof){
    // A wool headlining follows the actual rolled roof, just inside the
    // lower stations. Rain and bright street glints stop at the gutter.
    const shade=tint(0x1a1820,trimFor(c).hide,.217)
    panel(f,cloth,()=>f.grid(8,roof.length-1,(a,j,i)=>{
      const [z,w,b,t]=roof[j],angle=(i-4)*Math.PI/10
      return [sin(angle)*w,b-.005+(t-b)*(.5-.5*cos(angle)),z]
    },(a,j,i)=>i===0||i===8?lining:shade,false))
  }
  for(const s of signs){
    front(f,c,.329*s)
    quarter(f,c,s)
    if(!c.open&&!c.post)interiorLight(f,c,s)
  }
  bench(f,c)
}
