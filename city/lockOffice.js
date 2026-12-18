import { Draft, sin, cos, tint, random } from './draft.js'
import { glint } from './tidework.js'
import { side,curve,joint,coal,bronze,oldBrass,brass,slate,pine,glow } from './lockIron.js'
import { print,ledgerInk } from './lockPaper.js'

const ox=226.186,oz=-92.263
const burgundy=0x6a3327,wax=0xc39f68

// A backlit clerk, pitched a little forward over the open ledger. Only this
// little silhouette moves. The sill and the wire grille mask the pivot.
function clerk(ctx,group){
  const figure=new Draft(ctx.materials,'Blackwater • night clerk')
  const coat=0x291e22,hat=0x1b1c21
  const ball=(x,y,z,a,b,h,c)=>figure.ball(x,y,z,a,b,h,c,'shade',7)
  const rod=(a,b,r,c,q)=>figure.rod(a,b,r,c,'shade',6,q)
  ball(.017,.196,0,.237,.316,.136,coat)
  rod([-.171,.359,.026],[-.298,.145,.169],.092,coat,.062)
  rod([-.298,.145,.169],[-.438,.031,.31],.063,coat,.046)
  rod([.168,.35,.028],[.241,.158,.179],.097,coat,.056)
  rod([.241,.158,.179],[.052,.03,.319],.066,coat,.053)
  ball(.015,.046,.324,.066,.038,.044,0x5c3926)
  rod([.046,.051,.322],[-.043,.251,.293],.009,hat,.005)
  rod([.038,.365,0],[-.004,.514,.061],.102,0x512e1d,.093)
  ball(.023,.458,.011,.127,.068,.098,0x765442)
  ball(-.014,.597,.085,.117,.151,.118,0x472625)
  ball(-.063,.562,.168,.072,.082,.047,0x573023)
  ball(-.121,.58,.168,.04,.025,.033,0x573023)
  ball(.039,.613,.04,.102,.136,.104,hat)
  ball(-.052,.664,.134,.179,.024,.145,hat)
  ball(-.001,.725,.058,.156,.084,.148,hat)
  rod([-.005,.664,.08],[.003,.708,.076],.133,0x865c31,.146)
  const clerk=figure.finish(group)
  clerk.position.set(ox-.329,1.033,oz-.169)
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position
    clerk.visible=Math.abs(p.x-ox)<26&&p.z<oz&&p.z>oz-25&&p.y<7
    if(!clerk.visible)return
    const lift=Math.max(0,sin(.478*t-1.16))**9
    clerk.rotation.set(-.198+.172*lift+.028*sin(3.871*t),Math.PI-.355*lift,-.022+.048*sin(2.78*t))
  })
}

