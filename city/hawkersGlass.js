import * as THREE from 'three'
import { TAU, HALF, sin, cos, random } from './draft.js'

// The same cuts guide the metal leading, the curved enamel and its colour.
// Local units are metres from the pins of the four leaves.
const fore=[
  [0,0],
  [.164,.413,.845,.732,1.341,.731],
  [1.263,.649,1.264,.559,1.272,.538],
  [1.194,.488,1.182,.429,1.181,.391],
  [1.087,.369,1.057,.297,1.064,.267],
  [.973,.264,.917,.185,.92,.15],
  [.815,.155,.761,.08,.756,.049],
  [.675,.07,.553,.001,.547,-.043],
  [.471,.007,.344,-.05,.326,-.101],
  [.211,-.118,.072,-.04,0,0]
]
const hind=[
  [0,0],
  [.166,.093,.582,.122,.876,.156],
  [.903,.038,.897,-.074,.785,-.147],
  [.806,-.312,.711,-.349,.634,-.401],
  [.573,-.563,.38,-.827,.541,-1.032],
  [.354,-.976,.298,-.867,.37,-.605],
  [.237,-.624,.177,-.537,.179,-.442],
  [.074,-.464,.02,-.359,.031,-.287],
  [-.039,-.244,-.003,-.059,0,0]
]
export const panes=[fore,hind]
const veins=[
  [
    [.278,.32,.822,.724,1.341,.731],
    [.259,.23,.885,.629,1.272,.538],
    [.256,.184,.806,.49,1.181,.391],
    [.19,.094,.795,.285,1.064,.267],
    [.299,.098,.607,.101,.92,.15],
    [.264,.026,.622,.033,.756,.049],
    [.18,.014,.396,-.041,.547,-.043],
    [.121,-.032,.218,-.077,.326,-.101]
  ],
  [
    [.215,.094,.582,.103,.876,.156],
    [.249,-.095,.541,-.106,.785,-.147],
    [.137,-.13,.508,-.22,.634,-.401],
    [.093,-.136,.406,-.32,.37,-.605],
    [.115,-.104,.165,-.289,.179,-.442],
    [.042,-.077,.076,-.151,.031,-.287]
  ]
]
export const spots=[[.719,.342,.159],[.444,-.235,.125]]
const pages=[[22,517,674],[70,658,380]]
export function paneUV(id,x,y){
  const [a,b,s]=pages[id]
  return id?[(a-y*s)/1024,1-(b+x*s)/1024]:[(a+x*s)/1024,1-(b-y*s)/1024]
}
export const badge=[[.503,.111],[.986,.111],[.986,.341],[.503,.341]]
export function trace(path,n=8){
  const points=[path[0]]
  for(let j=1;j<path.length;j++){
    const [x,y]=points[points.length-1]
    const [a,b,c,d,u,v]=path[j]
    for(let i=1;i<=n;i++){
      const t=i/n,s=1-t
      points.push([s*s*s*x+3*s*s*t*a+3*s*t*t*c+t*t*t*u,s*s*s*y+3*s*s*t*b+3*s*t*t*d+t*t*t*v])
    }
  }
  return points
}
export function rays(id){return veins[id].map(v=>trace([[0,0],v],12))}

