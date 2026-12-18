import { riverX, riverRadius, waterLevel, riverLimit, bridgeZ, customsZ, hingeY, leafLength, soffit } from './river.js'
import { fishPier, smack, onPier, marketClear, quayPads } from './wharfPlan.js'
import { inlet, inletFloor, inletStep, inletSight } from './lockPlan.js'
import { foulLiner, linerCamera } from './linerPlan.js'

const abs=Math.abs
const fixedSpan=riverX(-227)
export const principalPier={x:219.5,z:48,w:15,d:4.2,top:.12}
export const customsPier={x:225,z:customsZ,w:26,d:5,top:.12}
export const steamship={x:221.6,z:-130,w:13.8,d:56,top:13.51}
export const lighthouse={x:riverX(308)+34,z:308,w:16,d:16,top:24.069,round:true}
export const footings=[
  principalPier,customsPier,steamship,lighthouse,fishPier,smack,...quayPads,...inlet,
  {x:213.36,z:steamship.z,w:2.74,d:steamship.d,top:4.74},
  {x:230,z:bridgeZ+9.85,w:36,d:6.7,top:2.04},
  {x:220,z:125,w:16,d:32,top:7.4},
  {x:314,z:104,w:20,d:6,top:4.864}
]
for(const s of [-1,1]){
  footings.push(
    {x:268+38*s,z:bridgeZ,w:36,d:13.6,top:5.15},
    {x:268+24.5*s,z:bridgeZ,w:9,d:20.151,top:5.18},
    {x:268+28*s,z:184,w:6.4,d:13.4,top:7.4},
    {x:fixedSpan+26*s,z:-227,w:7.3,d:12,top:6.9})
}

function obstacle(o,x,z,r) {
  const u=abs(x-o.x),v=abs(z-o.z)
  if(o.round)return u*u+v*v<(o.w*.5+r)**2
  if(u>=o.w*.5+r||v>=o.d*.5+r)return false
  const a=Math.max(0,u-o.w*.5),b=Math.max(0,v-o.d*.5)
  return (a===0&&b===0)||a*a+b*b<r*r
}

// Check the complete cross section against a bank on a bend. The limiting
// gradient is 1.5 times the shift divided by the length of a cubic easing.
export function canSail(x,z,r=.2) {
  if(abs(z)>riverLimit-r)return false
  const padding=z-r< -170||z+r>184?1.42*r+.07:r
  if(abs(x-riverX(z))+padding>riverRadius-.09)return false
  if(foulLiner(x,z,r))return false
  for(const o of footings)if(obstacle(o,x,z,r))return false
  return true
}

// The return stair makes one turn between the landing and the west
// viewing gallery. Elevations are computed from the very same masonry
// courses as the two visible flights in quays.js.
export function quayFloor(x,z) {
  const lock=inletFloor(x,z)
  if(lock!==null)return lock
  if(x<212||x>242.9||z<bridgeZ-6.65||z> -69.391)return .12
  if(z< -79.28)return 5.185
  if(x>239.81&&z< -76.05)return 5.236
  if(z< -72.85){
    if(x>240.118)return 5.246
    if(x>234.006&&z> -76.107)return 1.999+3.182*Math.ceil((x-234.006)*19/6.112)/19
    return 1.999
  }
  if(x<227.237||x>233.399)return .12
  return .12+1.879*Math.min(11,Math.ceil((-69.391-z)*11/3.534))/11
}

function upstairs(x,z,r) {
  if(z> -69.104+r||x<212||x>241.34-r||z<bridgeZ-6.295+r)return false
  const first=x>227.431+r&&x<233.21-r&&z> -74
  const vestibule=x>212.36+r&&x<233.78-r&&z> -79.059+r&&z< -73.168-r
  const second=x>232.531&&x<240.88&&z> -75.876+r&&z< -73.136-r
  const link=x>240.035+r&&x<241.288-r&&z> -81.1&&z< -73.935-r
  const deck=x>212.547+r&&x<240.955-r&&z<bridgeZ+6.292-r
  return first||vestibule||second||link||deck
}

export function quayStep(x,z,r,y=.12) {
  const lock=inletStep(x,z,r,y)
  if(lock!==null)return lock
  if(!marketClear(x,y+.617,z,r))return false
  if(onPier(x,z,r))return Math.abs(y-.12)<.442
  if(z< -68&&z> -93&&x>211) {
    const high=quayFloor(x,z)
    if(Math.abs(high-y)>.442)return false
    if(upstairs(x,z,r))return true
    if(z< -69.174+r&&x>227.007-r&&x<233.635+r)return false
  }
  const passage=x>=176&&x<=208&&abs(z-48)<4.08-r
  const quay=x>205.92+r&&x<211.74-r&&z> -144+r&&z<154-r
  const pier=x>209&&x<227-r&&abs(z-48)<2.1-r
  const jetty=x>209&&x<237.86-r&&abs(z-customsZ)<2.38-r
  return passage||quay||pier||jetty
}

export function quayCamera(x,y,z,r,lift) {
  if(y<waterLevel+r)return false
  if(!inletSight(x,y,z,r))return false
  if(!marketClear(x,y,z,r))return false
  if(x<205.92) return y>.12+r&&y<4.153-r&&abs(z-48)<4.13-r&&x>=176
  // Keeper's house on the western abutment. Its lower passage and
  // the landing at the top of the east stair retain the original clearance.
  if(x>207.563-r&&x<212.397+r&&abs(z-bridgeZ)<4.439+r&&y>5.217-r&&y<11.21+r)return false
  if(x<212+r&&z> -145&&z<155) {
    if(y<.12+r||x<205.56+r)return false
    if(abs(z-bridgeZ)<6.49+r&&y>3.86-r&&y<6.56+r)return false
    // Where the quay meets a pier both volumes matter. Otherwise a
    // wider lens probe can pass a mooring that catches its centre.
    if(x>211.99-r)for(const o of footings)if(y<o.top+r&&obstacle(o,x,z,r))return false
    return true
  }
  if(z< -68&&z> -93&&x<242.9&&y<=quayFloor(x,z)+r)return false
  if(abs(x-riverX(z))>riverRadius-r&&y<11+r)return false
  if(!linerCamera(x,y,z,r))return false
  for(const o of footings)if(y<o.top+r&&obstacle(o,x,z,r))return false
  if(y<=15.6+r&&abs(abs(x-268)-24.5)<=2.601+r&&abs(abs(z-bridgeZ)-7.249)<2.43+r)return false
  if(abs(z-bridgeZ)<5.87+r&&abs(x-268)<24+r) {
    // Both leaves rotate up about their own bronze trunnions. Express a
    // point in the moving deck's coordinates before testing the girders.
    const u=leafLength-abs(x-268),v=y-hingeY,c=Math.cos(lift),s=Math.sin(lift)
    const along=c*u+s*v,high=c*v-s*u
    if(along> -r&&along<leafLength+r&&high<6.46+r&&high>soffit(along)-.23-r)return false
  }
  if(abs(z-184)<4.21+r&&y>5.72-r&&y<14.9+r)return false
  if(abs(z+227)<4.6+r&&y>4.62-r&&y<9.4+r)return false
  return true
}
