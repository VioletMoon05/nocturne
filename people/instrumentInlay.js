import { sin, cos, TAU } from './form.js'

// The bottom strip of the shared enamel sheet is printed once. The works,
// clips, straps, glass, nickel edge and hands are all parts of the models.
export function* inlay(pen,{line,mark,arc,enamel,text}) {
  const gold='#edbd79', white='#fff2d2', ink='#211a29', oxblood='#532330'
  const silver='#d8ffff', sea='#60d2d5', teal='#0e414f', orange='#fc7046'
  const serif='bold 80px Georgia,serif', sans='bold 80px Arial,sans-serif'
  function paper(left,top,w,h,colour) {
    pen.setTransform(1,0,0,1,left,top)
    pen.fillStyle=colour
    pen.fillRect(0,0,w,h)
  }
  function border(x,y,w,h,colour,width) {
    pen.lineWidth=width
    pen.strokeStyle=colour
    pen.strokeRect(x,y,w,h)
  }
  // A little starburst and a ceramic chapter ring on the Velour.
  enamel(8,'#814427','#441f24')
  for(let i=0;i<24;i++) {
    const a=i*TAU/24
    pen.fillStyle=i%2?'#612630':'#4c1822'
    pen.beginPath()
    pen.moveTo(...mark(a,5))
    pen.lineTo(...mark(a-.117,53))
    pen.lineTo(...mark(a+.117,53))
    pen.fill()
  }
  for(const [radius,paint,thickness] of [[111,gold,3],[83,'#dfc59a',48],[60,gold,3],[54,gold,2],[22,gold,1.5]])arc(radius,paint,thickness)
  for(let i=0;i<60;i++) {
    const a=i*TAU/60,b=i%5===0
    line([mark(a,b?96:101),mark(a,107)],b?oxblood:ink,b?4:2)
    if(b) {
      const hour=String(i/5||12),principal=i%15===0
      text(hour,...mark(a,79),principal?26:18,(principal?16:11)*hour.length,principal?oxblood:ink,serif)
    }
  }
  text('V',0,-35,14,20,gold,serif)
  for(const s of [-1,1])line([[s*13,-35],[s*22,-37]],gold,2)
  yield
  // The roadster uses a seconds ring outside the hour scale.
  enamel(9,'#12495d','#0c2633')
  arc(113,silver,2)
  arc(103,sea,1.8)
  arc(94,orange,6,4.702,6.283)
  arc(76,'#447c84',2)
  arc(69,sea,3)
  arc(26,sea,1.4)
  for(let i=0;i<60;i++) {
    const a=TAU*i/60,h=i%5===0
    line([mark(a,h?89:99),mark(a,109)],h?silver:sea,h?5:2.35)
    if(!h)continue
    line([mark(a,65),mark(a,i%15?55:60)],silver,i%15?3.3:6)
    const label=String(i||60)
    text(label,...mark(a,84),12,label.length*8.5,i>=45||!i?'#ffe0a9':silver,sans)
    if(i%15===0){
      const hour=String(i/5||12)
      text(hour,...mark(a,45),23,hour.length*14,silver,sans)
    }
  }
  yield
  // Printed stop list tucked under the steel spring on the post coach.
  const red='#9e3240', blue='#284158'
  paper(512,512,256,168,'#f3deb2')
  const wash=pen.createLinearGradient(7,0,246,0)
  for(const [x,c] of [[0,'#cca472'],[.16,'#efcf9c'],[.24,'#fee4ae'],[.51,'#ffe8ba'],[.54,'#ebca91'],[.95,'#efd3a6'],[1,'#ba955e']])wash.addColorStop(x,c)
  pen.fillStyle=wash
  pen.fillRect(0,0,256,168)
  border(10,9,236,150,red,2.5)
  line([[10,56],[246,56]],red,3)
  line([[59,56],[59,159]],blue,1.6)
  line([[185,56],[185,159]],blue,1.6)
  text('NIGHT MAIL',103,35,21,140,red,serif)
  text('R 24',214,35,18,44,blue)
  const stops=[['01','CROWN','22 15'],['02','ROYALE','22 30'],['03','MERCER','22 45']]
  for(let k=0;k<3;k++){
    const [n,place,hour]=stops[k],y=75+k*33
    text(n,34,y,16,22,red)
    text(place,121,y,16,place.length*14,blue,sans)
    text(hour,215,y,12,47,blue)
    if(k<2)line([[11,y+15],[244,y+15]],blue,1.2)
  }
  pen.save()
  pen.translate(167,129)
  pen.rotate(-.18)
  pen.globalAlpha=.67
  arc(32,red,3)
  arc(27,red,1.8)
  for(let i=-1;i<=1;i++)line([[-28,i*7],[29,i*7]],red,2.3)
  pen.restore()
  // A small die-pressed maker's tablet below the post rack.
  paper(512,680,256,88,'#57151e')
  border(8,8,240,72,gold,3)
  border(14,14,228,60,gold,1)
  text('ROYAL POST',128,44,25,180,white,serif)

  yield
  // Glass tuning strip. Its pointer and buttons are separate from the ink.
  paper(768,512,256,96,'#130e18')
  const glow=pen.createLinearGradient(0,3,0,91)
  for(const [at,c] of [[0,'#140f1b'],[.3,'#5f2c1a'],[.64,'#482119'],[1,'#180f1b']])glow.addColorStop(at,c)
  pen.fillStyle=glow
  pen.fillRect(0,0,256,96)
  line([[11,48],[245,48]],gold,2)
  for(let i=0;i<51;i++){
    const x=18+4.4*i
    line([[x,47],[x,i%5?39:31]],gold,i%5?1.6:2.7)
    if(i%10===0) {
      const label=String(50+i*2)
      text(label,x,20,13,label.length*9,white,sans)
    }
  }
  for(const s of [-1,1]){
    for(let j=-1;j<=1;j++)line([[128+62*s,69+j*5],[128+(113-9*Math.abs(j))*s,69+j*5]],gold,2)
  }
  text('Stardust',128,68,23,111,white,'bold italic 78px Georgia,serif')

  // Rally plaque from the waterfront circuit. The silver and blue sections
  // repeat the divider on the grille and the ivory of the steering wheel.
  paper(768,608,256,160,teal)
  border(8,8,240,144,sea,3)
  border(13,13,230,134,silver,1.5)
  for(let i=0;i<12;i++)for(let j=0;j<3;j++) {
    if(!((i+j)%2))continue
    pen.fillStyle=silver
    pen.fillRect(25+17.2*i,21+j*9,17.2,9)
  }
  text('OPAL',87,80,34,107,silver,'italic bold 80px Georgia,serif')
  text('NORTH QUAY',87,119,16,111,silver,sans)
  pen.save()
  pen.translate(192,94)
  arc(37,'#ffe7b8',8)
  arc(31,sea,2)
  text('8',0,0,41,27,'#ffcd80',sans)
  pen.restore()
}
