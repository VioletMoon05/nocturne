import * as THREE from 'three'
import { TAU, sin, cos } from './draft.js'
import { plate } from './hawkersPrint.js'
import { lamp } from './ornament.js'

const scarlet=0xda3021,oxblood=0x801820,red=0xc6241a
const tyre=0x141422,iron=0x282534,chrome=0xbeaca3,gold=0xca8849
const saddle=0x662f22,flap=0x8b4327,welt=0xc67947,linen=0xffdd9e
const rear=-.555,front=.563,r=.351
const sides=[-1,1]

// Sweep a radial section in the plane of the wheel. The white sidewall,
// rolled edge and tyre are continuous on the inside as well as the outside.
function hoop(d,x,y,profile,start=0,end=TAU,n=42) {
  for(let i=0;i<n;i++){
    const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n
    const at=(a,[r,z])=>[x+r*cos(a),y+r*sin(a),z]
    for(let j=1;j<profile.length;j++){
      const p=profile[j-1],q=profile[j]
      d.face([at(a,p),at(b,p),at(b,q),at(a,q)],p[2],'metal')
    }
  }
}
function wheel(d,f,x) {
  hoop(d,x,r,[[.309,0,chrome],[.312,-.019,red],[.321,-.021,linen],[.332,-.024,tyre],
    [.344,-.017,tyre],[r,0,tyre],[.344,.017,tyre],[.332,.024,linen],
    [.321,.021,red],[.312,.019,chrome],[.309,0]])
  d.rod([x,r,-.061],[x,r,.061],.018,chrome,'metal',10,.018,true)
  for(const side of sides){
    const hub=(a,b,h,col)=>d.rod([x,r,side*a],[x,r,side*b],h,col,'metal',10,h,true)
    hub(.031,.039,.031,oxblood)
    hub(.047,.061,.024,chrome)
    hub(.063,.078,.012,gold)
    for(let i=0;i<16;i++) {
      const a=TAU*(i+(side<0?.5:0))/16,b=a+(i%2?.887:-.887)
      d.rod([x+.028*cos(b),r+.028*sin(b),side*.034],[x+.313*cos(a),r+.313*sin(a),side*.004],.00176,chrome,'metal',4)
    }
    for(const a of x<0?[2.456,3.173]:[.924,2.947]){
      f.rod([x,r,.055*side],[x+.365*cos(a),r+.365*sin(a),.032*side],.0031,chrome,'metal',4)
    }
  }
  // The curled mudguards flare at the lip, just clear of the wheel.
  const p=[[.354,-.034,oxblood],[.365,-.034,linen],[.368,-.031,scarlet],
    [.374,0,scarlet],[.368,.031,linen],[.365,.034,oxblood],[.354,.034]]
  hoop(d,x,r,p,x<0?.58:.644,x<0?3.468:3.166,24)
  if(x<0) {
    d.rod([x-.372,.356,0],[x-.406,.352,0],.031,chrome,'metal',10,.027,true)
    d.ball(x-.409,.352,0,.011,.023,.023,0xe11c0f,'shade',8)
  }
}

function drive(d,f) {
  const x=-.091,y=.287
  // Chain loop tangent to a 44 tooth wheel and the single rear sprocket.
  hoop(d,x,y,[[.101,.059,chrome],[.101,.076,gold],[.083,.076,chrome],[.083,.059,chrome],[.101,.059]],0,TAU,30)
  for(let i=0;i<5;i++){
    const a=i*TAU/5+.51
    d.rod([x,y,.066],[x+.089*cos(a),y+.089*sin(a),.066],.013,chrome,'metal',5,.008)
    f.ball(x+.091*cos(a),y+.091*sin(a),.079,.005,.005,.004,gold,'metal',5)
  }
  d.rod([rear,r,.05],[rear,r,.067],.043,iron,'metal',12,.043,true)
  for(const sign of sides){
    d.rod([rear,.35+.041*sign,.066],[x,y+.099*sign,.066],.006,iron,'metal',5)
    const u=x+.136*sign,v=y-.092*sign
    d.rod([x,y,.071*sign],[u,v,.091*sign],.017,chrome,'metal',6,.01,true)
    d.rod([u,v,.078*sign],[u,v,.187*sign],.007,gold,'metal',6,.007,true)
    f.block(u,v-.012,.146*sign,.082,.017,.093,chrome,'metal',.006)
    for(const edge of sides)f.block(u+.026*edge,v+.004,.146*sign,.017,.009,.094,tyre,'metal')
  }
  d.block(-.323,.385,.064,.471,.033,.035,red,'metal',.011)
  f.panel(-.323,.398,.082,.431,.004,linen,'metal')
  d.rod([x,y,-.081],[x,y,.094],.029,oxblood,'metal',10,.025,true)
  // Bifurcated centre stand. Its shoes bear on the pavement.
  for(const s of sides){
    d.rod([-.191,.302,0],[-.256,.009,.168*s],.01,iron,'metal',6,.007)
    f.block(-.253,.001,.165*s,.056,.013,.04,tyre,'metal',.007)
  }
}

