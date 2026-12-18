import { alphabet } from '../render/transoms.js'
import { TAU, cos, sin, tint } from './draft.js'

// Nine-capital lines, a second line on the cinema board, then the lamps
// on the shared feed. Both physical glass and printed glow use the same
// letter centers so a single strike extinguishes exactly one character.
export function electrics(material,sign){
  const voltage=new Float32Array(19).fill(1)
  material.uniforms.voltage={value:voltage}
  const {center:[x,y,z],normal:[nx,,nz],pitch,subtitle}=sign
  material.userData.tubePower=(point,power,radius,panel)=>{
    if(!point){voltage.fill(1);return}
    if(!panel||(panel.x-x)**2+(panel.y-y)**2+(panel.z-z)**2>.25)return
    if(radius>2.5){voltage.fill(power);return}
    const below=subtitle&&point.y<y-.29
    const across=(point.x-x)*nz-(point.z-z)*nx
    const i=Math.max(-4,Math.min(4,Math.round(across/(below?subtitle:pitch))))
    voltage[i+(below?13:4)]=power
  }
  return voltage
}

// Same pen as the flat enamel signs. Open paths use only the centreline
// instructions of the single-stroke alphabet. On the hero sign there is
// room to set the glass into little brass shoes in front of the backplate.
export function bends(letter) {
  const paths=[]
  let line
  const number=()=>+tokens.shift()
  const tokens=letter.match(/[A-Z]|-?\d+/g)
  while(tokens.length){
    const k=tokens.shift()
    if(k==='M'){
      line=[]
      paths.push(line)
    }
    if(k==='M'||k==='L')line.push([number(),number()])
    else if(k==='Z')line.push(line[0])
    else if(k==='Q'){
      const [x,y]=line.at(-1)
      const a=number(),b=number(),u=number(),v=number()
      for(let i=1;i<=6;i++){
        const t=i/6,s=1-t
        line.push([s*s*x+2*s*t*a+t*t*u,s*s*y+2*s*t*b+t*t*v])
      }
    }else if(k==='C'){
      const [x,y]=line.at(-1)
      const a=number(),b=number(),c=number(),d=number(),u=number(),v=number()
      for(let i=1;i<=7;i++){
        const t=i/7,s=1-t
        line.push([s**3*x+3*s*s*t*a+3*s*t*t*c+t**3*u,s**3*y+3*s*s*t*b+3*s*t*t*d+t**3*v])
      }
    }
  }
  return paths
}

const bronze=0xbe7046,ink=0x352130
const point=(x,y,z=2.36)=>[(x-256)*5.753/510,4.512+(243-y)*2.478/242,z]
export function tubeLetters(stage,face){
  function word(name,cy,width,h,r,c){
    const pitch=(width+6)/name.length
    for(const [i,ch] of [...name].entries()){
      if(ch===' ')continue
      const cx=256+(i-(name.length-1)*.5)*pitch
      for(const line of bends(alphabet[ch])){
        const points=line.map(([x,y])=>point(cx+(x-9)*.787*pitch/18,cy+(y-14.5)*h/29,2.337+r))
        const closed=line[0]===line.at(-1),n=points.length
        const ring=(j,k)=>{
          const [x,y,z]=points[j]
          const a=points[j?j-1:closed?n-2:0],b=points[j<n-1?j+1:closed?1:n-1]
          const dx=b[0]-a[0],dy=b[1]-a[1],t=TAU*k/7
          const u=r*sin(t)/Math.hypot(dx,dy)
          return [x-dy*u,y+dx*u,z+r*cos(t)]
        }
        for(let j=0;j<n-1;j++){
          for(let k=0;k<7;k++){
            const light=tint(c,.327+.913*Math.max(cos((k+.5)*TAU/7),0))
            face([ring(j,k),ring(j+1,k),ring(j+1,k+1),ring(j,k+1)],Array(4).fill(light),i*.053,6)
          }
        }
        for(const j of closed?[1,n>>1]:[0,n-1]){
          const [x,y,z]=points[j]
          stage.rod([x,y,z-r-.005],[x,y,z],r*1.375,bronze,'metal',6,r*.933,true)
        }
      }
    }
  }
  word('LATE SHOW',93,451,96,.0265,[1.914,1.386,.716])
  word('TEN CENTS',181,289,44,.0121,[1.759,.86,.34])
  for(const s of [-1,1]){
    for(let j=0;j<=30;j++){
      const [x,y]=point(29+j*454/30,122+s*103)
      stage.rod([x,y,2.329],[x,y,2.346],.045,ink,'metal',6,.041)
      stage.rod([x,y,2.345],[x,y,2.355],.043,bronze,'metal',6,.038)
      const p=k=>[x+.036*cos(k*TAU/7),y+.036*sin(k*TAU/7),2.355]
      for(let k=0;k<7;k++)face([p(k),p(k+1),[x,y,2.389]],
        [0xbf6031,0xffac4e,[1.96,1.433,.879]],j*.132,7)
    }
  }
}
