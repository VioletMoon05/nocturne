// Body plan shared by the plated hull, its rubbed strake and the launch's
// keel probes. Positive station is towards the stem (downriver).
export const liner={x:310,z:21}
export const stations=[
  [-68,.08,1.12],[-67.57,3.2,1.04],[-66.3,6.13,.94],[-64,8.02,.8],
  [-60,9.58,.62],[-55,10.57,.44],[-48,11.26,.21],[-38,11.73,0],
  [32,11.73,0],[40,11.48,.19],[48,10.47,.57],[56,8.13,1.05],
  [62,5.01,1.61],[66,2.29,2.03],[69,.046,2.42]
]

export function foulLiner(x,z,r) {
  const u=z-liner.z,v=liner.x-x
  if(v>12.05+r||u< -68.3-r||u>69.3+r)return false
  if(u>=-38&&u<=32)return true // the embarkation pontoon closes the inside berth
  // The aft and fore mooring lines tie off at the quay alongside the hull.
  // Follow each outer plate rather than imposing a rectangular exclusion zone.
  const pad=.258+r
  for(let j=u<0?1:9;j<stations.length;j++){
    const [a,b]=stations[j-1],[c,e]=stations[j]
    if(u<c+pad&&u>a-pad) {
      const dx=c-a,dy=e-b
      const t=Math.max(0,Math.min(1,((u-a)*dx+(v-b)*dy)/(dx*dx+dy*dy)))
      if((u-a-t*dx)**2+(v-b-t*dy)**2<pad*pad)return true
      if(u>=a&&u<=c&&v<=b+dy*(u-a)/dx)return true
    }
  }
  return (u< -68||u>69)&&v<0
}

// The orbiting camera can climb well above the keel probes. Keep its
// housing outside the raised relief and upper decks without making those
// features displace the launch's hull at the waterline.
export function linerCamera(x,y,z,r) {
  const u=z-liner.z,v=liner.x-x
  if(v>13.115+r||u< -69.32-r||u>69.58+r||y>23.11+r)return true
  const anchor=u>56&&u<62&&y>2.41&&y<6.75
  if(y<11.86+r&&foulLiner(x,z,r+(anchor?.566:.091)))return false
  // Registry plate, both transom lamps and the raised aft star.
  if(Math.abs(u+68.146)<.871+r&&Math.abs(v)<3.354+r&&y>4.41-r&&y<8.43+r)return false
  if(y<7.52+r){
    const a=Math.abs(u+1.52)
    if(a<3.001+r&&y>1.28-r&&v<13.077+r)return false
    if(a<10.96+r&&y>2.144-r&&v<12.554+r)return false
    if((Math.abs(u+28.76)<2.646+r||Math.abs(u-25.93)<2.646+r)&&y<5.53+r&&v<12.624+r)return false
  }
  if(y<8.24-r)return true
  if(y<14.67+r&&Math.abs(u+1.52)<8.946+r&&v<12.624+r)return false
  if(y<17.311+r&&u> -54.93-r&&u<49.97+r&&v<11.489+r)return false
  if(y<21.414+r&&u> -42-r&&u<42.141+r&&v<10.298+r)return false
  if(y<17.32+r&&u> -65.21-r&&u<61.42+r&&v<8.379+r)return false
  return true
}
