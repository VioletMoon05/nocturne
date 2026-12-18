// One suspended blade per selected corner, with room for a blank backplate
// in the gallery above the canopy. The solid facade is thirteen metres out.
export function signPosition(i,j,side) {
  if(Math.abs(i)>3||Math.abs(j)>3)return null
  if(i===0&&j===0)return side===1?-6.534:null
  if(i===1&&j===0)return side===3?5.84:null
  if(i===0&&j===1)return side===3?6.534:null
  if(i===1&&j===1)return side===1?-7.228:null
  if(i===-1&&j===0)return side===1?6.534:null
  const r=Math.imul(i+37,1597334677)^Math.imul(j+43,3812015801)
  const b=Math.imul(r^(r>>>16),1247135213)
  const a=(b^(b>>>16))>>>0
  const high=a>>>10
  if(high%9<2||(a&3)!==side)return null
  return ((a&4)===0?1:-1)*(5.84+.694*((high>>>3)%3))
}
