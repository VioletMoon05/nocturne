import * as THREE from 'three'
import { Draft, HALF, TAU, sin, cos, tint, random } from './draft.js'
import { lamp } from './ornament.js'
import { patch } from './pigment.js'
import { plate } from './hawkersPrint.js'

const brass=0xb3774c,copper=0x854935,straw=0xedb975,black=0x101326,red=0x62152a
const ivory=0xffdda7,brown=0x381d29,cream=0xffe5b3
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)

// A shank passes through the counter to the axle. The shade stretches
// between its ribs. The gold braid follows the lower scallops of the silk.
function parasol(d,f) {
  const x=.003,z=-.191,n=14,steps=6
  const point=(i,j,r,drop=0)=>{
    const t=j/steps,a=TAU*(i+t)/n
    const arch=sin(Math.PI*t)
    const R=1.157*r*(1-.038*r*arch)
    return [x+R*sin(a),2.961-.146*r-.231*r*r+.036*arch*r*r-drop,z+R*cos(a)]
  }
  d.column(x,.976,z,.023,2.044,copper,'metal',.018,10)
  for(const [y,r,h] of [[.99,.043,.052],[1.04,.03,.025],[2.183,.034,.082],[2.252,.049,.042],[2.912,.079,.07],[2.977,.052,.051]]){
    d.column(x,y,z,r,h,brass,'metal',r*.811,10)
  }
  d.ball(x,3.055,z,.041,.065,.041,straw,'metal',9)
  for(let i=0;i<n;i++){
    const rib=Array.from({length:6},(_,k)=>point(i,0,.03+.194*k,.014))
    f.chain(rib,.007,brass,'metal',4)
    f.rod([x,2.268,z],rib[3],.006,brass,'metal',4)
    f.ball(...rib[5],.016,.025,.016,straw,'metal',5)
    const color=i%2===0?0xaf2636:0xe8b178
    const silk=(j,k)=>tint(color,(.344+.23*sin(Math.PI*j/steps)+.104*cos(TAU*i/n))*(1-.061*k))
    for(let j=0;j<steps;j++){
      for(let k=0;k<4;k++) {
        const a=.021+.979*k/4,b=.021+.979*(k+1)/4
        patch(d,[point(i,j,a),point(i,j,b),point(i,j+1,b),point(i,j+1,a)],
          [silk(j,k),silk(j,k+1),silk(j+1,k+1),silk(j+1,k)],'shade')
      }
      const skirt=(q,edge=0)=>point(i,q,1,.094+.103*sin(Math.PI*q/steps)+edge)
      patch(d,[point(i,j,1),skirt(j),skirt(j+1),point(i,j+1,1)],
        [silk(j,3),silk(j,1),silk(j+1,1),silk(j+1,3)],'shade')
      const hem=(u,v)=>[skirt(j,u),skirt(j,v),skirt(j+1,v),skirt(j+1,u)]
      d.face(hem(0,.015),0xb67643,'shade')
      d.face(hem(.015,.021),straw,'shade')
    }
  }
}

