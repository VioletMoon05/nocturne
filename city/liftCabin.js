import * as THREE from 'three'
import { BRASS, BRONZE, BLACK, HALF, TAU, sin, cos, random } from './draft.js'

// Acid-etched enamel and two convex number lenses share one dial sheet.
// The lettering is painted once, including the fine scoring on its gold leaf.
function inlay(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=c.height=1024
  const g=c.getContext('2d')
  const stroke=(path,w,col)=>{
    g.beginPath()
    path.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
    g.lineWidth=w
    g.strokeStyle=col
    g.stroke()
  }
  const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
  const grad=g.createLinearGradient(0,0,384,80)
  ;['#040609','#372932','#141627','#080c15','#231c22','#06070e'].forEach((v,i)=>grad.addColorStop(i/5,v))
  fill(0,0,384,1024,grad)
  const gold=g.createLinearGradient(0,0,384,16)
  ;['#b38b5a','#ffe6a4','#dca467','#fff4c4','#af7443'].forEach((v,i)=>gold.addColorStop(i/4,v))
  const text=(line,x,y,size,tracking,col,font='Arial')=>{
    g.textAlign='center';g.textBaseline='middle'
    g.font='bold '+size+'px '+font
    const dx=g.measureText(line).width+tracking*(line.length-1)
    let pen=x-dx/2
    for(const ch of line){
      const w=g.measureText(ch).width
      g.fillStyle=col;g.fillText(ch,pen+w/2,y);pen+=w+tracking
    }
  }
  for(const b of [12,20,36]){
    g.strokeStyle=gold
    g.lineWidth=b===20?5:2
    g.strokeRect(b,b,384-2*b,1024-2*b)
  }
  for(let i=-8;i<=8;i++){
    const a=i*.137
    stroke([[192+sin(a)*21,165-cos(a)*21],[192+sin(a)*112,165-cos(a)*112]],i%2?4:8,gold)
  }
  for(const s of [-1,1])for(let i=0;i<3;i++){
    stroke([[192+s*18,154+i*9],[192+s*(115-15*i),154+i*9]],3,gold)
    stroke([[192+s*30,548+i*8],[192+s*(88-i*16),548+i*8]],3,gold)
  }
  text('AVENUE',192,210,34,8,gold)
  for(const [y,caption] of [[390,'CLUB'],[780,'STREET']]){
    text(caption,192,y-132,24,7,gold)
    for(let i=0;i<72;i++){
      const a=i*TAU/72
      const dots=[106, i%6===0?121:113].map(r=>[192+r*sin(a),y+r*cos(a)])
      stroke(dots,i%6===0?5:2,gold)
    }
  }
  text('CAR No.  1',192,953,20,4,gold)
  for(let i=0;i<2;i++){
    const x=736,y=256+512*i
    const base=g.createRadialGradient(x+22,y-48,40,x,y,235)
    ;(i?['#fffbd8','#ffe4b2','#ffd084','#c78642','#945535']:['#ffdcae','#ff9760','#f66738','#dc4120','#65131b']).forEach((v,j)=>base.addColorStop(j/4,v))
    fill(480,512*i,512,512,base)
    for(const r of [194,183]){
      g.beginPath();g.arc(x,y,r,0,TAU);g.lineWidth=r===194?9:3;g.strokeStyle='#6c291d';g.stroke()
    }
    text(i?'01':'32',x,y+9,171,1,'#331520','Georgia')
    g.beginPath();g.ellipse(x-54,y-113,99,26,-.38,0,TAU);g.fillStyle='#ffffff55';g.fill()
  }
  const rng=random(321)
  for(let i=0;i<2800;i++)fill(384*rng(),1024*rng(),95*rng(),.85,rng()<.5?'#ffefa422':'#08000344')
  const map=new THREE.CanvasTexture(c)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=8
  return map
}

