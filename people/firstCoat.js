import * as THREE from 'three'
import { smooth, mix, clamp } from './form.js'

// Reuse the fitted costume and every moving joint. Tuck the collar behind
// the eye with one extra influence, fading it out above the elbows and belt.
// Only this private mesh changes. The complete figure still casts the shadow.
function tailor(source,nape,drape) {
  const g=source.geometry.clone(),rig=source.skeleton
  const {position:p,skinIndex:b,skinWeight:w}=g.attributes
  const add=rig.bones.length,cut=1.492
  for(let j=0;j<p.count;j++){
    const h=p.getY(j)
    if(h<=.953||h>=cut)continue
    const arm=smooth((Math.abs(p.getX(j))-.148)/.109)
    const roll=mix(smooth((h-.953)/.443),smooth((h-1.182)/.264),arm)
    // The fitted hero has four byte weights per vertex. Give the collar
    // the lightest slot, then put the rounding error into the strongest.
    const n=Math.round(255*roll)
    if(!n)continue
    const k=j*4
    let least=k,largest=k
    for(let i=k+1;i<k+4;i++){
      if(w.array[i]<w.array[least])least=i
      if(w.array[i]>w.array[largest])largest=i
    }
    if(least===largest)least=k+3
    const scale=(255-n)/(255-w.array[least])
    let spare=255-n
    for(let i=k;i<k+4;i++)if(i!==least&&i!==largest){
      const next=Math.round(scale*w.array[i])
      w.array[i]=next
      spare-=next
    }
    w.array[largest]=spare
    b.array[least]=add
    w.array[least]=n
  }
  const faces=g.index.array
  let k=0
  for(let j=0;j<faces.length;j+=3){
    const a=faces[j],b=faces[j+1],c=faces[j+2]
    if(p.getY(a)>=cut||p.getY(b)>=cut||p.getY(c)>=cut)continue
    faces[k++]=a;faces[k++]=b;faces[k++]=c
  }
  g.clearGroups()
  g.setDrawRange(0,k)
  const coat=new THREE.SkinnedMesh(g,source.material)
  coat.name='Nocturne • inside the coat'
  coat.frustumCulled=false
  coat.bindMode=THREE.DetachedBindMode
  const bones=rig.bones.slice(),bind=rig.boneInverses.slice()
  // Detached joints receive the current skinning matrices in world space.
  // The hero and all the other costumes keep their original bind poses.
  const shoes=[]
  for(let i=0;i<rig.bones.length;i++){
    const bone=rig.bones[i],name=bone.name
    const trouser=/^(Thigh|Shin)/.test(name)
    const torso=/^(Hips|Waist|Chest|Back|Tail|Quarter)/.test(name)
    const sleeve=/^(Clavicle|Upper|Elbow|Fore|Twist|Hand|Knuckle|Finger|Thumb)/.test(name)
    if(!trouser&&!sleeve&&!torso)continue
    if(name.startsWith('Shin'))shoes.push(i)
    const joint=new THREE.Bone(),inverse=bind[i]
    drape.push({bone,joint,inverse,trouser,side:sleeve?(name.endsWith('L')?1:-1):0})
    bones[i]=joint
    bind[i]=new THREE.Matrix4()
  }
  bones.push(nape)
  bind.push(new THREE.Matrix4())
  // At the ankle some of the leather still has a shin influence. Keep
  // that very same joint for the boot so a planted heel cannot slide.
  for(const i of shoes){
    const index=bones.length
    bones.push(rig.bones[i])
    bind.push(rig.boneInverses[i])
    for(let j=0;j<p.count;j++)if(p.getY(j)<.135)
      for(let k=j*4;k<j*4+4;k++)if(b.array[k]===i)b.array[k]=index
  }
  coat.bind(new THREE.Skeleton(bones,bind),new THREE.Matrix4())
  return coat
}

export function createFirstCoat({scene,camera,city},hero,lens,sill) {
  const nape=new THREE.Bone(),scale=new THREE.Vector3(.97,1,.63),drape=[]
  const still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  let coat
  function hide(){if(coat)coat.visible=false}
  function update(enabled){
    const p=hero.position,eye=camera.position
    if(!enabled||!lens.firstPerson||hero.mesh.visible||!hero.figure?.foot||p.y>3.1||
      (eye.x-p.x)**2+(eye.z-p.z)**2>.07)return hide()
    if(!coat){
      coat=tailor(hero.mesh,nape,drape)
      scene.add(coat)
    }
    coat.visible=true
    hero.mesh.updateMatrixWorld(true)
    const yaw=lens.yaw,back=.429
    const facing=hero.mesh.rotation.y
    const sx=Math.cos(facing),sz=-Math.sin(facing)
    const dx=Math.sin(yaw),dz=Math.cos(yaw)
    const head=hero.figure.b.Head.node.matrixWorld.elements
    const shift=(p.x-head[12])*sx+(p.z-head[14])*sz
    const t=sill.phase
    const bank=t?shift*smooth((Math.abs(shift)-.052)/.184):0
    const lean=1-smooth((t-.088)/.188)*smooth((.965-t)/.183)
    // Portrait framing can lose the palm beyond one edge. Follow part of
    // the actual head lean only when looking down along the jump.
    let drift=0
    if(bank&&camera.aspect<1.04&&!still?.matches){
      const close=smooth((1.04-camera.aspect)/.49)*smooth((lens.pitch-.337)/.552)
      const see=smooth((dz*sx-dx*sz-.743)/.211)
      drift=clamp(.447*bank*close*see,-.173,.173)
      const x=eye.x-drift*sx,z=eye.z-drift*sz
      if(drift&&city?.cameraClear(x,eye.y,z,.137))eye.set(x,eye.y,z)
      else drift=0
    }
    for(const {bone,inverse,joint,trouser,side} of drape) {
      const q=joint.matrixWorld.multiplyMatrices(bone.matrixWorld,inverse).elements
      if(side){
        // Leave the supporting arm on the brass. Keep the free sleeve
        // on its own side of the face as the body folds over the rail.
        if(side*bank<=0)continue
        q[12]+=(.929*bank-drift)*sx
        q[14]+=(.929*bank-drift)*sz
        q[13]-=.353*Math.abs(bank)
      }else{
        // Ease the hem back to reveal the shoes. In bind space the
        // trouser offset grows from zero at the cuff (.135 m). Release
        // the entire adjustment over the rail for the original clearance.
        const d=(trouser?-.0594:.32)*lean
        q[12]-=d*dx
        q[14]-=d*dz
        if(trouser){
          q[4]-=.44*lean*dx
          q[6]-=.44*lean*dz
        }
      }
    }
    nape.matrixWorld.makeRotationY(facing).scale(scale)
      .setPosition(eye.x-back*dx,eye.y-1.637,eye.z-back*dz)
  }
  function dispose(){
    if(!coat)return
    coat.removeFromParent()
    coat.geometry.dispose()
    coat.skeleton.dispose()
  }
  return {update,hide,dispose}
}