// The baker crosses the ends once over and once under, then tucks each
// one against the crown. The darker baked crust turns away from the lamp.
function twist(d,x,y,z,angle,rand) {
  const points=[[-.066,-.042,-.013],[-.047,-.027,.011],[.018,.028,.018],
    [.068,.062,.005],[.106,.038,0],[.101,-.017,-.009],[.072,-.05,-.01],
    [.013,-.065,0],[-.042,-.059,0],[-.088,-.038,0],[-.11,.001,.004],
    [-.093,.049,.005],[-.061,.064,-.003],[-.029,.043,-.011],[.013,.007,-.014],
    [.043,-.02,.01],[.065,-.042,.012]]
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)))
  const n=53,ring=8,samples=curve.getSpacedPoints(n)
  const frames=curve.computeFrenetFrames(n,false)
  d.at(x,y,z,angle,()=>{
    const batch=d.batch('crust'),salt=[]
    for(let i=0;i<=n;i++){
      const v=samples[i],m=frames.normals[i],b=frames.binormals[i]
      const r=.018+.0024*sin(i*.66)-.004*Math.max(0,1-Math.min(i,n-i)/4)
      for(let j=0;j<ring;j++){
        const a=TAU*j/ring,c=cos(a),s=sin(a),ix=batch.p.length/3
        const nx=c*m.x+s*b.x,ny=c*m.y+s*b.y,nz=c*m.z+s*b.z
        const col=tint(0xec812a,(.398+.253*ny+.106*nz)*(.842+.274*rand()))
        d.vertex(batch,v.x+r*nx,v.y+r*ny,v.z+r*nz,nx,ny,nz,col,0,0)
        if(i>0){
          const next=j===ring-1?ix-ring+1:ix+1
          batch.i.push(ix-ring,next-ring,next,ix-ring,next,ix)
        }
      }
      if(rand()>.53&&i>1&&i<n-1) {
        const a=TAU*rand(),c=cos(a)*r,s=sin(a)*r
        salt.push([v.x+c*m.x+s*b.x,v.y+c*m.y+s*b.y,v.z+c*m.z+s*b.z])
      }
    }
    // The sweep requires contiguous rings. Add grains to the batch last.
    for(const p of salt){
      const k=.0027+rand()*.0019
      d.block(...p,k*1.36,k,k,cream,'crust')
    }
  })
}

function oven(d,f) {
  const rand=random(193409)
  const X=.379
  d.block(X,.989,0,.718,.062,.501,copper,'metal',.029)
  d.block(X,1.045,0,.705,.016,.487,straw,'metal',.021)
  d.block(X,1.061,0,.667,.018,.45,brown,'metal')
  d.block(X,1.504,0,.719,.129,.501,brown,'metal',.021)
  d.block(X,1.495,0,.746,.02,.526,brass,'metal',.028)
  d.block(X,1.627,0,.737,.029,.513,copper,'metal',.027)
  d.block(X,1.651,0,.673,.027,.434,red,'metal',.045)
  d.block(X,1.672,0,.595,.019,.353,brass,'metal',.061)
  for(const s of [-1,1]){
    d.at(X,0,0,s===1?0:Math.PI,()=>{
      d.panel(0,1.511,.252,.667,.121,cream,'lettering',plate('pretzels'))
    })
    f.at(X,0,0,s===1?0:Math.PI,()=>f.panel(0,1.075,.231,.644,.418,0xe8b073,'glass'))
    for(const u of [-1,1])d.column(X+s*.331,1.054,u*.229,.016,.452,brass,'metal',.013,7)
    d.block(X,1.484,s*.11,.578,.012,.028,0xffbd67,'shade')
    f.at(X,0,0,s*HALF,()=>f.panel(0,1.071,.331,.454,.417,0xf6c286,'glass'))
    const x=X+s*.148
    f.chain([[x,1.467,.018],[x,1.431,.018],[x+.022,1.426,.018],[x+.026,1.395,.018]],.003,brass,'metal',5)
    twist(f,x,1.345,.018,.166*rand()-.083,rand)
  }
  f.rod([.052,1.467,.018],[.711,1.467,.018],.006,copper,'metal',6)
  for(let j=0;j<2;j++){
    const x=X+(j-.5)*.269
    twist(f,x,1.148,.146,.073-.25*j,rand)
    f.rod([x-.088,1.086,.195],[x+.088,1.086,.195],.006,brass,'metal',5)
  }
  f.rod([.047,1.262,-.23],[.71,1.262,-.23],.008,brass,'metal',5)
}

function cup(d,x,z,h,coffee) {
  d.column(x,h,z,.035,.079,ivory,'metal',.047,12,0,false)
  d.column(x,h+.053,z,.045,.008,red,'metal',.046,12,0,false)
  d.ring(x,h+.08,z,.046,.0036,cream,'metal',13)
  d.disc(x,h+.073,z,.045,.045,coffee?0x381521:0x905840,'metal',12)
  const arc=Array.from({length:9},(_,i)=>[x-.04-.024*sin(i/8*Math.PI),h+.045+.023*cos(i/8*Math.PI),z])
  d.chain(arc,.0054,ivory,'metal',5)
}

