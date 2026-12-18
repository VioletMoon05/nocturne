import { ShapeUtils, Vector2 } from 'three'
import { TAU, cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'

// The two merchants share a single enameled portrait over the corner.
// A plumed dress hat and a suit from Marlowe, an Aurore rose in the lapel.
// Cut each colour as an individual piece with a dark return on its edge.
const black=0x0a0b1d, blue=0x142745, king=0x21597a, marine=0x1c435e
const sea=0x59bcc9, cream=0xffe5ac, skin=0xffb068, brass=0xde8340
const ochre=0xbb4a30, red=0xec2539, wine=0x68142c, blush=0xff6844
const bone=0xffdfab, smoke=0x443b59, gold=0xffc363, ivory=0xfff4d0
const sky=0x2e2250

// Local grid, 100 by 130 divisions. Each control point pair describes a
// quadratic arc and each single point marks a sharp cut in the plate.
function outline(rows){
  const path=[rows[0]]
  for(let i=1;i<rows.length;i++){
    const [a,b,x,y]=rows[i]
    if(x===undefined){path.push(rows[i]);continue}
    const [p,q]=path.at(-1)
    for(let j=1;j<=7;j++){
      const f=j/7,g=1-f
      path.push([g*g*p+2*g*f*a+f*f*x,g*g*q+2*g*f*b+f*f*y])
    }
  }
  return path
}

function disk(x,y,r,n=12){
  return Array.from({length:n},(_,i)=>[x+r*cos(TAU*i/n),y+r*sin(TAU*i/n)])
}

export function portrait(d){
  const grid=([x,y],z)=>[(x-50)*.048,(130-y)*.048,z]
  function enamel(z,base,rows,back=0,edge=ochre){
    const v=outline(rows)
    const path=v.map(([x,y])=>new Vector2(x,-y))
    const colour=typeof base==='function'?v.map(([x,y])=>base(x,y)):v.map(()=>base)
    const front=v.map(p=>grid(p,z))
    for(const tri of ShapeUtils.triangulateShape(path,[])){
      patch(d,tri.map(k=>front[k]),tri.map(k=>colour[k]),'shade')
    }
    if(back)for(let i=0;i<v.length;i++){
      const j=(i+1)%v.length
      patch(d,[front[i],front[j],grid(v[j],back),grid(v[i],back)],[edge,edge,black,black],'shade')
    }
  }

  // Brushed midnight glass, a brass crescent and tiny four-point stars.
  const flare=(x,y)=>y<16?tint(cream,1.65):y<50?gold:y<70?brass:ochre
  enamel(.019,(x,y)=>x<15?wine:y>75?ochre:sky,[[0,0],[100,0],[100,130],[0,130]])
  for(let i=0;i<6;i++){
    const h=8+i*5
    enamel(.028,smoke,[[51,74],[99,h+7],[99,h+9]])
    enamel(.031,0x9c3c37,[[50,58],[1,h+2],[1,h+5]])
  }
  for(const [x,y,r] of [[11,15,3.7],[20,8,1.6],[8,29,1.2],[84,70,3.2],[90,58,1.8],[6,74,1.3],[12,88,3]]){
    enamel(.047,bone,[[x-r,y],[x-r*.2,y-r*.25],[x,y-r*1.5],[x+r*.2,y-r*.25],
      [x+r,y],[x+r*.2,y+r*.25],[x,y+r*1.5],[x-r*.2,y+r*.25]])
  }
  enamel(.055,brass,disk(48.5,48,46.9,64),.013,black)
  enamel(.065,black,disk(48.5,48,45.8,64))
  enamel(.077,flare,disk(48.5,48,44.8,64))
  for(const [x,y,w] of [[88,48,5],[16,60,11],[15,65,9],[13,73,5],[19,78,8],[83,57,6]]){
    enamel(.087,0xd35339,[[x-w,y],[x+w,y],[x+w-1,y+1.5],[x-w+1,y+1.5]])
  }

  // Nape and the lit edge of the cheek. The strong diagonal shadow from
  // the brim leaves just a sliver of the eye above the ridge of the nose.
  enamel(.108,black,[[23,42],[72,25],[80,29],[75,36],[78,38],[72,44],[74,46],
    [69,55],[65,60],[69,79],[42,87],[35,74],[25,73],[23,68],[24,66],
    [22,63],[23,61],[20,59],[21,56],[16.5,54.5],[24,44]],.047,blue)
  enamel(.121,ochre,[[36,62],[63,48],[63,59],[66,76],[41,86],[35,74]],.102)
  enamel(.131,skin,[[35,71],[49,64],[43,77],[39,81]])
  enamel(.144,skin,[[24,45],[52,38],[51,52],[53,57],[46,61],[36,71],
    [28,72],[25,71],[24,67],[26,65],[23.5,63],[29,61.5],[22,60],
    [23.5,55.5],[18,54.2]],.098)
  enamel(.159,ivory,[[24.4,46],[28,47],[23.5,54],[18.3,54.2]])
  enamel(.161,bone,[[25,47],[43,44],[31,54],[28,59],[24,58],[26,53]])
  enamel(.176,black,[[23.7,44.1],[55,33],[49,48],[42,45],[34,44.2],[29,46.6],[24.8,47.1]])
  enamel(.184,black,[[26.5,48],[30,47],[34.1,47.4],[29.1,48.8]])
  enamel(.193,bone,[[28,46.5],[31.2,45.6],[33.8,46.2]])
  enamel(.203,black,[[24.4,55.4],[27.2,54.8],[25.5,53.8]])
  enamel(.205,ochre,[[22.3,60.2],[28,59.3],[32.1,61],[23.7,61.6]])
  enamel(.218,black,[[23,62],[26,61.1],[32.9,61.3],[29.4,62.4]])
  enamel(.224,black,[[30.1,71.7],[36.6,68.4],[44.4,56.8],[41,45],
    [52,41],[49.4,52.4],[46,60],[38.5,68.9],[34,71.4]])
  enamel(.228,brass,[[47,45],[52,38,56,43],[57,49,50,53],[47,52]])
  enamel(.237,wine,[[49,46],[52,41,54,44],[51,45],[51,49],[49,51]])
  for(let k=0;k<4;k++){
    const x=57+4*k
    enamel(.245+.005*k,king,[[x-3,43],[x+6,37],[x+3,44],[x-4,50],[x,43]])
  }

  // Shirt front and deep pleated shell of the dinner jacket.
  enamel(.159,black,[[0,130],[0,103],[8,91],[28,83],[38,77],[42,85],[65,67],
    [76,71],[88,84],[100,95],[100,130]],.092,king)
  enamel(.187,marine,[[0,106],[9,94],[30,85],[10,103],[2.5,130],[0,130]])
  enamel(.196,blue,[[45,130],[62,75],[74,74],[99,96],[99,130]])
  enamel(.209,black,[[50,130],[76,88],[99,97],[99,130]])
  enamel(.227,(x,y)=>x<50?bone:skin,[[29,86],[38,78],[64,67],[36.8,130],[29,130]],.172,ochre)
  enamel(.246,cream,[[36,77],[40,83.4],[65,68],[48,89],[36,92]])
  enamel(.267,ivory,[[40,83.4],[63,69],[45,87],[39,94]])
  enamel(.271,0xcca372,[[28,89],[32,89],[33,126]])
  for(let k=0;k<3;k++){
    const x=34+k*.15,y=95+k*7
    enamel(.284,black,disk(x,y,1.06))
    enamel(.29,bone,disk(x-.3,y-.39,.42,6))
  }
  enamel(.301,black,[[24,83],[32,85],[34,84],[44,80.8],[46,91],[34,88.6],[24.5,91.6]],.225,marine)
  enamel(.312,king,[[25,84],[31.7,86],[25.6,85.5]])
  enamel(.313,marine,[[35,86.4],[43,82],[41,85]])
  enamel(.337,marine,[[32,85],[34,84.3],[35,88.5],[32,89.1]])
  enamel(.262,king,[[29,85],[13,95],[16,99],[11,105],[29,130],[32,130],[25,101]],.151,marine)
  enamel(.275,black,[[26,90],[16.5,95],[20,99],[13,105],[29,126],[22,104]])
  enamel(.286,sea,[[24.4,91.5],[21.4,103],[29.5,126.4],[23.7,102]])
  enamel(.319,marine,[[37,130],[49,91],[64,65],[75,70],[79,81],
    [66,92],[74,93],[45,130]],.209,blue)
  enamel(.33,king,[[38.5,130],[50,90],[65,66],[69,68],[46,119]])
  enamel(.343,black,[[40,130],[57,93],[75,72],[78,81],[63,93],[70,94],[43,130]])
  enamel(.361,sea,[[38,130],[49,90],[64,66],[54,86]])
  enamel(.365,sea,[[45,129],[70,94],[64,93],[73,93]])
  for(let k=0;k<4;k++){
    const x=50+k*4.7
    enamel(.317,marine,[[x,130],[x+19,103],[x+20,103],[x+.8,130]])
  }
  enamel(.357,ivory,[[73,114],[84,107],[84.1,110],[90,107],[89,113]])
  enamel(.362,king,[[72,114.7],[93,112.2],[93,113.7],[72,116]])

  // Felt hat, satin ribbon and the curved scarlet quill.
  enamel(.278,black,[[24,44],[24,34],[20,22],[21,16,28,14],[37,14],
    [62,3],[68,1,71,8],[77,29]],.095,marine)
  enamel(.29,marine,[[21,20],[25,14,35,16],[63,4],[54,14],[34,21]])
  enamel(.31,blue,[[22,21],[33,24],[55,15],[66,6],[53,22],[29,34],[25,34]])
  enamel(.321,red,[[24,36],[66,22],[75,19],[76,25],[25,42]],.268,wine)
  enamel(.333,blush,[[26,36],[48,29],[29,38]])
  enamel(.347,black,[[7,50],[20,41],[51,32],[88,19],[87,25],[79,31],[36,42],[16,49]],.203,ochre)
  enamel(.358,king,[[7,50],[18,41],[48,31],[92,16],[82,24],[56,31],[20,44]])
  enamel(.371,cream,[[7,49.7],[17,41],[23,38],[68,23],[22,40]])
  enamel(.394,red,[[65,24],[71,17,72,12],[74,17.8],[78,13],[79,10],[81,12],
    [89,4],[90,7],[97,3],[92,11],[86,14],[89,14],[82,19],[77,18.5],[77,20]],.268,wine)
  enamel(.414,ivory,[[67,23],[79,18,94,6],[83,17,71,23]])
  enamel(.43,gold,disk(67.4,22.8,2.23),.372)
  enamel(.445,black,disk(67.4,22.8,1.26))

  // Curl a short enamel rose around a copper centre pin.
  enamel(.386,sea,[[58,93],[67,95],[59,102],[54,108],[56,97]])
  enamel(.391,sea,[[63,90],[72,84],[73,90],[69,93]])
  const rose=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)]
  for(let i=0;i<9;i++){
    const a=.95*i,r=8.5-i*.62
    const p=(t,k=1)=>rose(61.9,93.4,r*k,a+t),q=p(.87,1.35)
    enamel(.408+i*.017,i===8?gold:([red,blush,wine][i%3]),
      [p(0,.84),[...q,...p(2.04,.94)],p(2.68,.53),p(.92,.47)],.373,wine)
  }
  enamel(.554,gold,disk(61.9,93.4,1.71,9),.473,wine)
}
