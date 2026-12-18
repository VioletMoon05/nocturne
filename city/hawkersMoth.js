import * as THREE from 'three'
import { Draft, TAU, sin, cos, tint } from './draft.js'
import { badge, panes, spots, trace, rays, paneUV, stainedGlass } from './hawkersGlass.js'

const blue=0x142233,iron=0x171421,dusk=0x123a47,jade=0x2d786e
const bronze=0x8e4d2b,gold=0xd89a47,pale=0xf3c77e,opal=0xffe29f
const aqua=0x6be5be,sides=[-1,1]
// Set the lower tip above a passer-by's hat through its full arc.
const rise=.552
const clamp=x=>x<0?0:x>1?1:x
const ease=x=>{x=clamp(x);return x*x*(3-2*x)}

// The brass leading is one continuous, closed tube. A row of cylinders
// leaves pinholes at each join, especially on the scallops seen from below.
function wire(d,path,r,color,n=6,flat=false) {
  const b=d.batch('metal'),start=b.p.length/3,L=path.length
  const axis=new THREE.Vector3(0,flat?1:0,flat?0:1)
  const a=new THREE.Vector3(),t=new THREE.Vector3(),across=new THREE.Vector3()
  for(let i=0;i<L;i++){
    const u=path[(i+L-1)%L],v=path[(i+1)%L]
    const [x,y,z]=path[i]
    t.set(v[0]-u[0],v[1]-u[1],v[2]-u[2]).normalize()
    across.crossVectors(t,axis).normalize()
    a.crossVectors(across,t)
    const wear=.927+.089*cos(i*3.53)+.076*sin(i*1.474)
    for(let j=0;j<n;j++){
      const k=TAU*j/n,h=cos(k),w=sin(k)
      const x1=a.x*h+across.x*w,y1=a.y*h+across.y*w,z1=a.z*h+across.z*w
      const tone=wear*(.77+.294*y1+.105*z1+.215*Math.pow(h,6))
      d.vertex(b,x+x1*r,y+y1*r,z+z1*r,x1,y1,z1,tint(color,tone),i/L,j/n)
      const p=start+i*n,q=start+((i+1)%L)*n,k1=(j+1)%n
      b.i.push(p+j,p+k1,q+j,q+j,p+k1,q+k1)
    }
  }
}
function fillet(d,y,r,width,col) {
  const loop=Array.from({length:24},(_,i)=>[r*cos(TAU*i/24),y,r*sin(TAU*i/24)])
  wire(d,loop,width,col,6,true)
}

