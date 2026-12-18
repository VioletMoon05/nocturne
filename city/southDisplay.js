import { Draft, HALF, TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { lettering, dialFace } from './southInk.js'
import { broadcast } from './madisonSound.js'

const pair=[-1,1]
const gold=0xe5a969,brass=0x996141,copper=0x7b4033,ink=0x181724
const amber=0xffb44e,milk=0xffe9be,jade=0x67bca8,azure=0x7ccefb
const wine=0x5c1a27,rose=0xbd3551,cherry=0xe82524,walnut=0x572735

// These shallow showpieces live between the drawn blinds and the
// original reflecting glass. Leave the narrow bronze sill visible.
function lip(d,x,y,z,r,c,kind='metal',n=16) {
  d.rod([x,y,z-.008],[x,y,z],r,c,kind,n,r,true)
}
function cove(ctx,d,color,accent){
  d.block(0,.004,.083,1.904,.223,.142,ink,'metal',.04)
  d.panel(0,.038,.158,1.817,.132,color,'metal')
  d.block(0,.217,.088,1.978,.036,.138,gold,'metal',.032)
  d.block(0,.247,.084,1.81,.052,.137,ink,'metal',.047)
  for(const s of pair){
    const u=.961*s
    d.block(u,.224,.078,.084,1.736,.077,brass,'metal',.011)
    d.panel(u,.295,.119,.038,1.611,accent,'shade')
    d.rod([u,1.919,.104],[.761*s,2.079,.104],.025,brass,'metal',5)
    d.block(.956*s,1.843,.092,.135,.109,.106,ink,'metal',.012)
    d.block(s*.577,1.909,.088,.457,.044,.052,gold,'lamp')
    d.rod([.402*s,1.861,.103],[.658*s,1.627,.103],.012,gold,'metal',4)
    d.rod([.669*s,1.619,.104],[.793*s,1.747,.104],.012,gold,'metal',4)
    d.ball(.658*s,1.612,.107,.031,.035,.022,milk,'shade',6)
    for(let j=0;j<3;j++)d.block(s*(.771-j*.073),.047,.162,.029,.105,.013,brass,'metal')
  }
  d.block(0,2.044,.071,1.561,.076,.087,color,'metal')
  d.panel(0,2.054,.119,1.512,.016,gold,'lamp')
  d.panel(0,2.018,.118,1.262,.036,milk,'shade')
  ctx.glow(...d.world(0,1.936,.163),accent,1.784,.17,'porch')
}

function meter(ctx,d){
  const pivot=d.world(0,.952,.145)
  const needle=new Draft(ctx.materials,'Receiver • VU hand')
  needle.rod([0,0,0],[0,.251,0],.007,cherry,'shade',5,.003)
  needle.rod([0,.219,0],[0,.253,0],.009,wine,'shade',4,.002)
  const arm=needle.finish(ctx.scene)
  arm.position.set(...pivot)
  arm.rotation.y=HALF
  ctx.reflectionLimits.push({mesh:arm,x:pivot[0],z:pivot[2],range:9.7})
  const play=broadcast(ctx,pivot)
  const eye=ctx.camera.position
  ctx.updates.push((dt,t)=>{
    const dx=eye.x-pivot[0],dy=eye.y-pivot[1],dz=eye.z-pivot[2]
    arm.visible=dx>0&&dx*dx+dy*dy+dz*dz<14*14
    if(!arm.visible)return
    const amplitude=play(t)
    arm.rotation.z+=((.438-amplitude)*2.38-arm.rotation.z)*(1-Math.exp(-dt*15))
  })
}

function receiver(ctx,d){
  cove(ctx,d,walnut,azure)
  lettering(d,5,0,.045,.164,1.128,.121)
  d.block(0,.316,.082,1.622,.867,.057,walnut,'metal',.022)
  d.panel(0,.354,.112,1.548,.791,copper,'metal')
  d.panel(0,.397,.115,1.47,.699,ink,'metal')
  const hood=(a,r,z)=>[r*cos(a),.883+r*sin(a),z]
  for(let j=0;j<24;j++){
    const p=(r,i,z)=>hood(Math.PI*(j+i)/24,r,z)
    const col=tint(copper,1.37+.308*sin(.47*j))
    patch(d,[p(.254,0,.107),p(.522,0,.094),p(.522,1,.094),p(.254,1,.107)],
      [ink,col,col,ink],'shade')
    d.rod(p(.511,0,.115),p(.511,1,.115),.016,gold,'metal',5)
    if(j%2===0)d.rod(p(.316,0,.113),p(.483,0,.113),.009,brass,'metal',4)
  }
  for(const k of pair){
    const x=k*.532
    d.block(x,.513,.112,.331,.593,.021,copper,'metal',.006)
    d.panel(x,.54,.126,.281,.512,0x332536,'shade')
    for(let j=0;j<9;j++){
      const u=x+(j-4)*.032
      const h=.423-.089*Math.abs(j-4)*.25
      d.panel(u,.803-h*.5,.13,.014,h,brass,'metal')
    }
    for(let j=0;j<4;j++)d.panel(x,.548+.129*j,.132,.281,.016,amber,'lamp')
    d.panel(x,.432,.124,.283,.044,gold,'lamp')
    for(let j=0;j<3;j++){
      const u=k*(.112+.077*j)
      d.panel(u,1.362,.074,.041,.248,ink,'metal')
      d.block(u,1.381,.085,.058,.061,.038,brass,'metal')
      d.ball(u,1.506,.085,.018,.079,.022,amber,'shade',6)
      d.panel(u,1.454,.111,.009,.105,milk,'shade')
      d.block(u,1.576,.092,.053,.022,.047,gold,'metal')
    }
  }
  lip(d,0,.952,.121,.349,ink,'metal',28)
  lip(d,0,.952,.126,.325,gold,'lamp',28)
  lip(d,0,.952,.131,.304,0x451e24,'shade',28)
  dialFace(d,0,.952,.136,.288)
  lip(d,0,.952,.151,.041,ink)
  lip(d,0,.952,.154,.023,gold)
  for(let j=-1;j<=1;j++){
    const u=j*.234
    lip(d,u,.526,.132,.093,gold)
    lip(d,u,.526,.139,.078,ink)
    lip(d,u,.526,.147,.059,copper)
    d.rod([u,.526,.152],[u-.038*sin(j*1.971),.526+.042*cos(j*1.971),.152],.006,milk,'lamp',5)
  }
  d.block(0,.309,.094,1.694,.054,.092,brass,'metal',.029)
  meter(ctx,d)
}

// A black velvet mannequin, cool pearls falling across the collar,
// with matching emerald earrings on two smaller side stands.
function gem(d,x,y,z,r) {
  const p=(j,v,depth=0)=>[x+v*r*cos(j*TAU/8),y+1.522*r*v*sin(j*TAU/8),z+depth]
  for(let i=0;i<8;i++){
    const a=p(i,1),b=p(i+1,1)
    const dark=i%2?0x1c7769:0x14515c
    patch(d,[a,b,p(0,0,.014)],[dark,i%2?0x7fefd1:jade,0xecffd0],'shade')
    d.rod(a,b,.007,gold,'lamp',4)
  }
}
function pearls(ctx,d){
  cove(ctx,d,wine,0xffb27f)
  lettering(d,7,0,.045,.164,1.128,.121)
  // Carved walnut stand and angled shoulders.
  d.panel(0,.318,.091,.516,.421,walnut,'metal')
  d.panel(0,.305,.112,.661,.046,brass,'metal')
  d.panel(0,.47,.113,.487,.066,gold,'metal')
  for(const s of pair){
    const profile=[[.224,.484],[.337,.697],[.569,1.291],[.169,1.489],[.155,1.69]]
    for(let i=0;i<4;i++){
      const [u,a]=profile[i],[v,b]=profile[i+1]
      patch(d,[[0,a,.112],[u*s,a,.069],[v*s,b,.071],[0,b,.112]],
        [0x3b2737,0x512139,i===2?0x99364a:0x491a37,0x18192c],'shade')
    }
    d.rod([s*.594,.317,.092],[s*.594,.947,.092],.013,brass,'metal',5)
    d.rod([s*.481,.317,.092],[s*.701,.317,.092],.019,gold,'metal',5)
    d.rod([s*.571,.961,.092],[s*.772,.91,.092],.014,brass,'metal',5)
    for(let k=0;k<4;k++)d.ball(s*.749,.906-.035*k,.114,.018,.018,.015,milk,'shade',6)
    gem(d,s*.749,.708,.127,.047)
    d.rod([s*.162,1.665,.109],[0,1.71,.129],.012,brass,'metal',4)
  }
  for(let n=0;n<3;n++) {
    const point=t=>[(.332+n*.074)*sin(t),1.371-(.394+n*.079)*cos(t),.133-.024*Math.abs(sin(t))]
    const count=n*6+24
    for(let j=0;j<count;j++){
      const u=Math.PI*(j/count-.5),v=u+Math.PI/count
      d.rod(point(u),point(v),n===1?.008:.004,gold,'lamp',4)
      if(n!==1)d.ball(...point(u),.018,.019,.011,j%4?milk:gold,'shade',5)
    }
  }
  gem(d,0,.745,.141,.063)
  d.ball(0,.855,.139,.026,.026,.016,milk,'shade',6)
}

// Two families of glass ceiling rosettes are recessed into the
// existing marquee soffits. Their warm centres echo the dial and brooch.
function rosette(d,x,y,z,r,rose){
  const n=rose?12:10
  const p=(j,k,drop=0)=>[x+k*r*sin(TAU*j/n),y-drop*r,z+k*r*cos(TAU*j/n)]
  const c=rose?0xff9e7b:0x89c9de
  d.column(x,y-r*.071,z,r,.054,ink,'metal',r*.936,n)
  for(let j=0;j<n;j++){
    const a=p(j,1,.093),b=p(j+1,1,.093),mid=p(j+.5,.785,.162)
    const color=j%2?c:0x7e473b
    d.rod(a,b,.012,gold,'metal',5)
    patch(d,[p(j,.224,.184),p(j,.411,.169),mid,p(j+1,.411,.169)],
      [0x531b24,color,milk,color],'shade')
    d.rod(p(j,.354,.165),a,.009,brass,'metal',4)
  }
  d.ball(x,y-r*.134,z,r*.318,r*.287,r*.318,tint(milk,1.283),'shade',8)
  d.ring(x,y-r*.174,z,r*.356,.012,gold,'metal',n)
}

function threshold(d,rose){
  const mat=rose?wine:0x142741
  d.block(0,.002,1.089,2.976,.011,1.292,ink,'metal',.081)
  d.block(0,.012,1.089,2.934,.006,1.215,mat,'metal',.083)
  const line=(x,z,u,v,r=.01)=>d.rod([x,.021,z],[u,.021,v],r,gold,'metal',4)
  for(const s of pair){
    line(1.404*s,.551,1.404*s,1.633)
    for(const z of [.551,.603,1.583,1.633])line(1.401*s,z,0,z,.008)
    for(let i=0;i<5;i++){
      const h=.169-.032*Math.abs(2-i)
      line(s*(.454+i*.158),1.083-h,s*(.605+i*.158),1.083)
      line(s*(.454+i*.158),1.083+h,s*(.605+i*.158),1.083)
    }
  }
  for(let j=0;j<14;j++){
    const p=(j,r)=>[sin(TAU*j/14)*r,.024,1.083+cos(TAU*j/14)*r]
    const a=p(j,.407),b=p(j+1,.407)
    d.rod(a,b,.013,brass,'metal',4)
    d.face([p(j,.328),p(j+.47,.108),p(j-.47,.108)],j%2?brass:gold,'metal')
  }
  d.disc(0,.025,1.083,.092,.092,gold,'metal',14)
}

export function radioLobby(ctx,d){
  d.at(-1.5*3.017,.501,0,0,()=>receiver(ctx,d))
  threshold(d,false)
  for(let j=-4;j<4;j++){
    const u=(j+.5)*.913
    const r=j===-1||j===0?.395:.297
    rosette(d,u,3.543,1.002,r,false)
    for(const s of pair){
      const z=1.002+.693*s
      d.rod([u-.41,3.541,z],[u+.41,3.541,z],.011,gold,'metal',4)
      d.rod([u-.279,3.558,z-.056*s],[u,3.539,z-.29*s],.013,brass,'metal',4)
      d.rod([u+.279,3.558,z-.056*s],[u,3.539,z-.29*s],.013,brass,'metal',4)
      d.ball(u,3.528,z,.038,.035,.038,milk,'shade',5)
    }
  }
}

export function mayfairLobby(ctx,d){
  d.at(-2.5*3.017,.394,0,0,()=>pearls(ctx,d))
  threshold(d,true)
  for(let j=-2;j<=2;j++){
    rosette(d,j,3.321,.603,.279+.079*(1-Math.abs(j)*.5),true)
    const q=1.887-.065*j*j
    const p=(i,r)=>[j+r*.378*sin(i),3.612-.026*r,q+r*.533*cos(i)]
    for(let h=0;h<10;h++){
      const a=TAU*h/10,b=TAU*(h+1)/10
      const tip=p((a+b)*.5,1)
      const A=p(a,.393),B=p(b,.393)
      patch(d,[p(0,0),A,tip,B],[wine,rose,h%2?gold:milk,rose],'shade')
      d.rod(A,tip,.011,gold,'metal',4)
      d.rod(B,tip,.011,gold,'metal',4)
    }
    d.ball(j,3.574,q,.119,.062,.154,milk,'shade',8)
  }
}
