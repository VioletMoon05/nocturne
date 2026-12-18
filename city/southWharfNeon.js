import { cos, sin, tint } from './draft.js'

// Hand-bent channel lettering. The same path forms a soft reflection in
// the painted well and a glass discharge tube set in front of its enamel.
const strokes={
 A:[[25,107,64,21,103,107],[39,79,89,79]],
 B:[[37,107,37,21,71,21,81,23,89,29,93,39,93,46,89,55,82,60,74,62,49,62],
    [71,62,82,63,90,68,95,75,97,83,96,90,91,99,84,104,75,107,44,107]],
 D:[[33,107,33,21,64,21,79,24,92,36,98,52,98,76,92,92,79,104,64,107,42,107]],
 E:[[94,21,34,21,34,107,94,107],[47,62,84,62]],
 J:[[91,21,91,82,88,92,82,101,74,106,61,108,49,106,39,101,33,92,32,82],[73,21,106,21]],
 K:[[35,21,35,107],[96,21,46,67],[61,58,96,107]],
 L:[[36,21,36,107,96,107]],
 M:[[24,107,24,22,64,76,104,22,104,107]],
 N:[[31,107,31,21,97,107,97,21]],
 O:[Array.from({length:21},(_,j)=>[64+34*cos(j*.314159),64+43.5*sin(j*.314159)]).flat()],
 R:[[34,107,34,21,72,21,84,24,92,31,96,42,96,48,92,58,84,65,72,68,45,68],[64,68,96,107]],
 S:[[93,32,87,26,78,22,66,20,55,21,44,24,36,30,32,39,33,47,40,55,51,60,80,68,91,75,96,83,96,91,91,99,82,105,69,108,56,107,43,104,33,98,29,92]],
 T:[[23,21,105,21],[64,29,64,107]],
 Y:[[26,21,64,68,102,21],[64,68,64,107]],
 Z:[[29,21,99,21,29,107,99,107],[46,64,82,64]],
 H:[[31,21,31,107],[97,21,97,107],[34,64,94,64]]
}
const glyphs=Object.keys(strokes)
export const sheetHeight=2624

export function gaslight(g){
  g.save()
  g.lineCap='round';g.lineJoin='round'
  for(const [j,key] of glyphs.entries()){
    g.save();g.translate(j*128,0)
    g.beginPath();g.rect(0,0,128,128);g.clip()
    g.fillStyle='#232323';g.fillRect(0,0,128,128)
    for(const stroke of strokes[key]){
      g.beginPath()
      for(let i=0;i<stroke.length;i+=2){
        if(!i)g.moveTo(stroke[0],stroke[1])
        else g.lineTo(stroke[i],stroke[i+1])
      }
      for(const [w,ink] of [[43,'#323232'],[34,'#494949'],[25,'#636363'],[18,'#8a8a8a'],[12,'#b7b7b7'],[7,'#ededed']]){
        g.strokeStyle=ink;g.lineWidth=w;g.stroke()
      }
    }
    g.restore()
  }
  g.restore()
}

const bronze=0x965337,copper=0xc87a48,gold=0xffbe68,ink=0x181934
const sides=[-1,1]
function letter(d,key,y,w,h,color,core){
  const i=glyphs.indexOf(key)
  const u=(i*128+1)/2048,v=((i+1)*128-1)/2048,a=1921/sheetHeight,b=2047/sheetHeight
  d.panel(0,y-h*.5,.241,w,h,tint(color,1.623),'gas',[[u,a],[v,a],[v,b],[u,b]])
  const width=Math.min(w,h)*.0169
  for(const path of strokes[key]){
    const p=i=>[(path[i]-64)/128*w,y+(64-path[i+1])/128*h,.297]
    for(let j=0;j<path.length-2;j+=2){
      const P=p(j),Q=p(j+2)
      d.rod(P,Q,width,core,'bulb',6)
      if(j===0||(j===path.length-4&&key!=='O')){
        const [x,u,z]=j===0?P:Q
        d.rod([x,u,.245],[x,u,z],width*1.08,copper,'bronze',5)
      }
    }
  }
}

export function neonBlade(d,text,base,pitch,color,core,offset=0){
  const n=text.length,height=pitch*n,w=1.205*pitch
  const top=base+height
  const body=text==='BLOOMS'?0x123e45:0x541f2a
  d.block(0,base-.093,0,w+.606,height+.21,.394,body,'plate',.084)
  d.block(0,base,.174,w+.167,height,.089,ink,'plate')
  for(let i=0;i<n;i++)letter(d,text[i],top-(i+.5)*pitch,w,pitch,color,core)
  for(const s of sides){
    const x=s*(w*.5+.148)
    d.bar(x,base+height*.5,.08,.178,height+.219,.311,bronze,'bronze')
    d.bar(x,base+height*.5,.241,.074,height+.061,.066,gold,'bronze')
    d.bar(x+s*.098,base+height*.5,.183,.039,height+.611,.089,color,'wake')
    const count=n*3
    for(let j=0;j<count;j++){
      const u=base+(j+.5)*height/count
      d.boss(x-.14*s,u,.232,.044,bronze,'bronze',6,.042)
      d.boss(x-.14*s,u,.278,.031,tint(gold,1.093),'flame',6,.031)
    }
    for(let i=0;i<3;i++){
      const u=x+(.264+.087*i)*s
      const h=height*.132
      d.bar(u,base+height*.5+offset,.019,.078,h*(3.132-.736*i),.192,i%2?gold:copper,'bronze')
    }
  }
  for(const s of sides){
    const y=s<0?base:top
    for(let j=0;j<3;j++){
      d.bar(0,y+s*(.082+j*.091),.058,w+.578-j*.376,.104,.446-j*.034,j===1?gold:bronze,'bronze')
      d.bar(0,y+s*(.087+j*.091),.291-j*.017,w+.495-j*.376,.027,.047,j===1?core:gold,j===1?'bulb':'bronze')
    }
    const end=y+s*.319
    for(const sign of sides){
      d.face([[0,end,.179],[sign*w*.384,end,.179],[0,end+s*.371,.179]],sign<0?gold:bronze,'bronze')
      d.rod([0,end+s*.386,.19],[sign*w*.402,end,.19],.027,color,'wake',5)
    }
    d.boss(0,end+s*.125,.221,.081,ink,'plate',8)
    d.boss(0,end+s*.125,.258,.047,gold,'bulb',6)
  }
  // Backing rails tie each channel to both returns of its corner.
  for(const y of [base+.717,top-.717]){
    d.bar(0,y,-.29,w+.637,.137,.224,bronze,'plate')
    for(const k of sides){
      d.bar(k*.626,y,-1.039,.146,.269,1.706,ink,'plate')
      d.rod([k*.671,y,-.379],[k*.631,y+1.127,-1.834],.058,copper,'bronze',6)
    }
  }
}
