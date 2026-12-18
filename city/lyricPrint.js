import { crop,print,tools } from './argentPrint.js'
import { sin, cos, TAU, random } from './draft.js'

const frame='#0b1524',dark='#210e1c',ruby='#7b2034',ocean='#145862',copper='#c07742',gold='#fac786',ivory='#fff3bf'
export const lyricType=id=>crop(...[
 [0,0,1536,288],[1536,0,512,2048],[0,288,1536,224],
 [0,512,512,1024],[512,512,512,1024],[1024,512,512,1024],
 [0,1536,1536,256],[0,1792,1536,256]
][id])

// The type is painted onto glass, then framed by the three-dimensional
// surrounds. The lettering, cabinet, tuning dial and covers share one atlas.
export function lyricPrint(){
  return print(2048,2048,g=>{
    const {pen,ring,fade,poly,rect,label}=tools(g),rnd=random(518)
    rect(frame,0,0,2048,2048)
    rect(fade(0,288,'#1d2536','#152832','#0b151b'),0,0,1536,288)
    for(const y of [14,23,265,274])pen(y%2?gold:copper,3,0,y,1535,y)
    for(const [col,n]of [[copper,7],[dark,4],[ivory,0]])label(col,165,768,155+n,'WAVELENGTH',1386,25,'Georgia',600)
    for(const x of [42,1494])poly(gold,x,77,x+23,143,x,209,x-23,143)
    for(const [i,msg]of ['THE NIGHTINGALE','RECITAL  AT  EIGHT','LYRIC   •   ELECTRIC'].entries()){
      const y=[288,1536,1792][i],h=i?256:224
      rect(i===1?dark:frame,0,y,1536,h)
      for(const t of [-1,1]){
        const x=768+t*678,cy=y+h/2
        for(let j=-1;j<2;j++)poly(j===0?gold:copper,x+j*34,cy-44,x+j*34+13,cy,x+j*34,cy+44,x+j*34-13,cy)
      }
      label(i?ivory:gold,113,768,y+h*.53,msg,1184,23,'Arial',600)
    }
    const neon=(txt,x,y,h,w)=>{
      g.save()
      g.font='500 '+h+'px Arial'
      g.textAlign='center';g.textBaseline='middle'
      for(const [ink,l,blur]of [['#a11d33',42,51],['#fa4461',21,31],['#ff9a76',12,18],['#fff3c7',4,0]]){
        g.shadowColor=ink;g.shadowBlur=blur
        g.strokeStyle=ink;g.lineJoin='round';g.lineWidth=l;g.strokeText(txt,x,y,w)
      }
      g.restore()
    }
    rect(fade(0,2048,frame,ruby,dark),1536,0,512,2048)
    for(const x of [1558,2026]){
      pen(copper,11,x,28,x,2020)
      for(let k=0;k<31;k++)ring(k%2?gold:ivory,x,51+65*k,8)
    }
    for(let i=0;i<5;i++)neon('LYRIC'[i],1792,364+338*i,310,319)
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const y=s<0?68:1980
      pen(gold,9,1624,y-91*s-39*i*s,1792,y-39*i*s,1960,y-91*s-39*i*s)
    }
    for(let i=0;i<3;i++){
      g.save();g.translate(i*512,512)
      g.beginPath();g.rect(0,0,512,1024);g.clip()
      rect(fade(0,1024,i===0?ocean:ruby,frame),0,0,512,1024)
      const x=i===1?261:168,y=i===1?485:617
      for(let j=0;j<52;j++){
        const a=j*TAU/52,b=a+.035
        poly(i===0?'#98693f':'#a63d34',x,y,x+634*cos(a),y+634*sin(a),x+634*cos(b),y+634*sin(b))
      }
      for(const [r,c,w]of [[213,copper,0],[202,ivory,6],[190,frame,0],[149,ruby,0],[145,gold,9]])ring(c,x,y,r,w)
      if(i===1){
        for(let j=0;j<14;j++)ring(frame,x,y,112-j*4,2)
        ring(ivory,x,y,53);ring(frame,x,y,11)
        poly(frame,449,222,460,233,418,476,389,505,371,487,390,464)
      }else{
        // The bird echoes the figure moving above the doors.
        poly(dark,70,767,150,611,189,535,232,477,288,467,316,489,399,470,310,521,262,617,202,641)
        for(let j=0;j<10;j++){
          const a=.753+j*.098,u=221-331*cos(a),v=567-331*sin(a)
          poly(i?ocean:frame,185,584,u-17,v+11,u,v,u+17,v-9)
          pen(gold,2,185,582,u,v)
        }
        ring(ivory,289,487,6)
        for(let j=0;j<5;j++)poly(ocean,182,595,210-j*51,851-j*13,152-j*48,844-j*14)
      }
      for(const q of [12,23]){
        g.strokeStyle=q===12?gold:frame;g.lineWidth=4;g.strokeRect(q,q,512-2*q,1024-2*q)
      }
      rect(frame,27,28,458,193)
      label(gold,33,256,79,i===1?'A  NEW  SOUND':'THE VOICE OF',411,3)
      label(ivory,80,256,153,i===1?'LYRIC':'SPRING',421,7,'Georgia',600)
      rect(dark,29,867,454,121)
      label(ivory,44,256,915,i===1?'AT 78 R.P.M.':'NIGHTINGALE',412,5)
      label(gold,25,256,959,'W A V E L E N G T H',424,4)
      g.restore()
    }
    for(let j=0;j<189000;j++)rect(j%2?'#f2deaa30':'#13061131',rnd()*2048,rnd()*2048,.9+rnd(),1.41)
  })
}
