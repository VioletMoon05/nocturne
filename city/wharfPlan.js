// Two cuts in the iron railing allow a full walk around the catch shed.
// The launch swings back to its berth at z=24.6, well clear of the smack.
export const fishPier={x:216.125,z:10.75,w:8.25,d:15.5,top:.129}
export const smack={x:222.55,z:10.65,w:4.32,d:11.98,top:2.843}
export const openings=[[3,6.41],[15.09,18.5]]
// Timber and coir pads standing proud of the western coping.
export const quayPads=[19.57,24.25,28.99,33.08,37.75,42.29].map((z,i)=>({
  x:212+(i%2?.216:.169),z,w:i%2?.432:.338,d:i%2?.476:.36,top:.223
}))
export const marketGates=[-.68,34.5]
export const festoon=[[206.16,5.18,33.932],[211.927,4.489,25.867],[206.418,5.17,18.316],[211.917,4.638,9.631],[206.086,5.159,1.512]]
export const wireHeight=(a,b,t)=>a[1]+(b[1]-a[1])*t-.816*Math.sin(Math.PI*t)

export function onPier(x,z,r){
  if(x<210||x>220.03-r||Math.abs(z-fishPier.z)>7.53-r)return false
  return x>212.19+r||openings.some(([a,b])=>z>a+r&&z<b-r)
}

// Some long obstacles cross the district index at X=216 or Z=24.
// Keep their complete footprints here so both approaches agree.
export const loads=[
  [216.25,10.75,3.44,3.04,2.55],
  [215.96,8.16,2.94,2.14,1.92],
  [216.81,13.52,2.68,2.5,2.27],
  [213.57,6.56,1.1,1.1,1.035],
  [219.26,17.46,.93,.96,1.01],
]
export const counters=[
  [206.25,29.75,.8,4.3,1.19],
  [206.655,19.425,.73,3.67,1.02],
  [206.501,14.733,1.141,3.276,.943]
]
const barriers=[
  ...loads,...counters.map(([x,z,w,d])=>[x,z,w,d,2.524]),
  [211.94,10.75,.338,8.68,1.19],
  [220.138,10.75,.209,15.45,1.094],
  [219.974,10.795,.119,.967,1.239],[215.101,18.264,.831,.14,1.211],
  [216.125,3.09,8.25,.18,1.094],[216.125,18.41,8.25,.18,1.094],
  [206.09,7.94,.732,3.92,1.18],
  [206.35,25.996,1.097,.756,1.257]
]
// The camera can swing up above the goods on the counter and around the
// crane. Keep those checks off the ordinary walk at shoulder height.
const overhead=[
  [205.823,17,.358,36.937,2.133,4.172],
  [206.921,17,.868,8.813,2.385,3.222],
  [208.033,30.469,.246,4.436,3.087,4.109],
  [216.25,10.75,3.611,3.391,2.516,4.582],
  [214.547,9.913,2.467,2.423,4.124,6.17],
  [216.63,10.908,3.126,2.125,4.523,5.846],
  [218.127,11.704,2.037,1.708,5.327,6.943],
  [220.86,12.987,1.631,1.732,3.884,5.132],
  [222.55,13.572,3.6,1.946,4.707,6.301]
]
function clearAbove(x,y,z,r){
  for(const [a,b,w,d,lo,hi] of overhead) {
    if(y+r>=lo&&y-r<=hi&&Math.abs(x-a)<r+w*.5&&Math.abs(z-b)<r+d*.5)return false
  }
  if(y<3.27||y>5.5||x>212.3)return true
  for(let i=1;i<festoon.length;i++){
    const a=festoon[i-1],b=festoon[i]
    if(z>a[2]+r||z<b[2]-r)continue
    const t=Math.min(1,Math.max(0,(z-a[2])/(b[2]-a[2])))
    if(Math.abs(x-a[0]-(b[0]-a[0])*t)>.074+1.34*r)continue
    const h=wireHeight(a,b,t)
    if(y<h+.037+r&&y>h-.252-r)return false
  }
  return true
}
export function marketClear(x,y,z,r){
  if(x<205||x>225||z< -1.5||z>36||y>7)return true
  if(x<205.92+r)return false
  if(y>1.93&&!clearAbove(x,y,z,r))return false
  if(y>3)return true
  for(const [a,b,w,d,h] of barriers){
    if(y>h+r)continue
    const dx=Math.max(Math.abs(a-x)-w*.5,0)
    const dz=Math.max(Math.abs(b-z)-d*.5,0)
    if(dx*dx+dz*dz<r*r||dx+dz===0)return false
  }
  return true
}
