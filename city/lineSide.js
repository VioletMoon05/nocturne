import { Draft, HALF, TAU, cos, sin, tint } from './draft.js'
import { trim } from './larkCraft.js'
import { streetSightlines } from './streetSightlines.js'
import { iron, gunmetal, edge, slate, brass, rim, black } from './larkBrass.js'

const sides=[-1,1]
const blue=0x394b69, nickel=0x637185, shadow=0x070d19
const claret=0x452032, russet=0x693b37, oak=0x553639
const pine=0x164044, cast=0x18253a, lamp=0xffad5e

// Parcel, face, distance along the wall, setback, landing height, floor
// spacing, flights, ironwork and distance from the centre to each door.
// Doorways are on the surveyed centres of the corresponding window bays.
// With a two-bay landing the stairs alternate between those two centres.
const galleries=[
  [-1,-1,1,5.65,12.4,14.148,2.829,4,1,2.26],
  [-1,0,1,0,11.957,17.904,2.885,4,0,2.3738],
  [-1,1,1,2.533,12.484,19.19,3.3,3,2,2.2227],
  [-1,2,1,-1.12,13,15.175,3.342,4,1,2.057],
  [0,-2,3,2.1927,13,17.638,3.049,2,2,2.1927],
  [0,-1,3,4.7476,11.957,21.094,3.09,4,1,2.3738],
  [0,0,3,3.6954,13,15.04,3.295,2,2,1.8477],
  [0,1,3,-4.6532,12.536,18.855,4.339,3,0,2.057],
  [0,2,3,-5.025,13,15.498,3.504,4,2,2.01],
  [0,3,3,3.5092,13,15.329,3.419,3,0,2.057],
  [-3,1,2,5.025,13,16.043,3.777,3,2,2.01],
  [-2,0,0,-5.3414,12.895,25.54,3.41,4,1,1.7805],
  [-1,0,0,-0.2942,12.058,17.904,2.885,3,0,2.057],
  [-1,1,2,-2.3673,12.484,19.19,3.3,3,1,2.057],
  [2,1,2,-4.3855,13,15.558,3.534,4,0,2.1927],
  [3,1,2,5.025,13,15.791,3.65,2,1,2.01],
  [3,0,0,-5.368,13,16.413,3.961,4,0,2.684],
  [3,-2,1,-1.1561,13,14.881,3.196,4,1,2.3122],
  [3,-1,1,-5.2775,11.585,19.19,3.315,3,2,2.111],
  [3,1,1,7.035,13,15.791,3.65,2,2,2.01],
  [3,2,1,-3.062,13,15.476,3.493,3,0,2.057],
  [4,-2,3,3.7108,13,19.411,3.64,4,1,1.8554],
  [4,-1,3,5.025,13,15.922,3.726,4,2,2.01],
  [4,0,3,-5.7317,12.536,18.855,4.208,3,1,2.057],
  [4,2,3,-5.935,13,18.826,3.445,2,0,2.374],
  [4,-2,1,-5.3645,13,15.771,3.64,3,0,2.057],
  [4,-1,1,-5.025,13,15.922,3.726,4,2,2.01],
  [4,2,1,3.561,13,18.826,3.445,2,1,2.374],
  [4,3,1,-3.9124,13,15.215,3.362,3,0,2.057],
]

function pipe(d,a,b,r,color=gunmetal){
  d.rod(a,b,r,color,'metal',4)
}
function box(d,x,y,z,w,h,t,c) {
  d.block(x,y,z,w,h,t,c,'metal')
}
// A folded edge catches a sharp highlight when the whole tread is seen
// in silhouette. The bottom face stays cool against the amber windows.
function tread(d,x,y,z,w,t,h=.049){
  const a=x-w/2,b=x+w/2,u=z-t/2,v=z+t/2
  const plate=[[a,y,u],[a,y,v],[b,y,v],[b,y,u]]
  if(h>.06)trim(d,plate,10,false,0xc3cbda)
  else d.face(plate,blue,'metal')
  d.face([[a,y-h,u],[b,y-h,u],[b,y-h,v],[a,y-h,v]],cast,'metal')
  d.face([[a,y-h,v],[b,y-h,v],[b,y,v],[a,y,v]],nickel,'metal')
  d.face([[a,y-h,u],[a,y,u],[b,y,u],[b,y-h,u]],iron,'metal')
}

