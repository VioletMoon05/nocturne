import { Draft, HALF, TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'

const bronze=0x985037, gold=0xcc8245, copper=0x633026, iron=0x211c32
const teal=0x185162, mint=0x55efcc, pearl=0xffe4ac, amber=0xffac55
const black=0x0f1522, rose=0xd62a49

// The ribs are cut in pairs on the angled corner. Each pair encloses a
// flush cabochon in a diamond of ebony with a sliver of reflected gold.
function coffer(d,pt,j,width,arc,light){
  const p=(u,v,h=3.791)=>pt(j+u,h,-.298-v*(width-.33))
  const front=p(.5,0),tail=p(.5,1),hub=p(.5,.42,3.767)
  const bar=(f,t,r,c)=>d.rod(f,t,r,c,'metal',4)
  for(const s of [-1,1]){
    const side=p(.5+s*.435,.438)
    // Split each half along its crease so the two folds meet at the hub.
    paint(d,[side,tail,hub,front],[tint(iron,.716),iron,black,copper])
    const fold=p(.5+s*.185,.425,3.776)
    paint(d,[p(.5,.158,3.773),fold,hub],[gold,bronze,pearl])
    paint(d,[hub,fold,p(.5,.728,3.773)],[gold,light,bronze])
    bar(front,side,.009,gold)
    bar(side,tail,.009,bronze)
  }
  if(arc){
    const a=p(0,.884,3.772),b=p(1,.884,3.772)
    bar(a,b,.032,gold)
    bar(p(0,.928,3.766),p(1,.928,3.766),.012,bronze)
  }
}

// The display cases on this block have matching brass sills. Carry both
// hoods round the chamfer in one sweep of jade glass and nickel. The last
// bays shrink back to give the two oblique tunnel entrances a wide berth.
function hood(ctx,d,bulb){
  const bays=9,bend=12,end=bays*2+bend
  const pt=(i,h,o=0)=>{
    const a=HALF*Math.max(0,Math.min(1,(i-bays)/bend))
    const u=Math.max(0,bays-i,i-bays-bend)
    const r=3.047-.64*(u/bays)**3+o
    return [83.931+Math.max(0,i-bays-bend)*.925-r*cos(a),h,
      35.931+Math.max(0,bays-i)*.925-r*sin(a)]
  }
  for(let j=0;j<end;j++){
    const a=(y,u)=>pt(j,y,u),b=(y,u)=>pt(j+1,y,u)
    const arc=j>=bays&&j<bays+bend
    const front=j<bays+bend*.5
    const color=front?amber:mint
    const width=arc?1.843:.963
    const strip=(y,v,t,w=v)=>[a(y,v),b(y,v),b(t,w),a(t,w)]
    const panel=(y,v,t,w,c)=>d.face(strip(y,v,t,w).reverse(),c,'metal')
    const light=(y,r,t,col)=>paint(d,strip(y,r,y+t,r),[col,col,tint(col,.64),tint(col,.64)])
    // Top flashing, hollow reveal below, vertical veneer and angled return.
    panel(4.339,-.079,4.331,-width,iron)
    panel(4.319,.006,4.339,-.079,gold)
    panel(4.107,-.051,4.319,.006,teal)
    panel(4.035,.006,4.107,-.051,bronze)
    panel(3.879,.006,4.035,.006,iron)
    panel(3.824,-.066,3.879,.006,copper)
    panel(3.831,-width,3.824,-.066,iron)
    light(4.187,.009,.065,color)
    light(3.883,.013,.031,amber)
    for(const h of [4.294,4.059,3.819])d.rod(a(h,-.011),b(h,-.011),.035,gold,'metal',5)
    d.rod(a(3.82,-.117),a(3.827,-width),.025,gold,'metal',5)
    const s=arc?2:4
    for(let k=0;k<s;k++){
      const i=j+(k+.5)/s
      const [x,y,z]=pt(i,3.83,-.21)
      bulb(d,x,y,z,.044,Math.abs(i-end/2)*s,.72,true)
    }
    const soffit=strip(3.811,-width*.915,3.809,-.322)
    const plate=arc&&j>12&&j<17?pearl:color
    paint(d,soffit,[tint(plate,.29),tint(plate,.29),tint(plate,.075),tint(plate,.075)])
    coffer(d,pt,j,width,arc,color)
    if(j%2===1 || (arc&&j%3===0)){
      const p=a(3.698,-.342)
      ctx.glow?.(...p,color,1.447,.155,'plate')
    }
    if(j===0||j===8||j===22||j===29){
      const u=a(4.329,-.187),v=a(5.698,-1.814)
      d.rod(u,v,.029,gold,'metal',5)
      d.rod(u,a(4.515,-.461),.046,copper,'metal',5)
    }
    if(!j||j===end-1){
      const p=!j?a:b
      const edge=[p(3.825,-width),p(3.825,-.056),p(4.327,.001),p(4.327,-width)]
      d.face(j?edge:edge.reverse(),gold,'metal')
    }
  }
  for(const [x,z,w,l] of [[81.533,40.114,1.415,8.34],[88.114,33.533,8.34,1.415],[82.335,34.335,2.773,2.773]]){
    ctx.nav.wall(x,3.733,z,w,.632,l)
    // Reserve the angled steelwork behind the lip for aircraft, without
    // forcing a pedestrian's camera away from the overhead canopy.
    const dx=w<2 ? .55 : 0,dz=l<2 ? .55 : 0
    ctx.nav.air(x+dx,3.692,z+dz,w+2*dx+.164,2.06,l+2*dz+.164)
  }
}

// A stepped, hand-set beryl in a chased collet. The seat stands
// proud of the enamel blade but the crown never projects further
// than the old bevel. A narrow air line separates the two cut rims.
function beryl(d){
  const shell=0x062831,deep=0x074947,green=0x177466,aqua=0x4cbfb2,glint=0xd7ffe9
  const n=16,point=(i,r,z)=>[.146*r*cos(i*TAU/n),2.149+.193*r*sin(i*TAU/n),z]
  const shade=[green,aqua,shell,teal,glint,teal,green,deep]
  for(let i=0;i<n;i++){
    const j=i+1,p=point(i,1,.441),q=point(j,1,.441)
    const a=point(i,1.171,.423),b=point(j,1.171,.423)
    d.face([point(i,1.194,.351),point(j,1.194,.351),b,a],i%2?bronze:copper,'metal')
    d.face([a,b,q,p],i%2?gold:bronze,'metal')
    d.rod(a,b,.008,gold,'metal',4)
    const x=point(i+.5,.651,.467),y=point(j+.5,.651,.467)
    const high=point(i,.409,.483),low=point(j,.409,.483)
    paint(d,[p,q,x],[shade[i%8],shade[(i+2)%8],green])
    paint(d,[x,q,y],[shade[(i+3)%8],teal,shade[(i+5)%8]])
    paint(d,[x,low,y],[shade[(i+7)%8],green,aqua])
    paint(d,[x,high,low],[aqua,shade[(i+1)%8],i%3?deep:mint])
    paint(d,[high,[0,2.149,.489],low],[deep,aqua,teal])
    if(i%2===1){
      const u=point(i,1.075,.428),v=point(i,.921,.453)
      d.rod(u,v,.014,gold,'metal',7,.01,true)
      d.rod(v,point(i,.907,.461),.008,pearl,'shade',6,.006,true)
    }
  }
  for(const s of [-1,1]){
    const high=s>0?.729:.884
    for(let j=-2;j<=2;j++){
      const a=Math.abs(j),z=.421-.01*a
      const eye=[j*.065,2.149+s*(.219-.026*a),z]
      const lip=[j*.042,2.149+s*(.346-.02*a),z-.008]
      const tip=[j*.023,2.149+s*(high-.152*a),.379]
      d.chain([eye,lip,tip],.011-a*.001,gold,'metal',5)
      const tag=[j*.044,2.149+s*(.377-.021*a),z+.003]
      d.rod(lip,tag,.013,bronze,'metal',6,.019,true)
    }
    for(let j=0;j<=10;j++){
      const v=.966+.228*j
      d.rod([s*.291,v,.366],[s*.291,v,.415],.016,bronze,'metal',5,.012,true)
    }
    for(const y of [.419,3.462]){
      d.block(s*.163,y,.355,.275,.106,.028,iron,'metal',.009)
      for(let k=0;k<6;k++){
        const u=s*(.061+k*.041)
        d.block(u,y+.016,.374,.014,.074,.014,gold,'metal',.004)
      }
    }
  }
}

function pilaster(ctx,d){
  const ruby=0x981b39
  // The reveal stays inside the setback of the existing window frames.
  d.block(0,.249,.21,.716,3.522,.22,black,'metal',.054)
  for(const [y,h,w,c] of [[.153,.171,.81,bronze],[.324,.039,.763,gold],[.366,.259,.729,iron],
    [.625,.039,.761,gold],[.665,.067,.719,bronze],[3.448,.188,.743,copper],[3.636,.153,.794,gold]])
    d.block(0,y,.213,w,h,.29,c,'metal',.054)
  const blade=(x,y,u,v,w,c,z=.364)=>d.rod([x,y,z],[u,v,z],w,c,'metal',5)
  for(const s of [-1,1]){
    blade(s*.293,.708,s*.293,3.493,.034,gold)
    blade(s*.239,.713,s*.239,3.454,.013,bronze)
    for(const h of [.78,3.411]){
      const y=h<1?1:-1
      blade(s*.239,h,0,h+y*.311,.021,bronze)
      blade(s*.239,h+y*.089,0,h+y*.401,.009,gold)
    }
    const tip=[0,2.984,.365],low=[0,1.181,.361],edge=[s*.225,2.149,.38],gem=[0,2.149,.407]
    paint(d,[tip,gem,edge],[amber,gold,copper])
    paint(d,[gem,low,edge],[amber,ruby,bronze])
    d.chain([tip,edge,low],.016,gold,'metal',5)
  }
  beryl(d)
  ctx.nav.wall(...d.world(0,.154,.313),.392,3.626,.392)
}

// Leaded double lantern, cut into a sheaf of red and turquoise cabochons.
// Metal ribs continue into the pendants. The central casting encloses the
// gap between the two original fascias when approached from either side.
function jewel(ctx,d){
  const wing=(j,s,side)=>{
    const v=j*.364
    const x=t=>s*(.141+v+.319*t)
    const h=3.125-.336*j
    const z=1.871-.146*j
    const root=[x(0),4.248,z],tip=[x(1),4.248+h,z-.191]
    const edge=[x(.605)+.213*side,4.248+h*.605,z+.107]
    const fold=[x(.463),4.248+h*.463,z+.286]
    const low=j===0?rose:teal,bright=j===0?amber:mint
    paint(d,[root,edge,fold],[copper,low,bright])
    paint(d,[fold,edge,tip],[bright,gold,pearl])
    d.chain([root,edge,tip],.023,gold,'metal',4)
    if(side<0)d.rod(fold,tip,.018,gold,'metal',5)
  }
  for(const s of [-1,1]){
    for(let j=0;j<4;j++)for(const side of [-1,1])wing(j,s,side)
    for(let i=0;i<3;i++){
      const p=[s*(.437+i*.312),4.29,1.138-i*.246]
      d.rod(p,[s*.241,6.981-.559*i,.28],.096,bronze,'metal',6)
      d.rod([s*(.441+i*.312),4.344,1.626-i*.069],p,.08,gold,'metal',5)
    }
    for(const y of [4.561,6.546]){
      d.rod([0,y,.276],[s*.419,y,1.726],.07,iron,'metal',5)
    }
  }
  const star=(k,r,u,v)=>[r*cos(k*TAU/8),5.132+u*sin(k*TAU/8),v]
  d.rod([0,5.132,1.626],[0,5.132,2.113],.277,bronze,'metal',16,.451,true)
  for(let j=0;j<8;j++){
    const p=(i,r,z)=>star(i,r*(i%2?.412:.72),r*(i%2?.45:.813),z)
    const edge=[p(j,1,2.112),p(j+1,1,2.112),p(j+1,.74,2.289),p(j,.74,2.289)]
    paint(d,edge,[copper,gold,pearl,amber])
    paint(d,[p(j,.74,2.289),p(j+1,.74,2.289),[0,5.132,2.717]],[j%2?rose:gold,rose,pearl])
  }
  d.rod([0,4.31,2.086],[0,7.482,1.682],.048,gold,'metal',5)
  ctx.glow?.(...d.world(0,5.132,2.613),amber,3.469,.313,'plate')
  ctx.nav.wall(...d.world(0,4.31,1.427),2.374,3.264,2.374)
  ctx.nav.air(...d.world(0,4.31,1.427),2.553,3.307,2.553)
}

export function promenade(ctx,bulb){
  const d=new Draft(ctx.materials,'The Carlton • opal hood')
  hood(ctx,d,bulb)
  d.at(83.482,0,35.482,-Math.PI*.75,()=>{
    jewel(ctx,d)
    pilaster(ctx,d)
  })
  const g=d.finish(ctx.scene)
  for(const mesh of g.children)if(mesh.material===ctx.materials.metal||mesh.material===ctx.materials.royaleLight)
    ctx.reflectionLimits.push({mesh,x:83,z:35,range:31})
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    g.visible=(p.x-83)**2+(p.z-35)**2+(p.y-4)**2<108**2
  })
}
