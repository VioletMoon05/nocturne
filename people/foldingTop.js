import * as THREE from 'three'
import { Form, clamp, mix, sin, smooth, tint } from './form.js'

const piping=0xb69260, canvas=0x20253a, seam=0x131527, joint=0x69748a

// Bows rise from the boot before the articulated header reaches the
// windscreen. Keep a clear sightline through the split rear light.
function pattern(phase) {
  const f=new Form()
  const raise=smooth(phase/.64), reach=smooth((phase-.27)/.73)
  const arch=.14*sin(Math.PI*reach)
  // z, width, crown, camber
  const bows=[
    [-1.16,.633,1.088,.051],[-1.09,.641,1.23,.053],
    [-.935,.621,1.49,.056],[-.84,.628,1.601,.075],
    [-.653,.641,1.677,.102],[-.466,.645,1.69,.108],
    [-.25,.644,1.685,.102],[-.083,.635,1.68,.092],
    [.12,.623,1.659,.071],[.29,.611,1.649,.063],
    [.444,.595,1.615,.04]
  ]
  function point(i,u) {
    const [z,w,y,camber]=bows[i]
    const q=Math.max(0,(i-4)/6)
    const height=mix(1.046+i*.009,y,raise)+arch*q
    const depth=mix(-1.15+(i%2?.118:-.085),i<=4?z:mix(-.653,z,reach),raise)
    return [u*w,height-camber*(.42*u*u+.58*u**8),depth-.022*u*u]
  }
  const span=(i,w=1)=>Array.from({length:29},(_,j)=>point(i,w*(j/14-1)))
  for(let i=0;i<10;i++){
    const panel=(l,r,n)=>f.grid(n,1,(a,j,k)=>point(i+j,mix(l,r,k/n)),
      (a,j,k)=>tint(canvas,0x677088,(i%2?.044:.081)+.054*sin(k*.43+i*.6)),false)
    if(i===1){
      for(const s of [-1,1])panel(s*.678,s,7)
      for(const x of [-.678,0,.678])f.sweep([point(1,x),point(2,x)],x?.012:.009,seam,7)
    }else panel(-1,1,28)
  }
  for(const j of [1,2,4,7,10]) {
    f.sweep(span(j),j===10?.022:.009,seam,7,false,[0,1,0])
    if(j===10||j<3)f.sweep(span(j).map(([x,y,z])=>[x,y,z+(j===10?.021:-.009)]),.0035,piping,5,false,[0,1,0])
  }
  for(const s of [-1,1]){
    f.sweep(bows.map((_,i)=>point(i,s)),.014,seam,8)
    f.sweep(bows.map((_,i)=>point(i,s*.958)),.0038,piping,5)
    const A=[s*.682,1.033,-.83],B=point(4,s),D=point(10,s)
    const C=point(7,s)
    C[1]-=.24*raise*(1-reach)+.02
    f.patch([A,point(0,s),point(1,s),point(2,s),point(3,s),B],canvas)
    f.sweep([A,B,C,D],.0135,joint,7)
    for(const [x,y,z] of [A,B,C,D]) {
      f.oval(x,y,z,.018,.025,.025,seam,10,5)
      f.oval(x,y,z,.022,.016,.016,piping,10,5)
    }
  }
  return f.surface()
}

export function foldingTop(ink) {
  const cars=new Map()
  let previous,frames
  function toggle(driver) {
    if(driver?.variant!==2)return false
    if(!frames)frames=Array.from({length:11},(_,i)=>pattern(i/10))
    let top=cars.get(driver)
    if(!top) {
      const cloth=ink(0xffffff,{lit:.94,rim:.236,metal:.142,vertexColors:true,side:THREE.DoubleSide})
      const mesh=new THREE.Mesh(frames[0].clone(),cloth)
      mesh.name='Opal • hinged touring hood'
      mesh.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,1.34,-.38),1.54)
      driver.body.add(mesh)
      cars.set(driver,top={mesh,phase:0,goal:0})
    }
    top.goal=1-top.goal
    return true
  }
  return {
    toggle,
    update(clock){
      const dt=clamp(clock-(previous??clock),0,.1)
      previous=clock
      for(const [c,top] of cars){
        if(!c.root.parent){top.mesh.removeFromParent();top.mesh.geometry.dispose();top.mesh.material.dispose();cars.delete(c);continue}
        if(top.phase===top.goal)continue
        top.phase+=clamp(top.goal-top.phase,-dt/2.24,dt/2.24)
        top.mesh.visible=top.phase>0
        const p=top.phase*10,i=Math.min(9,Math.floor(p))
        for(const name of ['position','normal']){
          const a=frames[i].attributes[name].array,b=frames[i+1].attributes[name].array
          const attribute=top.mesh.geometry.attributes[name]
          for(let j=0;j<a.length;j++)attribute.array[j]=mix(a[j],b[j],p-i)
          attribute.needsUpdate=true
        }
      }
    },
    reset(){
      for(const {mesh} of cars.values()){mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose()}
      cars.clear()
      previous=undefined
    },
    dispose(){
      this.reset()
      frames?.forEach(g=>g.dispose())
    }
  }
}
