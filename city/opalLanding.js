import { Draft, TAU, cos, sin } from './draft.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { enamel, cabochon, glassDrop } from './opalGlass.js'

const ink=0x141225,amber=0xc48042,bronze=0x774132,gilt=0xe9ac60
const teal=0x356b7d,claret=0x7b2941,ivory=0xffdfa0
const sweep=1.34

// The mechanical dial follows the height of the elevator car. Its
// hand is a single tiny mesh with a local hinge in the fixed arch.
function shaftIndicator(ctx,d,y) {
  const hand=new Draft(ctx.materials,'Grand Lift • position hand')
  const toe=[0,-.094,0],tip=[0,1.245,0],centre=[0,.52,.031]
  for(const s of [-1,1]) {
    const shoulder=[s*.079,.387,0]
    hand.face([toe,shoulder,centre],s<0?bronze:amber,'shade')
    hand.face([tip,shoulder,centre],s<0?ivory:gilt,'shade')
  }
  hand.ball(0,1.169,.015,.024,.035,.022,0xfff9ce,'shade',7)
  const marker=hand.finish(ctx.scene)
  marker.position.set(...d.world(0,y,.327))
  marker.rotation.order='YXZ'
  marker.rotation.y=Math.PI
  const step=()=>{
    const p=ctx.camera.position
    marker.visible=p.y>69&&p.z<12.586&&p.z> -51&&Math.abs(p.x)<43
    const rise=Math.max(0,Math.min(1,((ctx.nav.liftY??96)-.12)/95.88))
    marker.rotation.z=(1-2*rise)*sweep
  }
  step()
  ctx.updates.push(step)
}

function portiere(d) {
  const p=(a,r,h,z)=>[r*sin(a),4.363+h*cos(a),z]
  const arc=(r,h,z,t,c,kind='metal')=>d.chain(Array.from({length:33},(_,i)=>p((i-16)*TAU/64,r,h,z)),t,c,kind,5)
  arc(1.609,1.722,.318,.021,bronze)
  arc(1.471,1.508,.306,.011,gilt)
  for(let i=0;i<16;i++){
    const a=(i-8)*TAU/32,b=a+TAU/32
    const l=p(a,1.546,1.614,.296),r=p(b,1.546,1.614,.296),m=p((a+b)*.5,1.431,1.47,.311)
    enamel(d,[l,m,r],[0x572637,i%2?0xa4673f:0x814735,0x211a2e])
    d.rod(l,r,.012,i%2?0xad6a3b:bronze,'metal',5)
  }
  for(const s of [-1,1])for(const r of [1.47,1.608]){
    d.block(s*r,.289,.313,.027,4.076,.027,r>1.5?bronze:0xad6a3b,'metal')
  }
  for(const j of [-1,1]) {
    const x=j*1.457
    d.block(x,.731,.311,.189,.211,.052,ink,'metal')
    d.block(x,3.654,.312,.227,.227,.046,bronze,'metal')
    glassDrop(d,x,3.637,.361,.103,.213,0xb9793b)
  }
  cabochon(d,0,6.125,.349,.141,.168,amber,0xe7ad76,0x542330,12)
}