export function stainedGlass() {
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=1024
  const c=canvas.getContext('2d',{alpha:false})
  const rnd=random(79661)
  const gilt='#ebad56',coal='#11152f',turquoise='#5fdcb1'
  const cut=(p,col,width)=>{
    if(width){c.strokeStyle=col;c.lineWidth=width;c.stroke(p)}
    else {c.fillStyle=col;c.fill(p)}
  }
  const round=(x,y,r,col,width)=>{
    const p=new Path2D()
    p.arc(x,y,r,0,TAU)
    cut(p,col,width)
  }
  const kite=(x,y,w,h,col,angle=0)=>{
    c.save();c.translate(x,y);c.rotate(angle)
    c.fillStyle=col
    c.beginPath();c.moveTo(0,h);c.lineTo(-w,0);c.lineTo(0,-h);c.lineTo(w,0);c.fill()
    c.restore()
  }
  const path=strokes=>{
    const line=new Path2D()
    line.moveTo(...strokes[0])
    for(let i=1;i<strokes.length;i++)line.bezierCurveTo(...strokes[i])
    return line
  }
  const fleck=(x,y,w,h,n,min,max)=>{
    for(let i=0;i<n;i++){
      const r=min+(max-min)*rnd()
      round(x+rnd()*w,y+rnd()*h,r,i%3?'#ffd87e36':'#0c092c40')
    }
  }
  c.fillStyle=coal;c.fillRect(0,0,1024,1024)
  for(const id of [0,1]){
    c.save()
    const [a,b,s]=pages[id]
    if(id)c.setTransform(0,s,-s,0,a,b)
    else c.setTransform(s,0,0,-s,a,b)
    const contour=path(panes[id])
    const v=veins[id]
    c.lineJoin='round'
    cut(contour,gilt,.024)
    c.clip(contour)
    c.fillStyle='#1d3752';c.fillRect(-.1,-1.08,1.55,2.01)
    // Fan of coloured glass. Each cell catches the light along a different
    // radius from the hinge. The outside lobes alternate jade and lapis.
    for(let i=0;i<v.length-1;i++){
      const p=path([[0,0],v[i]])
      const q=v[i+1]
      p.lineTo(...q.slice(-2))
      p.bezierCurveTo(q[2],q[3],q[0],q[1],0,0)
      const r=Math.hypot(v[i][4],v[i][5])
      const g=c.createRadialGradient(0,0,.016,0,0,r)
      for(const [stop,A,B] of [
        [0,'#211932','#23162e'],[.22,'#986340','#744136'],
        [.48,'#21706e','#183b60'],[.69,'#359673','#246f90'],
        [.82,'#73d79a','#57b9a2'],[.935,'#2b6269','#244960'],[1,'#121736','#141730']
      ])g.addColorStop(stop,i%2?A:B)
      cut(p,g)
    }
    // Streaks in the hand-rolled glass, and trapped air close to the cut.
    for(let j=0;j<58;j++){
      const start=rnd()*1.21,y=(id?-1:1)*rnd()*.65
      const shade=j%5?'#c9f2951a':'#16aab835'
      const g=c.createRadialGradient(start,y,.001,start,y,.024+rnd()*.105)
      g.addColorStop(0,j%2?shade:'#02052742')
      g.addColorStop(1,'#174e6200')
      c.fillStyle=g
      c.fillRect(start-.139,y-.139,.278,.278)
    }
    for(let j=0;j<198;j++){
      const x=rnd()*.984,y=(id?-1:1)*rnd()*.66,a=.032+rnd()*.474
      const rise=(id?-.48:.33)*a
      const p=path([[x,y],[x+a*.32,y+rise,x+.62*a,y+rise*.127,x+a,y+rise]])
      cut(p,j%2?'#e3ffe522':'#0d1c321c',.00068+rnd()*.0034)
    }
    fleck(0,id?-.7:0,1.38,.723,920,.0008,.0027)
    for(const curve of v){
      const p=path([[0,0],curve])
      cut(p,'#080c2c2a',.052)
      cut(p,'#050e283b',.032)
      cut(p,'#141329',.021)
      cut(p,'#d98643',.008)
    }
    if(id){
      const line=path([[.634,-.401],[.54,-.476,.296,-.847,.541,-1.032]])
      cut(line,'#1d9790',.116);cut(line,coal,.056);cut(line,gilt,.008)
      const tail=path([[.37,-.605],[.379,-.729,.292,-.924,.541,-1.032]])
      cut(tail,'#fbbe59',.011)
      kite(.415,-.831,.028,.093,'#ffcb64',.023)
      kite(.415,-.831,.012,.056,coal,.023)
    }
    // Set an opal in each scallop and repeat the edge in fine gold leaf.
    cut(contour,coal,.1)
    cut(contour,gilt,.077)
    cut(contour,id?'#2e4961':'#123348',.064)
    cut(contour,turquoise,.035)
    cut(contour,coal,.027)
    for(let i=1;i<panes[id].length-1;i++){
      if(id&&(i===4||i===5))continue
      const arc=trace([panes[id][i].slice(-2),panes[id][i+1]],6)
      const [x,y]=arc[3]
      round(x*.938,y*.938,.019,coal)
      round(x*.938,y*.938,.013,gilt)
      round(x*.938,y*.938,.008,'#fff7c4')
    }
    const [x,y,r]=spots[id]
    c.translate(x,y)
    for(const [scale,col] of [[1.17,coal],[1.11,gilt],[1.06,'#995933'],[.99,coal],[.91,turquoise],[.86,'#14244d']])round(0,0,r*scale,col)
    for(let j=0;j<24;j++){
      const a=j*TAU/24
      const m=j%3===0
      kite(r*cos(a),r*sin(a),r*.025,r*(m?.139:.066),m?'#fff3bd':'#e8a44f',a-HALF)
    }
    const leaf=c.createLinearGradient(-r,-r,r,r)
    for(const [stop,col] of [[0,'#9b491b'],[.2,'#df8434'],[.356,'#fff69f'],[.404,'#fff6a1'],[.47,'#e79f31'],[.84,'#fcc149'],[1,'#652f22']])leaf.addColorStop(stop,col)
    round(0,0,.71*r,leaf)
    fleck(-r,-r,2*r,2*r,112,.00066,.0023)
    round(r*.211,r*.121,.579*r,'#14244d')
    kite(.25*r,.097*r,.106*r,.465*r,'#fff8d6')
    kite(.25*r,.097*r,.083*r,.345*r,'#ffec93',HALF)
    for(const [a,b] of [[.57,.47],[-.16,.376],[.57,-.255]])round(r*a,r*b,.039*r,'#ffc755')
    c.restore()
  }
  const enamel=c.createRadialGradient(846,706,10,769,762,275)
  enamel.addColorStop(0,'#194456');enamel.addColorStop(.59,'#0f3247');enamel.addColorStop(1,'#0b1931')
  c.fillStyle=enamel;c.fillRect(500,654,524,290)
  for(const k of [0,9]){
    c.strokeStyle=k?'#4a9a8e':gilt;c.lineWidth=k?2:4
    c.strokeRect(522+k,681+k,480-2*k,219-2*k)
  }
  c.textAlign='center';c.fillStyle='#ffe3a3'
  c.font='bold 74px Georgia,serif';c.fillText('VANDER',762,807,386)
  c.fillStyle='#a2eccb';c.font='bold 34px Arial,sans-serif'
  c.fillText('W I N T E R   G A R D E N',762,865,391)
  for(const x of [610,831])c.fillRect(x,726,83,3)
  for(const x of [716,807])kite(x,728,4,9,gilt)
  round(753,728,22,gilt);round(764,725,19,'#102d3c')
  kite(770,726,4,15,'#fff4ca');kite(770,726,3,10,'#fff4ca',HALF)
  fleck(513,671,492,244,390,.4,1.21)
  // The lower strip is an unseamed sample of warm, cloudy opaline glass.
  c.fillStyle='#fff5e8';c.fillRect(500,948,524,76)
  for(let i=0;i<68;i++){
    const x=520+rnd()*477,y=953+rnd()*63,r=2+rnd()*14
    const g=c.createRadialGradient(x,y,.05,x,y,r)
    g.addColorStop(0,i%3?'#94502366':'#fffdece6')
    g.addColorStop(1,'#f9b43700')
    round(x,y,r,g)
  }
  fleck(511,949,498,70,392,.3,.98)
  const map=new THREE.CanvasTexture(canvas)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}