function stairs(d,level,rise,sign,style){
  const n=Math.round(rise/.229),base=level+.005
  const x=t=>sign*(t-.5)*2.954
  const y=t=>base+rise*t
  for(let k=0;k<n;k++) {
    tread(d,x((k+.5)/n),y((k+1)/n),1.212,2.947/n,.641,.041)
  }
  for(const depth of [.917,1.522]){
    pipe(d,[x(0),base-.104,depth],[x(1),y(1)-.104,depth],.077,slate)
    pipe(d,[x(0),base+.047,depth],[x(1),y(1)+.047,depth],.038,blue)
    const h=.955
    pipe(d,[x(-.02),y(-.02)+h,depth],[x(1.02),y(1.02)+h,depth],.036,nickel)
    // The landing upright at the end continues into the next flight.
    for(let i=level===0?0:1;i<=5;i++){
      const t=i/5
      pipe(d,[x(t),y(t)-.091,depth],[x(t),y(t)+h,depth],.027,gunmetal)
    }
  }
  if(style===1)pipe(d,[x(0),base+.391,1.533],[x(1),y(1)+.391,1.533],.024,brass)
}

function balustrade(d,y,style,extra){
  const w=2.815+extra,depth=1.617
  const span=(a,b,z,v,c,h,r=.031)=>pipe(d,[a,y+h,z],[b,y+h,v],r,c)
  for(const s of sides){
    const x=w*s
    span(x,x,.248,depth,edge,.936,.04)
    span(x,x,.248,depth,gunmetal,.451,.033)
    for(const z of [.487,1.076,depth])pipe(d,[x,y,z],[x,y+.963,z],.032,gunmetal)
  }
  span(-w,w,depth,depth,style===1?brass:nickel,.94,.042)
  span(-w,w,depth,depth,cast,.094,.048)
  for(let i=-3;i<=3;i++){
    const x=i*w/4
    pipe(d,[x,y+.082,depth],[x,y+.932,depth],.024,slate)
  }
  if(style===1) {
    for(let i=-4;i<4;i++){
      const x=i*w/4,to=(i+1)*w/4
      pipe(d,[x,y+.143,depth],[(x+to)/2,y+.711,depth],.016,blue)
      pipe(d,[(x+to)/2,y+.711,depth],[to,y+.143,depth],.016,blue)
    }
  } else {
    span(-w,w,depth,depth,style===0?edge:russet,style===0?.745:.51)
    for(let i=-4;i<4;i++){
      const x=(i+.5)*w/4
      pipe(d,[x,y+.081,depth],[x,y+(style===0?.745:.491),depth],.018,cast)
    }
  }
}

function galleryFloor(d,y,style,first,extra){
  tread(d,0,y,.3025,5.664+2*extra,.95,.092)
  for(const s of sides){
    const a=s*(2.157+extra*.5)
    tread(d,a,y,1.217,1.346+extra,.879,.092)
    box(d,s*(2.779+extra),y-.146,.802,.176,.115,1.738,cast)
    box(d,a,y-.118,1.588,1.347+extra,.121,.108,edge)
    // Iron knees take the load back to a pair of sockets in the mortar.
    const u=s*(2.418+extra)
    box(d,u,y-.853,.178,.211,.816,.51,iron)
    pipe(d,[u,y-.741,.241],[u,y-.121,1.552],.069,edge)
    pipe(d,[u,y-.483,.791],[u,y-.153,.791],.046,gunmetal)
    if(first)box(d,u,y-.93,.2,.313,.177,.498,slate)
  }
  if(first)tread(d,0,y,1.217,2.968,.879,.092)
  box(d,0,y-.098,1.617,5.711+2*extra,.108,.084,iron)
  balustrade(d,y,style,extra)
}

