import * as THREE from 'three'
import { TAU, random } from './draft.js'

// Hand-drawn vitreous enamel & tube glass. Each district has one plate.
// Keep an unprinted bleed between cells for the smaller mip levels.
export function plate(ctx, name, cells, width, height, draw){
  let texture=null
  if(typeof document!=='undefined' && typeof Path2D!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=width
    canvas.height=height
    const g=canvas.getContext('2d')
    const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
    const line=(c,w,...points)=>{
      g.strokeStyle=c;g.lineWidth=w
      g.beginPath()
      for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
      g.stroke()
    }
    const paint=(path,c,w)=>{
      if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(path)}
      else {g.fillStyle=c;g.fill(path)}
    }
    const ellipse=(x,y,a,b,c,w=0,t=0)=>{
      const p=new Path2D()
      p.ellipse(x,y,a,b,t,0,TAU)
      paint(p,c,w)
    }
    const curve=(c,w,path)=>paint(typeof path==='string'?new Path2D(path):path,c,w)
    const halo=(x,y,a,b,c)=>{
      g.save()
      g.translate(x,y);g.scale(a,b)
      const gradient=g.createRadialGradient(0,0,.02,0,0,1)
      gradient.addColorStop(0,c)
      gradient.addColorStop(1,c.slice(0,7)+'00')
      fill(gradient,-1,-1,2,2)
      g.restore()
    }
    const neon=(path,c,core,w=7)=>{
      const p=typeof path==='string'?new Path2D(path):path
      for(const [color,size] of [[c+'25',5.6],[c+'60',2.5],[c,1],[core,.45]])
        paint(p,color,w*size)
    }
    const text=(x,y,word,col,size,span,face='bold @ Georgia',track=0,edge=0)=>{
      g.save()
      g.font=face.replace('@',size+'px')
      g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
      g.translate(x,y)
      const run=Array.from(word),advance=run.map(a=>g.measureText(a).width)
      const length=advance.reduce((a,b)=>a+b,0)+track*(run.length-1)
      g.scale(span/length,1)
      g.fillStyle=g.strokeStyle=col;g.lineWidth=edge
      let left=-length/2
      run.forEach((a,i)=>{
        const p=left+advance[i]/2
        if(edge)g.strokeText(a,p,0)
        else g.fillText(a,p,0)
        left+=advance[i]+track
      })
      g.restore()
    }
    const cell=(key,bg,illustrate)=>{
      const [x,y,w,h]=cells[key]
      g.save()
      g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
      g.lineJoin=g.lineCap='round'
      if(bg)fill(bg,0,0,w,h)
      illustrate(w,h)
      g.restore()
    }
    draw({g,cell,fill,line,curve,ellipse,halo,neon,text})
    // Fine flecks of old paint. Source-atop preserves cut-out silhouettes.
    g.globalCompositeOperation='source-atop'
    const rand=random(748)
    for(let i=0;i<width*height/90;i++){
      fill(i%2?'#ffc78626':'#0a061b31',rand()*width,rand()*height,.4+1.4*rand(),.7+rand()*1.8)
    }
    texture=new THREE.CanvasTexture(canvas)
    texture.name=name
    texture.colorSpace=THREE.SRGBColorSpace
    texture.anisotropy=4
  }
  const uv={}
  for(const [id,[u,v,w,h]] of Object.entries(cells)){
    const l=(u+2)/width,r=(u+w-2)/width,b=1-(v+h-2)/height,t=1-(v+2)/height
    uv[id]=[[l,b],[r,b],[r,t],[l,t]]
  }
  // Fine surface relief under the printed sheets. Leave the heavy diffuse
  // colour in the lithography, catch small reflections on the clear coat.
  const silk=!!cells.silk
  return {work:ctx.ink(0xffffff,{map:texture,vertexColors:true,emissive:.92,alphaTest:.37,
    lit:.195,rim:.087,metal:silk?.02:.119,scan:ctx.materials[silk?'velvet':'metal']?.userData?.veins,
    profile:silk?[6.73,1.16,.62,1.731]:[5.017,.79,.351,1.031]}),uv}
}

export function print(d,id,x,y,z,w,h,color=0xffffff){
  d.panel(x,y,z,w,h,color,'work',d.materials.uv[id])
}
