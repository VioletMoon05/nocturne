// The tunnel runs east under the clock. The return flight rises alongside
// the fixed edge of the bridge, well behind the western hinge.
export const passageZ=-98.35
export const sill=-.16
export const steps={start:225.106,end:233.932,n:28,crown:5.185,left:-96.124,right:-93.16}
export const landing=[233.956,237.084]
export const skiff={x:232.261,z:-101.473,w:5.291,d:1.995,top:.675}
export const inlet=[
  {x:216.89,z:-97.151,w:9.78,d:9.438,top:sill},
  {x:229.529,z:-96.461,w:15.058,d:7.792,top:sill},
  {x:221.916,z:-96.11,w:1.613,d:7.67,top:sill},skiff
]
const {start,end,n,crown,left,right}=steps
export const tread=(end-start)/n
export const rise=(crown-sill)/n
export const mid=(left+right)*.5

function flight(x){
  return sill+rise*Math.max(0,Math.min(n,Math.ceil((x-start)/tread)))
}

export function inletFloor(x,z) {
  if(x<211.66||z> -92.464||z< -101.865||x>237.077)return null
  if(z>=left&&x>start)return flight(x)
  if(x<=220.826)return .12
  if(x<=221.251)return -.02
  return sill
}

export function inletStep(x,z,r,y){
  // Include the near corner of the clock house in the walking test.
  // The previous seam left a narrow legal strip inside the solid pier
  // where the camera couldn't reach even the middle of the actor.
  if(x<210.77||z< -102.153-r||z> -91.94)return null
  if(x<211.16-r&&Math.abs(y-.12)<.441&&z< -92.73)return true
  if(z> -92.464){
    if(x>landing[0]+r&&x<landing[1]-r&&Math.abs(y-crown)<.442)return true
    return null
  }
  const h=inletFloor(Math.max(x,211.66),z)
  if(h===null||Math.abs(h-y)>.442)return false
  if(x<222.393+r)return Math.abs(z-passageZ)<1.514-r
  const rim=x<236.869-r&&z> -100.154+r
  if(!rim)return false
  if(x<start-r)return z< -93.126-r
  if(z<left-r-.257)return true
  if(z<left+r+.076)return false
  if(x>end+r+.019&&z< -92.464)return true
  return z<right-r-.061
}

// A separate camera test lets us follow the actual curved soffit, including
// its projecting transverse ribs, and the rake of the iron balustrade.
export function inletSight(x,y,z,r){
  if(x<210.66||z> -91.9||z< -102.297-r||x>242.277||y>21.639)return true
  // The gallery is a high, fixed service span. Leave the camera room to
  // look back from the bridge landing beneath its three hanging lamps.
  if(x>221.49-r&&y>5.43-r&&y<11.67+r&&Math.abs(z+94.826-.0427*(x-221.598))<.887+r){
    const low=Math.min(7.572,5.43+.272*(x-221.6-r),6.63+.297*(241.94-x-r))
    if(y>low-r)return false
  }
  if(x>237.684)return true
  if(x>221.93-r&&x<229.42+r&&z> -93.071-r&&y<4.546+r)return false
  if(Math.abs(x-229.418)<.482+r){
    if(z< -100.113+r&&z> -101.046-r&&y<1.473+r&&Math.abs(x-229.418)<.176+r)return false
    const u=Math.abs(z+98.279)
    if(u<2.279+r&&y<5.781+r){
      if(y>2.889-r||u>1.539-r&&y>2.457-r)return false
      if(Math.abs(u-2.023)<.127+r&&Math.abs(x-229.418)<.135+r)return false
      if(Math.abs(z+96.902)<.237+r&&y>2.037-r)return false
    }
  }
  if(x>211.11-r&&x<222.431+r&&z> -102.153-r&&z< -92.703+r) {
    if(y>10.117+r)return x<211.663-r||x>221.804+r
    const u=Math.abs(z-passageZ)+r
    if(u>1.597||y-r<=.017+inletFloor(Math.max(x-r-.046,211.66),z))return false
    const arch=2.416+1.316*Math.sqrt(Math.max(0,1-u*u/(1.765*1.765)))
    if(y>arch-r||u>1.1&&y>1.778-r)return false
    if(y>2.723-r&&u<.53&&(Math.abs(x-215.575)<.314+r||Math.abs(x-218.035)<.314+r))return false
  }
  if(x<221.674||x>237.23+r||z> -92.455)return true
  // Only the small bridge sign and its lamp stand proud of the stone
  // stringer. Extending the entire wall to the outer edge of that lamp
  // took away the last handspan of camera space on the lower walk.
  if(z>=left-.306-r&&z<left+r&&Math.abs(x-232.848)<.875+r&&
    (y>1.175-r&&y<1.618+r||Math.abs(x-232.848)<.179+r&&y>1.877-r&&y<2.501+r))return false
  const cheek=x>end-r?.251:.168
  if(z>=left-cheek-r&&x>start-r){
    const t=flight(x+r)
    if(y<t+r)return false
    if(x>236.927-r&&y<t+1.207+r)return false
    if(Math.abs(z-left)<.163+r||x<end+.128+r&&Math.abs(z-right)<.169+r) {
      // The iron rail follows a smooth rake, not a staircase. Only the
      // five newels and their lamps rise above it. Extending the highest
      // lamp to the next tread cut into the camera's sight across the rail.
      const run=(x-start)/(end-start)
      const high=Math.max(0,Math.min(1,run+r/(end-start)))
      if(y<sill+(crown-sill)*high+1.237+r)return false
      const post=Math.round(run*4)*.25
      if(post>=0&&post<=1&&Math.abs(x-start-post*(end-start))<.098+r&&
        y<sill+(crown-sill)*post+1.386+r)return false
    }
    if(Math.abs(x-landing[0])<.107+r&&z>=right-.07&&y<crown+1.16+r)return false
  }
  if(z< -100.011+r&&z> -100.402-r&&y<.923+r)return false
  if(x>236.874-r&&y<1.056+r&&z> -100.407-r)return false
  return true
}