function skeleton(d,f) {
  const hub=[-.091,.287,0],lug=[-.242,.836,0]
  const neck=[.289,.865,0],foot=[.335,.707,0]
  for(const [a,b,width] of [[lug,neck,.021],[foot,hub,.024],[hub,lug,.021],[neck,foot,.029]]){
    d.rod(a,b,width,scarlet,'metal',10)
    for(const s of sides) {
      const at=t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),s*width*.98]
      f.rod(at(.087),at(.914),.00174,linen,'metal',4)
    }
    for(const u of [.073,.912]){
      const at=t=>a.map((v,i)=>v+(b[i]-v)*t)
      f.rod(at(u),at(u+.014),width+.0019,gold,'metal',9)
    }
  }
  for(const s of sides){
    const fork=[front,r,.049*s],dropout=[rear,r,.046*s]
    d.chain([[.335,.711,0],[.349,.667,.05*s],[.437,.434,.05*s],[.476,.387,.05*s],fork],.014,scarlet,'metal',7)
    d.rod(dropout,lug,.011,red,'metal',7,.014)
    d.rod(dropout,hub,.012,red,'metal',7,.016)
    f.rod([.346,.689,.051*s],[.373,.595,.05*s],.015,gold,'metal',8,.013)
  }
  // A double-faced, pinstriped delivery badge hangs below the crossbar.
  d.block(-.02,.661,0,.364,.171,.015,gold,'metal',.007)
  for(const s of sides) {
    d.at(-.02,0,0,s<0?Math.PI:0,()=>d.panel(0,.668,.008,.351,.157,0xffefcb,'lettering',plate('run')))
    f.column(-.02+.131*s,.828,0,.009,.028,gold,'metal',.009,7)
  }
}

function perch(d,f) {
  d.rod([-.232,.795,0],[-.265,.937,0],.015,chrome,'metal',9)
  d.rod([-.249,.865,0],[-.257,.892,0],.021,iron,'metal',8)
  for(const s of sides){
    f.chain([[-.146,.964,s*.028],[-.226,.92,s*.038],[-.335,.918,s*.061]],.006,iron,'metal',5)
    const spring=Array.from({length:21},(_,i)=>[-.335+.018*sin(TAU*i/6),.918+i*.0023,s*.061+.018*cos(TAU*i/6)])
    f.chain(spring,.0038,gold,'metal',4)
  }
  d.ball(-.307,.97,0,.106,.028,.101,saddle,'metal',12)
  d.ball(-.204,.968,0,.108,.019,.042,flap,'metal',10)
  for(let i=0;i<7;i++)f.ball(-.307-.1*cos(.46*i-1.38),.972,.098*sin(.46*i-1.38),.005,.005,.005,gold,'metal',5)
  // A black dispatch pouch with a folded programme behind the flap.
  for(const z of [-.092,.092]){
    d.chain([[rear,r,z*.54],[-.753,.765,z],[-.353,.765,z],[-.235,.825,0]],.007,iron,'metal',5)
    f.rod([rear,r,z*.54],[-.456,.766,z],.006,iron,'metal',5)
  }
  for(let i=0;i<4;i++)d.block(-.729+i*.114,.754,0,.051,.017,.207,flap,'metal')
  f.at(-.565,0,.121,.028,()=>{
    f.block(0,.498,0,.299,.224,.093,0x342231,'metal',.024)
    f.block(0,.631,.012,.312,.101,.103,0x554035,'metal',.015)
    f.block(-.018,.699,.032,.258,.094,.013,0xf2c381,'metal')
    f.panel(-.018,.729,.04,.252,.063,0xffefd4,'lettering',plate('set'))
    for(const x of [-.092,.092]){
      f.block(x,.578,.066,.023,.187,.013,saddle,'metal')
      f.block(x,.617,.074,.036,.036,.005,gold,'metal')
      f.block(x,.625,.077,.024,.021,.003,flap,'metal')
      f.ball(x,.591,.075,.004,.004,.004,chrome,'metal',5)
    }
    f.panel(0,.637,.064,.247,.003,welt,'metal')
  })
}

