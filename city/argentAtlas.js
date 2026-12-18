import { print } from './argentPrint.js'
import { TAU, sin, cos, random } from './draft.js'

// An etched shipping chart inside the clock. Longitude runs east from
// Greenwich, and the meridian cage and port-to-port routes turn together.
const coasts=[
 [-168,65,-151,72,-128,70,-115,73,-95,72,-83,63,-92,58,-86,52,-78,53,-76,62,-63,57,-54,48,-67,46,-71,41,-81,32,-80,25,-86,30,-95,29,-97,22,-92,18,-87,21,-83,12,-78,9,-80,7,-87,12,-100,17,-114,28,-118,34,-125,46,-123,53,-133,55,-141,60,-151,61,-161,56,-152,65],
 [-72,77,-54,81,-23,81,-15,72,-31,65,-45,60,-54,69,-66,72],
 [-82,8,-74,12,-59,8,-49,0,-34,-6,-41,-22,-52,-31,-59,-39,-66,-54,-72,-55,-75,-39,-71,-20,-78,-9,-80,-1],
 [-17,16,-12,25,-4,36,11,37,12,33,22,32,31,31,35,25,43,13,52,11,48,4,42,-2,41,-13,35,-19,36,-25,26,-34,17,-35,14,-24,12,-10,8,3,-3,5,-12,4],
 [-10,36,-10,44,-1,44,-5,49,10,54,5,60,18,69,31,71,42,66,61,69,78,74,91,72,116,73,137,71,148,72,173,67,178,60,164,59,157,51,155,59,139,58,142,46,130,42,128,34,123,39,120,30,108,20,109,12,100,7,97,17,86,22,80,10,76,8,68,23,57,26,46,30,52,23,58,23,54,16,44,12,40,22,35,29,34,34,25,37,20,43,19,40,13,45,16,39,9,43,6,43,1,42,-3,36],
 [112,-23,121,-17,130,-12,139,-17,142,-11,153,-24,151,-34,144,-39,135,-33,126,-32,116,-35],
 [166,-46,174,-40,178,-37,176,-42,169,-47],[130,32,139,37,142,45,144,42,140,34],
 [120,18,124,16,123,10,126,6,120,6],[109,7,117,6,119,-3,113,-5,108,1],
 [131,-2,137,-3,144,-4,151,-10,146,-10,136,-7],
 [95,5,104,-4,114,-7,113,-9,105,-8,99,-4],[50,-12,50,-22,44,-26,44,-18],
 [-5,58,-3,58,1,51,-6,50,-4,54],[-10,55,-7,55,-7,52,-10,52],
 [-23,67,-15,67,-14,64,-22,63],[-80,23,-74,20,-77,20,-84,22]
]

export function chartPlate() {
  return print(1024,512,g=>{
    g.scale(1024/360,512/180)
    g.translate(180,90)
    const r=random(9921)
    const sea=g.createLinearGradient(0,-90,0,90)
    for(const [u,c] of [[0,'#c5eec5'],[.25,'#4fac9f'],[.53,'#16797e'],[.76,'#13576a'],[1,'#122839']])sea.addColorStop(u,c)
    g.fillStyle=sea
    g.fillRect(-180,-90,360,180)
    g.lineWidth=.29
    for(let i=-88;i<90;i+=2){
      g.strokeStyle=i%10?'#447c8038':'#bfd6ae66'
      g.beginPath();g.moveTo(-180,i);g.lineTo(180,i);g.stroke()
    }
    g.strokeStyle='#d0edd076'
    for(let i=-180;i<=180;i+=10){
      g.beginPath();g.moveTo(i,90);g.lineTo(i,-90);g.stroke()
    }
    for(const c of coasts){
      g.beginPath()
      g.moveTo(c[0],-c[1])
      for(let i=2;i<=c.length;i+=2){
        const a=c[i-2],b=c[i-1],u=c[i%c.length],v=c[(i+1)%c.length]
        const n=Math.ceil(Math.hypot(u-a,v-b)*1.15)
        for(let j=1;j<n;j++)g.lineTo(a+(u-a)*j/n+(r()-.5)*1.39,-b+(b-v)*j/n+(r()-.5)*1.39)
        g.lineTo(u,-v)
      }
      g.closePath()
      for(const [w,col] of [[3.3,'#15343c47'],[1.72,'#78bda3'],[.98,'#693d2d']]){
        g.lineWidth=w;g.strokeStyle=col;g.stroke()
      }
      g.fillStyle='#deb56b';g.fill()
      g.strokeStyle='#fff0b8';g.lineWidth=.39;g.stroke()
      g.save()
      g.clip()
      for(let i=-270;i<270;i+=1.4){
        g.strokeStyle=i%7?'#88472755':'#9c4b25'
        g.lineWidth=.57;g.beginPath();g.moveTo(i-90,-90);g.lineTo(i+90,90);g.stroke()
      }
      g.restore()
    }
    for(let i=0;i<42000;i++){
      g.fillStyle=i%2?'#fffae034':'#00052033'
      g.fillRect(-180+r()*360,-90+r()*180,.39+r()*.39,.24+r()*.29)
    }
    g.textAlign='center'
    g.font='600 3.3px serif'
    for(const [x,y,label] of [[-42,-19,'A T L A N T I C'],[79,-25,'I N D I A N'],[-135,0,'P A C I F I C'],[23,12,'AFRICA'],[92,51,'ASIA']]){
      g.fillStyle=y>5?'#572d21':'#e6dbaf'
      g.fillText(label,x,-y)
    }
  })
}

const world=(lon,lat,r)=>[r*cos(lat)*cos(lon),r*sin(lat),-r*cos(lat)*sin(lon)]
const deg=TAU/360
export function engrave(d) {
  const bands=36,seams=64
  const vertex=(i,j)=>world((i/seams-.5)*TAU,(.25-j/(2*bands))*TAU,1.397)
  for(let i=0;i<seams;i++)for(let j=0;j<bands;j++){
    const face=[[i,j+1],[i+1,j+1],[i+1,j],[i,j]]
    if(!j)face.pop()
    if(j===bands-1)face.shift()
    d.face(face.map(([u,v])=>vertex(u,v)),0xffffff,'shipping',face.map(([u,v])=>[u/seams,1-v/bands]))
  }
  // Split trade arcs at their ports. These are actual bronze wires with
  // lit pearl rivets, slightly raised above the cage on their long spans.
  const ports=[[-74,40],[-1,51],[-43,-23],[18,-34],[73,19],[103,1],[139,35],[151,-34],[-122,37],[121,31],[33,31]]
  const pts=ports.map(([lon,lat])=>world(lon*deg,lat*deg,1.437))
  for(const [x,y,z] of pts)d.ball(x,y,z,.036,.036,.036,0xffd286,'shade',7)
  for(const [a,b] of [[0,1],[0,2],[1,2],[2,3],[3,4],[5,7],[6,8],[6,9],[9,5],[0,8],[10,4],[4,5],[5,3]]){
    const path=[]
    for(let j=0;j<=16;j++){
      const t=j/16
      const v=pts[a].map((q,k)=>q+(pts[b][k]-q)*t)
      const size=(1.437+.149*sin(t*Math.PI))/Math.hypot(...v)
      path.push(v.map(c=>c*size))
    }
    d.chain(path,.007,0xffcc78,'shade',5)
  }
}
