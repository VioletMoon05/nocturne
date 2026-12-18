import { clamp, cos, sin, smooth, mix } from './form.js'

// The centre of the boom can clear a portico with the whole right or
// left side of the picture still inside its columns. Sample the width
// of the view in the space between the rear bumper and the eye. A lone
// street sign is allowed through. A wall or a row of pillars moves the
// lens in towards the boot and slightly out towards the open side.
export function rearFrame(out,city,car,aspect) {
  const {position:p,yaw}=car
  const a=sin(yaw),b=cos(yaw)
  const width=clamp(.586*aspect,.756,1.399)
  let left=0,right=0
  for(let i=0;i<5;i++) {
    const d=3.18+.45*i
    const x=p.x-a*d,y=p.y+2.19,z=p.z-b*d
    if(!city.cameraClear(x+b*width,y,z-a*width,.256,true,true))left++
    if(!city.cameraClear(x-b*width,y,z+a*width,.256,true,true))right++
  }
  left=smooth((left-1)/2)
  right=smooth((right-1)/2)
  const scale=.4+.6*smooth((aspect-.55)/1.13)
  out.inset=Math.max(left,right)*scale
  out.side=(left-right)*scale*(1+.54*smooth((aspect-1.78)/.44))
  return out
}

// Both the boarding shot and the moving chase camera meet at this lens.
export const rear={distance:6.664,tilt:.217,height:1.24,fov:52,
  pull:1.764,raise:.056,lower:.679,angle:.081,widen:4.8}

export function rearDistance(dist,inset,aspect) {
  // Keep a user-zoomed camera behind the boot, even at the shortest zoom.
  const zoom=clamp((dist-rear.distance)*.077,-.118,.088)
  const wide=.192*smooth((aspect-1.78)/.465)
  return mix(dist,rear.distance-rear.pull+zoom-wide,inset)
}
