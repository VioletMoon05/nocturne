import { Draft, TAU, cos, sin } from './draft.js'
import { hoop, wheel } from './movement.js'
import { pair, coal, bronze, brass, oxidized, gilt, ivory, mint, lagoon, lapis } from './morrowMechanism.js'

// Each beat releases half a tooth. The twenty-tooth escape wheel makes
// one turn per minute. One regulator keeps solar time, the other follows
// the sidereal chapter ring of the central planetarium.
const halfPeriod=1.5,amplitude=.222
const length=9.80665*(halfPeriod/Math.PI/(1+amplitude**2/16+11*amplitude**4/3072))**2
const step=TAU/40
function run(side,arm,ratchet,t){
  // The slip clutch lets the winding shot advance the hands independently
  // of the suspended weights. These two arbors take only elapsed play time.
  const q=(side<0?t*(86400/86164)+.783:t)/halfPeriod
  const k=Math.floor(q),f=q-k
  const lift=Math.min(1,f*9.6)
  const drop=Math.min(1,Math.max(0,(f-.105)*23.1))
  const tooth=k+1.07*lift*lift*(3-2*lift)-.07*drop*drop*(3-2*drop)
  ratchet.rotation.z=side*(.022-step*tooth)
  arm.rotation.z=side*amplitude*(sin(Math.PI*q)+.00103*sin(3*Math.PI*q))
}

// Undercut brass cogs with a raked shoulder. Small brass pins anchor
// each spoke in an annular bronze rim so the backlight remains visible.
function escape(d,cool){
  const ring=.683,bronzed=cool?oxidized:bronze
  const pt=(k,r,z)=>[sin(k*TAU/20)*r,cos(k*TAU/20)*r,z]
  for(let k=0;k<20;k++){
    const profile=[[0,.739],[.431,.749],[.817,.882],[.953,.878],[1,.739]]
    for(let j=0;j<4;j++){
      const [a,r]=profile[j],[b,h]=profile[j+1]
      const A=pt(k+a,r,0),B=pt(k+b,h,0)
      d.face([pt(k+a,ring,0),pt(k+b,ring,0),B,A],j===2?gilt:brass,'metal')
      d.face([A,B,pt(k+b,h,-.119),pt(k+a,r,-.119)],bronzed,'metal')
      d.face([pt(k+a,ring,0),pt(k+a,ring,-.119),pt(k+b,ring,-.119),pt(k+b,ring,0)],bronze,'metal')
    }
    if(k%4)continue
    d.rod(pt(k,.108,-.062),pt(k,.707,-.062),.084,brass,'metal',6,.046)
    for(const s of pair)d.rod(pt(k,.504,-.046),pt(k+s*.763,.694,-.044),.039,bronze,'metal',5,.019)
    d.rod(pt(k,.125,.015),pt(k,.607,.006),.014,gilt,'shade',4,.009)
    d.ball(...pt(k,.709,.013),.023,.023,.021,ivory,'shade',5)
  }
  hoop(d,0,0,.005,.707,.022,coal,'metal',60)
  hoop(d,0,0,.007,.729,.016,gilt,'shade',60)
  wheel(d,0,0,.076,.227,.193,bronze,'metal',24)
  hoop(d,0,0,.082,.196,.03,gilt,'shade',24)
  wheel(d,0,0,.088,.144,.036,lapis,'metal',16)
  wheel(d,0,0,.118,.082,.057,brass,'metal',8)
  d.rod([-.058,-.028,.121],[.058,.028,.121],.011,coal,'metal',4)
}

function pendulum(d,cool){
  const sky=cool?mint:ivory,pop=cool?lagoon:gilt
  const v=-length
  for(const i of [-1,0,1]){
    const x=i*.081
    d.rod([x,.008,0],[x,v+.218,0],i===0?.048:.018,i===0?bronze:gilt,i===0?'metal':'shade',6)
  }
  for(const y of [-.298,-1.506,v+.47]){
    d.block(0,y,-.007,.267,.106,.133,brass,'metal',.017)
    d.panel(0,y+.032,.064,.201,.026,coal,'metal')
  }
  for(const s of pair){
    d.rod([0,0,-.063],[s*.206,.394,-.063],.097,brass,'metal',6,.061)
    d.rod([s*.206,.394,-.063],[s*.679,.678,-.063],.068,bronze,'metal',5,.041)
    d.rod([s*.707,.593,-.063],[s*.663,.774,-.063],.046,pop,'shade',4,.071)
    d.rod([s*.146,.406,-.018],[s*.61,.686,-.019],.017,gilt,'shade',4)
    d.rod([s*.083,v+.927,-.017],[s*.312,v+.282,-.017],.023,brass,'metal',5,.016)
  }
  wheel(d,0,0,.091,.186,.209,bronze,'metal',24)
  hoop(d,0,0,.094,.148,.036,gilt,'shade',24)
  wheel(d,0,0,.125,.072,.051,coal,'metal',8)
  wheel(d,0,v,.018,.454,.139,bronze,'metal',36)
  wheel(d,0,v,.076,.391,.129,brass,'metal',36)
  hoop(d,0,v,.086,.369,.059,coal,'metal',36)
  hoop(d,0,v,.028,.443,.024,gilt,'shade',36)
  hoop(d,0,v,.094,.338,.021,pop,'shade',36)
  for(let i=0;i<16;i++){
    const a=i*TAU/16
    d.rod([.149*cos(a),v+.149*sin(a),.087],[.299*cos(a),v+.299*sin(a),.087],.024,sky,'shade',4,.006)
  }
  d.ball(0,v,.096,.156,.156,.066,sky,'shade',11)
  if(cool)d.ball(.054,v+.024,.142,.133,.133,.051,lapis,'metal',11)
  d.rod([0,v-.417,-.028],[0,v-.586,-.028],.036,brass,'metal',6)
  d.column(0,v-.562,-.028,.093,.082,brass,'metal',.093,8)
}

export function regulator(ctx,d,parent,side){
  const label=side<0?'Sidereal':'Solar'
  const rotor=(key,y,z,shape)=>{
    const draft=new Draft(d.materials,'Morrow • '+label+' '+key)
    shape(draft,side<0)
    const g=draft.finish(parent)
    const [X,Y,Z]=d.world(0,y,z)
    g.position.set(X,Y,Z)
    ctx.reflectionLimits.push({mesh:g,x:X,z:Z,range:39})
    return g
  }
  const arm=rotor('pendulum',0,.332,pendulum)
  const ratchet=rotor('escape wheel',1.23,.153,escape)
  for(const y of [0,1.23])d.rod([0,y,-.134],[0,y,y?.052:.294],.166,oxidized,'metal',8)
  // Cull with the main clock so the visible casings never lose their
  // movement on an aerial pass or on the first frame back on the avenue.
  ctx.updates.push((dt,t)=>run(side,arm,ratchet,t))
}
