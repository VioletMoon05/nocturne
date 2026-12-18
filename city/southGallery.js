import { TAU, HALF, tint, sin, cos, random } from './draft.js'
import { patch } from './pigment.js'
import { balcony, planter, vines, glass, brick } from './madisonGlass.js'
import { cascade, pendant } from './southGarden.js'
import { lettering } from './southInk.js'

const ends=[-1,1]
const ink=0x141a28,iron=0x272236,brass=0xb1784f,gold=0xfcb56e,ivory=0xffdfad
const houses=[
  [0x5a293e,0xb88360,0x7e233f,0xf78765],
  [0x1a4145,0x968a6a,0x21495b,0x73d2ac],
  [0x4f4843,0xb68a66,0x254050,0xf7a056],
  [0x422536,0x995044,0x76505f,0xf89375],
  [0x202742,0x796b68,0x343957,0xbfbfff]
]

function lantern(ctx,d,x,z,color){
  d.block(x,.704,z-.048,.273,1.948,.12,iron,'metal',.019)
  for(const k of ends){
    const h=1.726+k*.647
    d.block(x,h-.026,z,.278,.039,.142,brass,'metal')
    d.rod([x-.124,h,z+.084],[x,h+.179*k,z+.054],.023,brass,'metal',5)
    d.rod([x+.124,h,z+.084],[x,h+.179*k,z+.054],.023,brass,'metal',5)
    d.column(x,h+k*.094,z+.039,.025,.071,brass,'metal',.018,6)
  }
  for(let j=-1;j<=1;j++){
    const h=1.093-.202*Math.abs(j)
    const u=x+.074*j
    d.column(u,1.739-h/2,z+.076,.026,h,j===0?ivory:color,'diffuser',.031,6)
    d.column(u,1.736+h/2,z+.076,.035,.06,brass,'metal',.015,6)
  }
  ctx.glow(...d.world(x,1.791,z+.088),color,1.159,.22,'porch')
}

// Counterweights, mail slots, tubular paired hand pulls and flush
// protective plates sit within the original half-metre door recess.
function pull(d,s,c) {
  const x=.172*s
  d.panel(x,.783,-.187,.26,1.286,ink,'metal')
  d.panel(x,.822,-.177,.222,1.197,brass,'metal')
  d.panel(x,.867,-.171,.182,1.131,c,'metal')
  for(const y of [1.052,1.883]){
    d.rod([x,y,-.194],[x,y,.06],.05,brass,'metal',6,.031)
    d.rod([x,y,-.16],[x,y,-.114],.083,gold,'metal',7,.086,true)
  }
  d.column(x,1.051,.031,.031,.827,gold,'metal',.031,8)
  d.column(x,1.217,.031,.037,.52,0x604137,'metal',.037,8)
  for(const y of [1.15,1.201,1.744,1.797])d.column(x,y,.031,.039,.019,gold,'metal',.039,7)
  d.panel(s*.702,.296,-.218,.948,.327,brass,'metal')
  d.panel(s*.702,.318,-.209,.893,.281,c,'metal')
  d.panel(s*.714,.413,-.193,.558,.097,ink,'metal')
  d.block(s*.712,.477,-.171,.628,.076,.073,brass,'metal',.017)
}

export function threshold(ctx,d,style,theme){
  const [c,trim,velvet,light]=houses[theme]
  for(const s of ends){
    const x=s*(style===0?1.789:style===3?1.951:1.795)
    lantern(ctx,d,x,.311,light)
    if(style)pull(d,s,c)
    for(const j of [1,2,3]){
      const u=j*3.016*s
      // A pale stone base in the kick zone, green bronze fluting
      // rising to a square capital and a narrow sheet of bevelled brass.
      d.block(u,.061,.259,.421,.336,.283,trim,'metal',.042)
      d.block(u,.367,.324,.386,.072,.164,brass,'metal',.029)
      d.panel(u,.433,.36,.194,2.531,iron,'metal')
      for(let k=-1;k<=1;k++)d.column(u+.067*k,.435,.381,.016,2.482,k===0?trim:brass,'metal',.017,5)
      d.block(u,2.669,.291,.319,.113,.202,brass,'metal',.021)
      d.block(u,2.776,.284,.373,.046,.236,trim,'metal',.021)
      d.block(u,2.819,.311,.387,.092,.185,velvet,'metal',.021)
      for(const k of ends){
        const a=u+.114*k
        d.rod([a,.679,.397],[u,.562,.393],.018,gold,'metal',4)
        d.rod([a,.673,.397],[u,.793,.393],.018,gold,'metal',4)
      }
    }
  }
}

