import { TAU, cos, sin, random } from './draft.js'

// The three counters on the diagonal have an earlier brass sign and
// their own views through the ribbed glass. Fit them into one final
// strip of the street-plate texture, including the fan identification.
export function counterStock(g,{rect,line,shape,ellipse,type}){
  const ink='#130f1a',wine='#47212c',bronze='#8c4831',tan='#e2ae6e',ivory='#ffdfa2'
  const cases=['CABLES','PARCELS','REGISTRY','LARK  •  AIR']
  const rand=random(239)
  for(let i=0;i<4;i++){
    g.save()
    g.translate(i*256,768)
    const field=['#142938','#1c3430','#432030','#242033'][i]
    rect(0,0,256,64,field)
    g.strokeStyle=tan
    g.lineWidth=2
    g.strokeRect(4,4,248,56)
    g.lineWidth=1
    g.strokeRect(8,8,240,48)
    type(cases[i],128,33,37,201,ivory,'Georgia, serif')
    for(const x of [15,241])for(const y of [14,50])ellipse(x,y,2,2,0,bronze)
    for(let j=0;j<176;j++)rect(256*rand(),64*rand(),.35+2.1*rand(),1,rand()<.5?'#edaf6639':'#20151c7d')
    g.restore()
  }
  for(let i=0;i<8;i++){
    g.save()
    g.translate(i*128,832)
    g.beginPath()
    g.rect(0,0,128,192)
    g.clip()
    const halo=g.createRadialGradient(62,71,1,66,82,128)
    halo.addColorStop(0,i%2?'#ffe4b4':'#fffada')
    halo.addColorStop(.614,i===1||i===6?'#acadb0':'#cf9258')
    halo.addColorStop(1,'#57332a')
    rect(0,0,128,192,halo)
    if(i===0){
      // Switchboard. Dark leads drop from the two outboard rows.
      rect(7,14,99,161,ink);rect(13,19,87,117,wine)
      for(let y=24;y<131;y+=12)for(let x=23;x<96;x+=11){
        ellipse(x,y,3,3.2,0,rand()<.184?ivory:ink)
        rect(x-3,y+4,6,1,tan)
      }
      for(const [x,y] of [[34,72],[78,36],[89,108],[23,96]])
        line('M '+x+' '+y+' Q '+(x+1)+' 228 '+(x+41)+' 163',2,ink)
      rect(0,154,142,39,ink)
    }else if(i===1||i===6){
      // A night clerk. The second window sees the back of the chair.
      rect(0,136,128,56,wine)
      rect(0,131,128,7,ink)
      if(i===6){g.translate(128,0);g.scale(-1,1)}
      ellipse(49,69,17,21,-.311,ink)
      shape('M 60 61 L 72 72 66 73 65 82 53 84 57 104 H 37 L 41 71 Z',ink)
      shape('M 13 143 Q 12 88 39 87 L 53 92 61 114 95 124 99 136 Z',ink)
      if(i===6){
        ellipse(48,52,21,10,.054,ink)
        rect(4,112,57,63,ink)
      }else{
        ellipse(72,132,34,3,.04,bronze)
        line('M 89 132 L 101 108',2,ink)
      }
    }else if(i===2){
      // Backlit packing cases tied with cord.
      for(const [x,y,w,h] of [[12,123,94,77],[-8,74,76,47],[21,42,54,31],[73,89,73,32]]){
        rect(x,y,w,h,wine)
        rect(x+w*.431,y,3,h,tan)
        rect(x,y+h*.4,w,2,tan)
        rect(x+w*.151,y+h*.626,w*.189,h*.142,bronze)
      }
    }else if(i===3){
      // A dial scale over the parcel shelf.
      rect(0,152,128,41,ink)
      rect(43,77,31,79,wine)
      ellipse(59,85,38,38,0,ink)
      ellipse(59,85,33,33,0,tan)
      for(let j=0;j<24;j++){
        const a=j*TAU/24
        ellipse(59+28*cos(a),85+28*sin(a),j%3?1:2.5,1,a,wine)
      }
      line('M 60 85 L 44 67',3,wine)
      ellipse(59,85,5,5,0,ink)
      rect(14,39,91,6,ink);rect(48,42,22,9,ink)
    }else if(i===4){
      rect(0,0,128,192,wine)
      for(let j=0;j<6;j++)for(let k=0;k<4;k++){
        const x=3+31*k,y=3+32*j
        rect(x,y,29,30,rand()<.5?ink:bronze)
        rect(x+7,y+5,16,6,tan)
        rect(x+8,y+16,14,3,ivory)
      }
    }else{
      const cut=i===5?57:i===7?167:107
      rect(0,0,128,cut,ink)
      for(let j=3;j<cut;j+=7)rect(0,j,128,4,j>cut-28?bronze:wine)
      rect(57,cut,2,24,ink);ellipse(58,cut+24,3,3,0,ink)
      rect(0,152,128,41,wine)
    }
    // Diffusion from the fluted surface. Keep the objects legible
    // from a car and let close views resolve the drawn slats.
    for(let y=0;y<192;y+=7)rect(0,y,128,4,'#3113252c')
    for(let x=0;x<128;x+=3){
      rect(x,0,1,192,'#fff8e624')
      rect(x+1,0,1,192,'#2113342b')
    }
    g.restore()
  }
}
