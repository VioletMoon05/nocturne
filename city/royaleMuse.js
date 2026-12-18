import { ShapeUtils, Vector2 } from 'three'
import { TAU, cos, sin, tint } from './draft.js'

const ink=0x130f27, violet=0x35224a, shadow=0x873026
const gold=0xf9a246, pearl=0xffe7b2, amber=0xf87f40, jade=0x34e1be
const scarlet=0xff2648, teal=0x06586f, lapis=0x122444

// Outline, quadratic and cubic segments on a hundred-unit jeweller's grid.
// The raised cells are cut separately from one another. Their deep returns
// should still read in silhouette from the pavement right under the dial.
export function contour(start,...segments) {
  const p=[start]
  for(const s of segments){
    if(s.length===2){p.push(s);continue}
    const [x,y]=p[p.length-1]
    const [a,b,c,d,e,f]=s
    const n=s.length===4?6:10
    for(let j=1;j<=n;j++){
      const u=j/n,t=1-u
      p.push(n===6?[x*t*t+2*a*t*u+c*u*u,y*t*t+2*b*t*u+d*u*u]:
        [x*t**3+3*a*t*t*u+3*c*t*u*u+e*u**3,y*t**3+3*b*t*t*u+3*d*t*u*u+f*u**3])
    }
  }
  return p
}
function oval(x,y,w,h,n=20){
  return Array.from({length:n},(_,i)=>[x+w*cos(i*TAU/n),y+h*sin(i*TAU/n)])
}

export function cameo(face){
  // The central relief is ca. seven metres in diameter.
  const pt=([x,y],z)=>[(x-50)*.0688,(50-y)*.0688,z]
  function cell(z,tone,points,back=0,edge=shadow,phase=0,bank=0){
    const path=points.map(([x,y])=>new Vector2(x,-y))
    const top=points.map(p=>pt(p,z))
    const color=typeof tone==='function'?points.map(([x,y])=>tone(x,y)):points.map(()=>tone)
    const triangles=ShapeUtils.triangulateShape(path,[])
    for(const tri of triangles)face(tri.map(k=>top[k]),tri.map(k=>color[k]),phase,bank)
    if(!back)return
    const below=points.map(p=>pt(p,back))
    const cw=ShapeUtils.isClockWise(path)
    for(let i=0;i<path.length;i++){
      const j=(i+1)%path.length
      const pts=[below[i],below[j],top[j],top[i]]
      const col=[ink,ink,edge,edge]
      face(cw?pts.reverse():pts,cw?col.reverse():col)
    }
  }
  intaglio(cell)
}