function landingDoor(ctx,d,x,y,sign,style,lit,floor){
  // A steel service door with its own little wire-glass transom, not a
  // light decal. The deep return cuts through the stone flutes behind it.
  const finish=style===1?pine:style===0?claret:cast
  // Blind the former window bay up to the next floor, including the
  // deeper western setbacks. Project a drip edge above the wired glass.
  box(d,x,y+.013,-.192,1.563,floor-.206,1.676,iron)
  box(d,x,y+.019,.674,1.341,2.374,.128,cast)
  const hood=y+2.394
  box(d,x,hood,.603,1.647,.129,.625,gunmetal)
  box(d,x,hood+.084,.907,1.669,.041,.063,brass)
  for(const s of sides){
    box(d,x+s*.612,y+.026,.742,.102,2.334,.103,blue)
    box(d,x+s*.616,y+.135,.794,.021,2.124,.033,edge)
  }
  for(let j=0;j<3;j++){
    const h=y+2.544+.095*j
    if(h<y+floor-.247)box(d,x,h,.679,1.174,.042,.088,slate)
  }
  d.at(0,0,.195,0,()=>{
  d.panel(x,y+.02,.553,1.017,2.241,finish,'metal')
  box(d,x,y+2.293,.488,1.306,.119,.501,blue)
  const honey=lit?0xf8a95d:0x332237
  for(const s of sides){
    for(const t of [0,1])d.panel(x+s*.218,y+.927+t*.494,.567,.395,.449,tint(honey,t?.79:1),'lamp')
    d.panel(x+s*.219,y+1.968,.569,.399,.209,lit?0x9f4d3f:0x151e35,'lamp')
  }
  d.panel(x,y+.124,.561,.864,.672,shadow,'metal')
  d.panel(x,y+.17,.567,.776,.591,finish,'metal')
  box(d,x+sign*.391,y+.798,.585,.071,.149,.056,brass)
  box(d,x+sign*.342,y+.882,.622,.161,.029,.036,rim)
  for(const s of sides){
    box(d,x+s*.443,y+.896,.575,.029,1.317,.031,edge)
    box(d,x+s*.219,y+.943,.581,.018,.892,.024,iron)
  }
  box(d,x,y+.863,.574,.934,.051,.063,gunmetal)
  box(d,x,y+1.876,.579,.901,.044,.071,edge)
  })
  if(!lit)return
  const u=x+sign*.761,v=y+1.893
  box(d,u,v-.261,.688,.243,.483,.326,iron)
  d.column(u,v-.135,.926,.104,.309,0xffc278,'lamp',.129,6)
  d.column(u,v+.169,.926,.172,.098,brass,'metal',.087,6)
  ctx.glow(...d.world(u,v+.024,1.058),lamp,1.965,.316,'gallery')
}

// The lowest flight ends in a short counterweighted ladder, retracted to
// leave the shops and their canopies clear. The opposite rod is the drain.
function returnPipes(d,sign,rise,height,style,extra){
  const x=2.352*sign,z=1.683
  for(const s of sides){
    pipe(d,[x+s*.328,-2.181,z],[x+s*.328,.946,z],.042,edge)
    pipe(d,[x+s*.328,-.104,z],[x+s*.328,-.104,.819],.049,slate)
  }
  for(let j=0;j<8;j++)pipe(d,[x-.328,-2.028+j*.264,z],[x+.328,-2.028+j*.264,z],.032,blue)
  pipe(d,[x,-.869,z],[x,-.869,.851],.063,gunmetal)
  const p=-(3.034+extra)*sign
  pipe(d,[p,-1.333,.712],[p,height+.669,.712],.078,style===1?russet:cast)
  for(let y=-1.251;y<height;y+=rise){
    pipe(d,[p,y,.71],[p,y,.067],.076,iron)
    d.column(p,y-.043,.712,.096,.086,brass,'metal',.096,6,0,false)
  }
  pipe(d,[p,-1.333,.712],[p,-1.607,.146],.078,gunmetal)
  pipe(d,[p,height+.669,.712],[p,height+.818,-.071],.078,edge)
}

function gallery(ctx,d,height,levels,style,sign,bays,spacing,extra){
  for(let n=0;n<=levels;n++){
    const y=n*height
    galleryFloor(d,y,style,n===0,extra)
    if(n<levels)stairs(d,y,height,sign,style)
    if(n===0 || n===levels-1 || n===1&&style===2){
      const lit=style===2?n===1:n===0
      landingDoor(ctx,d,-sign*spacing,y,sign,style,lit,height)
    }
    bays.push(d.batch('metal').i.length)
    sign=-sign
  }
  returnPipes(d,sign,height,height*levels,style,extra)
}