function counter(ctx,n){
  n.block(0,.952,.434,3.868,.086,.497,bronze,'metal',.023)
  n.block(0,.977,.678,3.873,.047,.023,oldBrass,'metal')
  // The banker’s lamp, register, sloping volumes and a string of queue tags.
  const x=-.613,z=.334
  n.column(x,1.038,z,.111,.052,bronze,'metal',.069,9)
  n.column(x,1.089,z,.023,.412,oldBrass,'metal',.019,7)
  n.rod([x,1.476,z],[x+.134,1.567,z+.014],.019,brass,'metal')
  n.block(x+.153,1.506,z+.013,.398,.122,.172,0x0b694c,'metal',.036)
  n.block(x+.153,1.49,z+.021,.361,.021,.146,tint(0xffd48d,2.12),'lamp')
  glint(ctx,n,x+.153,1.471,z+.078,glow,.484,.79,.274)
  for(let i=0;i<6;i++){
    const y=1.042+.059*i
    n.block(-1.333+.018*sin(i*3),y,.385,.424,.056,.296,i%2?burgundy:pine,'stone')
    n.panel(-1.333+.018*sin(i*3),y+.011,.534,.373,.029,wax)
  }
  for(let j=0;j<3;j++)n.column(1.368+.087*j,1.046,.391,.035,.298+.042*j,wax,'stone',.041,6)
  n.block(1.464,1.046,.397,.348,.216,.207,pine,'metal')
  for(const s of side)n.face([[.296,1.064,.554],[.296,1.064,.34],[.296+s*.235,1.101,.34],[.296+s*.235,1.101,.554]],0xe8ba6c,'shade')
  for(let i=0;i<14;i++){
    const a=-1.594+.244*i
    n.block(a,2.238,.302,.031,.123,.034,coal,'metal')
    n.panel(a,2.194-.052*(i%3),.318,.081,.098,i%4?0xbe995a:0xa34822)
  }
}
function window(ctx,d,n){
  const w=2.041
  d.block(0,.338,-.077,w*2+.356,2.517,.358,pine,'metal')
  d.panel(0,.687,.108,3.922,1.889,0xb66723,'lamp')
  print(n,'shelves',0,.687,.114,3.922,1.889,tint(0xffffff,1.21))
  for(const s of side){
    const x=1.992*s
    d.block(x,.294,.281,.304,2.414,.513,bronze,'metal',.046)
    n.block(x,.462,.558,.203,2.063,.061,oldBrass,'metal')
    n.block(x,.515,.596,.129,1.988,.026,pine,'metal')
    for(const a of [-.059,.059])n.panel(x+a,.571,.615,.013,1.903,brass,'metal')
    for(const y of [.302,.593,2.357,2.422])d.block(x,y,.291,.378,.083,.593,slate,'metal',.032)
    // The shutters behind the hoops are raised, except over the pigeonholes.
    for(let j=0;j<7;j++){
      const h=2.398-.067*j
      n.block(s*1.469,h,.495,.775,.035,.097,j%3===0?bronze:0x715344,'metal')
    }
    for(const t of [.946,1.772])d.block(s*t,.527,.489,.073,1.951,.134,coal,'metal')
    for(const t of [1.213,1.492]){
      n.block(s*t,1.036,.551,.024,1.126,.024,bronze,'metal')
      n.block(s*t,1.378,.551,.052,.072,.056,oldBrass,'metal')
    }
  }
  d.block(0,.242,.263,4.35,.714,.698,pine,'metal')
  for(let j=-2;j<=2;j++){
    n.block(.738*j,.376,.617,.686,.448,.054,bronze,'metal')
    n.panel(.738*j,.404,.649,.606,.386,pine,'metal')
  }
  print(n,'hours',0,.427,.664,2.656,.298,tint(0xffddaa,1.083))
  // A separate punched-brass screen protects the open service window.
  for(let j=0;j<9;j++){
    const u=j*.217-.868
    n.block(u,1.771,.551,.024,.673,.027,coal,'metal')
    if(Math.abs(j-4)>2)n.block(u,1.038,.551,.024,.742,.027,coal,'metal')
  }
  n.block(0,1.768,.551,1.983,.047,.058,oldBrass,'metal')
  n.block(0,2.173,.566,1.983,.029,.053,bronze,'metal')
  counter(ctx,n)
  d.block(0,2.445,.358,4.311,.647,.513,0x1f332f,'metal',.038)
  print(n,'name',0,2.478,.618,3.566,.568,tint(0xfff0bb,1.434))
  for(const y of [2.429,3.044])d.block(0,y,.375,4.359,.068,.639,oldBrass,'metal',.033)
  for(const s of side){
    d.block(1.962*s,2.503,.615,.237,.507,.119,bronze,'metal',.026)
    d.ball(1.964*s,2.779,.711,.081,.097,.066,tint(0xffbc53,1.963),'lamp',6)
    glint(ctx,d,1.961*s,2.779,.739,glow,.573,1.648,.34)
  }
  const fan=(a,y=0,z=.407)=>[-1.947*cos(a),3.084+(.915+y)*sin(a),z]
  const rim=curve(18,t=>fan(t*Math.PI,0,.565))
  for(let j=0;j<18;j++){
    const a=j*Math.PI/18,b=(j+1)*Math.PI/18
    d.face([[0,3.084,.398],fan(b),fan(a)],j%3===1?0x944a28:0x663923,'lamp')
    n.rod(fan(a,0,.574),[0,3.084,.574],.022,coal,'metal',4)
  }
  d.chain(rim,.073,pine,'metal',6)
  n.chain(curve(18,t=>fan(t*Math.PI,-.134,.583)),.024,oldBrass,'metal',5)
  print(n,'arrow',0,3.076,.604,.506,.613)
  const p=d.world(0,1.716,1.04)
  ctx.lights.push({x:p[0],y:p[1],z:p[2],color:0xff9d42,radius:5.926,strength:1.28})
  glint(ctx,d,.284,1.738,.57,0xff9231,.992,3.664,.201)
}
function veneer(d,n){
  const r=random(41186)
  const point=(i,w,z)=>{
    const a=Math.PI*i/23
    return [-(2.324+w)*cos(a),2.512+(1.624+w)*sin(a),z]
  }
  for(let i=0;i<23;i++){
    const a=i+.039,b=i+.961,h=i===11?.334:.204,z=i===11?.583:.482
    d.face([point(a,0,z),point(b,0,z),point(b,h,z),point(a,h,z)],tint(0x927557,.68+r()*.621),'lockStone')
    d.face([point(a,0,.241),point(b,0,.241),point(b,0,z),point(a,0,z)],0x3a2421,'stone')
    n.rod(point(a,.024,z+.024),point(b,.024,z+.024),.017,oldBrass,'metal',4)
    if(i%3===1)print(n,'salt',...point(i+.5,.024,z+.032),.219,.101,0x839591)
  }
  for(const s of side){
    const x=2.796*s
    d.block(x,.311,.436,.681,2.141,.083,0x806760,'lockStone')
    print(n,'salt',x,.657,.484,.601,1.803)
    n.column(2.399*s,.098,.531,.074,2.334,bronze,'metal',.081,7)
    for(let j=0;j<4;j++)n.column(2.399*s,.236+.643*j,.531,.086,.067,oldBrass,'metal',.088,8)
    n.block(2.679*s,1.115,.495,.443,.647,.041,bronze,'metal')
    print(n,s>0?'notice':'tag',2.679*s,1.132,.528,.402,.606)
  }
  for(const s of side)print(n,'salt',s*1.174,3.11,.584,1.791,.163,0x867345)
}

export function tideOffice(ctx,d,n,group){
  ledgerInk(ctx)
  joint(d,n,ox,0,oz,Math.PI,()=>{
    window(ctx,d,n)
    veneer(d,n)
  })
  clerk(ctx,group)
}
