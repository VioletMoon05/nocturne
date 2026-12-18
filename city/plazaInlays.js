import { TAU, cos, sin, random } from './draft.js'
import { plate } from './quarterEngraving.js'

const cells={
  bud:[0,0,512,288],fern:[512,0,512,288],
  rose:[0,288,512,288],wire:[512,288,256,384],hours:[768,288,256,384],
  vendor:[0,576,512,96],sill:[0,672,1024,128],foil:[0,800,512,224],glass:[512,800,512,224]
}
const ink='#0c1221',brass='#bf864e',gold='#ffc574',ivory='#ffe5ae',green='#143038',peach='#ff9878'

// Reverse-painted leaf on the transom. Keep a few strips of pale, fluted
// glass visible through the dark channel came beneath each flower.
function transom(garden,key,n){
  const {cell,line,curve,ellipse,halo,g,fill}=garden
  const rng=random(796+n*671)
  cell(key,ink,(w,h)=>{
    const x=w/2
    const source=g.createLinearGradient(0,0,w*.14,h)
    source.addColorStop(0,'#102032');source.addColorStop(.52,n===1?'#236468':'#6f3941')
    source.addColorStop(1,'#30152b')
    fill(source,0,0,w,h)
    for(let i=0;i<235;i++){
      const a=w*rng()
      line(rng()<.51?'#fff6ba21':'#130c1828',rng()*5+1,a,1,a+.635,h)
    }
    halo(x,111,234,222,n===1?'#81bb9366':'#ff6b4e95')
    for(const i of [6,14,22])line(i===14?brass:ink,i===14?4:8,i,i,w-i,i,w-i,h-i,i,h-i,i,i)
    for(const s of [-1,1]){
      const p=u=>x+u*s
      const blade=(r,v,q,t,c)=>{
        const stem='M256 264 Q'+p(r*.17)+' '+v+' '+p(r)+' '+q+' Q'+p(r*.3)+' '+t+' 256 264 Z'
        curve(c,0,stem);curve(ink,7,stem);curve(brass,1.4,stem)
      }
      for(let j=0;j<5;j++){
        const a=27+j*31
        line(ink,9,p(a),26,p(a),51+j*7,p(206),122+j*21,p(206),249)
        line(brass,1.5,p(a+2),26,p(a+2),51+j*7,p(206),122+j*21)
      }
      for(const y of [52,222])ellipse(p(202),y,11,11,ink)
      for(const y of [52,222])ellipse(p(202),y,6,6,gold)
      blade(208,191,165,256,'#346462')
      blade(192,144,103,231,'#588b71')
      blade(n===1?150:138,113,62,246,n===1?'#79b784':'#be5652')
      blade(n===2?71:89,86,46,192,n===1?'#f1b16d':'#f18b59')
      line(brass,2,256,248,p(78),191,p(131),129)
    }
    const jewel='M256 29 Q336 147 256 239 Q176 147 256 29 Z'
    curve(n===1?'#f39967':'#ffbf79',0,jewel);curve(ink,9,jewel)
    curve(ivory,4,'M256 53 Q289 126 256 198 Q223 126 256 53 Z')
    line(ink,6,256,32,256,258)
    for(const y of [74,127,177])ellipse(256,y,9,10,ink)
    for(const y of [74,127,177])ellipse(256,y,5,6,ivory)
  })
}

function stamped(draw){
  const {cell,ellipse,curve,text,halo,line}=draw
  cell('vendor',ink,(w,h)=>{
    text(256,h*.532,'FLORIST',ivory,63,372,'@ Georgia',8)
    for(const x of [28,w-28])for(const y of [27,43,59])line(brass,4,x-11,y,x+11,y)
  })
  for(const name of ['wire','hours'])cell(name,green,(w,h)=>{
    const letters=name==='wire'?['FLOWERS','BY WIRE']:['OPEN','TILL LATE']
    halo(128,122,157,227,'#8b5141')
    for(const u of [5,12,21])line(u===12?brass:ink,u===12?4:7,u,u,w-u,u,w-u,h-u,u,h-u,u,u)
    for(let j=-4;j<=4;j++){
      const a=.323*j,x=128+79*sin(a),y=152-92*cos(a)
      line(j%2?peach:gold,4,128,159,x,y)
      ellipse(x,y,5,5,ivory)
    }
    for(const s of [-1,1]){
      const path='M128 163 Q'+(128+73*s)+' 146 '+(128+32*s)+' 83 Q125 108 128 163Z'
      curve(peach,0,path);curve(ink,4,path)
    }
    ellipse(128,149,12,22,gold)
    text(128,216,letters[0],ivory,42,letters[0]==='OPEN'?117:186,'@ Georgia',2)
    line(gold,3,61,249,195,249)
    text(128,283,letters[1],ivory,32,158,'@ Georgia',2)
    ellipse(128,333,8,8,gold)
  })
  cell('sill',green,(w,h)=>{
    for(const y of [8,15,113,120])line(brass,5,0,y,w,y)
    for(let i=0;i<8;i++){
      const x=128*i+64
      for(let j=0;j<8;j++){
        const a=j*TAU/8
        const p=[x+38*cos(a),64+29*sin(a)]
        ellipse(...p,15,5,j%2?brass:gold,0,a)
      }
      ellipse(x,64,16,16,brass);ellipse(x,64,10,10,ink)
      for(const u of [-59,59])line(brass,3,x+u,24,x+u,103)
    }
  })
  cell('foil','#46152a',(w,h)=>{
    for(const y of [7,19,201,214])line(y===7||y===214?ink:brass,7,0,y,w,y)
    for(let j=-6;j<=6;j++){
      const x=256+j*36,y=157-103*cos(.196*j)
      line(brass,7,256,194,x,y)
      ellipse(x,y,8,10,j%2?gold:peach)
    }
    for(const s of [-1,1]){
      const q='M256 192 Q'+(256+s*57)+' 99 '+(256+s*183)+' 144 Q'+(256+s*114)+' 193 256 192Z'
      curve('#2e4942',0,q);curve(brass,4,q)
    }
    ellipse(256,162,12,24,gold)
  })
  cell('glass','#9b4030',(w,h)=>{
    halo(w*.5,h*.5,w*.611,h,ivory)
    for(let j=0;j<=10;j++){
      const x=w*j/10
      line('#552934',7,x,0,x,h)
      line(gold,2,x+4,0,x+4,h)
    }
    for(let j=0;j<5;j++){
      const x=w*(j+.5)/5
      line('#53232b',6,x-48,110,x,29,x+48,110,x,191,x-48,110)
      ellipse(x,110,14,26,'#9f392d')
      ellipse(x,110,7,18,ivory)
    }
  })
}

export function plazaInlays(ctx){
  const {work,uv}=plate(ctx,'Plaza • opal transoms and stamped brass',cells,1024,1024,draw=>{
    for(const [n,key]of ['bud','fern','rose'].entries())transom(draw,key,n)
    stamped(draw)
  })
  return {plaza:work,plazaUV:uv}
}
export function enamel(d,id,x,y,z,w,h,tone=0xffffff){
  d.panel(x,y,z,w,h,tone,'plaza',d.materials.plazaUV[id])
}
