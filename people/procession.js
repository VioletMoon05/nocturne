import * as THREE from 'three'
import { Form, TAU, cos, sin, max, min, tint } from './form.js'
import { parasol, shelter } from './streetwear.js'

// Beyond the near company retain the cut of the coat and a readable stride
// in five draws. Arms and legs have independent pivots. The same instanced
// silhouettes appear in the wet road and in the shop mirrors.
function figure(woman) {
  const f=new Form()
  const cloth=woman?0x47182b:0x0c1424
  const coat=(a,j)=>tint(cloth,0x1b1f3b,.29+.27*cos(a+1.16))
  if(woman){
    f.loft([[.43,.242,.216,-.042],[.724,.165,.132,-.009],[.901,.163,.134],
      [1.074,.128,.106],[1.294,.167,.154,.019],[1.404,.184,.128],[1.476,.141,.101]],coat,7)
    f.loft([[1.403,.169,.154],[1.478,.138,.131],[1.512,.112,.123]],0x281421,7)
  }else{
    f.loft([[.509,.24,.199,-.03],[.931,.181,.147],[1.172,.175,.129],[1.392,.252,.138],
      [1.466,.217,.114],[1.496,.091,.081]],coat,7)
    f.patch([[-.073,1.443,.132],[.073,1.443,.132],[.002,1.231,.145]],0x675865)
  }
  f.loft([[1.44,.072,.065],[1.601,.069,.071]],0x37212b,5)
  f.loft([[1.546,.053,.061,.047],[1.62,.088,.106,.018],[1.714,.098,.114],[1.774,.077,.092]],
    a=>tint(0x130f1b,0x60404b,.18+.68*max(0,cos(a+.38))),7)
  if(woman)f.loft([[1.531,.113,.072,-.042],[1.712,.127,.124],[1.791,.072,.079]],0x21121e,7)
  else f.loft([[1.697,.196,.182,.008],[1.715,.181,.169,.009],[1.718,.112,.118,.006],
    [1.803,.096,.117],[1.834,.081,.105]],0x0a0f1c,8,(p,a)=>{p[1]-=.027*cos(a)})
  return f.surface()
}
function limb(arm) {
  const f=new Form()
  if(arm){
    f.loft([[-.591,.043,.045,.061],[-.282,.069,.065,-.007],[-.048,.087,.096],[.039,.051,.074]],
      0x15172a,5)
    f.loft([[-.723,.021,.032,.078],[-.656,.039,.046,.074],[-.586,.03,.04,.061]],0x412638,5)
  }else{
    f.loft([[-.846,.062,.107,.012],[-.57,.068,.081],[-.415,.078,.09,.018],[0,.093,.109]],
      0x0e1121,5)
    f.loft([[-.911,.057,.162,.071],[-.871,.065,.149,.064],[-.816,.05,.076,.015]],0x060a14,6)
  }
  return f.surface()
}
const men=[0x918ca9,0xc37759,0x777d92,0xbcafb8,0x8e7394,0x849c9f]
const women=[0x9a8295,0xe0a154,0xc85e78,0x9b99a6,0x867695,0x9fb2d3]
export function procession(root) {
  if(!root)return {start(){},stamp(){},finish(){},dispose(){}}
  const {scene,cloth,camera}=root
  const meshes=[]
  function make(shape,mult=1){
    const obj=new THREE.InstancedMesh(shape,cloth,256*mult)
    obj.name='Avenue • promenaders'
    obj.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    obj.frustumCulled=false
    obj.count=0
    obj.visible=false
    obj.setColorAt(0,new THREE.Color(1,1,1))
    obj.instanceColor.setUsage(THREE.DynamicDrawUsage)
    scene.add(obj)
    meshes.push(obj)
    return obj
  }
  const man=make(figure(false)),woman=make(figure(true)),arms=make(limb(true),2),legs=make(limb(false),2)
  const parasolForm=new Form()
  parasol(parasolForm,true,true)
  const canopies=make(parasolForm.surface())
  const matrix=new THREE.Matrix4(),translation=new THREE.Vector3(),scale=new THREE.Vector3()
  const turn=new THREE.Euler(0,0,0,'YXZ'),rotation=new THREE.Quaternion(),color=new THREE.Color()
  // The walker simulation precedes the camera. Preserve its selection and
  // order, but emit the five meshes only after this frame’s lens is known.
  const guests=[],levels=[]
  const clip=new THREE.Frustum(),projection=new THREE.Matrix4()
  let posted=0
  let dx=0,dz=0
  function start(){
    posted=0
    dx=camera.matrixWorld.elements[8]
    dz=camera.matrixWorld.elements[10]
  }
  function stamp(q,eye,h) {
    if(posted>=256||q.dist>34*34&&dx*(q.x-eye.x)+dz*(q.z-eye.z)>4)return
    guests[posted]=q
    levels[posted++]=h
  }
  function pose(q,h){
    const s=q.scale,a=q.yaw,v=sin(a),u=cos(a)
    const female=q.woman,canopy=q.parcel==='umbrella'&&shelter(q)<.5
    const gait=min(1,q.speed/.735),run=max(0,min(1,(q.speed-1.79)*.44))
    const beat=q.step*TAU,style=sin(2.317*q.id)
    const swing=cos(beat)*gait,roll=sin(beat)*gait
    const arm=female?.184:.222,leg=female?.079:.093
    const move=gait*(.014-(.027+.04*run)*swing*swing)
    const weight=(.018+.005*style)*roll
    const twist=(.063+.021*style+.045*run)*swing
    const palette=female?women:men
    color.setHex(palette[(q.id*11+3)%6])
    function part(mesh,x,y,z,angle,yaw=a,bank=0){
      const i=mesh.count++
      translation.set(q.x+(x*u+z*v)*s,h+y*s,q.z+(z*u-x*v)*s)
      rotation.setFromEuler(turn.set(angle,yaw,bank))
      matrix.compose(translation,rotation,scale)
      mesh.setMatrixAt(i,matrix)
      mesh.setColorAt(i,color)
    }
    scale.setScalar(s)
    const lean=.009*style+.019*gait+.157*run
    part(female?woman:man,weight,move,-.896*lean,lean,a+twist,-.012*roll)
    if(canopy)part(canopies,.222+weight,1.272+move,.184+.414*lean,0)
    scale.x=s*(female?.803:1)
    scale.z=s*(female?.835:1)
    for(let side=-1;side<=1;side+=2){
      const armSwing=(.285+.052*style+.189*run)*swing*side
      const tilt=canopy&&side===1?-.387:armSwing-.063-.241*run
      part(arms,side*arm+weight,1.41+move,.495*lean-side*arm*twist,tilt)
      // At distance the leg and shoe are a single piece. Fit that piece
      // between the hip and the lower corner of the sole on every step.
      const phase=q.step+(side<0?.5:0),t=phase-Math.floor(phase)
      const hold=.554-.231*run
      const air=max(0,(t-hold)/(1-hold))
      const arc=air*air*(3-2*air),rise=sin(Math.PI*air)*gait*(.082+.166*run)
      const reach=(hold*.5-t+arc)*(1.281+.95*run)*gait
      const pitch=-Math.atan2(reach,.911-rise)
      const ankle=sin(pitch)*(pitch>0?.233:-.091)*(female?.835:1)
      scale.y=s*(.916+move-rise-ankle)/(.911*cos(pitch))
      part(legs,side*leg+weight,.916+move,0,pitch)
      scale.y=s
    }
  }
  function finish(){
    root.drawPromenade=draw
  }
  function draw(){
    root.drawPromenade=null
    for(const obj of meshes)obj.count=0
    const p=camera.position, m=camera.projectionMatrix.elements
    // Leave the barber’s reversing glass, Rivergate and offset lenses intact.
    const ordinary=camera.isPerspectiveCamera&&!camera.parent&&p.y<28&&p.x<131&&
      !(Math.abs(p.x-48)<14&&p.z>2&&p.z<17)&&m[8]===0&&m[9]===0
    if(ordinary&&posted){
      projection.compose(p,camera.quaternion,camera.scale).invert().premultiply(camera.projectionMatrix)
      clip.setFromProjectionMatrix(projection)
    }
    walkers: for(let i=0;i<posted;i++){
      const q=guests[i],h=levels[i]
      if(ordinary){
        // Enclose the full swing of both feet, held parcels and the open
        // parasol. The absolute height includes the wet road’s virtual eye.
        const height=h+1.1*q.scale,radius=1.78*q.scale+.2
        for(const plane of clip.planes){
          const n=plane.normal
          if(n.x*q.x+Math.abs(n.y*height)+n.z*q.z+plane.constant < -radius)continue walkers
        }
      }
      pose(q,h)
    }
    for(const o of meshes){
      o.visible=o.count>0
      if(!o.visible)continue
      o.instanceMatrix.clearUpdateRanges()
      o.instanceColor.clearUpdateRanges()
      o.instanceMatrix.addUpdateRange(0,16*o.count)
      o.instanceColor.addUpdateRange(0,3*o.count)
      o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
    }
  }
  function dispose(){
    for(const o of meshes){
      scene.remove(o);o.geometry.dispose();o.dispose()
    }
  }
  return {start,stamp,finish,dispose}
}
