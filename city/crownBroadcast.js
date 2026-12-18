import { TAU, cos, sin, tint } from './draft.js'
import { wheel } from './movement.js'
import { leaf, side, coal, brass, copper, gold, ivory, ice, steel, bend, circuit, awningBox } from './crownWire.js'

const ceramic=0x2d6c78,amber=0xff5b24,pool=0x2daebb
const glass=[
  [.943,-2.322],[1.026,-2.176],[1.23,-1.963],[1.379,-1.682],[1.392,-1.337],
  [1.296,-1.052],[1.041,-.515],[.958,-.025],[.958,.992],[.912,1.313],
  [.753,1.549],[.498,1.717],[.271,1.771],[.224,1.864],[.186,2.041]
]

// The pyrex envelope has an out-turned shoulder above the bakelite
// socket. Follow that contour in the transparent skin and in the small
// broken strips of light picked up from the illuminated aerials.
function envelope(d){
  const point=(i,a,t=0)=>{
    const [r,y]=glass[i]
    return [sin(a)*(r+t),y,cos(a)*(r+t)]
  }
  for(let i=1;i<glass.length;i++){
    const k=i-1
    const [r,y]=glass[k],[b,h]=glass[i]
    d.column(0,y,0,r,h-y,0x538fa1,'crystal',b,32,0,false)
    for(const s of side){
      for(const [a,width,col]of [[1.459,.12,ice],[1.021,.093,0x7ccbd8],[.894,.031,0x7a9ea9]]){
        const rim=a>1.4
        if(!rim&&(i===7||i===4||i>11))continue
        const q=j=>s*(a+(rim?.012:.062)*glass[j][1])
        const w=j=>width*(rim?1:Math.max(.08,.61+.56*sin(j*1.32)))
        const f=[point(k,q(k)-w(k),.016),point(k,q(k),.016),point(i,q(i),.016),point(i,q(i)-w(i),.016)]
        const power=j=>.32+.67*cos(.814*j)**2
        leaf(d,f,col,'diffuser',[power(k),.7*power(k),.7*power(i),power(i)])
      }
      // A thinner reflection on the back edge is visible from below.
      const arc=j=>point(j,s*2.584)
      d.rod(arc(k),arc(i),.016,steel,'metal',5)
    }
  }
  for(const [i,c,r]of [[3,0x28828d,.019],[1,ice,.026],[11,ice,.014]]){
    const [x,y]=glass[i]
    d.ring(0,y,0,x,r,c,'diffuser',28)
  }
}