function stem(d,f,shadow,wall) {
  shadow(0,0,.527,.52)
  // Stepped iron casting and the fluted, tapering shaft.
  const rings=[[0,.276,iron],[.044,.272,gold],[.061,.271,blue],[.118,.231,bronze],
   [.151,.204,dusk],[.37,.175,gold],[.398,.176,iron],[.419,.155,bronze],[.475,.103,jade],
   [.73,.098,blue],[1.466,.078,gold],[1.499,.117,blue],[1.611,.124,bronze],
   [1.711,.073,gold],[1.747,.091,blue],[2.186,.058,bronze],
   [2.254,.118,gold],[2.273,.096,iron],[2.323,.112,bronze],[2.416,.061]]
  for(let j=1;j<rings.length;j++){
    const [y,r,c]=rings[j-1],[v,w]=rings[j]
    d.column(0,y,0,r,v-y,c,'metal',w,12)
  }
  for(let j=0;j<8;j++){
    const a=j*TAU/8,u=sin(a),v=cos(a)
    f.rod([.101*u,.464,.101*v],[.081*u,1.51,.081*v],.009,bronze,'metal',4,.006)
    f.rod([.202*u,.143,.202*v],[.171*u,.371,.171*v],.016,gold,'metal',4,.004)
    f.column(.236*u,.043,.236*v,.014,.013,gold,'metal',.013,6)
    f.chain([[.091*u,1.5,.091*v],[.157*u,1.621,.157*v],[.151*u,1.723,.151*v],
      [.089*u,1.826,.089*v]],.009,gold,'metal',5)
    f.chain([[.112*u,2.24,.112*v],[.169*u,2.362,.169*v],[.174*u,2.426,.174*v],
      [.114*u,2.531,.114*v]],.011,bronze,'metal',5)
    f.rod([.094*u,1.794,.094*v],[.066*u,2.194,.066*v],.0095,gold,'metal',5,.004)
    f.ball(.174*u,2.426,.174*v,.018,.033,.018,pale,'metal',7)
  }
  for(const [y,r] of [[.467,.109],[.524,.1],[1.048,.095],[1.447,.086],[1.534,.119],[1.79,.092]])fillet(f,y,r,.009,pale)
  // Enamel on both sides of the cast holder.
  for(const side of sides){
    d.at(0,0,0,side>0?0:Math.PI,()=>{
      d.block(0,1.091,.099,.599,.332,.065,bronze,'metal',.03)
      d.block(0,1.098,.124,.561,.318,.039,gold,'metal',.017)
      d.panel(0,1.112,.145,.544,.289,opal,'garden',badge)
      for(const s of sides){
        d.ball(.288*s,1.269,.115,.036,.107,.039,blue,'metal',8)
        d.ball(.291*s,1.269,.148,.021,.039,.017,bronze,'metal',8)
        d.ball(.291*s,1.269,.157,.013,.029,.012,0x3b9f85,'shade',9)
        for(const y of [1.158,1.355]){
          d.ball(.233*s,y,.145,.005,.005,.003,pale,'metal',7)
        }
      }
    })
  }
  wall(0,0,0,.556,.44,.556,true)
  wall(0,.44,0,.247,2.754+rise,.247,true)
  wall(0,1.072,0,.64,.385,.323)
  wall(0,1.894+rise,0,.407,1.263,.407,true)
  wall(0,1.389+rise,-.066,1.37,.981,.271)
  wall(0,2.32+rise,-.142,2.735,1.164,.245)
}

// Vary the opacity of the milk glass from the socket to the hottest part
// of the lamp. The mottled final strip of the same atlas covers the tube.
function opalLamp(d,rows) {
  const b=d.batch('garden'),n=32,base=b.p.length/3
  for(let k=0;k<rows.length;k++){
    const [y,r,c]=rows[k],v=k/(rows.length-1)
    for(let i=0;i<=n;i++){
      const h=i/n,x=cos(h*TAU),z=sin(h*TAU)
      const tinting=.924+.11*cos(h*8*TAU)+.054*sin(h*5*TAU)
      d.vertex(b,x*r,y,z*r,x,0,z,tint(c,tinting),.502+h*.48,.008+.059*v)
      if(!i||!k)continue
      const a=base+(k-1)*(n+1)+i-1,j=a+n+1
      b.i.push(a,j,j+1,a,j+1,a+1)
    }
  }
}

function torch(d,f) {
  // Lantern abdomen. Two layers of bezels and curved gold ribs contain
  // the graduated opal. The small fittings also pick up window light.
  const p=[[1.834,.067,bronze],[1.921,.083,pale],[1.962,.091,0xca7132],
    [2.06,.114,0xf59e46],[2.192,.142,0xffc66b],[2.378,.151,0xffedb4],[2.479,.137,bronze],
    [2.512,.174,iron],[2.542,.177,gold],[2.559,.181,0xffbc66],[2.655,.189,0xffefba],
    [2.753,.166,gold],[2.784,.146,blue],[2.809,.131]]
  opalLamp(d,[[1.962,.091,0x8e3818],[2.06,.114,0xf68732],
    [2.192,.142,0xffca73],[2.319,.149,0xffe99c],[2.378,.151,0xfff9cd],[2.479,.137,0xc86c31]])
  opalLamp(d,[[2.559,.181,0xe08339],[2.615,.185,0xffe39b],
    [2.655,.189,0xfff7bd],[2.701,.18,0xffe9a3],[2.753,.166,0xc97941]])
  for(let i=1;i<p.length;i++){
    if(i>=3&&i<=6||i===10||i===11)continue
    const [a,r,c]=p[i-1],[b,s]=p[i]
    d.column(0,a,0,r,b-a,c,'metal',s,18,0,false)
  }
  for(let j=0;j<8;j++){
    const a=j*TAU/8+.393
    const rib=p.slice(2,-1).map(([y,r])=>[r*cos(a),y,r*sin(a)])
    f.chain(rib,.0084,bronze,'metal',5)
    f.rod(rib[7],rib[9],.011,pale,'metal',5)
  }
  for(const [y,r] of [[1.968,.091],[2.064,.115],[2.19,.142],[2.377,.152],[2.515,.177],[2.753,.166]]){
    fillet(f,y,r,.009,gold)
  }
  for(const s of sides){
    for(let j=0;j<3;j++){
      const y=2.624-.171*j
      const p=[[.149*s,y,.073],[s*(.211+.035*j),y-.082,.114],[s*(.193+.034*j),y-.203,.157],[s*.098,y-.251,.128]]
      f.chain(p,.011,gold,'metal',6)
      f.ball(...p[1],.021,.018,.019,bronze,'metal',6)
      f.ball(...p[2],.013,.014,.013,pale,'metal',6)
    }
    d.ball(.124*s,2.601,.003,.078,.12,.113,dusk,'metal',9)
  }
  d.ball(0,2.71,.153,.075,.091,.067,gold,'metal',10)
  d.ball(0,2.712,.192,.051,.066,.045,aqua,'shade',10)
}

