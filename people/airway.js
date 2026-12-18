import { angle, clamp, cos, max, min, mix, sin, smooth } from './form.js'

export const dock={x:-21,y:96,z:-11.68,yaw:-Math.PI*.5,pitch:0,roll:0}
export const rad=Math.PI/180

// Seconds, basket position, heading, downward look, exterior bearing and
// elevation. The basket turns independently of its track in the wind.
const path=[
  [0,-21,96,-11.68,-90,2,-59,7],
  [3.6,-23.6,100.8,-13.51,-146,6,-73,9],
  [7.6,-23.991,108.7,-31.1,-174,8,-111,12],
  [12.8,-8.17,109.3,-58.8,-190,13,-161,13],
  [16.8,9.1,107.5,-77,-195,7,-204,7],
  [20.3,13,108,-95,-202,8,-215,7],
  [23.7,6,112,-118,-216,4,-238,12],
  [28.6,-3.9,124.1,-149.4,-266,6,-254,16],
  [32.7,32.1,133.7,-171.3,-328,17,-291,21],
  [36.9,63.3,144.4,-170.4,-384,26,-317,24],
  [41.3,82.9,151.2,-148.1,-404,24,-345,21],
  [49.6,81.7,147.3,-82.4,-385,26,-371,24],
  [57.1,74.2,133.7,-21.4,-408,26,-421,17],
  [62.9,68.2,123.6,25.1,-405,22,-425,15],
  [68.5,46.2,129.3,63.6,-465,27,-449,19],
  [75.3,-9.4,129.9,68.7,-527,24,-502,14],
  [81.7,-54.8,132.9,44.1,-570,18,-597,16],
  [86.6,-62.3,121.8,12.7,-618,16,-618,12],
  [90.7,-44,109.2,-6.9,-615,13,-655,10],
  [93.9,-26.5,101.1,-11.4,-532,8,-735,8],
  [97.8,-21,96,-11.68,-450,2,-779,7]
]

// Independent Hermite interpolation keeps the viewing direction continuous
// even when we turn the basket to watch a tower pass behind us.
export function interpolate(rows,t,values) {
  let i=1
  while(i<rows.length-1&&rows[i][0]<t)i++
  const a=rows[i-1],b=rows[i],before=rows[max(0,i-2)],after=rows[min(rows.length-1,i+1)]
  const span=b[0]-a[0],u=clamp((t-a[0])/span)
  for(let j=1;j<a.length;j++) {
    const incoming=i===1?0:span*(b[j]-before[j])/(b[0]-before[0])
    const outgoing=i===rows.length-1?0:span*(after[j]-a[j])/(after[0]-a[0])
    values[j-1]=mix(a[j],b[j],smooth(u))+u*(1-u)*(incoming*(1-u)-outgoing*u)
  }
  return values
}

export function clearAir(city,x,y,z) {
  const clear=city.towerClear
  return !clear || (
    clear(x,y+1.58,z,1.48)&&clear(x,y+4.61,z,2.177)&&
    clear(x,y+9.45,z,5.64)&&clear(x,y+14,z,8.97)&&
    clear(x,y+20.1,z,11.74)&&clear(x,y+26,z,6.65))
}

// Find the altitude floor at 0.1-second intervals. Propagate the braking
// distance of the burner in both directions so the balloon starts climbing
// long before a crossing, even with the altitude control held fully down.
export function itinerary(city,rows=path) {
  const duration=rows.at(-1)[0]
  const n=Math.ceil(duration*10),inv=n/duration
  const levels=new Float32Array(n+1)
  const sample=[]
  for(let i=0;i<=n;i++) {
    const t=i/inv
    interpolate(rows,t,sample)
    const [x,y,z]=sample
    let h=max(87,y-23.5)
    while(h<222 && !clearAir(city,x,h,z))h+=.45
    levels[i]=h+.81
  }
  const v=3.85/inv
  for(let i=1;i<=n;i++)levels[i]=max(levels[i],levels[i-1]-v)
  for(let i=n-1;i>=0;i--)levels[i]=max(levels[i],levels[i+1]-v)
  // Ease the ridges in the flight floor by averaging, keeping a small margin
  // above the unfiltered boundary.
  const floor=levels.slice()
  for(let i=0;i<=n;i++) {
    let total=0
    for(let j=-7;j<=7;j++)total+=levels[clamp(i+j,0,n)]
    floor[i]=max(levels[i],total/15+.36)
  }
  function height(t) {
    const u=clamp(t*inv,0,n),j=Math.floor(u)
    let limit=mix(floor[j],floor[min(n,j+1)],u-j)
    if(rows!==path&&rows[0][2]<98.3&&t<2)limit=mix(min(rows[0][2],limit),limit,smooth(t/2))
    return mix(min(95.8,limit),limit,smooth(min(rows===path?t:duration,duration-t)/2))
  }
  return {duration,height,sample:(t,values)=>interpolate(rows,t,values)}
}

export function homeward(city,start,velocity) {
  const [x,y,z,yaw,down,bearing,tilt]=start
  const distance=Math.hypot(dock.x-x,dock.z-z)
  const t=max(11.7,7+distance/11.3,(y-96)/4.85+6)
  const homeYaw=angle(yaw*rad,Math.atan2(dock.x-x,dock.z-z),1)
  const yawDock=angle(homeYaw,dock.yaw,1)
  const tx=mix(x,dock.x,.54),tz=mix(z,dock.z,.54)
  // A trailing camera can always see the illuminated berth on final.
  const arrivalBearing=angle(bearing*rad,-rad*62,1)
  const arch=clamp(distance/54)
  // Bleed off forward motion before turning near a spire. A low cruise
  // cannot carry its full momentum on a shortened arc near a corner.
  let lead=1.09
  for(let i=0;i<9;i++) {
    if(clearAir(city,x+velocity.x*lead,y-1.34,z+velocity.z*lead))break
    lead*=.63
  }
  return itinerary(city,[
    [0,...start],
    [2.1,x+velocity.x*lead,y+1.43+velocity.y*.67,z+velocity.z*lead,
      mix(yaw,homeYaw/rad,.29),mix(down,13,.38),bearing,tilt],
    [t*.49,tx-6.8,mix(106,max(126,y*.73+32),arch),tz-4.1,
      homeYaw/rad,19,mix(bearing,arrivalBearing/rad,.55),18],
    [t-3.97,-27.88,102.81,-12.84,mix(homeYaw,yawDock,.66)/rad,9,arrivalBearing/rad,11],
    [t,dock.x,dock.y,dock.z,yawDock/rad,2,arrivalBearing/rad,7]
  ])
}
