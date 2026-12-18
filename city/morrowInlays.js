import { random, TAU, cos, sin } from './draft.js'
import { plate } from './quarterEngraving.js'

const cells={
  west:[0,0,320,736],east:[320,0,320,736],lancet:[640,0,384,736],
  sidereal:[0,736,512,128],solar:[512,736,512,128],owl:[0,864,1024,160]
}
const bronze='#a86b3c',ochre='#f5b761',ivory='#ffedc0',glass='#8ee3e8'
const dark='#0d1020',steel='#193047'

function regulatorPlate(draw,left){
  const {g,cell,line,ellipse,curve,halo,fill}=draw
  cell(left?'west':'east',dark,(w,h)=>{
    const pin=left?glass:ochre
    const bright=left?'#39869a':'#b76133'
    const cool=left?'#1a384e':'#502439'
    const x=w*.5
    const axle=153,axis=318
    // Cobalt and amber slip beneath the milled brass. Each ray stops at
    // one of three distances from the arbor, revealing successive rings.
    halo(x,axle,213,301,bright)
    halo(x,h-140,216,341,cool)
    for(const b of [5,12,29,35])line(b<12?pin:bronze,b<12?4:2,b,0,b,h,w-b,h,w-b,0)
    for(let i=0;i<60;i++){
      const a=i*TAU/60,b=(i+.87)*TAU/60
      const r=i%2?124:145,k=i%3?51:33
      const face=new Path2D()
      face.moveTo(x+k*cos(a),axle+k*sin(a))
      face.lineTo(x+r*cos(a),axle+r*sin(a))
      face.lineTo(x+(r-6)*cos(b),axle+(r-6)*sin(b))
      face.lineTo(x+k*cos(b),axle+k*sin(b))
      curve(i%5?i%2?bright:cool:pin+'b2',0,face)
      if(i%5===0)ellipse(x+133*cos(a),axle+133*sin(a),4,4,ivory)
    }
    for(const r of [79,118,124,141,151])ellipse(x,axle,r,r,r>124?bronze:dark,r===151?8:4)
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const u=x+side*(117-14*i),v=227+46*i
        line(dark,9,u,v,u,v+176,x+side*42,371+63*i)
        line(i%2?bright:bronze,3,u,v,u,v+176,x+side*42,371+63*i)
        ellipse(u,v+175,4,4,pin)
      }
      for(const k of [19,26])line(pin+'95',2,x+side*k,289,x+side*k,565)
    }
    for(const r of [36,45,49])ellipse(x,axis,r,r,r===36?ochre:bronze,3)
    fill(dark,32,645,256,49)
    for(let i=-20;i<=20;i++){
      const a=.0154*i,R=i%5===0?345:361
      const p=r=>[x+r*sin(a),axis+r*cos(a)]
      line(i%5===0?ivory:pin,i%5===0?4:2,...p(R),...p(373))
      if(i%5===0)ellipse(...p(383),3,3,ochre)
    }
    for(const r of [341,375,392]){
      g.strokeStyle=bronze;g.lineWidth=3
      g.beginPath();g.arc(x,axis,r,Math.PI*.402,Math.PI*.598);g.stroke()
    }
  })
}

function galleryGlass(draw){
  const {cell,g,fill,line,ellipse,curve,halo}=draw
  const rnd=random(2198)
  cell('lancet',steel,(w,h)=>{
    const source=g.createLinearGradient(0,0,0,736)
    for(const [u,c] of [[0,dark],[.28,'#763526'],[.61,'#cc7b41'],[.74,'#b56532'],[.95,'#2e1a2c'],[1,dark]])source.addColorStop(u,c)
    fill(source,0,0,w,h)
    for(let i=0;i<216;i++){
      const x=rnd()*w
      line(rnd()>.49?'#ffe4ac26':'#12142c27',2+5*rnd(),x,82,x+.35,730)
    }
    const arch='M18 726L18 329Q18 128 192 12Q366 128 366 329L366 726Z'
    curve(dark,38,arch)
    curve(bronze,9,arch)
    for(const s of [-1,1]){
      const p=x=>192+x*s
      const ribbon='M192 67Q'+p(149)+' 202 '+p(149)+' 334L'+p(149)+' 692L192 692'
      curve(dark,13,ribbon)
      for(let j=0;j<3;j++){
        const x=p(36+j*44)
        const y=171+74*j
        line(dark,8,x,693,x,y,192,y-65)
        line(ochre,2,x+3,693,x+3,y,192,y-65)
        line(dark,6,x,637,p(17+j*31),566,192,537)
      }
      line(dark,12,p(152),417,192,393)
    }
    for(const y of [349,669])line(dark,10,35,y,349,y)
    halo(192,294,97,134,'#fce59994')
    ellipse(192,295,46,46,dark)
    ellipse(192,295,39,39,ochre,5)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      line(ivory,i%2?3:6,192,295,192+29*cos(a),295+29*sin(a))
    }
    line(dark,9,192,23,192,249)
    line(dark,9,192,342,192,699)
    for(const y of [491,542,593])ellipse(192,y,10,10,ochre)
  })
}

export function watchPrint(ctx){
  const {work,uv}=plate(ctx,'Morrow • regulator scales and gallery glass',cells,1024,1024,draw=>{
    regulatorPlate(draw,true)
    regulatorPlate(draw,false)
    galleryGlass(draw)
    for(const id of ['sidereal','solar','owl'])draw.cell(id,dark,(w,h)=>{
      const night=id==='owl'
      const title=night?'THE NIGHT WATCH':id.toUpperCase()
      const col=id==='sidereal'?glass:ivory
      draw.halo(w/2,h/2,.51*w,.96*h,id==='sidereal'?'#215665':'#6b3024')
      for(const i of [8,14])draw.line(i===8?ochre:bronze,3,i,i,w-i,i,w-i,h-i,i,h-i,i,i)
      for(const u of [38,w-38]){
        draw.ellipse(u,h/2,13,17,bronze,3)
        draw.line(col,3,u,h/2-23,u,h/2+23)
        draw.line(col,3,u-14,h/2,u+14,h/2)
      }
      const advance=night?819:id==='solar'?288:376
      draw.text(w*.5,h*.528,title,ochre,night?75:59,advance,'@ Georgia',8,2.3)
      draw.text(w*.5,h*.528,title,col,night?75:59,advance,'@ Georgia',8)
    })
  })
  return {regulator:work,regulatorUV:uv}
}
