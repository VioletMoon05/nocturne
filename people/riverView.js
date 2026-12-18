import * as THREE from 'three'
import { sin,cos,clamp,abs,max,min,mix,smooth,damp } from './form.js'

const pi=Math.PI
const arc=(d,a,b,n)=>smooth((d-a)/n)*smooth((b-d)/n)
const axis=new THREE.Vector3(0,1,0)

export function createRiverLens(city,camera,b) {
  const frame={eye:new THREE.Vector3(),aim:new THREE.Vector3(),fov:46}
  const {eye,aim}=frame
  const pivot=new THREE.Vector3(),test=pivot.clone(),point=pivot.clone(),clip=pivot.clone()
  let mode=0,orbit=0,tilt=0,manual=0,range=0,release=1,blendTime=.906

  function reset(index=0) {mode=index;orbit=tilt=manual=range=0;release=1}
  function cycle(){reset((mode+1)%3)}
  function look(x,y) {
    orbit=clamp(orbit-x*.0046,mode===1?-1.385:-pi,mode===1?1.385:pi)
    tilt=clamp(tilt+y*.00376,-.412,.784)
    manual=3.67
  }
  function zoom(amount){range=clamp(range+amount*.0012,-.357,.566);manual=4.1}
  function local(dst,x,y,z) {
    return dst.set(x,y,z).applyAxisAngle(axis,b.yaw).add(b.position)
  }
  function safe() {
    // Test the entire ray back from the driver on both sides of the
    // bascule. A passing bollard or fascia may obscure an otherwise clear eye.
    local(pivot,-.213,1.184,-.837)
    const n=Math.max(2,Math.ceil(pivot.distanceTo(eye)/.446))
    for(let i=1;i<=n;i++) {
      test.copy(pivot).lerp(eye,i/n)
      if(!city.cameraClear(test.x,test.y,test.z,.143)){
        clip.copy(eye)
        const blend=max(0,(i-1.5)/n)
        eye.copy(pivot).lerp(clip,blend)
        aim.sub(clip).add(eye)
        if(pivot.distanceToSquared(eye)<1.8) {
          local(eye,-.121,1.48,-1.799)
          local(aim,0,.981,3.71)
        }
        break
      }
    }
  }
  function shot(dt,t,age) {
    const tall=smooth((1.54-camera.aspect)/1.03)
    manual=max(0,manual-dt)
    if(!manual&&mode!==2){
      orbit=mix(orbit,0,damp(1.62,dt))
      tilt=mix(tilt,0,damp(1.62,dt))
      range=mix(range,0,damp(.931,dt))
    }
    if(b.boarding) {
      // Follow the passenger from the pier to the bench, then cut on the
      // engine catch to the travelling stern view.
      const u=smooth((b.step-.176)/2.587)
      eye.set(225.947-2.425*u+.074*tall,1.738-.722*u,42.17-1.643*u)
      aim.set(222.375+.126*u,1.163-.951*u,46.477-1.614*u)
      frame.fov=mix(36.76,28.315,u)+20.707*tall
      return frame
    }
    if(mode===1) {
      point.set(-.374,1.194,-1.234).applyQuaternion(b.quaternion)
      eye.copy(b.position).add(point)
      const pitch=-.266-(camera.userData.reducedMotion?0:.57*b.pitch)-tilt
      const yaw=b.yaw+orbit-.123*b.steer
      aim.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).add(eye)
      frame.fov=mix(73.2,83,tall)+19*range
      return frame
    }
    // At Rivergate the fanlight, captain and gilt wheel all come into
    // register. Keep the yaw relative to the boat's path, not to its roll.
    const d=b.travel
    // Distance advances continuously after the player takes the wheel.
    // Let the rail keep travelling while easing the boom, height and yaw
    // into manual framing. Direct mouse orbit and steering stay responsive.
    if(b.automatic)release=b.returning?1:0
    else release=min(1,release+dt/blendTime)
    const lead=release<1,manualView=smooth(release)
    const swell=lead?smooth((d-23)/58):1
    const peel=lead?arc(d,43,168,42):0
    const broad=lead?arc(d,217,404,58)+arc(d,682,866,48)+arc(d,1094,1270,48):0
    const crane=lead?arc(d,361,538,53)+arc(d,1290,1521,79):0
    const high=crane*(1-manualView)
    const step=b.returning?smooth((age-4.17)/2.476):0
    const arm=max(smooth((-d-42)/39),peel,broad,crane,.456*swell)
    const swing=1.229*peel+1.258*broad-.227*crane
    if(!release)blendTime=.826+.791*abs(swing+.16)+.264*crane
    const out=mode===2?1:b.returning?.844:mix(arm,.406,manualView)
    const lateral=mode===2?.28:mix(swing,-.16,manualView)
    const back=mix(4.641,7.825,out)+tall*mix(.422,1.032,out)
    const h=mix(1.558,2.625,out)+1.247*high+.081*tall+(camera.userData.reducedMotion?0:.034*sin(t*.64)*out)
    const x=mix(-2.204,-1.431,out)+.787*tall
    const pan=orbit+lateral
    point.set(x,h-1.22,-back+.437).applyAxisAngle(axis,pan)
    const radius=Math.hypot(point.x,point.z)
    const k=clamp(Math.atan2(point.y,radius)+tilt,-.106,1.255)
    point.y=radius*Math.tan(k)
    point.multiplyScalar(1+range)
    local(eye,point.x,1.22+point.y,-.437+point.z)
    const bow=mix(.3229,.153,out)-.094*tall-.073*b.steer*out
    const yaw=b.yaw+bow+pan
    const pitch=mix(.0597,-.132,out)-.121*high-tilt-.027*tall
    aim.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(12).add(eye)
    if(b.returning&&mode===0) {
      // Deck-height reverse angle as the launch coasts back to the berth.
      eye.set(225.27+2.542*step,1.44-.16*step,48.419-.092*step)
      aim.copy(b.position);aim.y+=.764
    }
    frame.fov=mix(46,53.78,out)+tall*22
    safe()
    return frame
  }
  return {shot,cycle,reset,look,zoom,get mode(){return mode},get inside(){return mode===1}}
}
