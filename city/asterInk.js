import * as THREE from 'three'
import { random, sin, cos, TAU } from './draft.js'

// One sheet for the two entrances, their little direction plates and the
// reverse-painted windows. All other lettering uses the city's house inks.
const WIDTH=1024,HEIGHT=1280
const atlas={
  aster:[0,0,1024,123],lantern:[0,124,1024,123],
  garden:[0,248,512,512],night:[512,248,512,512],
  shade:[0,760,256,264],alcove:[256,760,256,264],
  balcony:[512,760,512,88],bill:[512,848,512,88],stage:[512,936,512,88],
  swift:[0,1024,256,256],balloon:[256,1024,256,256],promenade:[512,1024,512,256]
}
export function plate(d,id,x,y,z,w,h,ink=0xffffff,reverse=false){
  const [u,v,r,t]=atlas[id],b=1-(v+t-2)/HEIGHT,k=1-(v+2)/HEIGHT
  const a=(u+(reverse?r-2:2))/WIDTH,c=(u+(reverse?2:r-2))/WIDTH
  d.panel(x,y,z,w,h,ink,'varnish',[[a,b],[c,b],[c,k],[a,k]])
}

function sheet(){
  if(typeof document==='undefined'||typeof Path2D==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=WIDTH;canvas.height=HEIGHT
  const g=canvas.getContext('2d'),rand=random(1089)
  const bronze='#c98651',ink='#0f1427',jade='#164242',water='#3fa6a0',pale='#ffedd4'
  const honey='#ffc076',rose='#cb4951',gold='#e9995d'
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const oval=(x,y,w,h,c,a=0)=>{
    g.beginPath();g.fillStyle=c;g.ellipse(x,y,w,h,a,0,TAU);g.fill()
  }
  const path=(p,c,w=0)=>{
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(p))}
    else {g.fillStyle=c;g.fill(new Path2D(p))}
  }
  const fade=(x,y,u,v,...tones)=>{
    const s=g.createLinearGradient(x,y,u,v)
    tones.forEach((t,j)=>s.addColorStop(j/(tones.length-1),t))
    return s
  }
  const type=(word,x,y,w,size,c,font='Georgia',spacing=.12)=>{
    g.save()
    g.font='500 '+size+'px '+font+', serif';g.textAlign='center'
    g.letterSpacing=size*spacing+'px'
    g.translate(x,y)
    g.scale(w/g.measureText(word).width,1)
    g.fillStyle=c;g.fillText(word,0,0)
    g.restore()
  }
  function print(id,draw){
    g.save()
    const [x,y,w,h]=atlas[id]
    g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    draw(w,h)
    g.restore()
  }
  function burst(x,y,r){
    g.save();g.translate(x,y);g.scale(r,r)
    path('M0 -1L.126 -.195L.62 0L.126 .195L0 1L-.126 .195L-.62 0L-.126 -.195Z',pale)
    g.restore()
  }
  print('aster',(w,h)=>{
    rect(0,0,w,h,fade(0,0,0,h,'#162128','#19414a','#141d31'))
    for(let i=0;i<24;i++){
      const x=512+(i-11.5)*38
      path('M512 161 L'+x+' 0','#f6c07517',9)
    }
    for(const y of [8,14,109,115])rect(0,y,w,2,bronze)
    type('ASTER',292,91,352,84,pale)
    type('COURT',730,91,374,84,pale)
    burst(502,61,46)
    for(const x of [61,963])for(let k=-1;k<=1;k++){
      const r=32-10*Math.abs(k)
      rect(x-r,59+11*k,2*r,3,honey)
    }
  })
  print('lantern',(w,h)=>{
    rect(0,0,w,h,fade(0,0,0,h,'#27132a','#662333','#301929'))
    type('LANTERN  PASSAGE',512,91,887,78,pale,'Trebuchet MS',.11)
    for(let j=0;j<58;j++)for(const y of [12,111])oval(28+j*17,y,2.5,2.5,honey)
    for(const x of [39,985])burst(x,61,31)
  })
  // A garden in copper foil. A different tone on the turned-back lip of
  // each bloom makes the silhouette legible alongside the real stems.
  print('garden',()=>{
    rect(0,0,512,512,fade(0,0,0,512,ink,jade,'#0d1a28'))
    for(let j=0;j<16;j++){
      g.save()
      g.translate(256,488)
      g.rotate((j-7.5)*.117)
      const r=398+rand()*193
      path('M0 0Q-64 -211 0 -'+r+' Q36 -271 0 0',j%3?'#417667':'#196564')
      path('M0 0Q-22 -290 0 -'+r,bronze,1.7)
      g.restore()
    }
    for(const [x,y,r] of [[111,184,66],[251,119,92],[421,206,61],[303,292,87],[95,357,49],[414,399,51]]){
      path('M256 525 Q'+(x+31)+' 352 '+x+' '+y,gold,4)
      g.save();g.translate(x,y);g.scale(r,r)
      for(let j=0;j<18;j++){
        g.rotate(TAU/18)
        path('M0 0Q-.314 -.36 0 -1Q.278 -.41 0 0',j%2?rose:'#a12f4b')
        path('M0 0Q-.311 -.36 0 -1',honey,.019)
      }
      oval(0,0,.298,.298,gold)
      for(let j=0;j<21;j++){
        const a=j*2.41,b=Math.sqrt(j)*.055
        oval(b*cos(a),b*sin(a),.033,.033,j%2?pale:ink)
      }
      g.restore()
    }
    for(const n of [9,18]){g.strokeStyle=bronze;g.lineWidth=n===9?3:1.6;g.strokeRect(n,n,512-2*n,512-2*n)}
  })
  print('night',()=>{
    rect(0,0,512,512,fade(0,0,0,512,'#151b38','#644058','#e48059'))
    oval(342,162,98,98,honey)
    oval(373,134,101,101,'#483452')
    for(let j=0;j<58;j++)burst(rand()*512,rand()*236,1.4+rand()*7)
    for(let t=0;t<3;t++)for(let j=0;j<12;j++){
      const x=j*49-19*t,y=204+t*73+rand()*148
      const c=['#452e48','#262240',ink][t]
      rect(x,y,50,512-y,c);rect(x+6,y-21,36,24,c)
      if(j%3===0){rect(x+12,y-40,23,29,c);rect(x+23,y-85,3,65,c)}
      for(let k=0;k<512-y;k+=12)for(let r=1;r<=5;r++)
        if(rand()>.56)rect(x+7*r,y+k,3.1,6,rand()<.7?honey:water)
    }
    path('M0 465Q110 304 191 386Q247 433 313 400Q442 346 512 383',bronze,5)
    path('M0 474Q110 313 191 395Q247 442 313 409Q442 355 512 392',honey,2)
  })
  for(const id of ['shade','alcove'])print(id,(w,h)=>{
    const cream=fade(0,0,0,h,'#382039','#d78e5e','#e9ac74','#744243',ink)
    rect(0,0,w,h,cream)
    for(let i=0;i<42;i++){
      const x=i*6+1
      rect(x,0,4,h,fade(x,0,x+4,0,'#41303570','#e2967408'))
    }
    if(id==='alcove'){
      for(let k=0;k<3;k++){
        let x=4
        while(x<253){
          const c=['#6b3a2e','#302139','#694246','#21424c','#392128'][Math.floor(rand()*5)]
          const y=118+k*48,t=17+rand()*26,m=4+rand()*7
          rect(x,y-t,m,t,c);rect(x+1,y-t+6,m-2,1.5,gold)
          rect(x+1,y-7,m-2,1,bronze)
          x+=m+.68
        }
        rect(0,118+k*48,w,6,ink)
      }
    }else{
      for(let i=0;i<17;i++){
        const x=rand()*w
        oval(x,201-rand()*29,8,11+rand()*26,i%2?jade:'#643645',rand()*2-.9)
      }
      rect(0,191,w,8,ink)
    }
    for(const x of [33,122,227]){
      const y=x===122?62:44
      rect(x,0,2,y,ink);oval(x,y,21,9,ink)
      oval(x,y+6,14,5,pale);oval(x,y+8,28,14,'#ffdea928')
    }
  })
  for(const [id,text] of [['balcony','UPPER  GALLERY'],['bill','THE  LITTLE  CITY'],['stage','SKY  PARADE']])print(id,(w,h)=>{
    rect(0,0,w,h,ink)
    for(const y of [6,80])rect(0,y,w,2,bronze)
    type(text,w*.5,61,426,46,pale,'Georgia',.084)
    for(const x of [20,492])burst(x,44,17)
  })
  print('swift',()=>{
    rect(0,0,256,256,fade(0,0,0,256,'#132539','#1e6662','#ea9553'))
    oval(149,93,67,67,fade(0,51,0,142,honey,rose))
    for(let j=0;j<9;j++)rect(28+j*13,118+j*6,161-j*5,1.6,'#fbe3b4a6')
    for(const [x,y,t,a] of [[48,188,.48,-.13],[101,108,1,-.31],[76,61,.28,-.67]]){
      g.save()
      g.translate(x,y);g.rotate(a);g.scale(t,t)
      path('M-89 25L-37 3Q-34 -43 -77 -91Q-15 -64 9 -9Q31 -21 58 -9L84 -8L52 0Q29 19 3 13Q-1 52 -42 83Q-22 43 -31 12L-80 39L-56 17Z',ink)
      path('M-66 -81Q-8 -43 11 4L51 -5Q37 15 -14 9Q-21 -33 -66 -81',pale)
      path('M-25 9Q-14 40 -35 74Q-3 48 0 11Z',bronze)
      oval(40,-10,2.1,2.1,pale)
      g.restore()
    }
    for(let j=0;j<14;j++){
      g.save();g.translate(159,293);g.rotate((j-5)*.207)
      path('M0 0Q-32 -83 0 -127Q24 -46 0 0',j%2?jade:ink)
      path('M0 0L0 -121',bronze,1)
      g.restore()
    }
    for(const [x,y] of [[35,134],[204,45],[151,138],[185,68]])burst(x,y,7)
  })
  print('balloon',()=>{
    rect(0,0,256,256,fade(0,0,0,256,ink,'#2d4862','#ab5c54'))
    for(let i=0;i<51;i++)burst(rand()*256,rand()*248,1+rand()*4)
    for(let i=0;i<3;i++){
      const x=[56,174,98][i],y=[68,118,164][i],r=[.58,.86,.399][i]
      g.save();g.translate(x,y);g.scale(r,r)
      for(let j=0;j<7;j++){
        const u=(7-j)*11
        path('M0 -76 C'+(-u)+' -76 '+(-u)+' 10 -7 65L7 65C'+u+' 10 '+u+' -76 0 -76',j%2?honey:i===1?rose:water)
      }
      rect(-7,58,14,11,ink);rect(-7,77,14,11,bronze)
      for(const s of [-1,1])rect(s*6,66,1,13,gold)
      g.restore()
    }
    path('M0 222L32 212L37 170L40 210L72 248L201 214L231 174L256 167L256 256L0 256Z',ink)
    for(let j=0;j<47;j++)rect(rand()*256,228+rand()*21,1.5,3,honey)
  })
  print('promenade',()=>{
    rect(0,0,512,256,fade(0,0,0,256,'#143145',water,honey))
    oval(167,131,87,87,fade(0,53,0,201,pale,'#df6949'))
    for(let j=0;j<22;j++){
      const x=rand()*512,t=rand()*107
      rect(x,t,11+rand()*81,1.27,'#faebc999')
    }
    for(let j=0;j<64;j++){
      const x=j*8,y=126+rand()*65
      rect(x,y,14,206-y,blueInk())
    }
    rect(0,206,512,50,'#154559')
    for(let j=0;j<211;j++)rect(rand()*512,206+rand()*50,3+rand()*22,rand()*2,'#eec69072')
    for(const x of [57,313]){
      path('M'+x+' 202L'+(x+7)+' 48L'+(x+27)+' 48L'+(x+32)+' 202Z',ink)
      rect(x+16,29,2,31,ink)
      for(const k of [0,1])rect(x+11+k*9,58,3,74,bronze)
      rect(x-8,194,51,13,ink)
      rect(x+6,65,23,4,gold)
    }
    path('M-18 116Q33 93 74 51Q205 179 330 51Q420 141 527 77',ink,4)
    path('M-18 116Q33 93 74 51Q205 179 330 51Q420 141 527 77',honey,1.3)
    for(let i=-6;i<23;i++){
      const x=200+i*15,y=115-.0039*(x-200)**2
      if(x<319)rect(x,y,1.67,149-y,ink)
    }
    rect(0,147,512,14,ink)
    for(let j=0;j<49;j++)oval(j*11,151,1.7,1.7,honey)
    for(let j=0;j<4;j++){
      rect(169+27*j,137,26,10,rose)
      for(let i=0;i<5;i++)rect(171+27*j+i*4.6,139,3,4,pale)
    }
    function blueInk(){return rand()>.5?'#315062':'#243850'}
  })
  for(let i=0;i<3833;i++)rect(rand()*WIDTH,rand()*HEIGHT,.75+rand(),1.5,i%2?'#1916333d':'#ffeecc2e')
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4
  // The Park arch enters the sightline just as a runner clears the tram
  // rail. Prepare its shared sheet with the other street prints.
  map.userData.streetPrint=true
  map.name='Aster Court • foil and theatre glass'
  return map
}
export function courtInk(ctx){
  return ctx.ink(0xffffff,{map:sheet(),vertexColors:true,emissive:.89})
}