// The very same outline also goes to the printer for the district guide.
export function intaglio(cell){
  const glint=(x,y)=>tint(pearl,1.27-.007*y-.006*x)
  const skin=(x,y)=>x>51?tint(gold,.94):y>54?tint(0xffb36a,.94):tint(pearl,1.34-.007*y)
  const enamel=(x,y)=>tint(jade,.34+.005*y+.003*x)
  // The white crescent wraps behind the cameo and breaks at her shoulder.
  cell(.108,glint,contour([52,2],[24,-.1,-1,28,4,61],[10,90,44,108,74,89],
    [58,95,12,69,19,35],[23,15,38,6,52,2]),.025,amber)
  cell(.134,gold,contour([12,28],[3,51,11,72,32,85],[12,74,1,50,12,28]))
  // Scalloped night-blue hair. The layered amber and emerald veins fan out
  // from a single point above the ear, then turn under into the marcel.
  cell(.194,lapis,contour([29,32],[30,4,70,1,81,23],[87,32,82,41,93,50],
    [100,60,87,71,81,65],[92,76,65,90,57,76],[44,57],[45,24]),.066,violet)
  cell(.249,teal,contour([28.5,32],[36,1,74,11,77,25],[84,38,74,47,91,54],
    [96,59,89,69,80,62],[89,75,69,77,64,69],[68,74,62,76,60,73],
    [54,63],[48,29]),.194,0x073c55)
  for(let j=0;j<6;j++){
    const x=58+3.61*j,y=75-3.37*j,k=j*.53
    cell(.275+j*.006,j%2?enamel:0x2098ad,contour([54+2*j,17-k],
      [83+1.2*j,15,59+5*j,53-3*j,x+7,y-10],
      [x+17,y-2,x+6,y+2,x+3,y-1],[x+10,y,x+11,y-5,x+5,y-9],
      [48+5*j,48-3*j,85,17,54+2*j,17-k]),0,ink,j*.102,1)
  }
  // Neck and collar turn back into the dark segment at six o'clock.
  cell(.32,skin,contour([42,52],[59,45],[55,66,62,73,74,82],
    [61,97,40,96,30,88],[49,79,46,67,42,52]),.125,shadow)
  cell(.334,0xd05b37,contour([42,53],[58,47],[56,63,52,74,33,87],[48,77,45,63,42,53]))
  cell(.355,amber,contour([56,53],[57,73,53,75,39,84],[52,74,53,69,56,53]))
  cell(.36,ink,contour([24,87],[41,86,61,84,69,69],[75,73,80,76,80,81],
    [68,97,44,101,24,87]),.176,violet)
  cell(.392,scarlet,contour([31,89],[50,88,66,80,69,71],[72,73],
    [62,88,39,92,31,89]),.358,0x740927)
  cell(.407,glint,contour([37,91],[56,91,68,80,72,74],[73,75],
    [66,85,50,95,37,91]))
  // Facial silhouette and the brow's shadow. Distinct lip, nostril and
  // chin cuts survive long enough to be legible from across Star Avenue.
  cell(.428,skin,contour([37,22],[49,18,64,27,62,38],[61,46],[57,51],
    [53,59,39,65,34,63],[31.7,62.1,32.1,59.1,31.3,58.1],
    [29.2,56.8,30.1,55.4],[28.3,55.1,28,53.75],[29.7,51.4],
    [29,50],[25.2,49.6,24.2,48.1],[29.8,41.9,30,39.7],
    [29.8,27.8,37,22]),.275,amber)
  cell(.439,0xffad53,contour([52,36],[49,48,46,52,34,61],
    [44,63,54,55,56,48],[58,38]))
  cell(.454,tint(pearl,1.31),contour([33,47],[38,43,44,44,47,42],[44,47,36,49,33,47]))
  cell(.457,0xc76a46,contour([27.3,49],[35,45,33.4,49],[32,48,30,50],[28.6,49.8]))
  cell(.464,ink,contour([29.7,49.5],[31,48,32.3,48.8],[30.6,48.8,29.7,49.5]))
  cell(.457,0xa02939,contour([28,54],[29.5,52.2,31.4,52],[34.4,53.8,37.5,53.1],
    [35,55.3,31,55.1],[28,54]))
  cell(.47,scarlet,contour([28.3,53.7],[31.1,51.2,32.2,52.5],[34.1,53.8,36,53.6],
    [31.6,54.5,28.3,53.7]))
  cell(.467,0xe12538,contour([29.5,55.1],[34,55.3,36.2,54.1],[32.4,58.3,30.3,57.2],
    [29.7,56.8,29.5,55.1]))
  cell(.473,0xffae6e,[[30.4,55.6],[33,55.6],[31.1,56.4]])
  cell(.474,ink,contour([31.3,36.3],[38,30.8,43,32.8,49,36.3],
    [41.2,34.1,39,33.3,33.2,37],[31.3,36.3]))
  cell(.463,0xe88943,contour([31.3,40.2],[37,33.4,42.4,36.7,45.8,38.6],
    [41,40.2,38.6,42.4,31.3,40.2]))
  cell(.48,ink,contour([30.2,39.3],[35,42.4,40.5,39,47.1,37.6],
    [41.4,41.8,34.2,43.4,30.2,39.3]))
  for(let i=0;i<3;i++){
    const x=39.4+i*1.72,y=40.5-i*.65
    cell(.487+i*.005,ink,contour([x,y],[x+4,y-1.4,x+5.8,y-3.8],[x+4.4,y-.6,x,y+.6]))
  }
  // Turban with a scalloped return framing the temple.
  cell(.503,ink,contour([32,31],[33,17,52,8,67,19],[78,25,70,49,56,50],
    [52,45,55,36,41,31],[39,30,35,30,32,31]),.334,teal)
  cell(.529,enamel,contour([34,27],[43,12,61,14,68,24],[53,16,46,25,34,27]),.498,teal)
  cell(.538,teal,contour([42,29],[53,21,62,20,68,28],[64,32,59,35,57,44],
    [56,32,48,30,42,29]))
  for(let i=0;i<3;i++) {
    const y=26-i*2.6
    cell(.552+i*.006,i===1?gold:glint,contour([30,32-i*1.2],
      [44,y+4,56,y-4,68,y],[58,y-2,44,y+6,30,33-i*1.2]),0,ink,.6-i*.1,1)
  }
  // The long onyx and scarlet drop is inset into three stepped gold mounts.
  for(const [y,r] of [[26,6.4],[46.1,4.27],[53.5,1.2],[57.5,1.07],[61.3,1.36]]){
    const x=y<30?67:57.4
    cell(.591,glint,oval(x,y,r,r),.432,gold)
    cell(.619,ink,oval(x,y,r*.82,r*.82),.588,amber)
    cell(.645,y<30?scarlet:jade,oval(x,y,r*.644,r*.644),.615,0x914c2d)
    cell(.659,pearl,oval(x-r*.224,y-r*.244,r*.181,r*.181,10))
  }
  cell(.552,gold,[[57.02,49],[57.76,49],[57.76,65],[57.02,65]])
  cell(.587,glint,contour([57.4,61.5],[68,75,48,75,57.4,61.5]),.436,gold)
  cell(.608,scarlet,contour([57.4,63.7],[63.6,72.6,50.9,72.6,57.4,63.7]))
  cell(.635,pearl,oval(56.7,67.3,.55,.92,9))
}
