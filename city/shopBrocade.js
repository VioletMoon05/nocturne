import { sin, cos, random } from './draft.js'

// A full-length silk repeat occupies the last strip of the glass sheet.
// Warp runs along the sheet. The skirt is widest at the bottom, so the
// flared motifs sit below the knee and the finer work goes on the bodice.
export const embroidery={
  garnet:[0,1920,336,128],peacock:[336,1920,384,128],orchid:[720,1920,304,128]
}
export function silkInk(g,{stamp,fill,line,disc}){
  const rng=random(371984)
  const pearl='#fff4ca',gold='#ffbf6b',clasp='#7d4330'
  const styles=[
    ['garnet','#b41132','#f05553','#461429','#ffd48e'],
    ['peacock','#167e80','#49d3c4','#10294c','#ffe1ae'],
    ['orchid','#6e376e','#c164a3','#351738','#ffdfcd']
  ]
  for(const [id,dye,gloss,shade,gilt] of styles)stamp(id,dye,(width,height)=>{
    g.translate(width,height*.5)
    g.rotate(Math.PI*.5)
    g.scale(1,width/368)
    const wash=g.createLinearGradient(0,0,0,368)
    for(const [y,c]of [[0,shade],[.149,gloss],[.243,dye],[.302,shade],[.619,dye],[.93,shade],[1,dye]])wash.addColorStop(y,c)
    fill(wash,-64,0,128,368)
    const jewel=(x,y,r,c=pearl)=>{
      g.beginPath()
      g.moveTo(x-r,y);g.lineTo(x,y-1.62*r);g.lineTo(x+r,y);g.lineTo(x,y+1.62*r)
      g.closePath();g.fillStyle=c;g.fill()
    }
    const stroke=(color,w,path)=>{
      g.strokeStyle=color;g.lineWidth=w;g.stroke(new Path2D(path))
    }
    const mirrored=work=>{
      for(const s of [-1,1]){g.save();g.scale(s,1);work();g.restore()}
    }
    // A softly moiréd weave and the row of beading under the fitted yoke.
    for(let i=-64;i<64;i++){
      const x=i+.22*sin(i*2)
      line(i%3?'#ffffc918':'#1c001540',.6+rng(),x+.6,0,x,174,x+1,368)
    }
    for(let i=0;i<80;i++)disc(i%3?'#fff7d875':'#08052184',rng()*128-64,21+rng()*322,.52+rng()*.59)
    mirrored(()=>{
      for(let i=0;i<4;i++)stroke(i%2?gold:gilt,i===3?1.8:.9,'M0 '+(48+7*i)+' Q27 '+(41+7*i)+' 65 '+(7*i))
      for(let i=0;i<6;i++){
        const x=5+10*i
        jewel(x,76-.71*x,1.6,gilt)
        line(gold,.79,x,54-.61*x,x,72-.71*x)
      }
    })
    if(id==='peacock'){
      // An embroidered eye and filaments of antique gold on kingfisher silk.
      mirrored(()=>{
        for(let k=0;k<6;k++){
          const x=k*10+5,v=199+15*k
          const q='M0 341 Q'+(x*.72)+' 283 '+x+' '+v
          stroke(shade,3.6,q);stroke(gold,1.42,q)
          jewel(x,v-1,3.55,gilt)
          jewel(x,v-1,1.95,shade)
          if(k===0)continue
          stroke(gloss,1.9,'M'+x+' 329 L'+x+' '+(v+7))
          stroke(gilt,1.3,'M0 354 L'+x+' '+(347-k*4))
        }
        stroke(gilt,1.5,'M0 280 Q18 307 56 304 L62 229')
        for(let k=1;k<=5;k++)jewel(k*9,299+1.4*k,1.23)
        stroke(gold,1.32,'M0 252 Q25 207 38 117')
        stroke(gloss,2.57,'M0 241 Q25 191 32 118')
        jewel(27,162,3.36,gilt)
      })
      jewel(0,276,11,clasp);jewel(0,276,9,pearl);jewel(0,276,6,shade);jewel(0,276,3,gloss)
    }else if(id==='garnet'){
      mirrored(()=>{
        for(let j=0;j<5;j++) {
          const y=349-j*16
          const p='M0 '+y+' L30 '+(y-35)+' 38 '+(y-31)+' 65 '+(y-86)
          stroke(shade,5.7,p);stroke(j%2?gold:pearl,1.6,p)
          jewel(0,y,4,gilt)
          jewel(38,y-31,2.11,gilt)
        }
        for(let j=0;j<4;j++)stroke(gold,1.51,'M0 '+(138+j*9)+' Q24 '+(121+j*9)+' 61 102')
        for(let j=0;j<5;j++)jewel(9*j,234-4.1*j,1.84)
      })
    }else{
      // Strands of seed pearls, each draped between the two high seams.
      for(let n=0;n<6;n++){
        const y=339-29*n,k=51-4*n
        for(let j=-15;j<=15;j++){
          const a=j*.092,x=k*sin(a),v=y-(1-cos(a))*48
          disc(gilt,x,v,j%5===0?1.96:1.12)
          if(j%5===0)jewel(x,v+8,2.14,gilt)
        }
      }
      for(const x of [-56,-48,48,56])line(gloss,2,x,145,x,357)
    }
    for(const y of [353,359])line(y===359?gilt:gold,y===359?2.1:1.4,-64,y,64,y)
    for(let k=0;k<280;k++){
      const x=124*rng()-62,y=361*rng()+3
      line('#fffccd35',.467,x,y,x+.086,y+3)
    }
  })
}