function crown(mats) {
  const d=new Draft(mats,'Vander • head')
  d.ball(0,.109,0,.171,.163,.154,dusk,'metal',16)
  d.ball(0,.059,.074,.108,.093,.096,gold,'metal',10)
  for(const side of sides){
    const x=side*.12
    d.ball(x,.116,.092,.076,.089,.084,gold,'metal',10)
    d.ball(x,.116,.113,.066,.078,.074,blue,'metal',10)
    d.ball(x,.12,.138,.054,.067,.059,0xf6a048,'shade',10)
    d.ball(x,.118,.17,.039,.061,.038,0x151020,'metal',10)
    d.ball(x-.016,.145,.205,.012,.014,.008,0xfff3d4,'shade',7)
    // Pectinate antennae, each ending in a glowing seed pearl.
    const arc=trace([[.064,.199],[.122,.466,.405,.689,.596,.59]],15)
      .map(([x,y],i)=>[x*side,y,.061+.05*sin(i*.157)])
    d.chain(arc,.008,pale,'metal',5)
    for(let i=3;i<=13;i++){
      const [x,y,z]=arc[i],h=.032+.057*sin(Math.PI*(i-2)/12)
      d.rod([x,y,z],[x+h*side*.23,y+h,z-.02],.005,gold,'metal',4,.0009)
      d.rod([x,y,z],[x+h*side*.68,y-h*.43,z+.03],.005,gold,'metal',4,.0009)
    }
    d.ball(...arc[15],.021,.021,.021,bronze,'metal',7)
    d.ball(arc[15][0],arc[15][1],arc[15][2]+.013,.013,.013,.013,opal,'shade',7)
  }
  return d.finish(new THREE.Group())
}