function urn(d,f) {
  const x=-.308,z=-.087
  // The French urn has a recessed spirit burner below a copper water
  // jacket. Two enamel ears project beyond the beaded rim.
  const lathe=[[.99,.143,black],[1.016,.147,brass],[1.034,.127,copper],[1.066,.107,black],
    [1.124,.108,brass],[1.141,.135,copper],[1.159,.133,brass],[1.175,.122,0xc77945],
    [1.418,.132,copper],[1.428,.142,brass],[1.445,.141,brown],[1.453,.134,copper],
    [1.491,.102,brass],[1.512,.047,black],[1.54,.023]]
  for(let i=1;i<lathe.length;i++){
    const [a,r,c]=lathe[i-1],[b,s]=lathe[i]
    d.column(x,a,z,r,b-a,c,'metal',s,18,0,false)
  }
  d.ball(x,1.552,z,.037,.03,.037,brown,'metal',9)
  for(const side of [-1,1]){
    const a=x+side*.13,b=x+side*.196
    f.chain([[a,1.416,z],[b,1.421,z],[b+side*.018,1.394,z],[b,1.313,z],[a,1.304,z]],.008,brass,'metal',6)
    f.rod([b+side*.018,1.396,z],[b,1.316,z],.014,brown,'metal',7)
  }
  for(const y of [1.167,1.413])f.ring(x,y,z,.133,.0037,straw,'metal',19)
  for(let i=0;i<15;i++){
    const a=TAU*i/15
    f.rod([x+.108*sin(a),1.075,z+.108*cos(a)],[x+.109*sin(a),1.115,z+.109*cos(a)],.004,0xda6430,'shade',4)
  }
  // The lid's copper whistle is also the origin of the steam.
  f.column(-.343,1.446,-.006,.012,.09,brass,'metal',.009,8)
  f.column(-.343,1.535,-.006,.017,.009,brown,'metal',.016,8)
  f.rod([x,1.31,.037],[x,1.31,.071],.054,brass,'metal',16,.058,true)
  const face=[],uv=[],rect=plate('dial')
  for(let i=0;i<20;i++){
    const a=i*TAU/20,c=cos(a),s=sin(a)
    face.push([x+c*.048,1.31+s*.048,.072])
    uv.push([rect[0][0]+(c+1)*.5*(rect[1][0]-rect[0][0]),rect[0][1]+(s+1)*.5*(rect[2][1]-rect[0][1])])
  }
  f.face(face,cream,'lettering',uv)
  for(const k of [-1,1]) {
    for(let i=0;i<3;i++) {
      const u=k*(.067+i*.016),depth=z+Math.sqrt(.13*.13-u*u)
      f.rod([x+u,1.21+i*.014,depth],[x+u,1.372-i*.01,depth],.0028,brass,'metal',5)
    }
  }
  f.ring(x,1.153,z,.132,.003,straw,'metal',20)
  const tap=-.53,cz=-.124
  f.rod([x-.103,1.137,cz],[tap,1.137,cz],.015,brass,'metal',8)
  f.column(tap,1.105,cz,.013,.073,brass,'metal',.017,8)
  f.column(tap,1.178,cz,.006,.043,straw,'metal',.006,7)
  cup(f,tap,cz,.991,true)
  for(const u of [-.081,-.204])cup(f,u,.183,.99,u===-.081)
  for(let i=0;i<4;i++)f.column(-.087,.993+i*.009,.036,.057,.009,ivory,'metal',.061,12)
  f.at(-.378,0,.238,.104,()=>{
    f.block(0,.99,0,.163,.104,.023,brass,'metal',.006)
    f.panel(0,.996,.013,.15,.092,cream,'lettering',plate('price'))
  })
}