// Reservoirs at the mills sit on brackets cast into the cornice. The ones
// on hotel and warehouse roofs stand on their own four splayed iron legs.
// Preserve the silhouette of the high towers by using the first setbacks.
const corbels=[
  // i, j, face, centre on wall, wall depth, roof, radius, stain
  [-1,-1,1,-4.871,12.4,14.229,.853,0],
  [-1, 0,1, 5.721,11.957,17.911,1.036,1],
  [-1, 1,1,-5.481,11.585,19.177,1.154,0],
  [ 0, 2,3, 5.369,13,15.549,1.209,2],
  [-2, 0,0, 6.106,12.895,22.447,1.061,2],
  [ 3, 2,1, 4.983,13,15.791,1.285,1],
  [ 4,-2,1, 5.073,13,15.777,1.211,0],
  [ 4, 3,1, 4.746,13,15.302,1.331,2]
]
const cisterns=[
  // x, y, z, radius, stain
  [-42.788,29.442,9.544,1.721,2],
  [-42.119,31.43,-86.667,1.406,0],
  [-6.811,36.542,-38.568,1.524,0],
  [-102.027,31.854,39.112,1.325,1],
  [136.641,34.843,44.131,1.712,0],
  [194.21,22.38,67.314,2.477,1],
  [196.102,14.756,173.661,2.111,2]
]
function bracket(d,r,y){
  const w=2.78*r+.81,b=2.148*r+.334
  for(const s of sides){
    const x=(w*.5-.299)*s
    box(d,x,y-1.844,.246,.261,1.797,.712,cast)
    box(d,x,y-.214,b*.5,.191,.286,b+.164,gunmetal)
    pipe(d,[x,y-1.716,.218],[x,y-.127,b-.261],.109,edge)
    pipe(d,[x,y-.91,b*.451],[x,y-.161,b*.451],.069,gunmetal)
    box(d,x,y-1.832,.491,.32,.196,.353,rim)
  }
  box(d,0,y-.163,b*.5,w,.162,b,iron)
  box(d,0,y-.177,b,w+.047,.152,.153,edge)
  box(d,0,y-.126,b+.062,w+.016,.03,.062,brass)
  pipe(d,[-w*.5,y+.663,b],[w*.5,y+.663,b],.031,blue)
  for(let i=-2;i<=2;i++) {
    const x=w*i/4
    pipe(d,[x,y,b],[x,y+.689,b],.036,gunmetal)
  }
}
function reservoir(d,r,stain){
  const leg=1.104*r+.623
  const a=r*.694,b=r*.565
  const body=r*1.593+.469
  const top=leg+body
  const paint=stain===0?oak:stain===1?0x1b343c:0x322331
  const exterior=stain===1?0x42606c:0x654039
  const flash=stain===0?0x425071:0x293958
  const n=16
  for(const sx of sides)for(const sz of sides) {
    const from=[sx*a,.015,sz*a],to=[sx*b,leg-.129,sz*b]
    box(d,from[0],0,from[2],.337,.133,.337,edge)
    pipe(d,from,to,r*.049+.068,cast)
    pipe(d,from,[-to[0],to[1],to[2]],.049,gunmetal)
    pipe(d,from,[to[0],to[1],-to[2]],.049,gunmetal)
  }
  pipe(d,[0,0,0],[0,leg,0],.128,russet)
  pipe(d,[0,leg*.412,0],[r*.704,leg*.412,0],.086,brass)
  for(const s of sides)box(d,0,leg-.227,s*b,r*1.998,.261,.176,gunmetal)
  // Bands and timber staves are deliberately separate facets. The grazing
  // edge goes from warm to blue as the train passes below the tank.
  const stave=(i,y,q=1)=>[r*q*cos(TAU*i/n),y,r*q*sin(TAU*i/n)]
  d.column(0,leg-.107,0,r*1.059,.188,slate,'metal',r*1.061,n)
  for(let i=0;i<n;i++){
    const salt=(i*7)%11
    const hue=i%5===1?exterior:tint(paint,.817+.069*salt)
    const panel=[stave(i,leg),stave(i,top),stave(i+1,top),stave(i+1,leg)]
    if(stain===2) d.face(panel,hue,'metal')
    else {
      const j=stain===0?1:0
      const u=(1021-(i%8)*35.25)/1024,v=(509-j*160)/1024
      const q=u-35.25/1024,b=v-154/1024
      d.face(panel,tint(0xffffff,.633+.042*salt),'larkTrim',[[u,b],[u,v],[q,v],[q,b]])
    }
  }
  for(const t of [.061,.327,.736,.96]){
    const y=leg+t*body
    d.column(0,y,0,r+.047,.054,t<.1||t>.9?edge:iron,'metal',r+.047,n,0,false)
  }
  // Flashed zinc hood, ridge seams, vent and drain.
  d.column(0,top-.018,0,r*1.113,.119,blue,'metal',r*1.113,n)
  d.column(0,top+.077,0,r*1.127,r*.614,flash,'metal',r*.146,n,0,false)
  const apex=top+.077+r*.614
  for(let i=0;i<n;i+=2)pipe(d,stave(i,top+.087,1.125),stave(i,apex,.148),.021,edge)
  d.column(0,apex-.016,0,r*.121,.321,iron,'metal',r*.121,8)
  d.column(0,apex+.274,0,r*.174,.19,rim,'metal',r*.067,8)
  const side=stain===1?-1:1
  const u=side*(r+.132),end=top+.267,count=Math.ceil(end/.348)
  for(const s of sides){
    const v=s*.263
    pipe(d,[u,0,v],[u,end,v],.038,edge)
    for(const y of [leg+.17,top-.421])pipe(d,[u,y,v],[u-.373*side,y,v],.049,gunmetal)
  }
  for(let i=1;i<count;i++)pipe(d,[u,i*end/count,-.263],[u,i*end/count,.263],.028,nickel)
  pipe(d,[-u+.024*side,.036,0],[-u+.024*side,top+.018,0],.066,brass)
  for(const y of [.319*leg,leg+.113])pipe(d,[-u+.024*side,y,0],[-u+.346*side,y,0],.059,gunmetal)
}

