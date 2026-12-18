import { Draft, HALF, cos, sin } from './draft.js'
import { eastCrossing } from './viaductEast.js'
import { crossingInk, finishCrossing } from './viaductInk.js'
import { sconce, pendant, grille, footplate } from './viaductIron.js'
import { tablet, headroom } from './viaductSigns.js'
import { crossover } from './viaductApron.js'
import { ventilator } from './viaductFans.js'
import { mains } from './viaductMains.js'

// A straight approach passes through a quarter-turn into the avenue
// under the Lark. u measures distance outwards across the carriageway.
// Both gate arches are cut in the actual faces of the podium.
const radius=9.59, lead=4.31, length=lead+HALF*radius
const half=5.31, kerb=3.37, spring=3.592, crown=2.38, bends=36
const step=HALF/bends, inner=cos(.5*step)
function point(s,u,h){
  if(s<lead)return [-44.59-u,h,35+s]
  const a=(s-lead)/radius
  return [-35-(radius+u)*cos(a),h,39.31+(radius+u)*sin(a)]
}
function offset(x,z){
  if(z<=39.31)return -44.59-x
  if(x>=-35)return z-48.9
  return Math.hypot(x+35,z-39.31)-radius
}
function station(x,z){
  return z<=39.31 ? z-35 : lead+radius*Math.atan2(z-39.31,-35-x)
}
function height(s,u,wheel=false){
  const f=Math.min(s,length-s)
  const shoulder=wheel?Math.min(1,Math.max(0,(Math.abs(u)-kerb+.19)/.27)):+(Math.abs(u)>=kerb-.000002)
  return .131+.247*sin(Math.PI*s/length)**2+.078*shoulder*Math.min(1,f/1.42)
}
function rise(x,z,wheel){
  const s=station(x,z)
  let u=offset(x,z)
  // Use the actual flat chords of the sill, especially at a turn inside
  // the narrow radius where a walking foot can land right on the lip.
  if(s>lead&&Math.abs(Math.abs(u)-kerb)<.2)
    u=(u+radius)*cos((s-lead)/radius%step-.5*step)/inner-radius
  return height(s,u,wheel)-.12
}
function admits(x,z,r,y){
  const w=Math.abs(offset(x,z))+r
  if(y+r>4.088&&Math.abs(z-35.518)<r+.137&&Math.abs(x+46.995)<r+.917)return false
  return w<=half-(y>1.74?.276:.144) &&
    y+r<spring+crown*Math.sqrt(1-(w/half)**2)-(w<.59?.791:.213)
}
function room(x,z,q,wall,nx,nz){
  const u=offset(x,z)
  const gap=half-.138-Math.abs(u)
  if(Math.min(gap,wall)<=0&&gap<=wall)return null
  if(q){
    const sign=u<0?1:-1
    if(z<=39.31){q.nx=-sign;q.nz=0}
    else if(x>=-35){q.nx=0;q.nz=sign}
    else{
      const f=sign/Math.max(.0001,u+radius)
      q.nx=(x+35)*f
      q.nz=(z-39.31)*f
    }
  }
  // Where the bore meets the outside wall, clear the corner of the jamb.
  if(wall<=0)return gap
  const dist=Math.hypot(gap,wall)
  if(q){
    q.nx=(q.nx*gap+nx*wall)/dist
    q.nz=(q.nz*gap+nz*wall)/dist
  }
  return dist
}

function bore(d){
  const cuts=[0,...Array.from({length:6},(_,i)=>lead*(i+1)/6)]
  for(let i=1;i<=bends;i++)cuts.push(lead+step*radius*i)
  for(let j=1;j<cuts.length;j++){
    const s=cuts[j-1],t=cuts[j]
    const pavement=(u,v,walk,col)=>{
      const p=(a,b)=>point(a,b,height(a,walk?half:0))
      d.face([p(s,u),p(s,v),p(t,v),p(t,u)],col,'course',[[u,s],[v,s],[v,t],[u,t]])
    }
    pavement(-kerb,kerb,false,0x43415a)
    for(const dir of [-1,1]){
      pavement(dir<0?-half:kerb,dir<0?-kerb:half,true,0x927067)
      const side=(w,y,h,col,kind='enamel')=>{
        const pts=[point(s,w,y(s)),point(t,w,y(t)),point(t,w,h(t)),point(s,w,h(s))]
        const uv=[[s,y(s)],[t,y(t)],[t,h(t)],[s,h(s)]]
        d.face(dir<0?pts:pts.reverse(),col,kind,dir<0?uv:uv.reverse())
      }
      side(dir*kerb,a=>height(a,0)-.009,a=>height(a,half),0x897053)
      side(dir*half,()=>.117,()=>.784,0x252432)
      side(dir*half,()=>.784,()=>1.41,0x23505c)
      side(dir*half,()=>1.41,()=>3.317,0x79918a)
      side(dir*half,()=>3.317,()=>spring,0x1f333f)
      side(dir*(half-.051),()=>.73,()=>.787,0xb8834f,'metal')
      side(dir*(half-.035),()=>1.356,()=>1.435,0x9a673b,'metal')
      side(dir*(half-.072),()=>3.285,()=>3.591,0x805247,'metal')
      side(dir*(half-.081),()=>3.391,()=>3.434,0xffda99,'lamp')
    }
    const c=(s,k)=>{
      const a=(k-16)*Math.PI/32
      return point(s,half*sin(a),spring+crown*cos(a))
    }
    for(let i=0;i<32;i++){
      const band=i===8||i===23
      const a=(i-16)*.391
      d.face([c(s,i),c(t,i),c(t,i+1),c(s,i+1)],band?0x324d58:0x8a7c72,'enamel',
        [[s,a],[t,a],[t,a+.391],[s,a+.391]])
    }
  }
}