export function cabinFinishes(ctx){
  const map=inlay()
  // Distinct names keep the two pilot circuits independent in the ink cache.
  const ink=(glow,metal,name='Cabin enamel')=>ctx.ink(0xffffff,{name,map,vertexColors:true,lit:.35,rim:.22,emissive:glow,metal})
  const club=ink(.88,.04,'Club pilot'),street=ink(.88,.04,'Street pilot')
  return {
    materials:{...ctx.materials,enamel:ink(.45,.14),club,street},
    indicate(f){
      // A warm pilot remains visible behind the unlit Bakelite lens.
      club.color.setScalar(.145+1.35*THREE.MathUtils.smoothstep(f,.962,.998))
      street.color.setScalar(.145+1.35*THREE.MathUtils.smoothstep(1-f,.962,.998))
    }
  }
}

const honey=0xf7be7e, burnish=0x925337
function medallion(d,x,y,z,r,finish){
  const uv=(a,b)=>[(736+a*232)/1024,(finish==='club'?.75:.25)+b*232/1024]
  const center=[x,y,z]
  for(let j=0;j<32;j++){
    const a=j*TAU/32,b=(j+1)*TAU/32
    const ring=t=>[x+cos(t)*r,y+sin(t)*r,z-.005]
    d.face([center,ring(a),ring(b)],0xffffff,finish,[uv(0,0),uv(cos(a),sin(a)),uv(cos(b),sin(b))])
  }
}

function station(d){
  // Full-height pilaster. The steel backing hides the reverse of the plate
  // through the glass when the carriage is at the lobby or the roof.
  const x=1.438
  d.block(x,.15,.014,.151,2.91,.063,0x251a22,'metal',.012)
  for(const s of [-1,1]){
    d.block(x+s*.064,.15,.049,.015,2.91,.018,BRASS,'metal',.004)
    for(const j of [0,1,2]){
      const h=.09+.04*j
      d.block(x+s*(.134-j*.035),1.79,.059,.031,h,.061,BRASS,'metal',.008)
      d.block(x+s*(.134-j*.035),1.765,.085,.018,h,.014,honey,'metal',.004)
    }
  }
  for(const [w,y,h,z,col] of [
    [.316,1.041,.778,.06,0x291c21],[.304,1.05,.76,.076,burnish],[.282,1.063,.734,.091,honey],
    [.266,1.076,.708,.103,0x563127],[.254,1.083,.691,.115,BRASS]]){
    d.block(x,y,z,w,h,.035,col,'metal',.009)
  }
  const base=1.103
  d.panel(x,base,.134,.246,.656,0xffffff,'enamel',[[0,0],[.375,0],[.375,1],[0,1]])
  const rim=(y,z,r,col,rt,h,n=32)=>d.rod([x,y,z],[x,y,z+h],r,col,'metal',n,rt,true)
  for(const [off,finish] of [[390,'club'],[780,'street']]){
    const y=base+(1024-off)*.656/1024
    rim(y,.1345,.067,0x351812,.065,.004)
    rim(y,.139,.064,honey,.056,.006)
    rim(y,.1455,.056,burnish,.053,.004)
    rim(y,.15,.051,BLACK,.05,.003)
    rim(y,.1535,.047,honey,.046,.003)
    medallion(d,x,y,.162,.044,finish)
  }
  for(const a of [-.122,.122])for(const y of [1.078,1.781]){
    d.ball(x+a,y,.132,.006,.006,.004,honey,'metal',8)
    d.rod([x+a-.0034,y-.002,.136],[x+a+.0034,y+.002,.136],.00084,BLACK,'dark',4)
  }
  rim(1.405,.135,.013,honey,.01,.004,16)
  d.block(x,1.398,.14,.004,.013,.001,BLACK,'dark')
}

export function handrail(d){
  const rod=(x0,x1,r,col,rt=r)=>d.rod([x0,.967,.143],[x1,.967,.143],r,col,'metal',16,rt,true)
  for(const x of [-1.687,0,1.687]){
    for(const [z,h,r,rt,col] of [[.013,.027,.079,.069,burnish],[.04,.009,.07,.067,honey],[.049,.025,.062,.032,BRONZE],[.074,.056,.029,.022,BRASS]]){
      d.rod([x,.967,z],[x,.967,z+h],r,col,'metal',16,rt,true)
    }
    rod(x-.043,x+.043,.051,BRASS)
    for(const s of [-1,1])rod(x+s*.043,x+s*.061,.055,honey,.046)
  }
  for(const s of [-1,1]){
    rod(.06*s,1.627*s,.041,0x5c2b21)
    for(const t of [.081,.105,1.584,1.608])rod(s*t,s*(t+.009),.043,honey)
    d.ball(1.751*s,.967,.143,.026,.043,.043,BRASS,'metal',14)
  }
  station(d)
}

