import * as THREE from 'three'
import { TAU, cos, sin, random } from './draft.js'

// The signwriter's sheet. The four lit rooms are painted as seen through
// the silk blinds, with the staff moving in the clear space in front.
const W=1024
function panel(x,y,w,h,flip=false){
  const a=(x+2)/W,b=1-(y+h-2)/W,c=(x+w-2)/W,d=1-(y+2)/W
  return flip?[[c,b],[a,b],[a,d],[c,d]]:[[a,b],[c,b],[c,d],[a,d]]
}
export const room=(i,flip)=>panel(512+(i%2)*256,i>=2?512:0,256,512,flip)
export const plaque=panel(0,512,512,116)
export const vault=panel(0,628,512,396)
export const dial=(x,y)=>[(256+253*x)/W,1-(256-253*y)/W]

export function heronGlass(ink){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return ink(0xffffff,{vertexColors:true})
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=W
  const c=canvas.getContext('2d'),rand=random(387)
  const lead='#181321',wine='#792537',dark='#251826',cream='#ffe5a1'
  const gilt='#efa358',jade='#227982',blue='#11344c',ruby='#d2483e'
  const rect=(col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  const line=(col,w,x,y,...points)=>{
    c.beginPath();c.moveTo(x,y)
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  const oval=(col,x,y,w,h=w)=>{
    c.beginPath();c.ellipse(x,y,w,h,0,0,TAU)
    c.fillStyle=col;c.fill()
  }
  const path=(s,col,edge=lead,size=0)=>{
    const p=new Path2D(s)
    c.fillStyle=col;c.fill(p)
    if(size){c.lineWidth=size;c.strokeStyle=edge;c.stroke(p)}
  }
  const type=(s,x,y,w,h,col,face='Georgia')=>{
    c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
    c.font='bold '+h+'px '+face
    c.fillText(s,x,y,w)
  }
  const grad=(x,y,u,v,...colors)=>{
    const g=c.createLinearGradient(x,y,u,v)
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
    return g
  }
  const at=(x,y,a,fn,s=1)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,1);fn();c.restore()
  }
  const gem=(x,y,r,col)=>at(x,y,0,()=>{
    c.scale(r,r)
    path('M0 -1 L.2 -.19 1 0 .2 .19 0 1 -.2 .19 -1 0 -.2 -.19 Z',col)
  })
  const feather='M0 0 Q-11 -25 -17 -55 L0 -105 17 -55 Q11 -25 0 0Z'
  at(256,256,0,()=>{
    rect(lead,-256,-256,512,512)
    for(const [r,col] of [[254,gilt],[250,lead],[244,jade],[233,blue],[228,cream],[219,lead],[214,'#ffce76'],[140,lead],[135,gilt],[129,wine],[122,lead],[110,blue]])oval(col,0,0,r)
    for(let i=0;i<60;i++)at(0,0,i*TAU/60,()=>{
      const thick=i%5===0
      rect(thick?cream:lead,thick?-3:-1.6,-244,thick?6:3.2,thick?16:10)
      rect(thick?wine:dark,thick?-4:-1.6,-214,thick?8:3.2,thick?18:9)
      if(thick){
        type(['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-169,76,48,lead)
        gem(0,-129,13,cream)
      }
    })
    for(let i=0;i<16;i++)at(0,0,i*TAU/16,()=>{
      path(feather,i%4===0?cream:i%2===0?gilt:jade,lead,5)
      line(wine,2,0,0,0,-84)
    })
    oval(lead,0,0,34);oval(cream,0,0,29);oval(ruby,0,0,19)
  })
  at(0,512,0,()=>{
    rect(blue,0,0,512,116)
    rect(grad(0,0,0,116,'#06162a','#205061','#081831'),4,4,504,108)
    for(const s of [-1,1]){
      rect(gilt,8,58+s*43,496,3)
      rect(cream,8,58+s*48,496,1.5)
      gem(256+s*219,58,25,cream)
      gem(256+s*219,58,11,ruby)
    }
    type('H E R O N',256,61,352,80,cream)
  })
  // A sidereal compass in the middle of the soffit.
  at(256,826,0,()=>{
    rect(blue,-256,-198,512,396)
    c.scale(1.21,1)
    for(const [r,col] of [[196,lead],[183,jade],[172,lead],[167,gilt],[159,dark],[147,wine],[139,lead],[124,jade],[91,blue],[48,gilt],[43,ruby]])oval(col,0,0,r)
    for(let i=0;i<24;i++)at(0,0,i*TAU/24,()=>{
      gem(0,-176,11,cream)
      path('M0 0 L-14 -94 0 -142 14 -94Z',i%3?i%2?jade:blue:gilt,lead,4)
      if(i%3===0)gem(0,-121,17,cream)
    })
    gem(0,0,75,cream)
  })

  function guest(x,y,s,style,lean){
    at(x,y,lean,()=>{
      const col=style===2?dark:lead
      path('M-51 145 Q-44 97 -40 58 Q-38 34 -18 28 L-11 24 -9 11 Q-26 -10 -20 -24 Q-14 -40 8 -33 Q23 -31 22 -13 L28 -4 22 -2 23 3 20 5 22 10 Q21 18 10 17 L12 26 Q31 34 30 53 L37 79 70 96 65 112 23 104 20 141Z',col)
      path('M-15 26 L14 25 21 64 14 51 9 52Z',style===1?'#743033':'#9e5141')
      if(style===0){
        oval(col,-4,-28,44,7)
        path('M-27 -29 Q-24 -51 -18 -53 L10 -51 Q22 -54 22 -28Z',col)
        rect(wine,-25,-35,45,3)
      }else if(style===1){
        oval(col,-12,-21,19,18);oval(col,-22,-5,14,13)
        oval(gilt,-7,5,2.3,5)
        path('M-17 -27 Q-8 -63 9 -65 Q5 -52 -17 -27Z',col)
        for(let j=0;j<5;j++)oval(gilt,-5+4*j,35+2*j,1.8)
      }else{
        path('M-15 -22 L-23 -41 Q6 -46 22 -35 L23 -25Z',col)
        line(col,4,-1,-10,23,-10)
      }
      if(style===1){
        line(col,12,24,62,60,69,49,28)
        oval(col,48,25,7)
        line(col,3,48,27,48,9)
        path('M38 -3 L58 -3 Q58 10 48 11 Q38 10 38 -3Z',wine,col,3)
      }
    },s)
  }
  function casement(i){
    c.save();c.beginPath();c.rect(0,0,256,512);c.clip()
    rect(grad(0,92,0,512,wine,i%2?'#c9573b':'#e17a46','#ffc76b','#ef9854','#782c34'),0,0,256,512)
    for(let k=0;k<3;k++){
      const x=32+k*96
      rect('#8136334d',x,93,12,408)
      rect('#e4754833',x+14,93,4,408)
    }
    for(let j=0;j<512;j+=4)rect('rgba(54,15,16,.093)',0,j,256,1)
    // Pendant lanterns behind the fluted silk.
    const ly=i===1?236:i===2?205:218
    const g=c.createRadialGradient(128,ly,5,128,ly,114)
    g.addColorStop(0,'#fff3ad');g.addColorStop(1,'#ffaf6200')
    rect(g,0,100,256,270)
    rect(grad(0,0,256,0,'#622034be','#78273528','#c94a3900','#78273528','#622034c5'),0,90,256,422)
    at(128,ly,0,()=>{
      line(dark,4,0,-108,0,-18)
      path('M-23 -16 L0 -30 23 -16 34 -2 23 15 0 25 -23 15 -34 -2Z',cream,wine,3)
      oval('#fff5c6',0,0,18,21)
      line('#c47d4c',1.5,-16,-15,-21,0,-16,15)
      line('#c47d4c',1.5,16,-15,21,0,16,15)
      rect(wine,-27,-18,54,4);rect(wine,-23,16,46,4)
      gem(0,29,8,cream)
    })
    // Velvet swags, tied at the jambs.
    for(const s of [-1,1])at(128,0,0,()=>{
      path('M0 113 Q92 151 104 298 L89 512 128 512 128 100Z',grad(66,0,128,0,'#421427',ruby,'#751f32','#301530'))
      path('M0 132 Q71 177 104 288 Q97 188 68 134Z',wine)
      line(gilt,3,103,293,127,296)
    },s)
    if(i!==3){
      guest(58,350,1,i%3,i===1?-.05:-.147)
      if(i!==2)guest(200,342,-1,(i+1)%3,.084)
    }
    if(i===3){
      guest(212,344,-1,2,.039)
      line(dark,10,8,492,40,389,28,365,6,348)
    }
    rect(dark,12,431,232,90)
    rect('#743032',17,430,222,14)
    rect(gilt,17,430,222,3)
    at(128,429,0,()=>{
      line(lead,5,0,0,0,-50)
      line(lead,5,-10,0,10,0)
      path('M-17 -44 L-10 -63 10 -63 17 -44Z',cream,wine,2)
      for(const s of [-1,1]){
        line(lead,2,s*31,0,s*31,-14)
        path('M'+(31*s-7)+' -25 h14 q-1 13 -7 13 q-7 0 -7 -13Z',wine)
      }
    })
    // Leaded fanlight. Two rings of vitreous enamel crossed by gold rayons.
    at(128,138,0,()=>{
      rect(blue,-128,-138,256,140)
      for(let j=0;j<12;j++){
        const a=Math.PI*j/12,b=Math.PI*(j+1)/12
        for(const [r,R,col] of [[72,127,[blue,jade,'#4db3a5',jade][(j+i)%4]],[41,72,j%2?ruby:wine],[0,41,j%2?cream:gilt]]){
          c.beginPath();c.moveTo(r*cos(a),-r*sin(a))
          c.lineTo(R*cos(a),-R*sin(a));c.arc(0,0,R,-a,-b,true)
          c.lineTo(r*cos(b),-r*sin(b));if(r)c.arc(0,0,r,-b,-a)
          c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=lead;c.lineWidth=3.2;c.stroke()
          if(r===72&&j%2===0)gem(93*cos((a+b)*.5),-93*sin((a+b)*.5),9,cream)
        }
      }
      rect(lead,-128,-1,256,8);rect(gilt,-128,0,256,1.5)
    })
    for(const s of [-1,1]){
      rect(lead,128+s*121,0,4,512)
      rect(gilt,128+s*114,0,2,512)
    }
    for(let j=0;j<2800;j++)rect(j%2?'#ffeeb331':'#210f1621',rand()*256,rand()*512,rand()*3,rand()*2.7)
    c.restore()
  }
  for(let i=0;i<4;i++)at(512+256*(i%2),i>=2?512:0,0,()=>casement(i))
  const tex=new THREE.CanvasTexture(canvas)
  tex.name='The Heron • verre églomisé'
  tex.anisotropy=4;tex.colorSpace=THREE.SRGBColorSpace
  return ink(0xffffff,{map:tex,vertexColors:true,emissive:.858,lit:.146,rim:.033})
}
