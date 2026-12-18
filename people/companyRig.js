import * as THREE from 'three'

// The world pass can defer an undecorated crowd skeleton. The bounding
// sphere belongs to the body, so the renderer can cull the entire rig
// before placing twenty or more bones in world space. Each reflection
// resolves its own visible set. Explicit pose and shadow queries still
// update every joint immediately.
export class StreetScene extends THREE.Scene {
  updateMatrixWorld(force){
    this.placing=true
    try{super.updateMatrixWorld(force)}
    finally{this.placing=false}
  }
}

export class Joint extends THREE.Bone {
  constructor(root) {
    super()
    this.torso=root||this
  }
  add(...children) {
    // A watch, a programme or another prop needs its ordinary place
    // in the draw list even if its wearer is just beyond the screen.
    for(const object of children)if(!object.isBone){
      const root=this.torso
      root.visible=true
      root.adorned=true
    }
    return super.add(...children)
  }
}

export class Root extends Joint {
  constructor(){
    super()
    this.visible=false
    this.adorned=false
    this.waiting=false
  }
  updateMatrixWorld(force){
    if(!this.adorned && this.parent?.parent?.placing){
      this.waiting=true
      return
    }
    this.waiting=false
    super.updateMatrixWorld(force)
  }
  resolve(){
    this.waiting=false
    super.updateMatrixWorld(true)
  }
}

export class CompanyRig extends THREE.Skeleton {
  update(){
    const root=this.bones[0]
    if(root.waiting)root.resolve()
    super.update()
  }
}