// Triangulate each scalloped outline once, subdivide in its plane and give
// the enamel a shallow crown. The same surface guides the raised leading.
function leaf(mats,id) {
  const d=new Draft(mats,id?'Vander • swallowtail':'Vander • forewing')
  const outline=trace(panes[id],6)
  const contour=outline.slice(0,-1).map(([x,y])=>new THREE.Vector2(x,y))
  const tris=THREE.ShapeUtils.triangulateShape(contour,[])
  const lim=id?.955:1.4
  const height=(x,y)=>sin(x*Math.PI/lim)*(.049+.021*cos(y*7))+.019*y*y
  const point=([x,y],z=0)=>[x,y,z+height(x,y)]
  const mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5]
  const batch=d.batch('window'),verts=new Map()
  function vertex(p){
    const key=Math.round(p[0]*1e5)*300000+Math.round(p[1]*1e5)
    if(verts.has(key))return verts.get(key)
    const ix=batch.p.length/3
    verts.set(key,ix)
    const [x,y]=p
    const dx=.5*(height(x-.001,y)-height(x+.001,y))*1000
    const dy=.5*(height(x,y-.001)-height(x,y+.001))*1000
    const len=1/Math.hypot(dx,dy,1)
    d.vertex(batch,...point(p),dx*len,dy*len,len,[1,1,1],...paneUV(id,x,y))
    return ix
  }
  function facet(a,b,c,n){
    if(!n){batch.i.push(vertex(a),vertex(b),vertex(c));return}
    const u=mid(a,b),v=mid(b,c),w=mid(c,a)
    facet(a,u,w,n-1);facet(u,b,v,n-1)
    facet(v,c,w,n-1);facet(u,v,w,n-1)
  }
  for(const [a,b,c] of tris)facet(outline[a],outline[b],outline[c],2)
  wire(d,outline.slice(0,-1).map(v=>point(v)),.0135,gold,8)
  const [cx,cy,r]=spots[id]
  for(const ray of rays(id))for(let i=1;i<ray.length;i++){
    const u=ray[i-1],v=ray[i]
    if(Math.hypot(v[0]-cx,v[1]-cy)<r*1.13||Math.hypot(u[0]-cx,u[1]-cy)<r*1.13)continue
    d.rod(point(u,.002),point(v,.002),.0048,gold,'metal',4)
  }
  for(const a of [1.113,.914]){
    const edge=Array.from({length:32},(_,i)=>point([cx+r*a*cos(TAU*i/32),cy+r*a*sin(TAU*i/32)],.003))
    wire(d,edge,a>1?.007:.0046,pale)
  }
  d.ball(...point([cx+.25*r,cy+.097*r],.013),.018,.02,.018,0xfff9ce,'shade',7)
  d.column(.022,-.041,0,.028,.111,bronze,'metal',.028,10)
  d.ball(.022,.012,.026,.024,.033,.017,opal,'metal',7)
  return d.finish(new THREE.Group())
}

function hatchlings(ctx,root,mats) {
  // Both half-wings of each visitor share a single instanced draw. The
  // little tails carry the outline of the lantern through each wingbeat.
  const d=new Draft(mats,'Luna')
  for(const path of [
    [[0,0],[.012,.026],[.061,.053],[.09,.049],[.079,.042],[.065,.014],[.04,.002],[.018,-.006]],
    [[0,.001],[.053,.006],[.054,-.014],[.027,-.041],[.032,-.068],[.02,-.045],[.009,-.029]]
  ])for(let i=2;i<path.length;i++){
    const p=k=>[...path[k],0]
    d.face([p(0),p(i-1),p(i)],i%3?0xffc460:0xffeab0,'shade')
  }
  d.ball(.042,.021,.001,.009,.009,.003,0xb25429,'shade',5)
  d.ball(.045,.023,.002,.005,.005,.004,opal,'shade',5)
  d.ball(0,-.004,0,.004,.027,.004,opal,'shade',5)
  const mesh=d.finish(new THREE.Group()).children[0],n=6
  const swarm=new THREE.InstancedMesh(mesh.geometry,mesh.material,n*2)
  swarm.name='Vander • golden moths'
  swarm.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  swarm.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2.91,.217),2.06)
  root.add(swarm)
  ctx.reflectionLimits.push({mesh:swarm})
  const wing=new THREE.Object3D()
  const glow=Array.from({length:n},()=>ctx.glow(...root.position.toArray(),0xffb044,.314,0)||{})
  return (t,open)=>{
    if(open<=.32){
      if(swarm.visible)for(const halo of glow)halo.opacity=0
      swarm.visible=false
      return
    }
    swarm.visible=true
    for(let j=0;j<n;j++){
      const k=ease((open-.326-j*.056)*2.73),a=j*2.489+t*(.8+.065*j)
      const x=(1.144+.21*sin(t*1.66+j))*cos(a)*k
      const y=2.643+k*(.47+.562*sin(1.565*a+j)+.129*sin(a*4.77))
      const z=.259+k*(.429+.378*sin(a)+.094*cos(2.815*a))
      const phase=t*(30+j*1.63)+j*3.49
      wing.position.set(x,y,z)
      wing.scale.setScalar(k*(.82+.17*cos(4.51*j)))
      for(let s=0;s<2;s++){
        const flap=.57+.653*sin(phase)
        wing.rotation.set(.23*cos(a),s?Math.PI+flap:-flap,.66*sin(a)*(s?-1:1),'ZXY')
        wing.updateMatrix()
        swarm.setMatrixAt(j*2+s,wing.matrix)
      }
      const h=glow[j]
      h.x=x+root.position.x;h.y=y+root.position.y;h.z=z+root.position.z
      h.opacity=k*(.286+.072*cos(phase))
    }
    swarm.instanceMatrix.needsUpdate=true
  }
}