function till(d,f) {
  // A sprung key and a change tray. The vendor's fingers meet the key at
  // [53.62, 1.17, 16.35] and the tap at [53.48, 1.34, 16.56].
  d.block(-.568,.99,.085,.175,.037,.144,black,'metal',.008)
  f.block(-.551,1.027,.085,.136,.084,.131,copper,'metal',.012)
  f.block(-.556,1.11,.085,.121,.025,.13,brass,'metal',.014)
  f.block(-.536,1.133,.085,.062,.057,.126,brown,'metal',.009)
  for(let i=0;i<3;i++){
    const z=.048+i*.038
    f.column(-.657,1.026,z,.004,.019,brass,'metal',.004,6)
    f.column(-.668,1.043,z,.013,.007,i===1?cream:brass,'metal',.013,9)
    f.rod([-.65,1.031,z],[-.67,1.044,z],.003,copper,'metal',5)
  }
  f.panel(-.536,1.145,.15,.051,.034,cream,'lettering',plate('price'))
  f.column(-.591,1.134,.085,.027,.022,brass,'metal',.009,12)
  f.ball(-.591,1.16,.085,.006,.009,.006,brown,'metal',6)
}

function steam(ctx,group,origin) {
  // Two coiling strands of condensate catch the glow of the pendants.
  // Reuse the city's soft radial map and leave it off the reflection pass.
  const shape=new THREE.PlaneGeometry(1,1)
  shape.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(12).fill(1),3))
  const particles=new THREE.InstancedMesh(shape,ctx.materials.bloom,27)
  particles.name='Half Moon • steam'
  particles.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
  particles.setColorAt(0,new THREE.Color())
  particles.instanceColor.setUsage(THREE.DynamicDrawUsage)
  particles.boundingSphere=new THREE.Sphere(origin.clone().add(new THREE.Vector3(0,.46,0)),.88)
  group.add(particles)
  ctx.reflectionLimits.push({mesh:particles})
  const m=new THREE.Matrix4(),v=new THREE.Vector3(),scale=new THREE.Vector3(),c=new THREE.Color()
  return (t,d2,camera)=>{
    particles.visible=d2<18**2
    if(!particles.visible)return
    for(let i=0;i<27;i++){
      const u=(i/27+t*.498)%1,k=u*u
      const phase=t*2.7-u*8.48
      const w=(.039+.267*u)*(.85+.23*sin(i*7.692))
      v.set(.122*k+u*.095*sin(phase)+.033*u*sin(13*i),.018+.822*u,
        .072*u*cos(phase*1.41)+.031*u*cos(3.3*i))
      v.add(origin)
      scale.set(w,1.34*w,w)
      const a=smooth(u*24)*(1-smooth((u-.24)*1.33))*(.108+.044*sin(i*2.17))*(1-smooth(d2/324))
      c.setRGB(.99*a,.703*a,.537*a)
      particles.setMatrixAt(i,m.compose(v,camera.quaternion,scale))
      particles.setColorAt(i,c)
    }
    particles.instanceMatrix.needsUpdate=particles.instanceColor.needsUpdate=true
  }
}

function service(ctx,d,group) {
  const tray=new Draft(d.materials,'Half Moon • change')
  const [x,y,z]=d.world(-.644,.875,.085)
  tray.block(x,y,z,.025,.071,.242,copper,'metal',.007)
  tray.ball(x+.019,y+.037,z,.021,.014,.014,brass,'metal',7)
  tray.block(x-.063,y+.006,z,.127,.013,.216,brown,'metal')
  for(const s of [-1,1])tray.block(x-.063,y+.019,z+s*.103,.127,.042,.009,brass,'metal')
  for(let i=0;i<6;i++)tray.column(x-.035-.028*(i%2),y+.019,z+.061*(Math.floor(i/2)-1),.013,.004,straw,'metal',.013,7)
  const drawer=tray.finish(group)
  const key=new Draft(d.materials,'Half Moon • valve')
  key.rod([0,0,-.04],[0,0,.04],.012,brown,'metal',8,.012,true)
  for(const s of [-1,1])key.ball(0,0,s*.04,.011,.015,.011,brass,'metal',6)
  const valve=key.finish(group)
  valve.position.set(...d.world(-.53,1.22,-.124))
  const drip=new Draft(d.materials,'Half Moon • pour')
  drip.column(0,-.05,0,.0037,.05,0x512024,'metal',.0045,6)
  const stream=drip.finish(group)
  stream.position.set(...d.world(-.53,1.112,-.124))
  const plume=steam(ctx,group,new THREE.Vector3(...d.world(-.343,1.55,-.006)))
  ctx.reflectionLimits.push({mesh:valve},{mesh:stream})
  group.userData.till=0
  return (time,d2)=>{
    const t=group.userData.till=time%13.6
    drawer.visible=d2<24**2
    drawer.position.x=.079*smooth((t-2.33)/.155)*(1-smooth((t-3.07)/.17))
    const turn=smooth((t-8.17)/.218)*(1-smooth((t-9.23)/.23))
    valve.visible=d2<24**2
    valve.rotation.y=.371*turn
    stream.visible=d2<16**2&&turn>.027
    stream.scale.set(Math.sqrt(turn),smooth(turn*3),Math.sqrt(turn))
    plume(time,d2,ctx.camera)
  }
}