function handlebars(d,f) {
  d.rod([.29,.855,0],[.242,1.038,0],.014,chrome,'metal',9)
  d.rod([.285,.878,0],[.277,.907,0],.024,gold,'metal',10)
  d.rod([.242,1.035,0],[.315,1.062,0],.017,chrome,'metal',8)
  for(const s of sides){
    const at=(u,v,z)=>[u,v,z*s]
    const bend=[at(.315,1.062,0),at(.318,1.066,.123),at(.303,1.079,.21),at(.269,1.094,.26),at(.219,1.108,.285)]
    d.chain(bend,.014,chrome,'metal',8)
    for(const p of bend.slice(1,-1))f.ball(...p,.0143,.0143,.0143,chrome,'metal',7)
    d.rod(at(.23,1.106,.281),at(.102,1.118,.311),.019,saddle,'metal',9,.021,true)
    for(const [x,y,z] of [[.223,1.107,.283],[.109,1.118,.309]])f.rod(at(x,y,z),at(x-.006,y,z+.001),.022,gold,'metal',9,.022,true)
    f.chain([at(.239,1.102,.274),at(.217,1.106,.241),at(.139,1.1,.244)],.005,chrome,'metal',6)
    const cable=Array.from({length:15},(_,i)=>{
      const t=i/14
      return at(.239+.104*t+.035*sin(t*Math.PI),1.106-.402*t+.124*sin(t*Math.PI),.251-.204*t+.031*sin(2*Math.PI*t))
    })
    f.chain(cable,.0029,tyre,'metal',4)
  }
  f.column(.29,1.078,.231,.011,.019,iron,'metal',.011,7)
  f.ball(.293,1.11,.228,.033,.019,.033,gold,'metal',10)
  f.column(.293,1.129,.228,.007,.006,chrome,'metal',.007,7)
  f.rod([.283,1.116,.217],[.26,1.109,.185],.004,chrome,'metal',5)
  f.ball(.259,1.108,.181,.009,.007,.008,tyre,'metal',5)
}

function carrier(ctx,d,f) {
  const x=.612
  for(const s of sides){
    const axle=[front,r,.054*s],stay=[.786,.771,.167*s]
    d.rod(axle,stay,.008,iron,'metal',6)
    d.rod([.292,.848,.028*s],[.421,.779,.16*s],.009,chrome,'metal',6)
    d.block(x,.755,.162*s,.422,.019,.016,iron,'metal')
  }
  d.block(x,.774,0,.409,.016,.399,welt,'metal',.018)
  d.block(x,.793,0,.374,.287,.28,0xbd8046,'metal',.023)
  for(const h of [.809,.866,.906,.964,1.085])f.block(x,h,0,.366,.002,.282,saddle,'metal')
  for(const u of [x-.114,x+.114])f.block(u,.79,0,.013,.294,.293,linen,'metal')
  d.at(x,0,0,Math.PI,()=>d.panel(0,1.007,.152,.344,.043,0xffe9c2,'lettering',plate('stamp')))
  // The printed sleeve stands proud of the parcel. Leave its viewing hole
  // and title visible over the top rail, with the dispatch slip below.
  for(let i=0;i<3;i++){
    const z=.148+i*.014
    d.block(x+i*.006,.792,z,.32,.314+.022*i,.011,[0xe8b679,0x663526,0xecc593][i],'metal')
  }
  d.panel(x+.012,.832,.182,.316,.315,0xffe8bf,'lettering',plate('disc'))
  for(const h of [.8,.945]){
    const path=[[x-.207,h,-.202],[x-.207,h,.202],[x+.207,h,.202],[x+.207,h,-.202],[x-.207,h,-.202]]
    d.chain(path,.008,red,'metal',6)
  }
  for(const side of sides)for(let i=-3;i<=3;i++){
    const u=i*.069
    f.column(x+u,.796,.202*side,.003,.149,gold,'metal',.003,5)
    if(i!==3&&i!==-3)f.column(x+.207*side,.796,u,.003,.149,gold,'metal',.003,5)
  }
  f.block(x,.92,.216,.067,.049,.01,iron,'metal',.004)
  f.rod([x-.037,.965,.216],[x+.037,.965,.216],.009,gold,'metal',8,.009,true)
  f.block(x,.907,.226,.057,.029,.006,gold,'metal')
  f.ball(x,.924,.231,.006,.006,.003,iron,'metal',6)
  // The hooded headlamp clips to the road side of the carrier.
  const bulb=[.904,.916,.178]
  d.rod([.811,.914,.131],bulb,.031,iron,'metal',10,.066)
  d.rod(bulb,[.926,.916,.188],.067,gold,'metal',14,.065,true)
  d.rod([.926,.916,.188],[.934,.916,.192],.058,0xffdd95,'shade',14,.053,true)
  const glass=[.934,.916,.192]
  d.ball(...glass,.009,.041,.031,0xfff3d4,'shade',9)
  lamp(ctx,...d.world(...glass),0xffac53,.624,.203,1.93,.638,'sconce')
}