// This is a triode enlarged to two storeys. A tungsten heater is wrapped
// in a helical grid, between the split anode plates. It is visible from
// the curb, from either side of the doorway, and in the shop glass.
function valve(d){
  for(const [y,r,h,top,c,k]of [
    [-3.488,1.423,.143,1.481,coal],[-3.342,1.456,.097,1.398,gold,'diffuser'],
    [-3.251,1.284,.199,1.215,brass],[-3.064,1.201,.479,1.163,coal],
    [-2.592,1.201,.148,1.241,copper],[-2.449,1.238,.089,1.142,ice,'diffuser'],
    [-2.369,1.112,.173,1.037,steel],[-2.213,.562,.419,.344,pool,'diffuser'],
    [1.914,.217,.312,.238,brass],[2.174,.269,.163,.197,copper],[2.332,.143,.162,.073,gold,'diffuser']
  ])d.column(0,y,0,r,h,c,k||'metal',top,24)
  for(let j=0;j<16;j++){
    const a=j*TAU/16
    const x=sin(a),z=cos(a)
    d.rod([1.217*x,-3.057,1.217*z],[1.169*x,-2.582,1.169*z],.029,gold,'metal',6)
    d.ball(1.259*x,-2.515,1.259*z,.047,.049,.047,gold,'diffuser',6)
  }
  for(const s of side){
    // Nickel plate with open slots reveals the hot inner winding.
    for(let j=-3;j<=3;j++){
      const a=Math.PI*s*.5+j*.16
      const p=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
      const h=1.337-Math.abs(j)*.086
      for(const [u,v] of [[-h,-.762],[-.679,-.315],[-.231,.231],[.315,.679],[.762,h]]){
        d.face([p(a,.721,u),p(a+.138,.721,u),p(a+.138,.721,v),p(a,.721,v)],j%2?0x50566a:0x7a6976,'metal')
      }
      d.rod(p(a,.719,-h),p(a,.719,h),.022,j%2?steel:gold,'metal',5)
    }
    d.rod([.503*s,-2.12,0],[.473*s,1.224,0],.068,brass,'metal',7)
    for(const y of [-1.364,1.293]){
      d.block(.466*s,y,.024,.364,.113,.296,steel,'metal',.04)
      d.column(.47*s,y+.107,.022,.094,.051,brass,'metal',.062,8)
    }
    d.rod([.165*s,-1.882,.026],[.165*s,1.122,.026],.069,amber,'diffuser',7)
    d.chain([[.491*s,-1.832,0],[.652*s,-1.609,.247],[.58*s,-1.416,.327]],.032,brass,'metal',6)
  }
  for(const y of [-1.747,-1.534,1.259])d.ring(0,y,0,y>0?.516:.822,.037,gold,'diffuser',20)
  // Colour and emission of the winding vary continuously as it warms.
  const winding=(radius,turns,col,width,kind)=>{
    const n=Math.ceil(turns*12)
    const p=Array.from({length:n+1},(_,j)=>{
      const a=j*TAU*turns/n
      return [radius*sin(a),-1.346+j*2.551/n,radius*cos(a)]
    })
    d.chain(p,width,col,kind,5)
  }
  circuit(d,'heat',0,()=>winding(.26,7,tint(0xff9f47,2.182),.082,'lamp'))
  winding(.503,5.167,brass,.026,'metal')
  envelope(d)
}

function carrier(d,s){
  const p=(a,r,z)=>[s*r*cos(a),r*.727*sin(a),z]
  for(const k of side){
    const path=[[s*1.462,2.036*k,-.241],[s*3.693,k*2.535,-.242],[s*5.983,k*2.133,-.252]]
    d.chain(path,.102,copper,'metal',6)
    d.chain(path.map(([x,y,z])=>[x,y+k*.029,z+.095]),.032,gold,'diffuser',5)
  }
  for(let j=-1;j<=1;j++){
    const x=s*(3.979+j*1.687),h=4.474-Math.abs(j)*.339
    d.block(x,-h*.5,-.701,1.683,h,.687,j?coal:0x122439,'enamel',.081)
    d.block(x,-.086,-.327,1.671,.189,.614,steel,'metal',.072)
  }
  for(let k=0;k<4;k++){
    const r=2.437+k*1.117
    const space=.891-k*.086
    const arc=(z,h=0)=>Array.from({length:17},(_,j)=>p((j/8-1)*space,r+h,z))
    const points=arc(.154)
    bend(d,points,.148,coal,'metal',6)
    bend(d,arc(.187,-.122),.031,gold,'diffuser',5)
    for(const sign of side){
      const a=space*sign,b=p(a,r,.17)
      wheel(d,...b,.213,.341,brass,'metal',9)
      wheel(d,b[0],b[1],.247,.127,.092,ivory,'diffuser',9)
      d.rod(b,[b[0],b[1],-1.946],.089,brass,'metal',7)
      d.rod([b[0],b[1],-.316],[b[0],b[1],-.499],.144,gold,'metal',7)
    }
    circuit(d,'wave',k,()=>bend(d,arc(.292),.069,k===0?ivory:ice,'lamp'))
  }
  // Stepped triangular fins continue the aerial's wave at the corners,
  // cut out to keep the first storey lights visible from the opposite side.
  for(let j=0;j<5;j++){
    const u=6.705+j*.748,top=2.896-j*.372,b=-2.372+j*.25
    const a=[s*u,b,-.36],v=[s*u,top,-.411],q=[s*(u+.6),top+.311,-.156],r=[s*(u+.513),b-.355,-.211]
    leaf(d,[a,r,q,v],j%2?0x28505a:ceramic,'enamel',[.5,1.27,2,.74])
    for(const y of [b+.168,top-.132])d.rod([a[0],y,-.394],[a[0],y,-1.897],.091,steel,'metal',6)
    d.rod(q,r,.036,brass,'metal',5)
    d.rod([a[0],b+.104,-.334],[v[0],top-.127,-.383],.03,gold,'diffuser',5)
    for(const t of side){
      const y=t===1?top:b
      d.chain([[s*(u+.106),y-t*.302,-.314],[s*(u+.466),y-t*.154,-.142],[s*(u+.466),y-t*.554,-.128]],.032,t>0?ice:gold,'diffuser',5)
    }
  }
  // The high-tension lead forms a segmented arc, clamped to the bank
  // of ribs at one end and to the actual tube's anode at the other.
  const lead=[[0,2.396,.745],[.454*s,2.688,.758],[1.464*s,2.701,.683],[5.148*s,2.701,-.223],[6.384*s,2.316,-.223]]
  d.chain(lead,.057,brass,'metal',6)
  d.chain(lead.map(([x,y,z])=>[x,y+.02,z+.057]),.022,gold,'diffuser',4)
  const p1=lead.at(-1)
  for(let i=0;i<5;i++){
    const h=2.184+i*.153
    d.column(p1[0],h,p1[2],.263,.099,i%2?steel:ceramic,'metal',.182,10)
    d.ring(p1[0],h+.022,p1[2],.253,.026,ice,'diffuser',10)
  }
}

