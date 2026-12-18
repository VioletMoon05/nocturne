import * as THREE from 'three'
import { Form, sin, mix, tint } from './form.js'
import { atSide } from './coach.js'
import { disc, rim, stripe } from './coachTrim.js'
import { binding, bright, hide as leather, panel as cover, paper, trimFor, veneer } from './coachFinish.js'

const rubber=0x0d0e19, nickel=0x8c8c9d, pewter=0x495067
const brass=0xb97743, bone=0xeac897
const motorHeight=c=>c.post?1.736:c.taxi?1.672:1.566

// Clockwise in the (z,y) plane. The short saloon door ends against
// the B post. A roadster or coupé has a longer curved lower corner.
export function doorContour(c) {
  const rear=c.taxi||c.post?[[-.431,.481],[-.449,.742],[-.442,1.063]]:
    [[-.427,.48],[-.607,.487],[-.737,.559],[-.872,.744],[-.889,.982],[-.892,1.062]]
  return [[.544,1.063],[.54,.674],[.506,.533],[.458,.483],[.172,.48],...rear]
}
function finish(f,dryStart) {
  const g=f.surface()
  const dry=new Uint8Array(g.attributes.position.count)
  dry.fill(1,dryStart)
  g.setAttribute('nDry',new THREE.BufferAttribute(dry,1))
  return binding(g,f)
}

// The interior plane follows the gentle crown of the pressed door.
const face=(s,d)=>(z,y)=>[s*(atSide(z)[0]-d),y,z]

// With the door shut only the upper card and the pull are normally in
// view. Put those details on the shared body, using the exact same
// stations as the swinging leaf so the changeover stays inconspicuous.
export function shutCard(f,c,s) {
  const short=c.taxi||c.post,trim=trimFor(c)
  const left=short?-.383:-.778,foot=short?-.348:-.541
  const timber=short?-.401:-.824,pull=short?-.134:-.233
  const at=d=>face(s,d)
  const n=short?10:14
  cover(f,n,()=>f.grid(n,2,(a,j,i)=>at(.121)(mix([foot,left,left][j],[.388,.449,.449][j],i/n),
    [.557,.783,.935][j]),(a,j,i)=>!j?trim.edge:trim.hide,false),n,2)
  cover(f,veneer,()=>f.grid(5,3,(a,j,i)=>at([.121,.139,.137,.121][j])(
    mix(timber,.488,i/5),[.925,.94,.988,1.008][j]),(a,j)=>j===0?trim.edge:trim.wood,false))
  for(const y of [.936,.988])stripe(f,at(.14),[[timber,y],[-.24,y],[.154,y],[.476,y]],.006,trim.alloy)
  f.sweep([at(.124)(pull,.785),at(.2)(pull+.045,.78),at(.2)(.113,.78),at(.124)(.158,.785)],.017,trim.hide,5,false)
  for(const z of [pull,.158])disc(f,at(.132),z,.785,.02,.037,trim.alloy,6)
  const z=short?-.278:-.575
  for(const [u,v] of [[z,.854],[.324,.79]]){
    disc(f,at(.13),u,v,.034,.034,nickel,8)
    disc(f,at(.131),u,v,.024,.024,rubber,8)
  }
  f.sweep([at(.124)(z,.854),at(.182)(z+.027,.868),at(.188)(z+.129,.874)],.011,nickel,5)
  f.sweep([at(.124)(.324,.79),at(.166)(.347,.774),at(.169)(.404,.712)],.011,nickel,5)
}

function threshold(f,s,c) {
  // A ribbed nickel tread wraps down onto the pressed rocker panel.
  const step=h=>(z,u)=>[s*(.696+u),.551-.38*u+h,z]
  const lip=rim(.015,0,.398,.049,.015)
  const bed=(h,w,d,color)=>f.patch(rim(.015,0,w,d,.014).slice(0,-1).map(p=>step(h)(...p)),color,s>0)
  for(const i of [-1,1]) {
    const a=h=>step(h)(.015+i*.379,.048)
    const b=h=>step(h)(.015+i*.379,-.048)
    f.patch([a(-.003),b(-.003),b(-.085),a(-.085)],c.wing)
  }
  f.patch([step(0)(-.37,.05),step(0)(.395,.05),[s*.77,.482,.395],[s*.77,.482,-.37]],c.wing,s>0)
  bed(0,.401,.05,pewter)
  bed(.001,.393,.04,rubber)
  stripe(f,step(.002),lip,.006,nickel)
  for(const i of [-1,1]) {
    const z=.016+i*.357
    disc(f,step(.003),z,0,.009,.009,nickel)
    stripe(f,step(.004),[[z-.005,-.002],[z+.005,.002]],.003,rubber)
    for(const u of [-.02,0,.02])stripe(f,step(.004),[[.015+i*.077,u],[.015+i*.308,u],[.015+i*(.334-Math.abs(u)),u]],.006,nickel)
  }
  const medallion=[[.015,-.024],[.078,0],[.015,.024],[-.048,0],[.015,-.024]]
  stripe(f,step(.004),medallion,.006,brass)
  stripe(f,step(.004),[[-.021,0],[.051,0]],.005,bone)
}