// Clip the top edge. Each strip of paper turns about the previous one,
// preserving the printed length even as a streetcar lifts its free corner.
function dispatch(ctx,d,group) {
  const w=.286,h=.139,rows=9,cols=4,n=(rows+1)*(cols+1)
  const a=new THREE.BufferGeometry(),uv=new Float32Array(n*2),tri=[]
  const pos=new THREE.BufferAttribute(new Float32Array(n*3),3)
  const data=plate('note')
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const k=j*(cols+1)+i
    uv[2*k]=data[0][0]+(data[1][0]-data[0][0])*i/cols
    uv[2*k+1]=data[2][1]+(data[0][1]-data[2][1])*j/rows
    if(i<cols&&j<rows)tri.push(k,k+cols+1,k+cols+2,k,k+cols+2,k+1)
  }
  a.setAttribute('position',pos.setUsage(THREE.DynamicDrawUsage))
  a.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3).fill(1),3))
  a.setAttribute('uv',new THREE.BufferAttribute(uv,2))
  a.setIndex(tri)
  a.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,-.067,.04),.236)
  const paper=new THREE.Mesh(a,d.materials.lettering)
  paper.name='Long Play • six o’clock delivery'
  paper.position.set(...d.world(.612,.938,.222))
  group.add(paper)
  ctx.reflectionLimits.push({mesh:paper})
  let cars,seen=-1,wind=0
  function bend(t){
    for(let i=0;i<=cols;i++){
      const s=i/cols
      let y=0,z=0
      pos.setXYZ(i,w*(s-.5),0,0)
      for(let j=1;j<=rows;j++){
        const u=j/rows
        const arc=u*(.134+.084*s+.046*sin(t*2.81+s)+wind*(.58+.61*s+.28*sin(21*t-3*u+s)))
        y-=cos(arc)*h/rows
        z+=sin(arc)*h/rows
        pos.setXYZ(j*(cols+1)+i,w*(s-.5),y,z)
      }
    }
    pos.needsUpdate=true
  }
  bend(0)
  return (t,d2)=>{
    paper.visible=d2<26**2
    if(!paper.visible)return
    const dt=t-seen
    // Cars are added alongside the district after its architecture is built.
    if(!cars)cars=(ctx.scene.parent||ctx.scene).children.filter(o=>o.name==='24 • Star Avenue streetcar'&&o.position.z>24)
      .map(o=>({p:o.position,x:o.position.x}))
    wind=dt>0&&dt<.16?wind*Math.exp(-3.87*dt):0
    for(const car of cars){
      const x=car.p.x,dx=Math.abs(x-car.x)
      car.x=x
      if(dt<=0||dt>=.16||dx>dt*14)continue
      const passing=Math.max(0,Math.min(1,(10-Math.abs(x-paper.position.x))*.18))
      wind=Math.max(wind,passing*Math.min(1,dx/(5*dt)))
    }
    seen=t
    bend(t)
  }
}

export function courier({ctx,main:d,close:f,group,shadow,wall}) {
  for(const x of [rear,front]){
    shadow(x,0,.294,.068)
    wheel(d,f,x)
  }
  shadow(-.13,0,.815,.232)
  for(const s of sides)shadow(-.253,.165*s,.092,.048)
  skeleton(d,f)
  drive(d,f)
  perch(d,f)
  handlebars(d,f)
  carrier(ctx,d,f)
  wall(0,0,0,1.91,.761,.372)
  wall(.211,.758,0,1.475,.43,.538)
  wall(.16,0,0,1.428,.76,.504)
  return dispatch(ctx,d,group)
}
