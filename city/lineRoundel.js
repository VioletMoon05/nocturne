import { CanvasTexture, SRGBColorSpace } from 'three'
import { TAU, cos, sin } from './draft.js'

// Fired porcelain signs are printed in one pass. Paint, numbers, rim
// highlights and the small transit insignia occupy a *single* surface,
// so thin gilt edges resolve at the same depth as their ground.
function roundelAtlas(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=1024;c.height=512
  const g=c.getContext('2d',{alpha:false})
  const circle=(x,y,r,color)=>{
    g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill()
  }
  const shade=(inks)=>{
    const f=g.createLinearGradient(0,-247,0,247)
    for(const [t,color]of inks)f.addColorStop(t,color)
    return f
  }
  const stroke=(path,col,weight)=>{
    g.beginPath()
    for(const p of path)g.lineTo(...p)
    g.strokeStyle=col;g.lineWidth=weight;g.stroke()
  }
  const honey='#ffdb92',milk='#ffedb7',bronze='#af7747',umber='#3f2923'
  const gold=shade([[0,'#fff0b9'],[.24,honey],[.41,'#ca864f'],[.47,milk],[.71,'#ebaa67'],[1,'#ffc776']])
  for(const sign of [-1,1]){
    g.save()
    g.translate(sign===-1?256:768,256)
    const enamel=sign===-1?'#601c2b':'#17424a'
    const dark=sign===-1?'#270e1c':'#0d1d2d'
    const mid=sign===-1?'#99403e':'#306a70'
    g.fillStyle=dark
    g.fillRect(-256,-256,512,512)
    circle(0,0,254,gold)
    circle(0,0,242,bronze)
    circle(0,0,239,umber)
    circle(0,0,235,honey)
    circle(0,0,232,shade([[0,dark],[.41,enamel],[.83,mid],[1,dark]]))
    circle(0,0,223,bronze)
    circle(0,0,221,shade([[0,mid],[.46,enamel],[.83,dark],[1,enamel]]))
    // Translucent glaze pools at the fluted shoulder of the disc.
    for(let i=0;i<24;i++){
      const a=TAU*i/24,x=227*cos(a),y=227*sin(a)
      circle(x,y,3,i%3===0?milk:bronze)
    }
    for(const s of [-1,1]){
      stroke([[16*s,-92],[141*s,-92],[171*s,-83]],bronze,3)
      stroke([[18*s,112],[142*s,112],[161*s,103]],bronze,3)
      for(let j=0;j<3;j++){
        stroke([[(44+9*j)*s,141+12*j],[(129-j*18)*s,141+12*j]],j===0?milk:bronze,8-j)
        stroke([[(124+j*7)*s,-124-j*10],[(169-j*12)*s,-124-j*10]],bronze,6-j)
      }
    }
    // A four-point star sits between the wings of the railway.
    for(let j=0;j<8;j++){
      const a=j*TAU/8,b=(j+1)*TAU/8
      const p=t=>[(t%2===0?32:11)*cos(t*TAU/8),151+(t%2===0?37:12)*sin(t*TAU/8)]
      g.beginPath();g.moveTo(0,151);g.lineTo(...p(j));g.lineTo(...p(j+1));g.closePath()
      g.fillStyle=sin(a+b)>.001?milk:bronze;g.fill()
    }
    g.textBaseline='alphabetic'
    g.font='700 61px "Trebuchet MS", Arial, sans-serif'
    g.textAlign='center'
    for(const [j,ch]of [...'TRAM'].entries()){
      const x=(j-1.5)*56
      g.fillStyle=dark;g.fillText(ch,x,-119)
      g.fillStyle=milk;g.fillText(ch,x,-123)
    }
    // Open numerals stay legible in a small reflected image.
    g.font='700 239px "Trebuchet MS", Arial, sans-serif'
    for(const [y,color]of [[96,dark],[92,bronze],[87,milk]]){
      g.fillStyle=color
      for(const s of [-1,1])g.fillText(s<0?'2':'4',s*76,y,137)
    }
    g.restore()
  }
  const map=new CanvasTexture(c)
  map.name='Line 24 • vitreous enamel'
  map.colorSpace=SRGBColorSpace
  map.anisotropy=6
  return map
}
export function roundelInk(ctx){
  ctx.materials.lineRoundel=ctx.ink(0xffffff,{map:roundelAtlas(),vertexColors:true,lit:.18,rim:.061,emissive:.754})
}
export function roundel(d,s){
  const n=40,paint=[],uv=[]
  for(let j=0;j<n;j++){
    const u=cos(TAU*j/n),v=sin(TAU*j/n)
    paint.push([.407*u,3.048+.407*v,.092])
    uv.push([s<0?.25+.248*u:.75+.248*u,.5+.496*v])
  }
  d.face(paint,0xffffff,'lineRoundel',uv)
  for(let j=0;j<n;j++){
    const a=paint[j],b=paint[(j+1)%n]
    const shoulder=([x,y])=>[x*1.038,3.048+(y-3.048)*1.038,.084]
    d.face([shoulder(a),shoulder(b),b,a],j%5?0xa47742:0xc69458,'metal')
  }
}