const coal=0x111725,green=0x234044,copper=0x854f3c,burnished=0xb5814f
const heading=s=>Math.max(0,(s-lead)/radius)
function against(d,s,dir,build){
  d.at(...point(s,dir*half,0),heading(s)+dir*HALF,build)
}
function rib(d,s){
  // The ends of the web grow thicker at each springing. The folded
  // flange throws a dark line below each of the two bands of rivets.
  const track=(i,u,w)=>{
    const a=(i-16)*Math.PI/32
    // Ease the return into the steeper vault at the wall. A constant
    // inset here would put the outer bolt in front of the head line.
    const depth=w*(1-.23*Math.max(0,(Math.abs(sin(a))-.79)/.21))
    return point(s+u,(half-depth)*sin(a),spring+(crown-depth)*cos(a))
  }
  const strips=[
    [-.18,-.018],[-.18,.073,coal],[-.137,.085,burnished],[-.115,.169,green],
    [-.068,.184,copper],[.068,.184,coal],[.115,.169,copper],
    [.137,.085,green],[.18,.073,burnished],[.18,-.018,coal]
  ]
  for(let i=0;i<32;i++){
    for(let j=1;j<strips.length;j++){
      const [x,y]=strips[j-1],[a,b,c]=strips[j]
      d.face([track(i,x,y),track(i,a,b),track(i+1,a,b),track(i+1,x,y)],c,'metal')
    }
    if(i%2===0)d.rod(track(i+.5,0,.168),track(i+.5,0,.196),.029,burnished,'metal',5,.023,true)
  }
  for(const dir of [-1,1])against(d,s,dir,()=>{
    d.block(0,.121,.016,.396,3.488,.162,green,'metal',.037)
    d.panel(0,.622,.101,.286,2.576,coal,'metal')
    for(let j=-2;j<=2;j++)d.block(j*.057,.617,.102,.018,2.652,.03,j%2?copper:green,'metal')
    for(const y of [.622,1.32,2.987,3.227]){
      d.block(0,y,.036,.42,.062,.171,copper,'metal',.032)
      d.panel(0,y+.032,.138,.35,.012,burnished,'metal')
    }
    d.block(0,.125,.026,.484,.483,.19,coal,'metal',.043)
    d.block(0,3.316,.039,.449,.283,.178,coal,'metal',.027)
    for(let j=-2;j<=2;j++){
      const top=3.511-.043*Math.abs(j)
      const y=3.351
      d.rod([0,y,.141],[.074*j,top,.141],.012,burnished,'metal',4)
    }
  })
}

function fittings(ctx,d){
  const bay=length/6
  mains(d,{point,heading,half,spring,crown,lead,bends,step,radius,length})
  d.at(...point(.518,2.405,0),Math.PI,()=>headroom(d,4.129,1.761,
    x=>spring+crown*Math.sqrt(1-((2.405+x)/half)**2)))
  for(let k=0;k<=6;k++)rib(d,k===0?.512:k===6?length-.688:k*bay)
  for(let i=0;i<6;i++){
    const s=(i+.5)*bay
    d.at(...point(s,0,spring+crown-.018),heading(s),()=>pendant(ctx,d,i>3))
    for(const dir of [-1,1]){
      if(dir<0){
        against(d,s,dir,()=>{
          if(i%2===0)sconce(ctx,d,i>3,true)
          else if(i!==5)grille(d,i===1?.806:.659,1.714,1.104,i===1?0x825335:0x22243a)
        })
      }else if(i===1||i===4){
        against(d,s,dir,()=>tablet(d,i===1?0:1,2.132))
        const shift=i===1?.994:-.998
        against(d,s+shift,dir,()=>sconce(ctx,d,i===4,true))
      }else{
        against(d,s,dir,()=>{
          if(i===3)ventilator(ctx,d,false)
          else sconce(ctx,d,i>3)
        })
        if(i===2)for(const a of [-.813,.813])
          against(d,s+a,dir,()=>grille(d,1.129,1.677,1.156,a>0?0x986036:0x231d25))
        if(i===5)against(d,s-.867,dir,()=>ventilator(ctx,d,true))
      }
      if(i===1||i===4)d.at(...point(s,dir*(kerb+.296),height(s,half)),heading(s),footplate)
    }
  }
}

export function buildViaduct(ctx){
  const fronts=ctx.openFronts??=new Set()
  fronts.add('-1,1,1')
  fronts.add('-1,1,2')
  ctx.nav.passage(-48,48,rise,admits,true,room)
  const materials=crossingInk(ctx)
  const d=new Draft(materials,'Lark • carriage arch')
  bore(d)
  crossover(d,kerb,4.381,(t,u)=>[-44.59-u,35-t,-t])
  crossover(d,kerb,4.488,(t,u)=>[-35+t,48.9+u,length+t])
  fittings(ctx,d)
  finishCrossing(ctx,d)
  eastCrossing(ctx,materials)
}
