import * as THREE from 'three'

// The five mirrors are all parallel to XY. Clip each pane to the eye
// frustum on that plane before fitting the reflected camera. A single
// off-axis projection can then serve every visible chair, even on a
// glancing approach. Empty gaps between chairs cannot trigger a pass.
export const mirrorZ=2.536, pitch=3.699, span=2.711, low=.907, high=3.88
export function makeSilverGate(virtual){
  const view=new THREE.Frustum(),clip=new THREE.Matrix4()
  const a=new Float64Array(24),b=new Float64Array(24)
  // Facing +Z the camera's screen-right is -X. Its near plane coincides
  // with the looking glass so no oblique projection or skewed far plane
  // can bring the building behind the mirror into the render.
  virtual.rotation.y=Math.PI
  return function fit(eye,camera){
    view.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),
      camera.coordinateSystem,camera.reversedDepth)
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity
    for(let i=-2;i<=2;i++){
      const x=48+i*pitch
      a[0]=a[6]=x-span*.5
      a[2]=a[4]=x+span*.5
      a[1]=a[3]=low
      a[5]=a[7]=high
      let src=a,out=b,n=8
      for(let j=0;j<6&&n;j++){
        const plane=view.planes[j],normal=plane.normal
        const d=normal.z*mirrorZ+plane.constant
        let u=src[n-2],v=src[n-1],dist=normal.x*u+normal.y*v+d
        let k=0
        for(let m=0;m<n;m+=2){
          const X=src[m],Y=src[m+1],e=normal.x*X+normal.y*Y+d
          if((dist>=0)!==(e>=0)){
            const t=dist/(dist-e)
            out[k++]=u+t*(X-u)
            out[k++]=v+t*(Y-v)
          }
          if(e>=0){out[k++]=X;out[k++]=Y}
          u=X;v=Y;dist=e
        }
        const swap=out
        out=src;src=swap;n=k
      }
      for(let j=0;j<n;j+=2){
        const u=src[j],v=src[j+1]
        x0=Math.min(x0,u);x1=Math.max(x1,u)
        y0=Math.min(y0,v);y1=Math.max(y1,v)
      }
    }
    if(!(x1>x0&&y1>y0))return false
    // Snap the crop so subpixel eye motion does not continually resample
    // the texture at different scales. Include the bevel and a guard band.
    x0=Math.floor((x0-.065)*4)*.25
    y0=Math.floor((y0-.032)*8)*.125
    x1=Math.ceil((x1+.065)*4)*.25
    y1=Math.ceil((y1+.032)*8)*.125
    const range=eye.z-mirrorZ
    const near=range+.012,r=near/range
    virtual.position.set(eye.x,eye.y,mirrorZ-range)
    virtual.updateMatrixWorld()
    virtual.near=near
    virtual.far=near+57
    virtual.aspect=(x1-x0)/(y1-y0)
    virtual.fov=2*Math.atan(.5*(y1-y0)/range)*THREE.MathUtils.RAD2DEG
    virtual.projectionMatrix.makePerspective(
      (eye.x-x1)*r,(eye.x-x0)*r,(y1-eye.y)*r,(y0-eye.y)*r,near,virtual.far)
    virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert()
    return true
  }
}