function jamb(f,c,s) {
  const edge=doorContour(c)
  const lip=face(s,.017),seal=face(s,.077),inside=face(s,.108)
  for(let i=1;i<edge.length;i++) {
    const a=edge[i-1],b=edge[i]
    f.patch([lip(...a),lip(...b),inside(...b),inside(...a)],tint(c.wing,rubber,.32),s>0)
  }
  f.stroke(edge.map(p=>seal(...p)),.012,rubber,6)
  threshold(f,s,c)
  const z=c.taxi||c.post?-.446:-.88
  const x=s*(atSide(z)[0]-.068)
  f.stroke([[x,.811,z-.013],[x,.812,z+.016],[x,.881,z+.016],[x,.882,z-.013]],.008,nickel,6)
  for(const y of [.606,.935]) {
    f.stroke([[s*.773,y-.036,.545],[s*.773,y+.036,.545]],.012,brass,7)
  }
  if(!c.taxi&&!c.post&&!c.open) {
    // Upholster the quarter panel under the stationary window.
    const wall=d=>(u,y)=>[s*(.668+.071*(u+.45)+d),y,u]
    const trim=[[-.898,1.044],[-.895,.819],[-.758,.61],[-.455,.588],[-.45,1.042]]
    f.patch(trim.map(p=>wall(0)(...p)),tint(c.seats,rubber,.36),s>0)
    stripe(f,wall(.006),[[-.847,.978],[-.544,.978],[-.507,.941],[-.507,.65]],.007,tint(c.line,c.seats,.74))
    stripe(f,wall(.005),[[-.855,.915],[-.559,.915],[-.518,.875]],.014,c.wing)
    f.stroke([wall(.012)(-.933,1.026),wall(.012)(-.453,1.029)],.022,c.wing,7)
    f.stroke([wall(.023)(-.922,1.013),wall(.023)(-.459,1.015)],.004,brass,4)
    f.stroke([wall(.002)(-.457,.59),wall(.002)(-.457,1.042)],.019,c.wing,6)
  }
}

// The old inside surface spanned the entire width and height with flat
// triangles. A dent in that sheet could poke through the padded lining.
// Fit a shallow pressed recess to the contour instead, with short spans.
function lining(f,c,s,edge) {
  const front=edge.slice(0,5).reverse(),rear=edge.slice(5)
  const rows=[...new Set([...edge.map(p=>p[1]).filter(y=>y<1),.604,.809,.867,.926,.972,1.021])].sort((a,b)=>a-b)
  const at=(points,y)=>{
    let k=1
    while(k<points.length-1&&points[k][1]<y)k++
    const [a,v]=points[k-1],[b,w]=points[k]
    return mix(a,b,Math.max(0,(y-v)/(w-v)))
  }
  const left=rows.map(y=>at(rear,y)),right=rows.map(y=>at(front,y))
  f.grid(12,rows.length-1,(a,j,i)=>{
    const z=mix(left[j],right[j],i/12)
    const [x,h]=atSide(z)
    const top=j===rows.length-1
    const depth=top?.111:j===0?.107:i===0||i===12?.102:.073
    return [s*(x-depth),top?h-.037:rows[j],z]
  },tint(c.body,c.wing,.25),false)
}