export function halfMoon({ctx,main:d,close:f,group,wheels,shadow,wall}) {
  const X=.069
  shadow(X,0,1.34,.548)
  for(const side of [-1,1]){
    d.rod([-.594,.005,side*.217],[-.497,.42,side*.211],.019,black,'metal',7,.023)
    d.rod([-.577,.099,side*.217],[-.19,.41,side*.211],.011,copper,'metal',6)
    d.column(-.594,0,side*.217,.031,.031,brass,'metal',.026,8)
    shadow(-.594,.217*side,.13,.085)
  }
  d.block(X,.357,0,1.403,.547,.57,red,'metal',.037)
  for(const [y,h,w,c] of [[.321,.053,1.422,black],[.372,.022,1.415,brass],[.888,.044,1.417,copper],[.931,.043,1.467,brown],[.974,.016,1.472,brass]]){
    d.block(X,y,0,w,h,w-.809,c,'metal',.029)
  }
  for(const s of [-1,1]){
    d.at(X,0,0,s<0?Math.PI:0,()=>{
      const stamp=s<0?.193:-.193
      d.panel(stamp,.482,.286,.887,.342,0xe5d2b5,'lettering',plate('coffee'))
      for(const y of [.435,.852])d.panel(0,y,.288,1.311,.009,straw,'metal')
      for(const u of [-1,1])d.column(u*.643,.398,.282,.013,.483,brass,'metal',.014,7)
    })
  }
  d.at(X+.703,0,0,HALF,()=>{
    d.panel(0,.475,0,.417,.339,brass,'metal')
    d.panel(0,.486,.003,.396,.317,red,'metal')
    d.panel(0,.497,.005,.302,.297,0xeed6b3,'lettering',plate('moon'))
    for(const y of [.452,.827])d.panel(0,y,0,.464,.007,straw,'metal')
  })
  wheels(.483,.355,.339,red)
  d.chain([[-.594,.879,-.261],[-.845,.89,-.345],[-1.155,.92,-.345]],.019,brass,'metal',7)
  d.rod([-1.036,.908,-.345],[-1.184,.923,-.345],.026,brown,'metal',8,.026,true)
  d.rod([-.571,.561,-.253],[-.932,.898,-.345],.013,copper,'metal',6)
  parasol(d,f)
  for(const s of [-1,1]){
    const x=.505*s
    d.rod([x,2.284,.132],[x,2.8,.132],.006,black,'metal',5)
    d.column(x,2.239,.132,.105,.099,copper,'metal',.024,12)
    d.column(x,2.227,.132,.106,.016,brass,'metal',.105,12)
    d.ball(x,2.217,.132,.056,.068,.056,0xffdfa1,'shade',9)
    ctx.glow(...d.world(x,2.186,.132),0xffbd66,.75,.373)
    wall(x,2.149,.132,.213,.193,.213,true)
  }
  lamp(ctx,...d.world(-.008,2.044,.221),0xffbb66,1.332,.087,3.238,1.51,'sconce')
  ctx.glow(...d.world(.38,1.413,.18),0xff942c,.77,.132)
  oven(d,f)
  urn(d,f)
  till(d,f)
  wall(X,0,0,1.495,1.05,.773)
  wall(.035,1.05,0,1.42,.654,.613)
  wall(.003,1.704,-.191,.109,1.416,.109,true)
  wall(-.897,0,-.319,.593,.956,.133)
  wall(.003,2.39,-.191,2.29,.286,2.29,true)
  wall(.003,2.677,-.191,1.854,.24,1.854,true)
  return service(ctx,d,group)
}
