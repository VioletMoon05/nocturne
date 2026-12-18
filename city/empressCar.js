import {cabinCornice,cabPanel,cabHardware,cabinDome} from './empressSaloon.js'
import * as THREE from 'three'
import { Draft, HALF, TAU, cos, sin } from './draft.js'
import { axleX, axleY, axleZ, cars, radius } from './empressDrive.js'
const ink=0x0d1931,bone=0xffe6a1,gold=0xe1a15a
const lacquer=0xb62229,mahogany=0x60302c,iron=0x243542
const sides=[-1,1]
const base=-3.212

function makeCar(d,details){
  // Cars are open to the view, with waist-height enamel aprons. Their
  // front gates slide into the stationary pockets on each side.
  d.solid(0,base-.102,0,[[-1.388,-1.095],[1.388,-1.095],[1.502,-.931],[1.502,.919],[1.288,1.115],[-1.288,1.115],[-1.502,.919],[-1.502,-.931]],.102,ink,'metal')
  d.block(0,base+.004,0,2.82,.015,2.139,mahogany,'walnut',.111)
  d.block(0,-.623,0,3.075,.161,2.415,gold,'brass',.274)
  d.block(0,-.471,0,2.927,.123,2.212,lacquer,'shell',.177)
  d.block(0,-.35,0,2.213,.108,1.726,iron,'metal',.23)
  d.block(0,-.672,0,2.557,.052,1.74,0xffc777,'diffuser',.32)
  d.column(0,-.249,0,.433,.281,iron,'metal',.321,10)
  d.rod([0,0,-1.086],[0,0,1.741],.187,gold,'brass',12,.264,true)
  d.rod([0,0,-1.11],[0,0,-.984],.221,iron,'metal',12,.264,true)
  d.rod([0,0,-1.131],[0,0,-1.102],.137,bone,'shade',12,.137,true)
  for(let j=0;j<4;j++)d.at(0,0,0,j*HALF,()=>{
    const w=j%2?2.071:2.748,z=j%2?1.391:1.041
    for(const s of sides){
      if(j%2===0)d.rod([s*w*.5,-.539,z],[s*w*.5,base,z],.054,gold,'brass',6)
      d.rod([0,-.043,z],[s*w*.456,-.46,z],.068,iron,'metal',5)
      if(details){
        d.rod([s*(w*.5-.046),-.734,z+.044],[s*(w*.5-.046),-2.095,z+.044],.009,0xffbb68,'shade',5)
        d.rod([s*w*.5,-1.151,z],[s*(w*.5-.261),-.636,z],.018,gold,'brass',4)
        if(j%2===0)for(const h of [-.834,-2.227])d.column(s*w*.5,h,z,.078,.084,mahogany,'walnut',.078,8)
      }
    }
    for(const s of (j===2?sides:[0])){
      const u=s*.944,a=j===2?.87:w+.094
      d.block(u,base,z,a,.849,.086,lacquer,'shell')
      d.block(u,base+.752,z,a,.128,.126,mahogany,'walnut')
      d.rod([u-a/2,base+.879,z],[u+a/2,base+.879,z],.046,gold,'brass',6)
      d.block(u,base+.069,z+.012,a,.036,.14,gold,'shade')
      if(details){
        const k=Math.max(1,Math.round(a*1.5))
        for(let t=0;t<k;t++){
          const x=u+((t+.5)/k-.5)*a
          cabPanel(d,x,base+.147,z+.052,a/k*.883)
        }
      }
    }
    d.block(0,-.59,z+.12,w+.076,.071,.071,bone,'shade')
    if(details)cabinCornice(d,w,z)
  })
  for(const s of sides){
    d.block(s*1.094,base+.016,0,.459,.314,1.739,ink,'metal',.07)
    d.block(s*1.091,base+.324,0,.498,.118,1.693,0x143c54,'hide',.057)
    d.block(s*1.274,base+.403,0,.111,.409,1.812,iron,'metal',.045)
    if(details){
      for(const h of [.468,.781])d.rod([s*1.164,base+h,-.83],[s*1.164,base+h,.83],.008,0xbe925c,'brass',6)
      for(let i=-3;i<=3;i++)d.ball(s*1.161,base+.52,i*.183,.016,.018,.018,0xbe8850,'brass',6)
      for(const z of [-.838,.838]){
        d.block(s*1.019,base+.297,z,.403,.074,.039,mahogany,'walnut',.011)
        d.rod([s*.914,base+.376,z],[s*.914,base+.613,z],.019,gold,'brass',6)
        d.rod([s*1.214,base+.686,z],[s*.913,base+.611,z],.035,mahogany,'walnut',9,.038,true)
      }
    }
    if(details)for(let i=0;i<9;i++){
      const z=(i-4)*.183
      d.block(s*1.203,base+.438,z,.071,.352,.181,0x28526d,'hide',.031)
      d.block(s*1.041,base+.41,z,.358,.055,.179,0x214862,'hide',.033)
    }
  }
  if(details){
    cabinDome(d)
    for(let i=-6;i<=6;i++)d.block(i*.192,base+.021,0,.189,.017,1.995,i%3?0x643326:0x714731,'walnut')
    d.column(0,-.78,0,.218,.104,ink,'metal',.307,16)
    d.column(0,-.896,0,.112,.132,bone,'diffuser',.213,12)
    d.column(0,-.903,0,.099,.029,gold,'brass',.123,10)
    for(let i=0;i<12;i++){
      const a=TAU*i/12
      d.rod([sin(a)*.19,-.705,cos(a)*.19],[1.054*sin(a),-.674,.866*cos(a)],.012,mahogany,'walnut',4,.034)
    }
  }
}
function gate(d) {
  d.block(0,base+.061,0,.527,.751,.081,0x711425,'shell',.026)
  cabHardware(d,base)
  for(const s of sides){
    d.block(0,base+.12,s*.056,.43,.029,.027,gold,'brass')
    d.block(s*.241,base+.024,0,.034,.875,.126,gold,'brass')
  }
  d.block(0,base+.793,0,.521,.114,.122,mahogany,'walnut',.019)
  d.rod([-.259,base+.907,0],[.259,base+.907,0],.025,gold,'brass',7)
}

