import { TAU, sin, cos, random } from './draft.js'
import { tools } from './argentPrint.js'

// A two-colour botanical exhibition poster behind the blind. The same
// press sheet holds the transfer pattern on the tall pair of vases.
export function lithography(g){
  const {pen,label,rect,ring,poly,fade}=tools(g)
  const red='#aa2e32',flame='#ec6341',dark='#171d2a',rust='#50162b',sea='#1a584e',
    lime='#609871',ink='#142c37',gilt='#f3b85e',cream='#f8df97',copper='#c27245'
  const rand=random(290)
  function inkPath(path,color,outline,w=1){
    const p=new Path2D(path)
    if(color){g.fillStyle=color;g.fill(p)}
    if(outline){g.lineWidth=w;g.strokeStyle=outline;g.stroke(p)}
  }
  function turn(x,y,a,r,fn){
    g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);fn();g.restore()
  }
  function blade(x,y,a,r,id){
    turn(x,y,a,r,()=>{
      const path='M 0 0 Q -51 -31 -12 -136 Q 19 -93 15 -56 Q 11 -22 0 0'
      inkPath(path,id?sea:ink,dark,3.4)
      inkPath('M 0 0 Q 16 -62 -12 -136 Q -17 -67 0 0',id?lime:sea)
      inkPath('M 0 0 Q -16 -73 -12 -132',null,cream,1.7)
      for(let j=0;j<8;j++){
        const y=-21-11*j
        pen(gilt,1.3,-4-j,y,-20+4*cos(j*.68),y-13)
      }
    })
  }
  function rose(x,y,a,r){
    turn(x,y,a,r,()=>{
      ring(rust,0,0,64)
      for(let j=0;j<4;j++){
        const n=8-j
        for(let i=0;i<n;i++){
          turn(0,0,i*TAU/n+j*.91,(1-j*.213)*(.881+.251*rand()),()=>{
            inkPath('M -39 -29 C -61 -48 -37 -74 -22 -78 Q -12 -82 5 -78 C 52 -73 41 -57 38 -39 Q 4 -4 -39 -29',
              j%2?red:flame,rust,2.7)
            inkPath('M -38 -64 Q -12 -88 25 -69 Q 21 -61 -6 -61 Q -23 -61 -38 -64',j%2?flame:cream)
            for(let k=0;k<7;k++)pen(rust,1.3,k*5-16,-28,k*6-18,-37-rand()*21)
          })
        }
      }
      ring(rust,0,0,12)
      for(let i=0;i<7;i++)ring(cream,12*sin(i),12*cos(i),3)
    })
  }
  g.save()
  g.translate(0,384)
  rect(dark,0,0,1024,576)
  rect(fade(0,576,'#df9554','#f5ca82','#d69251'),0,0,448,576)
  for(const i of [9,14,20]){
    g.strokeStyle=i===14?cream:ink
    g.lineWidth=i===14?2:3
    g.strokeRect(i,i,448-i*2,576-i*2)
  }
  rect(ink,29,29,390,517)
  label(cream,19,224,52,'THE GARDEN CLUB',340,4,'Georgia',600)
  pen(copper,2,58,71,388,71)
  label('#ffdf94',49,224,107,'ROSE SHOW',351,1,'Georgia',700)
  rect(dark,43,144,362,319)
  ring(gilt,224,301,153)
  ring(ink,224,301,146,3)
  for(let i=0;i<26;i++){
    const a=i*TAU/26
    pen(cream,2,224+123*cos(a),301+123*sin(a),224+146*cos(a),301+146*sin(a))
  }
  g.save();g.beginPath();g.rect(43,144,362,319);g.clip()
  for(let i=0;i<7;i++){
    blade(224+31*(i-3),467,(i-3)*.215,1.27+rand()*.427,i%2)
  }
  blade(141,383,.381,1.639,1)
  blade(279,336,.613,1.427,1)
  blade(229,331,.085,1.391,0)
  rose(172,251,-.391,1.038)
  rose(288,323,.673,.933)
  rose(164,391,.251,.746)
  for(const s of [-1,1]){
    turn(308,188,s*.983,.624,()=>{
      g.scale(s,1)
      inkPath('M 0 0 C -5 -22 -24 -51 -42 -46 Q -62 -39 -51 -22 Q -26 -3 0 0',sea,ink,3)
      pen(gilt,2,-48,-37,0,0)
      inkPath('M 0 0 Q -37 36 -48 17 Q -58 1 -37 -6 L 0 0',cream,ink,3)
      pen(ink,1.4,-39,12,0,0)
    })
  }
  g.restore()
  label(cream,25,224,488,'WINTER GARDEN',337,2,'Georgia',600)
  label(gilt,16,224,522,'SATURDAY   •   EIGHT O’CLOCK',321,1,'Arial',600)
  g.restore()
  // Transfer-printed stems and goldleaf scallops on a dark ground.
  g.save();g.translate(448,384)
  rect(fade(0,575,'#3c786b','#204a51','#121d2d'),0,0,576,576)
  for(const y of [9,24,43,508,527,554])rect(gilt,0,y,576,6)
  for(let i=0;i<6;i++){
    const x=48+i*96
    for(let j=0;j<3;j++){
      const y=j*147+142
      poly(j%2?sea:ink,x-43,y,x,y-81,x+43,y,x,y+81)
      pen(copper,3,x-43,y,x,y-81,x+43,y,x,y+81,x-43,y)
      turn(x,y,.196*sin(i+j),.52,()=>{
        for(let k=0;k<7;k++){
          turn(0,0,k*TAU/7,.78,()=>{
            inkPath('M -8 -4 Q -36 -33 0 -93 Q 28 -41 8 -4',k%2?flame:red,cream,2.7)
          })
        }
        ring(gilt,0,0,18)
      })
    }
  }
  g.restore()
  for(let i=0;i<16893;i++)rect(i%2?'#220f1722':'#fff6a431',1024*rand(),384+576*rand(),.5+.721*rand(),1.12)
}
