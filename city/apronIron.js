import { Draft, cos, sin } from './draft.js'
import { blocks } from './apronPlan.js'
import { railResponse } from './railResponse.js'

// Short lengths of rail protect the exposed part of the corner, leaving
// both crossings and the full width of the old walk open. The straight
// rails sit on the three little projections beside the tram.
const sites=[
  [0,0,'se'], [0,0,'sw'], [1,1,'nw'],
  [0,1,'n',5.167,7.316], [1,0,'s',-1.249,1.823],
  [-1,0,'s',-2.432,1.312], [-2,-1,'se'], [-2,1,'nw']
]
const boot=0x0e101d,green=0x173c3d,iron=0x311f29,bronze=0x78432c
const bevel=0xc69b60,grip=0xf7cb87,red=0x771320,bright=0xffe6a7
const metal='metal'
const enamel=0x277270,pearl=0x91dfd8,patina=0x555542

function profile([i,j,side,a,b]){
  const lot=blocks.find(p=>p.i===i&&p.j===j)
  if(!lot)return
  const sx=side.endsWith('e')?1:-1,sz=side[0]==='s'?1:-1
  if(side.length===1){
    const stations=lot[side]
    for(let k=0;k+3<stations.length;k+=2){
      if(stations[k]>a||stations[k+2]<b||stations[k+1]!==stations[k+3])continue
      const z=j*48+sz*(17+stations[k+1]-.393)
      return {length:b-a,flat:true,
        at:(s,y=0,depth=0)=>[i*48+a+s,.12+y,z+sz*depth]}
    }
    return
  }
  const [wide,deep,r]=lot[side],radius=r-.373
  const x=17+wide-r,z=17+deep-r
  const start=Math.asin((16.149-z)/radius),end=Math.acos((16.149-x)/radius)
  return {length:(end-start)*radius,
    at(s,y=0,depth=0){
      const q=start+s/radius
      return [i*48+sx*(x+(radius+depth)*cos(q)),.12+y,j*48+sz*(z+(radius+depth)*sin(q))]
    }}
}

// Distances along a run are in metres, offsets positive toward the
// street. The game and the metalwork share the same centreline chords.
export const railings=sites.map(profile).filter(Boolean).map(run=>{
  const {at,length,flat}=run,panels=Math.max(2,Math.round(length/1.343))
  const steps=flat?1:panels*3,radius=.059,bottom=.291,top=1.022
  const segments=[],posts=[]
  for(let j=0;j<steps;j++){
    const [x,,z]=at(length*j/steps),[u,,v]=at(length*(j+1)/steps)
    const dx=u-x,dz=v-z,l=Math.hypot(dx,dz)
    segments.push({x:(x+u)/2,z:(z+v)/2,tx:dx/l,tz:dz/l,half:l/2,radius})
  }
  for(let j=0;j<=panels;j++){
    const [x,,z]=at(length*j/panels),end=j===0||j===panels
    posts.push({x,z,end,radius:end?.0955:.067,top:end?1.145:1.028})
  }
  return {...run,west:at(0)[0]<-30,panels,segments,posts,radius,bottom,top}
})

// Short sections across the bumper line keep a scrape local on each
// bar and let the metal bend without moving a post socket or grip.
const cheeks=[.401,.434,.462]
function strut(d,a,b,r,c,n=5,base=.12,closed=false){
  let from=a
  for(const h of cheeks) {
    const y=base+h
    if(y<a[1]+.014||y>b[1]-.014)continue
    const t=(y-a[1])/(b[1]-a[1])
    const next=[a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t]
    d.rod(from,next,r,c,metal,n)
    from=next
  }
  d.rod(from,b,r,c,metal,n,r,closed)
}