export function mothLantern({ctx,main:d,close:f,group,shadow,wall}) {
  const sheet=stainedGlass()
  d.materials.garden=ctx.ink(0xffffff,{map:sheet,vertexColors:true,lit:.38,emissive:.31,metal:.09})
  const glass=ctx.ink(0xffffff,{name:'Vander • opalescent enamel',map:sheet,vertexColors:true,
    lit:.39,metal:.18,rim:.134,emissive:.56,side:THREE.DoubleSide})
  const mats={...d.materials,window:glass}
  const root=new THREE.Group()
  root.name='Vander • moon lantern'
  root.position.set(...d.world(0,rise,0))
  group.add(root)
  stem(d,f,shadow,wall)
  d.at(0,rise,0,0,()=>f.at(0,rise,0,0,()=>torch(d,f)))
  const head=crown(mats)
  head.position.y=2.766
  root.add(head)
  const leaves=[leaf(mats,0),leaf(mats,1)],joints=[],leading=[]
  for(const s of sides) {
    const pair=new THREE.Group()
    pair.scale.x=s
    root.add(pair)
    for(const id of [0,1]){
      const wing=s>0?leaves[id]:leaves[id].clone()
      wing.position.set(id?.105:.122,id?2.507:2.61,id?-.055:.012)
      pair.add(wing)
      for(const mesh of wing.children)if(mesh.material!==glass)leading.push(mesh)
      joints.push({wing,s,id})
    }
  }
  const halo=ctx.glow(...d.world(0,2.52+rise,.165),0xffb253,1.57,.213,'sconce')||{}
  const lantern={x:root.position.x,y:root.position.y+2.45,z:root.position.z+.271,
    color:0xffba66,radius:4.05,strength:.69}
  ctx.lights.push(lantern)
  const hatch=hatchlings(ctx,root,mats)
  let active=false,phase=0,look=0
  function turn(time,step,observer) {
    const x=observer.x-root.position.x,z=observer.z-root.position.z
    const approach=x*x+z*z
    if(approach>10.2**2||observer.y>5.4)active=false
    else if(approach<7.65**2&&observer.y<4.4)active=true
    phase=clamp(phase+step*(active?.768:-.612))
    const open=ease(phase)
    const beat=.5+.5*sin(2.263*time+.461)
    const target=active?Math.max(-.89,Math.min(.89,Math.atan2(x,Math.max(.45,z)))):0
    look+=(target-look)*(1-Math.exp(-step*4.66))
    head.rotation.y=look+.059*sin(1.77*time)*open
    head.rotation.x=.129+.189*open+.046*sin(2.74*time)
    for(const {wing,s,id} of joints){
      const u=ease((phase-(id?.134:0))/.866)
      const ripple=(id?.078:.119)*sin(2.81*time+.087*s-id*.636)*u
      wing.rotation.set(0,(1-u)*(id?1.213:1.317)+u*(id?.137:.067)+ripple,
        (id?-.092:.241)*(1-u)+u*(id?-.041:.043)+ripple*.38,'YXZ')
    }
    const power=.196+open*(.62+.24*beat)
    glass.color.setRGB(power*.94,power,power*1.046)
    lantern.strength=.713+open*(.33+.193*beat)
    halo.opacity=.204+.07*beat+.092*open
    hatch(time,open)
  }
  turn(0,0,ctx.camera.position)
  return (time,d2,dt,people)=>{
    // From beyond the opposite pavement the printed leading in the enamel
    // is sufficient. Retain the crown, lamp and silhouette to the next block.
    if(leading[0].visible!==(d2<36**2))for(const m of leading)m.visible=d2<36**2
    if(d2>28**2&&!active&&phase===0)return
    turn(time,Math.min(.12,dt),people?.hero?.position||ctx.camera.position)
  }
}