function carriage(ctx,d,s,palette,id) {
  const [wall,stone,drape,light]=palette
  const center=s*7.687
  const r=random(763+id*47+s)
  const low=6.546
  // A line of flush lamps under the fascia. Brass brackets return to
  // the pier on both sides, with small tufts escaping the planter.
  d.block(center,low-.263,.616,8.306,.272,1.413,wall,'metal',.164)
  d.block(center,low-.251,1.283,8.031,.027,.156,brass,'metal')
  for(let j=-1;j<=1;j++){
    const x=center+j*2.703
    d.rod([x,low-.839,.293],[x,low-.26,1.179],.044,brass,'metal',5)
    d.rod([x+.066,low-.619,.356],[x+.066,low-.266,1.073],.028,brass,'metal',5)
    d.column(x+.394,low-.334,.893,.168,.078,brass,'metal',.197,8)
    d.disc(x+.394,low-.337,.893,.132,.132,ivory,'shade',8)
  }
  planter(d,id+9,center+s*.6,low+.129,1.161,1.163,.629)
  for(const n of ends)cascade(d,center+s*.6+n*.42,low+.121,1.221,.629+.304*r(),id*2+n,id%2===0)
  for(const n of ends){
    const x=center+1.874*n
    d.block(x,4.032,.328,.108,2.418,.218,stone,'metal')
    d.panel(x,4.168,.462,.064,1.958,brass,'metal')
  }
  ctx.glow(...d.world(center+.394,6.228,1.106),light,2.108,.167,'porch')
}