function leaf(c,s) {
  const f=new Form(),edge=doorContour(c)
  const short=c.taxi||c.post
  const rear=short?-.449:-.885
  const x=face(s,.007),inside=face(s,.109)
  // Return the enamel over the free edge and into the wooden frame.
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i]
    f.patch([x(...a),x(...b),inside(...b),inside(...a)],tint(c.body,c.wing,.43),s<0)
  }
  lining(f,c,s,edge)
  const rubberLip=face(s,.026)
  f.stroke(edge.map(q=>rubberLip(...q)),.006,rubber,5)
  const hinge=face(s,.005)
  for(const y of [.613,.93]){
    f.stroke([hinge(.525,y),[s*.791,y,.55]],.016,c.wing,6)
    f.stroke([[s*.791,y-.024,.55],[s*.791,y+.024,.55]],.014,nickel,7)
  }
  if(!c.open) {
    const h=motorHeight(c)
    // Coat the cut edge of the side glass with a narrow nickel bead.
    const a=[s*.702,1.055,.469],b=[s*.604,h-.01,.306]
    const d=[s*.629,h-.019,-.471],e=[s*.731,1.047,-.441]
    f.stroke([a,b,d,e],.012,c.wing,6)
    f.stroke([[s*.706,1.059,.469],[s*.609,h-.015,.309],[s*.634,h-.025,-.472]],.004,nickel,4)
    const rail=face(s,.101)
    f.stroke([rail(-.407,1.044),rail(.157,1.046),rail(.449,1.054)],.009,rubber,5)
  }
  const latch=(d=0)=>(u,v)=>[s*(atSide(rear)[0]-.061+u),v,rear-d]
  const plate=rim(0,.843,.032,.063,.009)
  f.patch(plate.slice(0,-1).map(p=>latch(.003)(...p)),pewter,s<0)
  for(const y of [.799,.887])disc(f,latch(.005),0,y,.005,.005,bone,6)
  f.stroke([latch(.006)(-.017,.846),latch(.018)(.008,.842)],.013,brass,6)
  const dryStart=f.points.length/3
  const trim=trimFor(c),welt=trim.welt,hide=trim.hide
  const recess=tint(trim.edge,rubber,.38)
  const at=d=>face(s,d)
  const band=(list,d,color,w)=>stripe(f,at(d),list,w,color)
  const fill=(list,d,color)=>f.patch(list.map(p=>at(d)(...p)),color,s<0)
  const left=short?-.383:-.778
  const foot=short?-.348:-.541
  const panel=[[left,.935],[left,short?.598:.771],[foot,.558],[.389,.558],[.458,.61],[.466,.934]]
  // Padded leather with a recessed foot, wrapped piping, and vertical
  // stitched channels whose relief catches light as the hinge turns.
  // Follow the crown here too, so the backing never covers raised
  // pleats in the broad middle section of a roadster door.
  f.grid(9,2,(a,j,i)=>at(.113)(mix([foot,left,left][j],[.389,.458,.466][j],i/9),[.558,short?.605:.762,.935][j]),recess,false)
  const rolls=short?10:14
  cover(f,rolls,()=>f.grid(rolls*3,3,(a,j,i)=>{
    const u=i/(rolls*3)
    const z=mix([foot+.023,left+.013,left+.013,left+.013][j],[.408,.446,.449,.449][j],u)
    return at(i%3?.126:.117)(z,[.578,.782,.9,.919][j])
  },(a,j,i)=>i%3?hide:trim.edge,false),rolls*3,3)
  const line=[...panel,panel[0]]
  cover(f,leather,()=>f.stroke(line.map(p=>at(.128)(...p)),.006,tint(hide,welt,.634),5))
  // A bookmatched fillet of walnut and two inlaid rails above the pleats.
  const timber=short?-.401:-.824
  cover(f,veneer,()=>f.grid(9,4,(a,j,i)=>at([.123,.135,.137,.135,.122][j])(mix(timber,.488,i/9),[.925,.936,.977,.994,1.007][j]),
    (a,j,i)=>tint(trim.wood,c.line,[.012,.047,.024,.068,.02][j]*(1+.61*sin(i*3.41))),false))
  for(const y of [.936,.988])cover(f,bright,()=>band([[timber+.009,y],[-.284,y],[.012,y],[.158,y],[.474,y]],
    .141,y>.97?nickel:trim.alloy,.005))
  // A stepped inlay at the rear end of the rail catches the same
  // bright line as the instrument panel as the door swings outwards.
  const centre=timber+.109
  cover(f,bright,()=>{
    for(const d of [-1,1]) {
      band([[centre,.947],[centre+d*.031,.962],[centre,.977]],.142,trim.alloy,.004)
      for(let j=0;j<2;j++)band([[centre+d*.03,.966-.008*j],[centre+d*(.087-.02*j),.966-.008*j]],.142,trim.alloy,.003)
    }
    disc(f,at(.144),centre,.962,.008,.008,bone)
  })
  // A gusseted map pocket with a folded lip and one button press.
  const fold=short?-.315:-.504
  const pocket=(depth,y,i)=>{
    const u=i/7
    return at(.129+sin(Math.PI*u)*depth)(mix(fold,.162,u),y-.023*sin(u*Math.PI))
  }
  cover(f,leather,()=>f.grid(7,4,(a,j,i)=>pocket([0,.019,.032,.027,.015][j],[.585,.629,.691,.696,.674][j],i),
    (a,j)=>j===1?trim.edge:j===2?hide:recess,false))
  cover(f,leather,()=>f.stroke(Array.from({length:8},(_,i)=>pocket(.033,.689,i)),.004,welt,4))
  // Put the folded corner of a street guide in one pocket. Use a few
  // offset planes for the leaves so it stays folded at grazing angles.
  if(s>0) {
    const centre=fold*.354
    const map=d=>(x,y)=>at(d)(centre+x,.672+y-.091*x)
    cover(f,paper,()=>{
      for(const [d,y,col] of [[.129,.062,0x8b4d2f],[.131,.058,0x765343],[.133,.052,0xc39764]]) {
        const leaf=map(d)
        f.patch([leaf(-.091,-.014),leaf(.083,-.014),leaf(.083,y-.006),leaf(.046,y),leaf(-.09,y-.002)],col,s<0)
      }
      for(const u of [-.058,-.018,.033,.062])
        stripe(f,map(.134),[[u,-.009],[u+.007,.02],[u,.045]],.0027,0x865836)
      stripe(f,map(.134),[[-.081,.012],[.074,.009]],.004,0x744633)
      stripe(f,map(.134),[[-.081,.032],[.073,.029]],.003,0x68352b)
      stripe(f,map(.135),[[-.067,.045],[-.044,.022],[.016,.006],[.024,-.009]],.006,0x763234)
    })
  }
  const button=(fold+.16)*.5
  disc(f,at(.163),button,.653,.014,.014,brass,10)
  disc(f,at(.165),button,.653,.009,.009,pewter,8)
  // Lever, window crank, dark Bakelite knob and generous leather pull.
  function bush(z,y,r) {
    const rows=[[.125,1.16,rubber],[.132,1.13,pewter],[.139,1,nickel],
      [.142,.878,trim.alloy],[.141,.722,pewter],[.148,.55,nickel],[.149,.22,pewter]]
    cover(f,bright,()=>f.grid(16,rows.length-1,(a,j)=>at(rows[j][0])(z+r*rows[j][1]*Math.cos(a),y+r*rows[j][1]*sin(a)),
      (a,j)=>rows[j][2]))
  }
  const handle=short?-.278:-.575
  bush(handle,.854,.036)
  cover(f,bright,()=>f.stroke([at(.144)(handle,.854),at(.18)(handle+.027,.868),at(.188)(handle+.129,.874)],.011,nickel,7))
  f.oval(...at(.188)(handle+.128,.874),.014,.013,.025,bone,8,4)
  bush(.324,.79,.046)
  cover(f,bright,()=>f.stroke([at(.146)(.324,.79),at(.165)(.347,.774),at(.166)(.404,.712)],.012,nickel,7))
  f.stroke([at(.166)(.404,.712),at(.19)(.404,.712)],.011,brass,6)
  f.oval(...at(.198)(.404,.712),.019,.022,.022,rubber,9,5)
  const pull=short?-.134:-.233
  for(const z of [pull,.158]) {
    const arm=rim(z,.785,.024,.046,.008)
    cover(f,bright,()=>{
      fill(arm.slice(0,-1),.136,trim.alloy)
      band(arm,.138,nickel,.004)
      for(const y of [.754,.816]){
        disc(f,at(.141),z,y,.005,.005,bone,6)
        band([[z-.003,y-.001],[z+.003,y+.001]],.142,rubber,.0016)
      }
    })
  }
  const grip=[at(.142)(pull,.785),at(.195)(pull+.034,.784),at(.208)(pull+.097,.78),at(.208)(.061,.78),
    at(.195)(.124,.784),at(.142)(.158,.785)]
  cover(f,leather,()=>f.stroke(grip,.019,hide,8))
  for(const direction of [-1,1])
    f.stroke(grip.map(([x,y,z])=>[x-.006*s,y+.016*direction,z]),.0026,welt,4)
  return finish(f,dryStart)
}

export function doorCards(c) {
  const f=new Form()
  jamb(f,c,-1)
  jamb(f,c,1)
  return {frame:finish(f,f.points.length/3),1:leaf(c,1),[-1]:leaf(c,-1)}
}