// The same stepped fan on the cab doors, terrazzo border and light fitting.
export function sunburst(d){
  const point=(i,r,y)=>[r*cos(i*TAU/12),y,r*sin(i*TAU/12)]
  const strip=(r,h,w,c)=>{
    for(let i=0;i<12;i++)d.rod(point(i,r,h),point(i+1,r,h),w,c,'metal',6)
  }
  strip(.989,3.168,.014,honey)
  strip(.93,3.162,.008,BRASS)
  strip(.813,3.144,.014,honey)
  strip(.666,3.142,.009,burnish)
  strip(.554,3.137,.011,BRASS)
  for(let i=0;i<12;i++){
    d.rod(point(i,.5,3.114),point(i,.806,3.137),.018,BRONZE,'metal',6,.012)
    d.rod(point(i,.81,3.14),point(i,1.056,3.212),.016,BRASS,'metal',6,.032)
    d.chain([point(i,.665,3.14),point(i+.5,.759,3.14),point(i+1,.665,3.14)],.007,BRONZE)

    d.ball(...point(i,.857,3.163),.022,.012,.022,honey,'metal',6)
  }
  d.column(0,3.086,0,.465,.021,honey,'metal',.482,12)
  d.column(0,3.078,0,.449,.013,BLACK,'metal',.449,12)
  d.column(0,3.061,0,.147,.028,burnish,'metal',.19,12)
  d.column(0,3.048,0,.137,.02,BRASS,'metal',.13,12)
  d.ball(0,3.054,0,.119,.065,.119,0xffe9b1,'lamp',12)
  for(let i=0;i<12;i++){
    const t=i+.5
    d.face([point(t,.108,3.065),point(t+.372,.184,3.071),point(t,.41,3.074)],0xffd589,'shade')
    d.face([point(t,.108,3.065),point(t,.41,3.074),point(t-.372,.184,3.071)],0xd08c51,'shade')
  }
  for(let i=0;i<4;i++){
    d.at(0,0,0,i*HALF,()=>{
      // Cut corners terminate at a small inset diamond.
      for(const [s,w,c] of [[1.713,.018,BRASS],[1.648,.008,honey],[1.582,.013,BRASS]]){
        d.face([[-s+.336,.014,s-w],[s-.336,.014,s-w],[s-.336,.014,s],[-s+.336,.014,s]].reverse(),c,'metal')
        d.face([[s-.336,.014,s-w],[s-w,.014,s-.336],[s,.014,s-.336],[s-.336,.014,s]].reverse(),c,'metal')
        d.block(0,3.216,s-.225,2.53,.006,w,c,'metal')
      }
      if(i%2)for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const x=1.72-.057*j
          d.block(s*x,2.63+.077*j,1.811,.035,.38-.077*j,.049,BRASS,'metal',.009)
          d.block(s*x,2.635+.077*j,1.782,.025,.057,.011,honey,'metal')
        }
      }
      d.at(1.36,0,1.36,HALF/2,()=>{
        d.disc(0,.015,0,.114,.114,BRASS,'metal',4)
        d.disc(0,.016,0,.076,.076,0x191735,'marble',4)
        d.disc(0,.017,0,.044,.044,honey,'metal',4)
        for(let j=-3;j<=3;j++){
          const x=j*.045,l=.415-Math.abs(j)*.063
          d.face([[x-.011,.015,-.139],[x,.015,-l],[x+.011,.015,-.139]].reverse(),honey,'metal')
        }
      })
    })
  }
  d.disc(0,.021,0,.275,.275,0x141522,'marble',48)
  d.disc(0,.022,0,.242,.242,honey,'metal',12)
  d.disc(0,.023,0,.226,.226,0x553339,'marble',12)
  d.disc(0,.024,0,.181,.181,honey,'metal',4)
  d.disc(0,.025,0,.09,.09,0x21182c,'marble',4)
}