function standard(d,nav,{x,z,radius,top,end},palette){
  const y=.12,e=end?1:.697
  nav.wall(x,y,z,2*radius,top-y,2*radius,true)
  d.at(x,y,z,0,()=>{
    d.column(0,0,0,.143*e,.027,boot,metal,.136*e,8)
    d.column(0,.027,0,.123*e,.099,palette,metal,.091*e,8)
    d.column(0,.126,0,.099*e,.029,bronze,metal,.096*e,8)
    d.column(0,.155,0,.083*e,.087,palette,metal,.052*e,8)
    const size=h=>e*(.056-.007*(h-.242)/.477)
    let low=.242
    for(const h of [...cheeks,.719]){
      d.column(0,low,0,size(low),h-low,palette,metal,size(h),8,0,false)
      low=h
    }
    d.column(0,.707,0,.056*e,.044,bronze,metal,.062*e,8)
    d.column(0,.731,0,.064*e,.009,bevel,metal,.063*e,8,0,false)
    d.column(0,.751,0,.063*e,.119,palette,metal,.066*e,8)
    d.column(0,.87,0,.081*e,.038,bevel,metal,.081*e,8)
    // Raised bronze bead and dark quirk beneath the overhung handrest.
    // The anchor bolts live on the iron foot, outside the socket.
    d.column(0,.851,0,.07*e,.02,boot,metal,.081*e,8,0,false)
    d.column(0,.903,0,.081*e,.009,grip,metal,.067*e,8,0,false)
    d.column(0,.029,0,.127*e,.012,bronze,metal,.122*e,8,0,false)
    // The turned boot is a bolted, tapered sleeve. A worn lip picks up
    // the pavement lights and the corner leaves sit free of the core.
    d.column(0,.012,0,.146*e,.009,patina,metal,.143*e,8,0,false)
    d.column(0,.111,0,.098*e,.013,bevel,metal,.096*e,8,0,false)
    d.column(0,.154,0,.1*e,.007,grip,metal,.085*e,8,0,false)
    for(let k=0;k<4;k++)d.at(0,0,0,(k+.5)*Math.PI*.5,()=>{
      const L=[-.024*e,.083,.093*e],R=[.024*e,.083,.093*e]
      const a=[0,.036,.112*e],b=[0,.126,.086*e],q=[0,.083,.109*e]
      d.face([L,a,q],bronze,metal)
      d.face([a,R,q],bevel,metal)
      d.face([L,q,b],enamel,metal)
      d.face([q,R,b],patina,metal)
      if(end){
        // Alternating copper and dark returns of the post capital.
        const p=[0,.837,.06],t=[0,.757,.063],o=[0,.791,.073]
        d.face([t,[.019,.791,.057],o],grip,metal)
        d.face([t,o,[-.019,.791,.057]],bronze,metal)
        d.face([p,[-.019,.791,.057],o],bevel,metal)
        d.face([p,o,[.019,.791,.057]],patina,metal)
      }
    })
    if(end)for(let k=0;k<4;k++){
      const a=k*Math.PI*.5
      const x=.13*cos(a),z=.13*sin(a)
      d.column(x,.023,z,.014,.009,boot,metal,.014,7)
      d.column(x,.032,z,.011,.01,grip,metal,.009,6)
    }
    for(let k=0;k<4;k++){
      const a=(k+.5)*Math.PI*.5
      strut(d,[.055*e*cos(a),.231,.055*e*sin(a)],[.049*e*cos(a),.714,.049*e*sin(a)],.008*e,bevel,4,0)
    }
    if(!end)return
    d.column(0,.908,0,.064,.024,iron,metal,.073,8)
    d.column(0,.932,0,.07,.036,grip,metal,.052,8)
    d.column(0,.968,0,.057,.051,green,metal,.009,8)
    d.column(0,1.012,0,.017,.013,grip,metal,.006,8)
    for(let i=0;i<8;i+=2) {
      const a=i*Math.PI*.25
      d.rod([.056*cos(a),.967,.056*sin(a)],[.011*cos(a),1.016,.011*sin(a)],.004,bevel,metal,4)
    }
  })
}

// A rolled brass edge around a recessed enamel button. The raised star
// catches a different reflection on each facet as the player walks by.
function button(d,at,x,y,flat){
  const r=flat?.139:.117,n=20
  d.rod(at(x,y,-.024),at(x,y,.024),r,bronze,metal,n)
  const [u,,v]=at(x,y),[a,,b]=at(x+.01,y)
  for(const side of [-1,1]){
    const [p,,q]=at(x,y,side)
    const flip=(a-u)*(q-v)<(b-v)*(p-u)
    const face=(points,c)=>d.face(flip?points.reverse():points,c,metal)
    const circle=(h,depth,count=n)=>Array.from({length:count},(_,j)=>{
      const phi=j*2*Math.PI/count,radius=r*(count===8&&j%2?.147:h)
      return at(x+cos(phi)*radius,y+sin(phi)*radius,depth*side)
    })
    const rim=circle(1,.024),crest=circle(.841,.041),well=circle(.683,.033)
    for(let j=0;j<n;j++){
      const k=(j+1)%n
      face([rim[j],rim[k],crest[k],crest[j]],j%2?bevel:j%5?bronze:bright)
      face([crest[j],crest[k],well[k],well[j]],grip)
    }
    face(well,flat?red:green)
    // Guilloché ticks in the dark recess between each pair of compass tips.
    for(let i=0;i<4;i++){
      const a=(i+.5)*Math.PI/2
      const pin=(s,h)=>at(x+r*cos(a+s)*h,y+r*sin(a+s)*h,.036*side)
      face([pin(-.106,.59),pin(0,.21),pin(.106,.59)],bevel)
    }
    const star=circle(.64,.038,8),point=at(x,y,.057*side)
    for(let j=0;j<8;j++)face([star[j],star[(j+1)%8],point],j%2?bevel:bright)
  }
}

