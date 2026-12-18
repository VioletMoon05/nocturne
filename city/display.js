export { displays } from './shopDrapery.js'

// These codes are shared by the stock in the shop windows and the fascia
// lettering above the awnings. The five walk-in venues have exclusive names.
export function frontKind(i,j,side) {
  i+=4; j+=4
  return (i*13+j*11+side*5+3*i*i+i*j*7+j*j)%7
}

// The hotel district has the original scalloped arches. On the farther
// streets a merchant may fit a modern square or a cut-corner window. The
// same code drives the shape of the glass and the physical piers outside it.
export function frontStyle(i,j,side) {
  if(Math.max(Math.abs(i),Math.abs(j))<=1)return 0
  const heritage=(i*23+j*11+side*9+148)%7
  if(heritage<=1)return 0
  return [2,2,1,2,1,3,3][frontKind(i,j,side)]
}

// Keep a full-depth return between the original corner joint and the
// rear plate glass. Even the narrow walls beside the cinema, the baths
// and Arcadia have 409 mm of clear masonry behind these closed fronts.
// Open venues have already been omitted by the parcel's opening mask.
export function recess(b,i,j,face,role,seed,edge) {
  const s=[0,1,0,-1][face],c=[1,0,-1,0][face]
  const x=i*48+13*s,z=j*48+13*c
  if(Math.max(Math.abs(x),Math.abs(z))>182)return false
  const points=d=>[[12.07,0],[12.07,6.8],[-12.07,6.8],[-12.07,0]].map(
    ([u,y])=>[x+c*u-s*d,y,z-s*u-c*d])
  const front=points(0),back=points(.378)
  function quad(a,c,d,e,form,n) {
    const m=b.positions.length/3
    b.vertex(...a,0,0,edge,n,1,form,seed)
    b.vertex(...c,0,1,edge,n,1,form,seed)
    b.vertex(...d,1,1,edge,n,1,form,seed)
    b.vertex(...e,1,0,edge,n,1,form,seed)
    b.index.push(m,m+1,m+2,m,m+2,m+3)
  }
  quad(...back,role,8)
  for(let n=0;n<4;n++) {
    const next=(n+1)%4
    quad(front[n],front[next],back[next],back[n],10,1)
  }
  return true
}

const names=[[9,28,21],[10,19,16],[13,27,17],[30,23,21],[13,17,22],[29,26,24],[23,17,25]]
export function shopName(i,j,side,roll,neighbors) {
  const list=names[frontKind(i,j,side)]
  const first=Math.floor(roll*list.length)
  if(!neighbors)return list[first]
  let picked=list[first],far=-1
  for(let index=0;index<list.length;index++) {
    const word=list[(first+index)%list.length]
    const distance=neighbors.get(word)??Infinity
    if(distance>far){picked=word;far=distance}
  }
  return picked
}
