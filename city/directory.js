import * as THREE from 'three'
import { Draft, BLACK, BRONZE, BRASS, CREAM, TAU, random } from './draft.js'
import { ROOF, WALK } from './navigation.js'
import { lamp } from './ornament.js'

// Both boards are read facing the avenue (+Z). Printed left is east and
// printed up is south. The enamel guide star marks the actual viewing spot.
// Compress the two tram approaches at the edge of the plate. The downtown
// blocks, elevated stairs, walking directions and both brass pins share one
// continuous coordinate system. World east is to the viewer's left.
const X=x=>x<-96?1389.6+(-96-x)*1.848:x<-72?1301.28+(-72-x)*3.68:
  x<=72?852-6.24*x:x<=96?402.72-(x-72)*4.76:288.48-(x-96)*3.36
const Y=z=>654-4.46*z
const brass='#cd904f', gilt='#ffce7a', cream='#ffe6ae', sky='#9edde0'
const lapis='#0a1930', teal='#104157', cherry='#e54a38'

const mint='#89e1b7',bottle='#0f3d3c'
function enamel(art,rivergate) {
  if(typeof document==='undefined')return null
  const page=document.createElement('canvas')
  page.width=1600;page.height=1090
  const g=page.getContext('2d')
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const border=(c,x,y,w,h,line=2)=>{g.strokeStyle=c;g.lineWidth=line;g.strokeRect(x,y,w,h)}
  const dot=(c,x,y,r)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}
  const path=(vertices,c,w=0)=>{
    g.beginPath();g.moveTo(...vertices[0])
    for(let j=1;j<vertices.length;j++)g.lineTo(...vertices[j])
    if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}
    else {g.fillStyle=c;g.fill()}
  }
  const type=(text,x,y,size,color=cream,family='Georgia',tracking=1)=>{
    g.font='500 '+size+'px '+family
    g.textAlign='center';g.textBaseline='middle';g.fillStyle=color
    g.letterSpacing=tracking+'px'
    g.fillText(text,x,y+1)
  }
  const sans=(text,x,y,size,c=cream,k=1)=>type(text,x,y,size,c,'"Trebuchet MS", sans-serif',k)
  function rotated(x,y,angle,draw) {
    g.save();g.translate(x,y);g.rotate(angle);draw();g.restore()
  }
  const diamond=(x,y,m,c)=>path([[x,y-m],[x+m,y],[x,y+m],[x-m,y]],c)
  const stepped=(x,y,w,h,c,r=16)=>{
    w/=2; h/=2
    path([[x-w+r,y-h],[x+w-r,y-h],[x+w,y-h+r],[x+w,y+h-r],
      [x+w-r,y+h],[x-w+r,y+h],[x-w,y+h-r],[x-w,y-h+r]],c)
  }
  const rule=(x,y,w)=>{
    rect(brass,x-w/2,y-1,w,2)
    diamond(x,y,10,lapis)
    diamond(x,y,6,gilt)
  }
  const grad=g.createLinearGradient(0,0,1600,1090)
  grad.addColorStop(0,'#112740');grad.addColorStop(.58,lapis);grad.addColorStop(1,'#15182d')
  rect(grad,0,0,1600,1090)
  for(const a of [14,22,29])border(a===22?gilt:brass,a,a,1600-2*a,1090-2*a,a===22?3:1)
  for(const x of [30,1570]) for(const y of [30,1060]) {
    diamond(x,y,17,brass);diamond(x,y,10,lapis);diamond(x,y,6,gilt)
  }
  type('NOCTURNE',800,90,71,cream,'Georgia',15)
  for(const s of [-1,1]){
    for(let n=0;n<4;n++){
      const out=369-n*26
      path([[800+s*297,73+n*10],[800+s*out,73+n*10],[800+s*(out+11),66+n*10]],gilt,3)
    }
    rule(800+s*550,122,229)
  }
  sans('CROWN DISTRICT',250,84,29,gilt,4)
  sans('STREET GUIDE',1319,84,27,gilt,3)
  stepped(1460,84,41,44,brass,6)
  stepped(1460,84,36,39,lapis,6)
  type('M',1460,84,32,cream,'Georgia',0)
  border(brass,58,155,1484,816,3)
  border(brass,64,161,1472,804,1)
  g.save()
  g.beginPath();g.rect(67,164,1466,798);g.clip()
  rect('#142740',67,164,1466,798)
  for(let x=67;x<1540;x+=19)rect('#162b46',x,164,1.1,798)
  for(let y=164;y<970;y+=19)rect('#162b46',67,y,1466,1.1)

  // The gilded plates are address markers. Cool inlays identify another
  // level of the same building. Match the physical direction of each door.
  function plaque(x,y,w=202,h=146,tone='#302435'){
    stepped(x,y,w+23,h+23,'#3d5669',21)
    stepped(x,y,w+20,h+20,'#223449',20)
    stepped(x,y,w+11,h+11,'#394e61',19)
    stepped(x,y,w+9,h+9,'#14243c',18)
    stepped(x,y,w,h,brass,16)
    stepped(x,y,w-6,h-6,'#241929',14)
    stepped(x,y,w-13,h-13,brass,13)
    stepped(x,y,w-15,h-15,tone,12)
  }
  const entry=(x,y,s=1)=>path([[x-9,y+s*7],[x+9,y+s*7],[x,y-s*8]],gilt)
  const returnArrow=(x,y,s=1,c=gilt)=>{
    path([[x+s*12,y],[x-s*9,y-10],[x-s*9,y+10]],c)
  }
  const a=X(0),b=X(48),c=X(96),d=X(-48),e=X(-96)
  const mid=Y(0),f=Y(48),r=Y(-48),track=X(-24)
  const floor=(x,y,title,h=48)=>{
    stepped(x,y+64-h/2,181,h,teal,10)
    rect(sky,x-90,y+63-h,180,2)
    sans(title,x,y+65-h/2,23,sky,.25)
  }
  function two(x,y,title,below,size=26){
    plaque(x,y)
    type(title,x,y-25,size,gilt,'Georgia',.5)
    rule(x,y,134)
    sans(below,x,y+29,23,cream,.4)
  }
  // Street-level places and their upstairs neighbours.
  plaque(a,mid)
  if(art){
    // The pin is a real brass stud at each board's actual viewing point.
    // Leave the top of this plaque free for both versions of the stud.
    type('HOTEL',a,mid-10,25,gilt,'Georgia',2.2)
    sans('Lantern Passage',a,mid+14,19,cream,.13)
    floor(a,mid,'Opal Room',37)
    rotated(a+107,mid+14,-Math.PI/2,()=>entry(0,0))
    entry(X(-1),mid+72)
  }else{
    type('HOTEL',a,mid-3,30,gilt,'Georgia',2.2)
    floor(a,mid,'Opal Room')
  }
  for(const u of [-5.52,5.52])entry(X(u),mid-72,-1)
  if(art){
    plaque(a,f)
    sans('Aster Court',a,f-42,22,cream,.47)
    type('CAFÉ JUNE',a,f+2,26,gilt,'Georgia',.5)
    sans('Violetta',a,f+38,22,cream,.5)
    for(const s of [-1,1]){
      rotated(a+s*107,f-39,-s*Math.PI/2,()=>entry(0,0))
      diamond(a+71*s,f-42,4,gilt)
    }
    entry(X(-2),f-72,-1)
  }else two(a,f,'CAFÉ JUNE','Coffee & cake',27)
  entry(a,f+72)
  plaque(b,f)
  type('THE ROYALE',b,f-39,25,gilt,'Georgia',.2)
  sans('Cinema',b,f-9,22)
  floor(b,f,'Clock tower')
  entry(b,f+72)
  plaque(b,mid)
  type('VINCENT',b,mid-40,25,gilt)
  sans(art?'Arcadia Books':'Barber shop',b,mid-8,22)
  floor(b,mid,'Meridian')
  entry(b,mid-72,-1)
  if(art)rotated(b+107,mid, -Math.PI/2,()=>entry(0,0))
  two(d,mid,'MONARCH','Motor salon')
  entry(d,mid-72,-1)
  if(art){
    two(d,f,'RECITAL ROW','Record shops',23)
    entry(d,f+72)
    two(a,r,'BRINDLE LANE','The Ruby',22)
    entry(a,r-72,-1)
    entry(a,r+72,1)
    plaque(c,r-31,202,99)
    type('THE HERON',c,r-49,25,gilt,'Georgia',.5)
    sans('Look up',c,r-13,23,cream,.4)
    path([[c+97,r-31],[403,r-31],[403,mid+68]],sky,2)
    path([[403,mid+56],[393,mid+73],[413,mid+73]],sky)
  }
  plaque(b,r,202,146,teal)
  type('BALLROOM',b,r-27,24,sky)
  rule(b,r,139)
  sans('Dance floor',b,r+31,22,cream)
  plaque(c,mid,202,146,teal)
  for(const [radius,col] of [[35,brass],[32,lapis],[29,gilt],[27,lapis]])dot(col,c,mid-22,radius)
  for(let j=0;j<12;j++)rotated(c,mid-22,j*TAU/12,()=>rect(gilt,-1,-25,2,5))
  path([[c-11,mid-37],[c,mid-22],[c,mid-42]],cream,3)
  dot(cream,c,mid-22,3)
  sans('Observatory',c,mid+38,23,sky)
  // Mark all seven tram stops, and spread the lines to clear the avenue name.
  if(rivergate){
    const x=117
    rect('#103148',70,166,88,795)
    for(let y=172;y<962;y+=16){
      for(const u of [76,124])path([[u,y],[u+10,y-4],[u+22,y+1],[u+31,y-3]],'#245361',2)
    }
    if(art){
      rotated(x-23,355,-Math.PI/2,()=>sans('RIVERGATE',0,0,25,sky,5))
      rotated(x+11,355,-Math.PI/2,()=>sans('Vesper   •   Market',0,0,23,cream,.8))
      rotated(x-23,733,-Math.PI/2,()=>sans('BLACKWATER BRIDGE',0,0,22,sky,1.45))
      rotated(x+11,694,-Math.PI/2,()=>sans('The Sounding',0,0,23,cream,.9))
      for(let j=0;j<2;j++)path([[83,881+j*15],[94,890+j*15],[105,881+j*15]],sky,3)
    }else{
      rotated(x,362,-Math.PI/2,()=>sans('R I V E R G A T E',0,0,23,sky,.35))
      rotated(x,756,-Math.PI/2,()=>sans('VESPER    •    MARKET',0,0,21,sky,.45))
    }
  }
  const avenue=Y(24)
  rect(lapis,74,avenue-15,1452,30)
  for(const z of [20.7,27.3]){
    const s=z<24?1:-1,y=Y(z)+s*3
    rect(lapis,82,y-4,1436,8)
    for(const v of [-2,2])rect('#ecaa63',82,y+v,1436,1.8)
    for(let i=-3;i<=3;i++){
      const x=X(i*48)
      dot(gilt,x,y,8);dot(lapis,x,y,5.3);dot(cream,x,y,3.4)
    }
    for(const x of [178,409,733,1078,1275,1451])returnArrow(x,y,s,gilt)
  }
  sans('EAST GATE',186,avenue,21,gilt,2)
  sans('WEST STATION',1405,avenue,21,gilt,2)
  sans('STAR AVENUE',a,avenue,22,cream,3.4)
  if(rivergate)returnArrow(95,avenue,-1,sky)
  returnArrow(1511,avenue,1,gilt)
  // A lift and four sky crossings begin at the Opal Room.
  const skybridge=(x,y,w,name)=>{
    rect(lapis,x-w*.5,y-19,w,38)
    for(const s of [-1,1])rect(sky,x-w*.5,y+s*18,w,2)
    sans(name,x,y,20,sky,.1)
  }
  skybridge((a+b)*.5,mid+38,a-b-184,'Sky bridge')
  skybridge((b+c)*.5,mid+38,b-c-184,'Walk')
  for(const y of [avenue,Y(-24)]){
    const x=b-73
    for(const s of [-1,1])rect(sky,x+s*5,y-54,2,110)
    if(y===avenue){
      rect(lapis,x-38,y-50,26,100)
      rotated(x-25,y,-Math.PI/2,()=>sans('Glass walk',0,0,17,sky,.25))
    }
  }
  const y=Y(15)
  stepped(a,y,55,34,gilt,7);stepped(a,y,51,30,lapis,5)
  sans('Lift',a,y,20,cream)
  const balloonY=Y(-10.68),air=X(-18.82)
  rect(teal,a+89,balloonY-7,32,14)
  dot(sky,air,balloonY-11,14)
  path([[air-13,balloonY-5],[air+13,balloonY-5],[air+4,balloonY+9],[air-4,balloonY+9]],sky)
  rect(sky,air-4,balloonY+12,8,5)
  rect(lapis,a+58,balloonY+18,82,22)
  sans('Balloon',a+99,balloonY+29,18,sky,.1)

  rotated(X(96),Y(48),0,()=>{
    g.scale(.819,.67)
    const paint='#8f3641'
    for(const s of [-1,1]){
      path([[s*21,29],[s*56,65]],brass,4)
      path([[s*26,29],[s*61,65]],gilt,1.5)
      rect(brass,s*32-7,27,14,19)
      for(let k=0;k<3;k++)rect(gilt,-42,46+6*k,84,1.5)
    }
    path([[-71,-99],[71,-99]],brass,3)
    path([[6,-97],[-21,-84],[4,-66],[27,-84],[6,-97]],gilt,3)
    stepped(0,-17,123,106,brass,11)
    stepped(0,-17,116,101,paint,10)
    stepped(0,-65,132,14,gilt,5)
    stepped(0,-70,93,20,brass,6)
    rect(lapis,-21,-79,42,19)
    sans('24',0,-70,18,cream,1)
    for(let i=-1;i<=1;i++){
      const w=i?27:34
      stepped(i*35,-31,w+4,46,brass,4)
      stepped(i*35,-31,w,42,cream,4)
    }
    rect(gilt,-59,-4,118,3)
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)path([[s*(53-i*4),6+i*6],[s*18,6+i*6]],gilt,2.7)
      dot(cream,s*45,27,3.6)
    }
    dot(lapis,0,12,14);dot(gilt,0,12,11);dot(cream,0,12,8)
    rect(gilt,-65,33,130,5)
    sans('LINE 24',0,85,34,gilt,3)
  })


  // The local runs above the avenue. Its stair symbols sit exactly where
  // the player enters, on the west curb at the south end of each station.
  const railMark=(x,y,r=13)=>{
    stepped(x,y,r*2,r*2,mint,4)
    stepped(x,y,r*2-4,r*2-4,bottle,3)
    path([[x-r*.68,y+r*.54],[x-r*.20,y+r*.54],[x-r*.20,y],
      [x+r*.23,y],[x+r*.23,y-r*.51],[x+r*.71,y-r*.51]],mint,3)
  }
  for(let y=Y(96);y<Y(-48);y+=15)rect(bottle,track-12,y,24,5)
  rect(bottle,track-9,Y(96),18,Y(-48)-Y(96))
  for(const s of [-1,1])rect(mint,track+s*6,Y(96),2,Y(-48)-Y(96))
  for(const z of [96,-48]){
    const x=X(-32.14),y=Y(z+9.504),stop=Y(z)
    const target=X(-48)
    stepped(track,stop,28,36,bottle,5)
    for(const s of [-1,1]){
      rect(mint,track+s*8,stop-12,2,25)
      rect(mint,track-8,stop+11*s,16,3)
    }
    path([[track,stop],[x,stop],[x,y]],mint,3)
    railMark(x,y)
    const title=z>0?'SOUTH FOUNDRY':'LARKSPUR'
    stepped(target+12,stop,201,83,mint,13)
    stepped(target+12,stop,196,78,bottle,12)
    type(title,target+12,stop-12,z>0?19:24,cream,'Georgia',.35)
    sans('Elevated',target+12,stop+14,19,mint,2)
  }
  for(const y of [Y(48),Y(0)]){
    rect(bottle,track-15,y-64,30,128)
    rotated(track,y,-Math.PI/2,()=>sans('THE LARK',0,0,20,mint,2))
  }
  const street=(s,y,x=a)=>{
    rect('#142740',x-100,y-16,200,32)
    sans(s,x,y,20,'#a5bbce',3.5)
  }
  street('BELMONT',Y(72))
  street('CROWN',Y(-24)-1)
  street('LEXINGTON',Y(-24),track+110)
  rotated(X(24),mid-24,-Math.PI/2,()=>sans('PARK',0,0,19,'#a5bbce',4))
  rotated(X(72)+17,mid-24,-Math.PI/2,()=>sans('MERCER',0,0,19,'#a5bbce',2))
  // Read east to west from the hotel lift. A twin pair of little arrows
  // makes the direction of the connected roof walks clear at a glance.
  type('ROOFTOP PROMENADE',562,209,25,gilt,'Georgia',5)
  for(const x of [258,867])rule(x,209,178)
  for(const [x,t] of [[288,'Observatory'],[554,'Meridian'],[852,'Opal Room']])type(t,x,259,32,sky,'Georgia',.5)
  for(const x of [437,703]){
    rect(gilt,x-21,257,50,3)
    returnArrow(x-28,258,-1,gilt)
  }
  // Tickets and orientation, kept away from the main junction.
  if(!art)rotated(e,430,0,()=>{
    for(const s of [-1,1]){
      path([[s*80,0],[s*41,0],[s*9,-7]],brass,3)
      path([[s*89,-8],[s*39,-9],[s*19,-14]],gilt,3)
    }
    diamond(0,-7,10,gilt)
    sans('TRAMWAY',0,30,21,gilt,3)
  })
  if(art){
    plaque(e,mid,171,143)
    type('HERALD',e,mid-20,23,gilt)
    rule(e,mid,104)
    sans('Press',e,mid+28,21,cream)
    entry(e,mid-72,-1)
  }
  // Welcome plaque and the two-line interchange symbol.
  if(art){
    rotated(e,r-31,0,()=>{
      stepped(0,0,196,105,bottle,13)
      border('#4d8778',-88,-43,176,86,1)
      railMark(-59,-15,15)
      type('THE LARK',19,-14,20,mint,'Georgia',.2)
      sans('West stairs',0,19,23,cream,.5)
    })
    // Districts beyond the edge of the brass plate. The engraved arrows
    // agree with the compass and point away from the actual mapped blocks.
    function pointer(x,y,name,turn){
      rotated(x,y,0,()=>{
        stepped(0,0,239,49,gilt,11)
        stepped(0,0,235,45,'#292538',10)
        const side=Math.cos(turn)<-.01?-1:1
        rect(brass,side*68,-16,1.5,32)
        sans(name,-side*22,0,23,cream,.05)
        rotated(side*93,0,turn,()=>{
          path([[-15,0],[4,0]],gilt,4)
          path([[-3,-10],[14,0],[-3,10]],gilt,3.5)
        })
      })
    }
    pointer(287,932,'Nacre Baths',Math.PI*.75)
    pointer(e,932,'Winter Garden',Math.PI*.5)
    pointer(e,455,'Madison Row',-Math.PI*.32)
  }else rotated(e,r,0,()=>{
    stepped(0,0,196,149,bottle,13)
    border('#4d8778',-88,-65,176,130,1)
    railMark(0,-38,18)
    type('THE LARK',0,0,23,mint)
    sans('Climb the',0,26,20,cream,.5)
    sans('west stairs',0,48,20,cream,.5)
  })

  const compassX=1385,compassY=278
  for(const [r,c] of [[85,brass],[82,lapis],[72,gilt],[71,lapis]])dot(c,compassX,compassY,r)
  for(let j=0;j<32;j++)rotated(compassX,compassY,j*TAU/32,()=>{
    if(j%4!==0)rect(brass,-1,-80,2,7)
    else {
      const r=j%8===0?78:51
      path([[0,-r],[11,-12],[0,0]],j===16?cherry:gilt)
      path([[0,-r],[-11,-12],[0,0]],j===16?'#b93c2a':brass)
    }
  })
  dot(gilt,compassX,compassY,9);dot(lapis,compassX,compassY,5)
  for(const [ch,x,y] of [['S',0,-99],['N',0,100],['E',-100,0],['W',100,0]])type(ch,compassX+x,compassY+y,28,gilt)

  g.restore()
  for(const [x,c,title,kind] of [[81,gilt,'STREET DOOR',0],[397,sky,'ROOFTOP',1],[670,cherry,'YOU ARE HERE',2],[997,gilt,'TRAM STOP',3],[1273,mint,'STAIRS',4]]){
    const symbol=x+18,y=1020
    if(kind===0)entry(symbol,y)
    if(kind===1)rect(sky,symbol-10,y-8,20,16)
    if(kind===2){dot(cream,symbol,y,12);dot(c,symbol,y,9)}
    if(kind===3){dot(gilt,symbol,y,12);dot(lapis,symbol,y,8);dot(cream,symbol,y,5)}
    if(kind===4)railMark(symbol,y,15)
    const w=[208,169,225,179,133][kind]
    sans(title,symbol+28+w*.5,y,23,cream,2.1)
  }

  const fleck=random(91013)
  for(let i=0;i<12864;i++) {
    rect(fleck()<.5?'rgba(237,197,158,.098)':'rgba(0,11,38,.17)',fleck()*1600,fleck()*1090,fleck()*1.5+.5,1.1)
  }
  const map=new THREE.CanvasTexture(page)
  map.colorSpace=THREE.SRGBColorSpace
  map.anisotropy=4
  return map
}