// The grille on a corner fans out from its cast boss. On the longer tram
// bays a pair of stepped wings frames a two-sided ruby reflector.
function grille(d,at,x,width,flat,shade,bosses){
  const middle=flat?.446:.306
  function stroke(a,y,b,h,r=.016,c=shade){
    strut(d,at(x+a*width,y),at(x+b*width,h),r,c,5,.12,h-y<.128)
  }
  if(flat){
    for(const s of [-1,1]){
      stroke(s*.372,.194,s*.372,.786,.019)
      for(let j=0;j<3;j++){
        const k=.36+.082*j
        stroke(s*.092,k,s*(.242+.063*j),k+.104,.016,j===2?bevel:shade)
      }
    }
    stroke(0,.203,0,.778,.021,bronze)
  }else{
    for(let j=-2;j<=2;j++){
      stroke(j*.021,.287,j*.206,.779,j===0?.022:.016,j%2?shade:bevel)
    }
    const bow=[]
    for(let j=-5;j<=5;j++){
      const a=.159*j
      bow.push(at(x+.339*width*sin(a),.286+.329*cos(a)))
    }
    d.chain(bow,.014,bevel,metal,5)
    // A scalloped return in each of the four spaces. The two faces of the
    // pressed leaf catch different colours under the station and shop lamps.
    // Keep everything inside the existing depth of the spokes and boss.
    const [u,,v]=at(x),[a,,b]=at(x+.01),[p,,q]=at(x,0,1)
    for(let j=-1.5;j<=1.5;j++){
      const c=j*.206
      const crest=.749-.024*Math.abs(j)
      const foot=Math.abs(j)<1?.607:.565
      const socket=b=>at(x+width*c*(foot-.236)/.543,foot,b)
      d.rod(socket(-.021),socket(.021),.016,bronze,metal,7,.016,true)
      for(const side of [-1,1]){
        const flip=((a-u)*(q-v)<(b-v)*(p-u))!==(side<0)
        const vertex=(k,y,r)=>at(x+width*(c*(y-.236)/.543+k),y,side*r)
        const face=(points,col)=>d.face(flip?points.reverse():points,col,metal)
        // Worn rims and a folded green enamel spine, riveted to the header.
        const rim=vertex(0,.779,.009),tip=vertex(0,foot,.009)
        const ridge=vertex(0,crest,.024)
        for(const s of [-1,1]){
          const edge=vertex(s*.044,crest,.011)
          const inner=vertex(s*.034,crest,.013)
          const low=vertex(0,foot+.043,.016)
          const wind=points=>s>0?points:points.reverse()
          face(wind([tip,edge,inner,low]),s>0?bevel:bronze)
          face(wind([low,inner,ridge]),s>0?pearl:enamel)
          face(wind([ridge,edge,rim]),s>0?grip:bevel)
        }
        d.rod(socket(side*.019),socket(side*.025),.009,bright,metal,6,.007,true)
      }
    }
    for(const s of [-1,1]){
      // A curl from the lowest moulding up to the outermost fan rib.
      const pt=(h,y)=>at(x+s*h*width,y)
      d.chain([pt(.114,.204),pt(.242,.295),pt(.31,.315),pt(.35,.305),
        pt(.37,.264),pt(.355,.236),pt(.32,.236),pt(.312,.263)],.011,bronze,metal,5)
      d.rod(pt(.242,.296),pt(.241,.516),.009,bevel,metal,5)
      d.rod(at(x+s*.241*width,.516,-.02),at(x+s*.241*width,.516,.02),.018,bevel,metal,6,.018,true)
      // A riveted fish-tail supports the curled foot of each pressed leaf.
      d.rod(pt(.329,.258),pt(.357,.209),.011,bevel,metal,5)
      d.rod(at(x+s*.33*width,.26,-.018),at(x+s*.33*width,.26,.018),.019,grip,metal,8,.019,true)
    }
  }
  const p=d.batch(metal).p,start=p.length
  button(d,at,x,middle,flat)
  bosses.push({start,end:p.length,centre:at(x,middle)})
}