function instances(parent,source,limit) {
  const pieces=source.children.map(part=>{
    const batch=new THREE.InstancedMesh(part.geometry,part.material,limit)
    batch.name=part.name
    batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    batch.frustumCulled=false
    parent.add(batch)
    return batch
  })
  const stream=pieces[0].instanceMatrix
  for(let j=1;j<pieces.length;j++)pieces[j].instanceMatrix=stream
  let n=0
  return {
    next(matrix){matrix.toArray(stream.array,16*n++)},
    end(){
      for(const part of pieces)part.count=n
      if(n)stream.needsUpdate=true
      n=0
    }
  }
}

export function cabins(ctx,root,materials,drive){
  const make=(name,count,create)=>{
    const d=new Draft(materials,'Empress • '+name)
    create(d)
    return instances(root,d.finish(new THREE.Group()),count)
  }
  const bodies=make('Saloon',cars,d=>makeCar(d,false))
  const close=make('Leather and lamp fittings',cars,d=>makeCar(d,true))
  const doors=make('Sliding gates',cars*2,gate)
  const temp=new THREE.Matrix4(),m=new THREE.Matrix4()
  const frustum=new THREE.Frustum(),pv=new THREE.Matrix4()
  const sphere=new THREE.Sphere(new THREE.Vector3(),2.793)
  const o={},center=new THREE.Vector3(axleX,axleY,axleZ)
  return ()=>{
    const c=ctx.camera
    const inView=c.isPerspectiveCamera
    if(inView)frustum.setFromProjectionMatrix(pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
    const far=c.position.distanceToSquared(center)>(radius+41)**2
    for(let i=0;i<cars;i++){
      drive.pose(i,o)
      sphere.center.set(o.x,o.y-1.674,o.z)
      // Keep low cars even just below the lens for the pavement reflection.
      if(inView&&!frustum.intersectsSphere(sphere)&&!(o.y<21&&c.position.y<6))continue
      const detailed=!far&&c.position.distanceToSquared(sphere.center)<31**2
      m.makeRotationZ(o.tilt)
      m.setPosition(o.x,o.y,o.z)
      ;(detailed?close:bodies).next(m)
      const split=i===drive.slot()?drive.door*.54:0
      for(const s of sides) {
        temp.makeTranslation(s*(.264+split),0,-.919)
        doors.next(temp.premultiply(m))
      }
    }
    bodies.end();close.end();doors.end()
  }
}
