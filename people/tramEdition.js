import * as THREE from 'three'

// Four pages on one sheet, set directly in printer's coordinates. The front
// page is the right leaf as seen from the aisle, opposite the arts pages.
function plates(){
  const sheet=document.createElement('canvas')
  sheet.width=1024;sheet.height=1536
  const c=sheet.getContext('2d'),ink='#32252a',red='#8e3525'
  let seed=24
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function box(x,y,w,h,col=ink){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function type(copy,y,size,width,face='Georgia',x=256,col=ink){
    c.font='bold '+size+'px '+face
    c.fillStyle=col;c.textAlign='center'
    c.save()
    c.translate(x,y);c.scale(width/c.measureText(copy).width,1)
    c.fillText(copy,0,0);c.restore()
  }
  // Stippled blocks, a bright moon, setback towers and their reflections.
  function city(x,y,w,h){
    c.save();c.translate(x,y);c.scale(w/300,h/180)
    box(0,0,300,180,'#a79984')
    c.fillStyle='#e1ca9e';c.beginPath();c.arc(201,62,40,0,Math.PI*2);c.fill()
    for(let i=0;i<19;i++){
      const v=i*16,z=72+rand()*48
      box(v,z,12+rand()*9,140-z,'#786957')
    }
    for(const [u,v,b] of [[0,70,48],[39,92,38],[68,51,52],[108,100,37],[142,79,34],[164,111,72],[225,55,38],[261,96,39]]){
      box(u,v,b,145-v)
      box(u+b*.15,v-9,b*.7,10);box(u+b*.26,v-17,b*.48,10)
      box(u+.5*b,v-36,2,20)
      for(let i=5;i<b-2;i+=6)for(let j=v+3;j<139;j+=8)
        if(rand()>.35)box(u+i,j,2,4,'#d5bf92')
    }
    for(let i=0;i<270;i++)box(rand()*282,145+rand()*33,rand()*18,1+rand())
    for(let i=2;i<180;i+=3)box(0,i,300,.78,'#241e2255')
    c.restore()
  }
  function columns(x,y,n,height,offset){
    const words=('The last coach left the Arcade at midnight under a sky of copper and blue. '+
      'An orchestra from the Opal played for the passengers as they crossed the square. '+
      'The conductor wore a fresh carnation in his lapel. When the bells rang twice, '+
      'a single window lit up on the river side of the station. '+
      'Tickets for the evening service may be purchased in advance from the office on Star Avenue.').split(' ')
    let i=offset
    for(let j=0;j<n;j++){
      const cx=x+j*158
      if(j)box(cx-6,y,1,height)
      for(let row=0;row<Math.floor(height/12);row++){
        let line=''
        do{line+=words[i++%words.length]+' '}while(line.length<28)
        type(line.trim(),y+10+row*12,11,row%10===9?91:145,'Georgia',cx+(row%10===9?46:73))
      }
    }
  }
  for(let i=0;i<4;i++){
    c.save();c.translate(i%2*512,Math.floor(i/2)*768)
    box(0,0,512,768,'#e4d1ae')
    box(24,23,462,4);box(24,32,462,1)
    type(['ARTS   &   LEISURE','The Evening Star','THE   CITY','THE   EXCHANGE'][i],93,65,448)
    box(24,102,462,2)
    type('VOL. XXIV     •     NOCTURNE     •     FRIDAY, DECEMBER 18     •     TWO CENTS',122,14,447,'Georgia')
    box(24,130,462,4)
    if(i===1){
      type('MIDNIGHT SPECIAL',192,61,457,'Impact, Arial')
      type('Last Car to Run Until Dawn',235,41,451)
      city(25,249,302,185)
      type('The riverfront yesterday, seen from the Monarch.',452,14,299,'Georgia',176)
      columns(340,249,1,210,22)
      box(24,465,462,2)
      type('LINE 24    •    EXTRA SERVICE FOR THE HOLIDAYS',492,21,452,'Arial',256,red)
      columns(25,503,3,233,0)
    }else{
      type(['A Night at the Opal','','New Lights on the River','Markets Rally at Close'][i],184,48,458)
      columns(25,197,3,205,i*15)
      box(23,414,464,3)
      if(i===0){
        box(23,423,464,142,ink)
        type('THE   ROYALE',487,70,380,'Georgia',256,'#ebd4a2')
        type('A   PICTURE   PALACE     •     TONIGHT   AT   EIGHT',533,20,400,'Arial',256,'#ebd4a2')
      }else city(24,426,463,139)
      columns(25,577,3,158,i*23)
    }
    box(23,741,464,2)
    c.restore()
  }
  const pixels=c.getImageData(0,0,1024,1536)
  const fold=Float32Array.from({length:768},(_,y)=>-22*Math.exp(-Math.abs(y-391)/6)+11*Math.exp(-Math.abs(y-397)/3))
  const seam=Float32Array.from({length:512},(_,x)=>-21*Math.exp(-Math.min(x,511-x)/13))
  for(let i=0;i<pixels.data.length;i+=4){
    const x=(i/4)%512,y=Math.floor(i/4096)%768
    const k=(rand()-.5)*18+fold[y]+seam[x]
    for(let j=0;j<3;j++)pixels.data[i+j]+=k
  }
  c.putImageData(pixels,0,0)
  const atlas=new THREE.CanvasTexture(sheet)
  atlas.colorSpace=THREE.SRGBColorSpace
  atlas.anisotropy=4
  return atlas
}

export function eveningPaper(body,eye,waist,turn,map=plates()){
  const p=[],uv=[],idx=[],col=[]
  for(const side of [-1,1])for(let layer=0;layer<3;layer++){
    const start=p.length/3,n=12,m=16
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,v=j/m,h=(.5-v)*.327
      const d=u*.222,edge=u**4*(.5-v)**2*4
      const bow=.012*Math.sin(u*Math.PI)*(.76+.24*Math.cos(v*6))
      const curl=edge*(.009+.004*side+.002*layer)
      const crease=.004*Math.abs(v-.5)-.0012*Math.exp(-Math.abs(v-.5)*24)
      const offset=layer*(.0012+.002*edge)
      p.push(side*(.947*d-.003*edge+layer*.0009*u),h+.004*side*u*u-layer*.0008,.462-.32*d+.373*h+bow+crease-curl-offset)
      const page=layer===2?(side>0?2:3):(side>0?1:0)
      const a=side>0?u:1-u
      uv.push((page%2+.006+.988*(layer===2?1-a:a))*.5,1-(Math.floor(page/2)+.006+.988*v)*.5)
      const light=(side>0?.74:.86)*(.98-.21*v+.1*Math.sin(5*u)-.2*edge)*(layer===1?.65:1)
      col.push(light,light*.79,light*.68)
      if(i<n&&j<m){
        const b=start+j*(n+1)+i
        idx.push(b,b+n+1,b+1,b+1,b+n+1,b+n+2)
      }
    }
  }
  const geometry=new THREE.BufferGeometry()
  for(const [name,values,size] of [['position',p,3],['uv',uv,2],['color',col,3]])geometry.setAttribute(name,new THREE.Float32BufferAttribute(values,size))
  geometry.setIndex(idx)
  const paper=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({map,vertexColors:true,side:THREE.DoubleSide}))
  paper.name='Line 24 • Evening Star'
  paper.position.y=eye-.267-waist
  paper.rotation.y=turn
  body.add(paper)
  // Leave the entire grip between the fingers fixed. A gust from the
  // opening doors briefly lifts the loose corners above the masthead.
  const pos=geometry.attributes.position
  pos.setUsage(THREE.DynamicDrawUsage)
  const corners=[]
  for(let i=0;i<p.length;i+=3){
    if(p[i+1]<.075)continue
    const bend=((p[i+1]-.075)/.09)**2*(p[i]/.211)**2
    corners.push([i,bend])
  }
  return (time,swing,wait,x)=>{
    const gust=Math.max(0,1-Math.abs(2.06-wait)*1.67)
    const roll=.003*Math.sin(time*2.3)+swing*.045
    for(const [i,bend] of corners){
      const lift=bend*(roll+gust*(.013+.006*Math.sin(time*24+9*p[i])))
      pos.array[i+1]=p[i+1]-.38*lift
      pos.array[i+2]=p[i+2]+lift
    }
    pos.needsUpdate=true
    const glow=.5+.5*Math.cos(x*Math.PI/6)
    paper.material.color.setRGB(.95+.19*glow,.96+.09*glow,1.14-.15*glow)
  }
}