// Sweep a single continuous handrest around the return. The brass strip
// is let into a chamfer, flush with the caps on the turned uprights.
function handrest(d,at,length,steps,shade){
  const section=[[-.024,.821],[-.038,.834],[-.038,.844],[-.034,.848],[-.038,.852],
    [-.038,.871],[-.04,.874],[-.04,.882],[-.028,.892],[-.014,.9],[-.011,.902],
    [-.008,.899],[.008,.899],[.011,.902],[.014,.9],[.028,.892],[.04,.882],[.04,.874],
    [.038,.871],[.038,.852],[.034,.848],[.038,.844],[.038,.834],[.024,.821]]
  const flank=[shade,bronze,boot,bevel,shade,patina,bevel,bronze,grip,bright,bevel]
  const finish=[...flank,grip,...flank.reverse(),boot]
  const [x,,z]=at(0,0),[u,,v]=at(length,0),[a,,b]=at(0,0,1)
  const flip=(u-x)*(b-z)<(v-z)*(a-x)
  let prev
  for(let i=0;i<=steps;i++){
    const ring=section.map(([h,y])=>at(i*length/steps,y,h))
    if(prev)for(let j=0;j<section.length;j++){
      const k=(j+1)%section.length
      const face=[prev[j],prev[k],ring[k],ring[j]]
      d.face(flip?face.reverse():face,finish[j],metal)
    }
    prev=ring
  }
}

function railing(d,nav,{at,length,flat,panels,segments,posts,bottom,top}){
  const shade=flat?iron:green,span=length/panels,steps=segments.length
  // Smooth the top at hand distance without changing the collision chords.
  handrest(d,at,length,flat?steps:steps*3,shade)
  for(let k=0;k<panels;k++){
    for(const s of [-1,1]){
      const u=(k+.5)*span+s*(.5*span-.1)
      for(const side of [-1,1]){
        const mount=(h,y,t=.043)=>at(u-s*h,y,side*t)
        // A stamped gold lozenge marks the sleeve joint below the grip.
        const q=mount(0,.851,.05),a=mount(-.023,.855),b=mount(.047,.855)
        const c=mount(0,.828),w=mount(0,.88)
        const flip=(b[0]-a[0])*(q[2]-a[2])<(b[2]-a[2])*(q[0]-a[0])
        const face=(p,c)=>d.face(flip?p.reverse():p,c,metal)
        face([a,c,q],bevel);face([q,c,b],bronze)
        face([a,q,w],grip);face([b,w,q],bevel)
      }
      // The sleeve also holds the polished lip to the post.
      d.rod(at(u-s*.021,.857),at(u,.857),.044,bronze,metal,12,.044,true)
      d.rod(at(u-s*.018,.857),at(u-s*.012,.857),.045,grip,metal,12,.045,true)
    }
  }
  for(const [y,r,c]of [[.199,.028,shade],[.779,.019,bronze]]){
    const line=[]
    for(let j=0;j<=steps;j++)line.push(at(length*j/steps,y))
    d.chain(line,r,c,metal,7)
  }
  // The collision capsule follows each chord, including the curved top
  // tube. This gives both the driver and the walker a glancing contact.
  for(const s of segments){
    const {x,z,tx,tz,half,radius}=s
    nav.wall(x,bottom,z,2*(Math.abs(tx)*half+radius),top-bottom,2*(Math.abs(tz)*half+radius),false,s)
  }
  const p=d.batch(metal).p,start=p.length,bosses=[]
  for(const post of posts)standard(d,nav,post,shade)
  const web=p.length
  for(let k=0;k<panels;k++)grille(d,at,(k+.5)*span,span,flat,shade,bosses)
  return {start,web,end:p.length,bosses}
}

export function apronIron(ctx){
  const register=railResponse(ctx)
  const finish={metal:ctx.ink(0xffffff,{vertexColors:true,lit:.764,rim:.71,metal:.721,
    scan:ctx.materials?.metal?.userData?.veins,profile:[2.67,.48,.242,.76]})}
  for(const west of [false,true]){
    const d=new Draft(finish,west?'Grand • railings':'Star • railings')
    const pieces=[]
    for(const run of railings)if(run.west===west)pieces.push({run,...railing(d,ctx.nav,run)})
    if(!d.data.size)continue
    const group=d.finish(ctx.scene)
    register(group.children[0].geometry,pieces)
    const x=west?-81:21,z=west?3:24
    ctx.reflectionLimits.push({mesh:group,x,z,range:west?81:58})
    ctx.updates.push(()=>{
      const p=ctx.camera.position
      group.visible=p.y<49&&(p.x-x)**2+(p.z-z)**2<(west?116:95)**2
    })
  }
}
