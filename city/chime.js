// Crank phase in clockwise radians from twelve, shared by the escapement and wrist.
export const clockPose = Object.freeze({x:84.17,y:96,z:.58,angle:Math.atan2(1,-.17)})
export const crank = Object.freeze({x:-.68,y:1.215,z:.515,r:.138})
export function wind(t){
  let n=0
  for(let i=0;i<3;i++){
    const a=Math.max(0,Math.min(1,(t-.56-.79*i)/.67))
    n+=a*a*(3-2*a)
  }
  return n*Math.PI*2
}