// The existing store has an eight-metre curved enamel canopy beneath
// the lettering and a small double-sided radio dial on the right return.
export function broadcast(ctx,d){
  d.at(0,9.975,1.763,0,()=>{
    for(const s of side)carrier(d,s)
    for(let j=0;j<3;j++){
      const b=j*.242
      d.block(0,-4.124+b,.072,10.163-j*1.897,.224,1.868+j*.337,coal,'metal',.131)
      d.panel(0,-4.027+b,1.016+j*.1685,9.575-j*1.897,.061,j===2?ice:gold,'diffuser')
    }
    d.column(0,-3.668,.764,1.67,.187,brass,'metal',1.617,24)
    for(const s of side){
      const x=s*.985
      d.block(x,-4.219,.206,.207,.637,3.784,copper,'metal',.047)
      d.panel(x,-4.132,2.106,.077,.448,gold,'diffuser')
      d.rod([x,-4.195,1.968],[x,-4.765,-1.645],.074,brass,'metal',6)
      d.rod([x,-4.183,1.929],[x,-4.49,.306],.036,gold,'diffuser',5)
      d.rod([x,-3.774,1.78],[x,-4.266,-1.954],.104,brass,'metal',6)
      for(const u of [1.002,3.008,4.966]){
        const v=s*u
        d.block(v,-4.179,-.823,.218,.409,2.145,steel,'metal',.031)
        d.rod([v,-4.061,.158],[v,-4.771,-1.875],.052,copper,'metal',6)
      }
    }
    d.ring(0,-3.652,.764,1.659,.036,gold,'diffuser',28)
    d.at(0,0,.764,0,()=>valve(d))
  })
  awningBox(ctx,d,0,5.683,1.583,10.188,.987,3.166)
  awningBox(ctx,d,0,5.699,2.538,3.362,6.927,3.338)
  ctx.nav.air(...d.world(0,5.131,1.096),2.266,.587,2.151)
  ctx.nav.air(...d.world(0,6.798,1.102),2.224,6.284,20.772)
  for(const s of side){
    // Lightning goes around the projecting radio dial on the right.
    const xs=s===1?8.995:8.169
    const path=[[xs-1.955,5.741],[xs-.506,6.216],[xs+.783,6.061],[xs,6.627],[xs+1.698,6.981]]
    for(const [k,r,c] of [['metal',.087,brass],['diffuser',.043,ivory]]){
      d.chain(path.map(([x,y],j)=>[x*s,y,(k==='metal'?.854:.938)+j*.012]),r,c,k,5)
    }
  }
}