// Each street block has a solid core throughout this vertical interval.
// To reject a wall, pass the *whole* view cone through such a core at one
// depth. A single unobstructed corner keeps the entire service gallery.
// Test the reflected rays too where the water or pavement may be visible.
function clearService(box,eye) {
  const x=eye.x,y=eye.y,z=eye.z
  if(y>37)return true
  const p=box.min,q=box.max
  const wet=x>131.5&&y<34.1?-1.06-y:y
  let lower=false,upper=false
  for(let t=.978;t>.12;t-=.067) {
    const u=1-t
    const a=x*u+p.x*t,i=Math.round(a/48)
    if(Math.abs(i)>4||a<48*i-9.25||x*u+q.x*t>48*i+9.25)continue
    const b=z*u+p.z*t,j=Math.round(b/48)
    // The Winter Garden is glazed all the way through its central court.
    if(i===-2&&j===-3)continue
    if(Math.abs(j)>4||b<48*j-9.25||z*u+q.z*t>48*j+9.25)continue
    if(y*u+p.y*t>=8.55&&y*u+q.y*t<=29.31)upper=true
    if(wet*u+p.y*t>=8.55&&wet*u+q.y*t<=29.31)lower=true
    if(lower&&upper)return false
  }
  return true
}

export function serviceIronwork(ctx){
  // All platforms, stairs and risers share three draws. Split by wall for
  // the same conservative river and rooftop sightlines as the masonry.
  const d=new Draft(ctx.materials,'Foundry district • balconies and reservoirs')
  const bays=[],bulbs=[],plates=[]
  function place(i,j,k,u,depth,y,w,bottom,h,reach,shape){
    const a=k*HALF
    d.at(i*48,0,j*48,a,()=>{
      d.at(u,y,depth,0,shape)
      const [x,,z]=d.world(u,0,depth+reach*.5)
      const short=k%2===1
      ctx.nav.air(x,bottom,z,short?reach:w,h,short?w:reach)
    })
    bays.push(d.batch('metal').i.length)
    bulbs.push(d.batch('lamp').i.length)
    plates.push(d.batch('larkTrim').i.length)
  }
  for(const [i,j,k,u,b,y,h,n,style,spacing] of galleries) {
    const extra=Math.max(0,spacing-2.18)
    place(i,j,k,u,b,y,6.27+2*extra,y-2.26,n*h+3.329,1.753,()=>{
      gallery(ctx,d,h,n,style,(i*37+j*11+k)%2?1:-1,bays,spacing,extra)
    })
  }
  for(const [i,j,k,u,b,y,r,style] of corbels) {
    place(i,j,k,u,b,y,2.78*r+.94,y-1.91,r*3.39+3.717,r*2.285+.424,()=>{
      bracket(d,r,0)
      d.at(0,0,r*1.074+.167,0,()=>reservoir(d,r,style))
    })
  }
  for(const [x,y,z,r,style] of cisterns) {
    d.at(x,y,z,HALF,()=>reservoir(d,r,style))
    const w=r*2.336+.361
    ctx.nav.air(x,y,z,w,r*3.4+1.812,w)
    bays.push(d.batch('metal').i.length)
    plates.push(d.batch('larkTrim').i.length)
  }
  const frame=d.finish(ctx.scene)
  frame.userData.river=true
  // Omit the high service ladders from the low-resolution street reflection.
  ctx.reflectionLimits.push({mesh:frame})
  const retain=streetSightlines(ctx,clearService,false)
  for(const child of frame.children){
    const ironwork=child.material===ctx.materials.metal
    retain(child,ironwork?bays:child.material===ctx.materials.larkTrim?plates:bulbs)
  }
}