// Each bay contains a pair of independently lit parlours. The drawing is
// nearly square, so split a broad reveal at a structural mullion rather
// than stretching one room across the whole frontage.
const rooms=[4,7,3,10,8,6,9,2,1,11,0,5]
const lamps=[.693,.89,1.119,.964,.538,.36,.917,.651,.47,1.074,.864,.715]
function apartment(ctx,d,x,y,z,w,tinting,id,k) {
  const [wall,trim,drape,light]=tinting
  const profile=(id+k)%4
  const lift=profile===3?1.824:1.981
  const half=(w-1.31)/2
  const recess=id%2?0:.294
  d.at(x,y,z,0,()=>{
    d.block(0,0,.114,w,3.466,.651,wall)
    brick(d,0,.027,.446,w-.021,3.376,profile,.978)
    for(const s of ends){
      d.block((w*.5-.176)*s,.071,.478,.249,3.289,.21,trim)
      d.block((w*.5-.176)*s,2.911,.511,.272,.331,.298,trim,'stone',.053)
      d.panel((w*.5-.176)*s,.36,.593,.076,2.481,brass,'metal')
    }
    const w0=w-1.34
    d.block(0,.382,.509,w0+.238,2.373,recess+.271,iron,'metal',.019)
    const face=.829+recess
    d.block(0,.468,face-.193,w0+.089,2.226,.392,wall,'metal')
    const pane=(w0-.211)/2
    d.block(0,.496,face+.085,.214,2.118,.272,trim,'stone',.036)
    d.panel(0,.681,face+.227,.062,1.822,brass,'metal')
    for(const s of ends){
      const r=(id+4*k+2*s+3)%rooms.length
      glass(d,(w0-pane)*.5*s,.531,face+.009,pane,lift,rooms[r],lamps[r],0,1,pane>2?2:1,profile%3)
    }
    d.block(0,.323,face-.043,w0+.477,.163,.637,trim)
    d.block(0,2.632,face-.139,w0+.487,.152,.847,trim)
    d.block(0,2.786,face-.112,w0+.579,.068,.931,brass,'metal')
    if((id+6*k)%7===0&&k===1)velvet(d,0,2.663,face+.284,w0+.161,drape)
    if(profile%2) {
      const p=t=>[Math.cos(t)*(half+.137),2.798+.492*sin(t),face+.401]
      const points=Array.from({length:11},(_,i)=>p(i*Math.PI/10))
      d.face(points,drape,'metal')
      d.chain(points,.047,brass,'metal',5)
      for(let i=1;i<=6;i++)d.rod([0,2.798,face+.483],p(i*Math.PI/7),.018,gold,'metal',4)
    }
    if((id+k)%3!==2)balcony(d,0,.44,face+.011,w0+.457,1.071,profile)
    if((id+k)%4===0) {
      planter(d,id,w*.114,1.212,face+1.109,1.403,.739)
      vines(d,id+4,.108*w,1.25,face+1.216,2.11,.717)
    }else if(profile===2){
      planter(d,id,-.169,.408,face+.321,1.103,.719)
    }
    if(k===0&&profile===1) {
      d.rod([-.811,2.836,face+.127],[-.811,2.836,face+.726],.04,brass,'metal',5)
      pendant(ctx,d,-.811,2.834,face+.701,.756,ivory)
      ctx.glow(...d.world(-.811,2.429,face+.786),light,2.032,.198,'porch')
    }
    d.block(0,3.332,.419,w+.004,.09,.521,trim)
    d.block(0,3.421,.483,w+.006,.07,.742,wall,'metal')
  })
}
function scallop(ctx,d,x,y,z,w,r,c){
  // The canvas and the brass apron project above the existing pavement.
  // Keep the camera out of their interior without closing the doorway.
  const [X,Y,Z]=d.world(x,y-.197,z+r*.5)
  const a=Math.abs(d.c),b=Math.abs(d.s)
  ctx.nav.wall(X,Y,Z,w*a+r*b,.767,w*b+r*a)
  const p=(i,h=0)=>[x+w*(i/20-.5),y+h+.397*sin(i*Math.PI/20),z+r*sin(i*Math.PI/20)]
  for(let i=0;i<20;i++){
    const A=p(i),B=p(i+1)
    const C=[B[0],y+.524,z-.284],D=[A[0],y+.524,z-.284]
    const color=tint(c,i%2?1.26:.629)
    patch(d,[A,B,C,D],[color,color,tint(c,.343),tint(c,.62)],'shade')
    patch(d,[A,p(i,-.185),p(i+1,-.185),B],[color,ink,ink,color],'shade')
    d.rod(A,B,.027,gold,'lamp',4)
    if(i%2)d.rod(A,D,.018,brass,'metal',4)
    if(i%4===2) {
      const [u,v,a]=p(i,-.144)
      d.column(u,v-.08,a,.031,.153,gold,'metal',.018,6)
      d.column(u,v-.133,a,.026,.06,ivory,'lamp',.061,6)
    }
  }
  for(const s of ends){
    const [u,v,b]=p(10+6*s)
    d.rod([u,y-.747,.282],[u,v,b],.043,brass,'metal',5)
  }
}

