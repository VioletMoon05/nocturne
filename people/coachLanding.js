import { abs, cos, sin } from './form.js'

// A tram can pass between opening the door and planting both feet.
// Test the whole swept lane, including the standing passenger's shoulder,
// before the ordinary door, pavement and bystander clearance checks.
export function platformSide(c,preferred,trams,width=1.567,offset=c.variant%2?-.634:-1.08){
  if(!trams?.cars?.length)return preferred
  const z=c.position.z+offset*cos(c.yaw),across=width*sin(c.yaw)*preferred
  let near=false,far=false
  for(const t of trams.cars){
    near||=abs(z-across-t.position.z)<1.594
    far||=abs(z+across-t.position.z)<1.594
  }
  return near&&!far?-preferred:preferred
}
