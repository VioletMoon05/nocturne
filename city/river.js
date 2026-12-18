export const rivergate=true

// The two bends screen the ends of the playable channel from the city.
// Keep the bridge bays straight and align the approach with Star Avenue.
export const waterLevel=-.53
export const riverLimit=416
export const bridgeZ=-86
export const hingeY=1.309
export const leafLength=23.17
export const customsZ=bridgeZ+15.5
export const soffit=u=>2.117*(1-(1-Math.max(0,Math.min(1,u/leafLength)))**2.67)
export const riverRadius=56
export const mooring=Object.freeze([223.56,waterLevel,44.59,Math.PI*.5])

function bend(d,a,b) {
  const t=Math.max(0,Math.min(1,(d-a)/(b-a)))
  return t*t*(3-2*t)
}

export function riverX(z) {
  if(z< -170)return 268+145*bend(-z,170,390)+45*bend(-z,392,520)
  if(z>184)return 268+124*bend(z,184,387)-24*bend(z,387,515)
  return 268
}