function gallery(ctx,d,style,id,full) {
  const palette=houses[id]
  const [wall,stone,drape,light]=palette
  threshold(ctx,d,style,id)
  for(const s of ends)carriage(ctx,d,s,palette,id*5+s)
  if(style!==0)scallop(ctx,d,0,3.292,.313,5.839,2.345,drape)
  for(const h of [6.514,6.721]){
    d.block(0,h,.286,24.376,.108,.819,wall,'metal')
    d.panel(0,h+.038,.711,24.31,.023,gold,'lamp')
  }
  if(full){
    const n=id%2===0?5:4
    const w=24.104/n
    for(let k=0;k<2;k++){
      for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*w
        apartment(ctx,d,x,6.821+3.492*k,.217,w,palette,7*id+5*j+3*k,k)
      }
    }
    for(let j=0;j<=n;j++){
      const x=w*(j-n*.5)
      d.block(x,6.85,.533,.32,6.973,.482,stone,'stone',.056)
      d.block(x,13.654,.512,.504,.344,.632,wall,'metal',.053)
      d.panel(x,6.925,.796,.065,6.343,brass,'metal')
    }
    for(const k of [0,1,2])d.block(0,13.832+k*.122,.543,24.522,.12,1.076+k*.237,k===1?brass:wall,'metal')
  }else{
    for(let j=-1;j<=1;j++){
      const x=j*7.427
      const z=.452
      const w=j===0?4.658:4.323
      balcony(d,x,7.155,z,w,1.61,(id+j+4)%4)
      planter(d,id+3,x+j*.873,7.919,z+1.571,1.776,.876)
      d.rod([x,6.153,.391],[x,6.982,1.719],.065,brass,'metal',5)
      if(j!==0)continue
      for(const s of ends)pendant(ctx,d,s*1.314,6.966,1.562,.944,ivory)
    }
  }
}

// A succession of deep crimson galleries towards Riverside. Hung
// swags and gathered ends turn back into each individual loggia.
function velvet(d,x,y,z,w,c){
  const p=(i,j)=>{
    const t=i/22,u=j/3
    const r=.183+.622*(Math.sin(Math.PI*t)**1.831)
    const f=Math.cos(t*9.342*Math.PI)
    return [x+(t-.5)*w,y-r*u+.019*f,z+.061*f+.104*u]
  }
  for(let i=0;i<22;i++){
    const shade=.667+.311*cos(i*.712*HALF)
    for(let j=0;j<3;j++){
      const a=tint(c,shade*(.84+.168*j)),b=tint(c,shade*(.617+.167*j))
      patch(d,[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],[a,b,b,a],'shade')
    }
    d.rod(p(i,3),p(i+1,3),.024,brass,'lamp',4)
  }
  for(const s of ends){
    const X=x+s*(w*.5-.163)
    for(let i=0;i<7;i++){
      const t=i*.061
      const k=i%2===0?.056:.009
      const color=i%2===0?tint(c,1.232):tint(c,.434)
      const p=(t,b)=>[X-s*t,y-b,z+t+.132+k]
      const n=(t,b)=>[X+s*(.085-.279*t),y-b,z+.123+t*.391+k]
      d.face([p(t,.075),n(t,1.56),n(t+.061,1.56),p(t+.061,.075)],color,'shade')
      d.face([n(t,1.56),p(t,.01+2.181),p(t+.061,2.196),n(t+.061,1.56)],color,'shade')
    }
    d.column(X,y-1.623,z+.168,.131,.125,brass,'metal',.136,8)
    d.column(X-.147*s,y-1.949,z+.237,.081,.282,gold,'lamp',.019,7)
  }
}

export const row=(style,theme,full=false)=>(ctx,d)=>gallery(ctx,d,style,theme,full)
export function riverside(ctx,d){
  gallery(ctx,d,2,0,true)
  for(let j=-2;j<=2;j++){
    const x=j*4.821
    if(j%2===0){
      velvet(d,x,10.076,1.613,4.398,0xb72c41)
      d.block(x,10.063,1.183,4.621,.181,1.871,iron,'metal',.138)
      d.panel(x,10.107,2.139,4.316,.072,gold,'lamp')
      pendant(ctx,d,x,10.063,1.834,.971,ivory,.483)
    }else{
      d.block(x,11.519,1.667,.348,1.827,.652,wallRed,'metal')
      d.rod([x,12.972,.817],[x,12.972,2.138],.043,brass,'metal',6)
      pendant(ctx,d,x,12.971,2.041,1.263,ivory)
    }
  }
  lettering(d,6,0,5.731,.431,6.12,.771)
  d.block(0,5.661,.123,6.267,.911,.576,iron,'metal')
}
const wallRed=0x682839