export function landing(ctx,d) {
  // The open span remains 3.42 m high. Every piece sits on the hotel
  // side of the fixed header, above the jamb or within the pier radius.
  const y=4.558
  d.block(0,3.459,.041,3.812,.775,.205,ink,'marble',.052)
  for(const [h,r,c] of [[3.448,.041,bronze],[3.507,.019,gilt],[4.196,.034,gilt],[4.248,.057,bronze]]) {
    d.block(0,h,.151,3.873,r,.091,c,'metal',.018)
  }
  label(d,'GRAND LIFT',0,3.561,.163,3.294,.628,ivory)
  for(const s of [-1,1]){
    const x=s*1.726
    d.block(x,3.512,.158,.091,.64,.072,bronze,'metal')
    glassDrop(d,x,3.883,.219,.173,.323,0xd9904b,claret)
    d.block(s*1.391,4.305,.099,.814,.175,.126,ink,'metal')
    for(const u of [1.559,1.617,1.691]){
      const h=1.08+.29*sin((u-1.551)*14.57)
      d.block(s*u,4.351,.146,.041,h,.064,bronze,'metal')
      d.block(s*u,4.547,.184,.012,h-.285,.032,gilt,'metal')
    }
    for(let i=0;i<7;i++){
      const x=s*(.141+i*.209)
      d.block(x,6.183,.089,.121,.566-i*.062,.119,bronze,'metal')
      d.block(x,6.188,.154,.053,.541-i*.062,.024,i%2?0x6c3833:0xb77646,'shade')
    }
  }
  const p=(a,r,z)=>[sin(a)*r,y+cos(a)*r,z]
  for(let i=0;i<32;i++){
    const a=(i/32-.5)*Math.PI,b=((i+1)/32-.5)*Math.PI
    const color=i%2?0x1e2b3e:0x132637
    enamel(d,[[0,y,.112],p(a,1.504,.103),p(b,1.504,.103)],[0x72402b,color,ink])
    enamel(d,[p(a,.798,.154),p(a,1.076,.152),p(b,1.076,.152),p(b,.798,.154)],
      [ink,i%2?teal:0x26404c,teal,0x161629])
    d.rod(p(a,.244,.197),p(a,.765,.183),.013,i%2?bronze:amber,'metal',5)
    const u=sweep*(i/31*2-1)
    const long=i===0||i%4===3
    d.rod(p(u,long?1.129:1.245,.224),p(u,1.379,.223),long?.017:.009,long?ivory:amber,'shade',5)
    if(long)d.ball(...p(u,1.424,.232),.029,.029,.015,gilt,'shade',6)
  }
  for(const [r,w,c,z] of [[.779,.019,amber,.193],[1.082,.013,bronze,.212],[1.488,.032,gilt,.166],
      [1.546,.047,bronze,.133],[1.608,.018,amber,.147]]){
    d.chain(Array.from({length:41},(_,j)=>p((j/40-.5)*Math.PI,r,z)),w,c,'metal',5)
  }
  d.block(0,y-.068,.157,3.237,.067,.237,bronze,'metal')
  d.block(0,y-.024,.276,3.276,.033,.044,gilt,'metal')
  d.rod([0,y,.161],[0,y,.397],.161,ink,'metal',16,.179,true)
  cabochon(d,0,y,.413,.181,.173,gilt,0x8edada,teal,16)
  shaftIndicator(ctx,d,y)
  lamp(ctx,...d.world(0,y,.539),0xff9744,2.766,.176,4.317,1.393)
}

export function landingColumns(ctx,d) {
  for(const s of [-1,1]){
    const x=s*2.21
    for(const h of [1.92,2.009,3.271,3.387,4.626,6.492]){
      d.column(x,h,12.66,.338,.027,bronze,'metal',.337,14,0,false)
    }
    for(let i=-3;i<=3;i++){
      const a=.318*i,u=x+.329*sin(a),z=12.66-.329*cos(a)
      const h=.914-.156*Math.abs(i)
      for(const b of [1.86-h,3.429,4.663]){
        d.rod([u,b,z],[u,b+h,z],.014,amber,'metal',5)
      }
    }
    d.at(x,2.643,12.66,Math.PI,()=>{
      d.block(0,-.599,.288,.244,1.193,.062,ink,'metal',.021)
      d.column(0,-.38,.313,.079,.725,0xe1a361,'shade',.084,8)
      d.column(0,.34,.313,.084,.242,bronze,'metal',.024,8)
      d.column(0,-.611,.313,.016,.238,amber,'metal',.081,8)
      for(const k of [-1,1])d.rod([k*.041,-.374,.382],[k*.041,.349,.382],.008,gilt,'metal',5)
      lamp(ctx,...d.world(0,0,.509),0xffb262,1.411,.396)
    })
  }
  d.at(6.906,0,12.93,Math.PI,()=>portiere(d))
}
