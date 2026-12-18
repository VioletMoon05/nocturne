// One survey for the pavement cut, stonework, track pits and both camera levels.
// Distances s increase into the station (towards world -Z). Positive x is east.
export const CENTRAL = {x:-72,z:-178.793,hall:.12,lower:-6,depth:31.44,track:4.65}
export const STAIRS = {x:-4.45,half:1.9,start:8.65,cover:16.35,end:19.45,steps:36}
export const BAYS = [1.28,6.22,11.16,16.10,21.04,25.98,30.92]
export const POSTS = [4.1,10.5,16.9,23.3,29.7]
// Footprints of the luggage trolleys. Half widths include the handles.
export const LUGGAGE=[
  [7.379,8.848,.727,1.208,1.61],
  [-3.855,18.542,1.318,.641,1.53],
  [-8.689,23.34,.821,1.331,1.53],
  [1.573,29.812,1.134,.566,1.53],
]
const {x:X,z:Z,hall,lower,track}=CENTRAL
const {x:S,half,start,cover,end}=STAIRS
const {abs,min,max}=Math

export function inTerminal(x,y,z) {
  return z<Z+1.91 && y<25.7 && abs(x-X)<11.25
}

export function stairRise(s) {
  return hall+(lower-hall)*min(1,max(0,(s-start)/(end-start)))
}
export function terminalFloor(x,y,z) {
  const u=x-X,s=Z-z
  if(abs(u-S)<half && s>=start && (s<cover||y< -1.1))return stairRise(s)
  return y< -1.1?lower:hall
}

const box=(x,s,r,left,right,front,back)=>x>left-r&&x<right+r&&s>front-r&&s<back+r
function onStair(u,s,y,r) {
  // Clearance to the brass rail includes the wider lower finials along
  // the full run, so a player following the rail can never catch on one.
  if(abs(u-S)>half-.216-r||s<start-.20-r)return false
  if(y<stairRise(s)-1.2)return false
  if(s>cover-r&&y> -1.1)return false
  return s<=end+r
}
function clearHall(u,s,y,r) {
  if(s<=-1.453-r)return true
  // Rear parcel drawers, projecting grilles and the marble entrance piers.
  if(s>30.587-r||abs(u)>9.779-r)return false
  if(s<1.324+r&&abs(u)>4.25-r)return false
  if(s<1.567+r&&abs(u)>7.285-r)return false
  if(s>9.994-r&&abs(u-track)<2.164+r&&y<5.12+r)return false
  if(s>1.805-r&&s<7.06+r&&abs(u)>7.811-r&&y<4.76+r)return false
  if(s>start-.192-r&&s<cover+.19+r&&abs(u-S)<half+.19+r&&y<1.26+r)return false
  if(s>8&&abs(u)>9.068-r&&BAYS.some(b=>abs(b-s)<.568+r))return false
  for(const [x,z,w,l,h] of LUGGAGE)
    if(y<h+r&&abs(u-x)<w+r&&abs(s-z)<l+r)return false
  return true
}
function clearPlatform(u,s,y,r) {
  if(s<1.684+r||s>32.861-r||u< -8.997+r||u>4.704-r)return false
  if(box(u,s,r,S-half-.27,S+half+.27,start-.25,end+.12)
      &&(s<end+r||abs(u-S)>half-.216-r))return false
  for(const b of POSTS)if(abs(u-.465)<.345+r&&abs(s-b)<.345+r)return false
  if(abs(u+.036)<.546+r&&abs(s-7.3)<1.746+r&&y<lower+1.225+r)return false
  return true
}
export function terminalWalk(x,y,z,r) {
  const u=x-X,s=Z-z
  if(onStair(u,s,y,r))return true
  if(y< -1.1)return clearPlatform(u,s,y+.72,r)
  return clearHall(u,s,y+.72,r)
}
export function terminalCamera(x,y,z,r) {
  const u=x-X,s=Z-z
  // A separate portal for the cut in the floor. A low camera can remain
  // above a runner on the steps as the lens passes the soffit.
  if(abs(u-S)<half-.05-r && s>start-.24-r && s<end+.12+r) {
    if(s<cover-r||y<-.235-r)return y>stairRise(s)+r
  }
  if(y<0)return y>lower+r && y<-.235-r && clearPlatform(u,s,y,r)
  if(y<=hall+r)return false
  if(y>4.1-r && s<1.32+r && s> -1.876-r)return false
  return clearHall(u,s,y,r)
}

// Only the infinite asphalt sheet passes beneath the staircase. The ring's
// raised walks terminate at its sides. Split the relevant riverbank strip
// into four polygons, interpolating its actual river edge at each new seam.
export function terminalPaving(d,z,v,edge0,edge1,course) {
  const lo=Z-cover,hi=Z-start
  if(z>=hi||v<=lo)return false
  const left=X+S-half,right=X+S+half
  const edge=w=>edge0+(edge1-edge0)*(w-z)/(v-z)
  function strip(a,b,x,from,to) {
    if(b<=a)return
    if(course)course(a,b,x,from,to)
    else d.face([[x,0,b],[to,0,b],[from,0,a],[x,0,a]],0xffffff,'road')
  }
  const a=max(z,lo),b=min(v,hi)
  strip(z,a,-1360,edge0,edge(a))
  strip(a,b,-1360,left,left)
  strip(a,b,right,edge(a),edge(b))
  strip(b,v,-1360,edge(b),edge1)
  return true
}