function board(ctx,d,x,eyeZ,y,z,w) {
  const h=w*1090/1600
  d.at(x,y,z,Math.PI,()=>{
    d.block(0,-h*.5-.081,-.183,w+.143,h+.162,.321,0x19182c,'marble',.049)
    d.block(0,-h*.5-.058,-.036,w+.121,h+.116,.057,BRONZE,'metal',.013)
    d.panel(0,-h*.5,0,w,h,0xffffff,'enamel',[[0,0],[1,0],[1,1],[0,1]])
    for(const s of [-1,1]) {
      d.block(s*(w*.5+.024),-h*.5-.058,-.002,.046,h+.116,.052,BRASS,'metal')
      d.block(0,s*(h*.5+.033)-.023,-.002,w+.116,.046,.052,BRASS,'metal')
      d.block(s*w*.292,h/2+.068,-.087,.044,.135,.062,BRONZE,'metal')
      d.rod([s*w*.292,h/2+.177,-.097],[s*w*.292,h/2+.167,.198],.019,BRASS,'metal',6)
      for(const t of [-1,1]) d.ball(s*(w*.5+.025),t*(h*.5+.035),.033,.015,.015,.011,0xffd285,'metal',8)
    }
    d.rod([-w*.373,h/2+.17,.191],[w*.373,h/2+.17,.191],.049,BRONZE,'metal',10,.049,true)
    d.rod([-w*.354,h/2+.131,.182],[w*.354,h/2+.131,.182],.021,CREAM,'lamp',8)
    lamp(ctx,...d.world(0,h/2+.076,.196),0xffad5a,.931,.116,1.9,.728)
    const u=(X(x)-800)*w/1600,v=(545-Y(eyeZ))*h/1090
    for(const [r,c,q] of [[16,BLACK,.008],[13,CREAM,.011],[10,0xf63824,.014]]) {
      d.rod([u,v,q-.004],[u,v,q],w*r/1600,c,'lamp',18,w*r/1600,true)
    }
  })
  ctx.nav.wall(x,y-h*.5-.269,z+.115,w+.146,h+.497,.32)
}

export function buildPlans(ctx) {
  const materials={...ctx.materials,enamel:ctx.ink(0xffffff,{map:enamel(ctx.art,ctx.rivergate),vertexColors:true,emissive:.63})}
  const d=new Draft(materials,'Nocturne • enamel district directory')
  board(ctx,d,4.052,9.958,ROOF+1.802,12.453,2.37)
  board(ctx,d,0,8.893,WALK+1.802,12.45,3.39)
  d.finish(ctx.scene)
}
