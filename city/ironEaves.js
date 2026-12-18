import {curbService} from './curbService.js'
import {wallVault} from './wallVault.js'
import {streetRelief} from './streetRelief.js'
import { expressGallery } from './expressGallery.js'
import * as THREE from 'three'
import {Draft, HALF, tint} from './draft.js'
import {streetSightlines} from './streetSightlines.js'

// Transom, inner glass, the staff and the workroom behind them all sit at
// different depths. The grilles are cut out, including between the treads.
const blue=0x455776, black=0x121a27, iron=0x28394a, nickel=0x7b8c97
const brass=0xbe8153, rust=0x77423b, pine=0x2b5558, gold=0xffc083
const warm=0xffac62, cold=0x93efe4, white=0xffffff, signs=[-1,1]
const col=(c,p=1)=>tint(c,p)
// One curved bay uses both halves of a single engraving. Each older
// plate keeps its original location above the new arcade and shop rows.
const plate=(d,n,points,tone=white,flip=false,half=0,inset=0)=>{
  const u=n%4*384,v=Math.floor(n/4)*256
  const trim=(n===19?356:372)*inset
  const lo=(u+6+trim)/1536,hi=(u+(n===19?362:378)-trim)/1536
  const mid=(lo+hi)/2,x=half===2?mid:flip?hi:lo,w=half===1?mid:flip?lo:hi
  const a=1-(v+251)/2816,b=1-(v+5)/2816
  const uv=n===-1?[[.994,.54863],[.997,.54863],[.997,.55003],[.994,.55003]]:[[x,a],[w,a],[w,b],[x,b]]
  d.face(points,tone,'gleam',uv)
}
function front(d,n,x,y,z,w,h,tone=white,flip=false,inset=0){
  plate(d,n,[[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],tone,flip,0,inset)
}
function wire(d,a,b,r=.036,c=iron){d.rod(a,b,r,c,'metal',4)}
function post(d,x,y,z,h,r,c){wire(d,[x,y,z],[x,y+h,z],r,c)}
function foot(d,n,x,y,u,v,w,tone){
  plate(d,n,[[x-w/2,y,v],[x+w/2,y,v],[x+w/2,y,u],[x-w/2,y,u]],tone)
}
function lamp(d,x,y,z,hue,size=1){
  // Caged work light and folded enamel shade. A second bulb profile carries
  // the glow around the corner for a traveller walking beside the wall.
  const s=size
  post(d,x,y+.18*s,z,.285*s,.034*s,black)
  d.column(x,y+.119*s,z,.266*s,.128*s,rust,'metal',.063*s,7,0,false)
  d.column(x,y+.105*s,z,.272*s,.031*s,brass,'metal',.263*s,7,0,false)
  const tone=col(hue,3.96)
  for(let k=0;k<3;k++)d.at(x,y,z,HALF*k*2/3,()=>front(d,-1,0,-.153*s,0,.186*s,.289*s,tone))
  for(let q of signs)post(d,x+.098*q*s,y-.145*s,z+.032*s,.26*s,.018*s,black)
  d.column(x,y-.174*s,z,.121*s,.052*s,iron,'metal',.121*s,6)
  d.fire(...d.world(x,y,z),hue,2.833*size,.469,'gallery')
}
function knee(d,x,y,l,h){
  plate(d,12,[[x,y-h,.091],[x,y-h,l],[x,y,l],[x,y,.091]],col(white,.51))
  wire(d,[x,y-h+.116,.11],[x,y-.028,l-.132],.069,rust)
  post(d,x,y-h,.113,h,.095,blue)
}
function cage(d,x,y,z,w,h,n,lit){
  front(d,n,x,y,z,w,h,col(white,lit))
  wire(d,[x-w*.5,y+h,z],[x+w*.5,y+h,z],.044,n===9?brass:nickel)
  wire(d,[x-w*.5,y,z],[x+w*.5,y,z],.039,black)
}
function deck(d,y,w,q,tone){
  const r=w*.5-.04
  d.face([[-r,y+.031,q-.01],[r,y+.031,q-.01],[r,y+.031,.06],[-r,y+.031,.06]],iron,'metal')
  foot(d,13,0,y,.05,q,w,col(white,tone))
  front(d,8,0,y-.157,q,w,.227,col(white,.682))
  for(const s of signs){
    const x=s*w/2
    plate(d,8,[[x,y-.157,.046],[x,y-.157,q],[x,y+.07,q],[x,y+.07,.046]],col(white,.465))
    knee(d,x*.814,y-.081,q-.034,1.13)
  }
  wire(d,[-w/2,y-.17,q],[w/2,y-.17,q],.037,brass)
  wire(d,[-w/2,y+.053,q],[w/2,y+.053,q],.051,nickel)
}

// The long bronze tea-room windows and smaller jade conservatories
// project from the second floor. The end panels turn back to the stone.
function oriel(d,w,style){
  const green=style===1,work=style===0,simple=style===3
  const q=work?2.231:green?2.11:1.936
  const h=green?3.601:work?3.494:3.131
  const r=w*.5,b=r-.779,shade=green?pine:rust
  const levels=w>7.36?3:2
  const pitch=2*b/levels
  const rooms=[[3,0,1],[1,1,0],[2,0,3],[3,0,1]][style]
  const scale=green?1.604:simple?.743:1.389
  deck(d,0,w+.17,q+.142,green?.682:.92)
  // The wall side of each bay remains dark through the pierced balustrade.
  front(d,8,0,.024,q-.015,2*b,.411,col(white,.519))
  front(d,8,0,h-.162,q,2*b,.182,col(white,.911))
  for(let j=0;j<levels;j++){
    const x=-b+(j+.5)*pitch
    const focus=work?j===1:!green&&j===0
    const room=rooms[j]
    // Crop the returns at their shared mullion, retaining the atlas scale.
    front(d,room,x,.177,q-.535,pitch,h-.138,col(white,scale*(j===0?.947:1)),j===2,.025/(pitch+.05))
    if(green||simple||(!focus&&j===levels-1)){
      front(d,6,x,.296,q-.311,pitch*.976,green?2.153:1.54,col(white,.68),j===1)
    }else if(focus){
      front(d,work?4:5,x-.113,.398,q-.184,pitch*1.256,2.64,col(white,.758),style===2)
    }
    // A brass-lit reveal on the window return and two rows of transoms.
    plate(d,13,[[x-pitch/2,h-.16,.685],[x+pitch/2,h-.16,.685],[x+pitch/2,h-.16,q],[x-pitch/2,h-.16,q]],col(white,.482))
    front(d,7,x,.253,q-.037,pitch,h-.288,col(white,.784))
    front(d,9,x,.052,q+.075,pitch,.576,col(white,green?.772:.97),j%2)
    for(let k=0;k<4;k++){
      const t=x+(k/4-.5)*pitch
      post(d,t,.292,q+.017,h-.39,k?.023:.075,k?iron:shade)
    }
    wire(d,[x-pitch/2,.631,q+.069],[x+pitch/2,.631,q+.069],.039,brass)
  }
  for(let s of signs){
    const x=r*s,t=b*s,v=q-.681
    for(const [u,z,U,Z,n] of [[x,.02,x,v,green?1:0],[x,v,t,q,green?0:1]]){
      const part=[[u,.029,z],[U,.029,Z],[U,h,Z],[u,h,z]]
      plate(d,n,part,col(white,.754),s>0)
      plate(d,7,part.map(([a,y,f])=>[a+s*.027,y,f+.009]),white)
      plate(d,9,[[u+s*.035,.05,z],[U+s*.035,.05,Z],[U+s*.035,.773,Z],[u+s*.035,.773,z]],col(white,.714))
    }
    post(d,t,0,q,h,.096,shade)
    post(d,x,0,v,h,.114,shade)
    post(d,x,.06,.53,h,.095,black)
    for(const Y of [.144,.697,h-.123]){
      wire(d,[x,Y,.037],[x,Y,v],.047,brass)
      wire(d,[x,Y,v],[t,Y,q],.047,brass)
    }
  }
  // Wind-swept glass roof, metal ridge, gutter straps, small iron finials.
  const high=h+(green?1.443:.89)
  const corners=[[-r,.229],[-r,q-.681],[-b,q],[b,q],[r,q-.681],[r,.229]]
  const top=([x,z])=>[x*.918,high,.211+.075*z]
  for(let j=0;j<5;j++){
    const a=corners[j],b=corners[j+1]
    const u=[a[0],h,a[1]],v=[b[0],h,b[1]]
    plate(d,15,[u,v,top(b),top(a)],col(green?0xb9ece6:white,green?.911:.588))
    wire(d,u,v,.098,shade)
    wire(d,u,top(a),.056,nickel)
  }
  for(let j=1;j<levels*3;j++){
    const x=b*(2*j/(levels*3)-1)
    wire(d,[x,h,q],[x*.918,high,.211+.075*q],.035,shade)
  }
  front(d,19,0,h+.021,q-.032,b*2,green?.808:.473,col(white,.793))
  for(let s of signs){
    post(d,b*s,h-.12,q,green?.942:.638,.057,brass)
    d.column(b*s,h+(green?.77:.47),q,.103,.281,brass,'metal',.007,5)
  }
  lamp(d,w*(style===2?.177:-.244),-.641,q-.137,green?cold:warm,1.394)
  d.fire(...d.world(0,1.52,q+.288),green?0x93cfbb:0xffab56,w*.87,.283,'gallery')
}
function landing(d,y,w,q,pier,base){
  const r=.5*w,z=q-.894
  foot(d,11,0,y,.194,z,w,col(white,.471))
  if(base)foot(d,11,0,y,z,q,w,col(white,.617))
  else for(const s of signs)foot(d,11,s*(r-.574),y,z,q,1.148,col(white,.754))
  front(d,8,0,y-.204,q,w,.185,col(white,.801))
  for(const s of signs){
    const x=s*r
    plate(d,8,[[x,y-.174,.039],[x,y-.174,q],[x,y,q],[x,y,.039]],col(white,.623))
    plate(d,10,[[x,y,.66],[x,y,q],[x,y+1.019,q],[x,y+1.019,.66]],col(white,.692))
    wire(d,[x,y+1.014,.357],[x,y+1.014,q],.048,blue)
    knee(d,x*.831,y-.132,q-.037,.963)
  }
  cage(d,0,y,q,w,1.027,pier?9:10,.473)
  for(let x of [-r,0,r])post(d,x,y-.199,q,1.254,.059,iron)
}
function stairs(d,start,y,h,q,r){
  const x=t=>(t-.5)*2*r*start
  const m=Math.round(h/.248),w=2*r/m
  for(let j=0;j<m;j++){
    const X=x((j+.5)/m),Y=y+(j+1)/m*h
    foot(d,8,X,Y,q-.887,q-.129,w,col(white,.678))
    front(d,8,X,Y-.047,q-.131,w,.051,col(white,.948))
  }
  for(const z of [q-.862,q-.153]){
    const from=[x(0),y-.054,z],to=[x(1),y+h-.054,z]
    wire(d,from,to,.096,blue)
    wire(d,[x(0),y+.926,z],[x(1),y+h+.926,z],.042,brass)
    if(z>q-.5)plate(d,17,[from,to,[x(1),y+h+.924,z],[x(0),y+.924,z]],col(white,.947))
  }
  // The end upright belongs to both flights on the switchback.
  for(let i=y===0?0:1;i<=4;i++)post(d,x(i/4),y+i*h/4,q-.143,.932,.032,iron)
}
function fireEscape(d,h,n,sign,fluted){
  const w=fluted?6.44:5.74,r=w*.5,q=fluted?2.348:2.219
  // Cast sockets, rivet heads, valves and the chain on a folded lower ladder.
  const drain=-sign*(r+.313)
  post(d,drain,-.819,.725,n*h+3.5,.094,fluted?pine:rust)
  const u=sign*(r-.577)
  for(const s of signs){
    post(d,u+s*.356,-1.638,q+.107,2.683,.048,blue)
    wire(d,[u+s*.356,-.366,q+.107],[u+s*.356,-.164,q-.482],.061,rust)
  }
  for(let j=0;j<7;j++)wire(d,[u-.354,j*.301-1.584,q+.118],[u+.354,j*.301-1.584,q+.118],.032,nickel)
  for(let i=0;i<=n;i++){
    const y=i*h,side=sign*(i%2===0?-1:1),x=side*(r-.738)
    landing(d,y,w,q,fluted,i===0)
    if(i<n)stairs(d,-side,y,h,q,r-1.152)
    const open=i===0||i===n-1
    front(d,14,x,y+.013,.829,1.586,2.52,col(white,open?1.392:.146))
    for(const s of signs)post(d,x+s*.813,y,.863,2.599,.065,blue)
    wire(d,[x-.882,y+2.599,.713],[x+.882,y+2.599,.713],.084,rust)
    front(d,8,x,y+.063,.853,1.574,.264,col(white,.766))
    if(open){
      front(d,18,x-side*1.252,y+.393,.833,1.017,2.179,col(white,1.189))
      wire(d,[x-side*1.262,y+2.656,.324],[x-side*1.262,y+2.656,1.231],.044,rust)
      lamp(d,x-side*1.262,y+2.214,1.221,fluted?warm:gold,1.024)
    }
    wire(d,[drain,y+.177,.109],[drain,y+.177,.79],.047,iron)
    for(const v of [.11,.254])post(d,drain,y+v,.725,.096,.127,brass)
  }
  lamp(d,-sign*.917,-.589,q-.17,fluted?gold:warm,1.365)
  const top=h*n
  const side=sign*((n+1)%2?-1:1)
  const a=side*(r-.895)
  wire(d,[a,top+1.054,q],[a,top+3.47,q-.63],.071,black)
  wire(d,[a,top+3.47,q-.63],[a,top+3.47,.321],.06,iron)
  wire(d,[a-.322,top+2.411,.314],[a,top+3.414,q-.63],.037,nickel)
  front(d,16,-a,top+1.76,.642,1.067,.827,col(white,.389))
}
function gantry(d,w,tall){
  const q=1.772
  deck(d,0,w,q,.615)
  cage(d,0,.052,q,w,1.132,10,.73)
  const x=w*.345
  for(let s of signs){
    const v=x*s,h=s>0?3.468:2.693
    post(d,v,-.18,q-.091,h,.086,blue)
    wire(d,[v,.138,.22],[v,h-.813,q-.091],.05,brass)
    for(let y of [h-.769,h-.271]){
      wire(d,[v-.481,y,q-.081],[v+.481,y,q-.081],.073,iron)
      for(let u of [-.367,0,.367])post(d,v+u,y,q-.085,.212,.067,brass)
    }
  }
  for(let j=0;j<2;j++){
    const c=t=>[-x+2*t*x,2.591+t*.756-.772*Math.sin(Math.PI*t)-j*.526,q-.091]
    for(let k=0;k<6;k++)wire(d,c(k/6),c((k+1)/6),.023,black)
  }
  front(d,16,-.86,.31,.752,1.349,.947,col(white,.653))
  front(d,16,.714,.31,.742,1.349,.947,col(white,.527))
  if(tall)lamp(d,0,-.528,1.231,gold,.856)
}
function clear(box,eye){
  if(eye.y>29.2)return true
  const p=box.min,q=box.max
  // Reject a fitting only if all four outer corners sit behind one of
  // the unbroken masonry cores, including a possible Rivergate reflection.
  const wet=eye.y<14.67&&(eye.x-24)**2+(eye.z+6)**2<138**2
  const low=eye.x>131&&eye.y<35?-1.06-eye.y:wet?-eye.y:eye.y
  for(let i=2;i<12;i++){
    const t=i/12,u=1-t
    if(u*low+t*p.y<8.55||u*eye.y+t*q.y>28.94)continue
    const x=eye.x*u+p.x*t,a=Math.round(x/48)
    if(Math.abs(a)>4||x<a*48-9||eye.x*u+q.x*t>a*48+9)continue
    const z=eye.z*u+p.z*t,b=Math.round(z/48)
    if(Math.abs(b)>4||z<b*48-9||eye.z*u+q.z*t>b*48+9)continue
    if(a!==-2||b!==-3)return false
  }
  return true
}

export function ironEaves(ctx){
  curbService(ctx)
  const sheet=typeof document==='undefined'?null:new THREE.TextureLoader().load(new URL('./eaves.webp',import.meta.url).href)
  if(sheet){
    sheet.colorSpace=THREE.SRGBColorSpace
    sheet.name='Bronze grille, tea room and night edition'
    sheet.anisotropy=2
  }
  const gleam=ctx.ink(0xffffff,{vertexColors:true,emissive:.173,map:sheet,side:THREE.DoubleSide,alphaTest:.324})
  const d=new Draft({metal:ctx.materials.metal,gleam},'High windows • copper and iron')
  d.fire=ctx.glow
  const iron=[],glass=[]
  function site(i,j,k,u,y,width,reach,low,high,draw,base=13){
    d.at(i*48,0,j*48,HALF*k,()=>{
      d.at(u,y,base,0,draw)
      const [x,,z]=d.world(u,0,base+reach*.5)
      const w=k%2?reach:width,l=k%2?width:reach
      ctx.nav.air(x,y+low,z,w,high-low,l)
      ctx.nav.tower(x,y+low,z,w,high-low,l,0)
    })
    iron.push(d.batch('metal').i.length)
    glass.push(d.batch('gleam').i.length)
  }
  // Corner shops were surveyed separately to leave the blade signs,
  // rail sockets and wall-mounted posters clear of the galleries.
  for(const [i,j,k,u,y,w,style] of [
    [0,1,2,7.219,8.621,7.439,0],[-1,1,1,5.621,8.371,8.117,1],
    [1,0,0,-6.043,8.456,8.794,2],[0,1,1,-6.476,8.975,6.673,3],
    [0,-1,0,-5.731,8.934,7.239,1],[1,-1,0,4.81,9.428,7.782,0],
    [2,1,3,5.717,10.014,6.416,2],[-2,1,0,-4.796,9.37,6.764,1],
    [2,2,2,-4.81,10.134,8.107,0],[3,-1,2,5.341,9.209,6.812,3]
  ])site(i,j,k,u,y,w+.257,2.469,-1.31,5.129,()=>oriel(d,w,style))
  for(const [i,j,k,u,y,h,n,sign,style] of [
    [1,0,3,7.17,11.628,3.097,3,1,1],[-1,1,2,7.625,9.624,3.066,2,-1,0],
    [0,0,1,6.619,12.382,3.089,2,-1,0],[0,1,3,2.066,9.481,3.083,2,1,1],
    [-1,1,0,-4.76,9.641,3.094,2,1,0],[-2,-1,0,6.6,10.114,3.126,4,-1,1],
    [1,-1,2,-5.15,10.219,3.218,3,-1,0],[2,-1,1,-2.834,10.72,3.217,3,-1,1],
    [3,1,0,-5.447,10.013,3.068,3,1,0],[0,2,2,3.685,9.436,3.237,4,-1,0],
    [-2,2,1,-4.673,9.742,3.041,3,-1,1],[3,2,2,2.557,11.296,3.067,3,1,0],
  ])site(i,j,k,u,y,7.486,2.612,-1.666,n*h+3.551,()=>fireEscape(d,h,n,sign,style))
  for(const [i,j,k,u,y,w] of [
    [0,1,2,-5.657,18.849,6.74],
    [-1,0,0,6.684,17.91,5.437],[1,-2,0,-4.159,18.844,7.229],
    [3,0,2,-7.4,16.68,4.832],[1,2,0,3.826,17.673,6.183],
    [0,-2,2,4.615,23.751,6.671],[-2,-2,3,3.453,23.903,6.21]
  ])site(i,j,k,u,y,w+.11,1.884,-1.31,3.724,()=>gantry(d,w,k===0))
  const cut=()=>{
    iron.push(d.batch('metal').i.length)
    glass.push(d.batch('gleam').i.length)
  }
  expressGallery(ctx,d,{post,plate,lamp,cut})
  wallVault(ctx,d,{plate,front,foot,cut})
  streetRelief(ctx,d,{plate,front,cut})
  const group=d.finish(ctx.scene)
  group.userData.river=true
  ctx.reflectionLimits.push({mesh:group,x:24,z:-6,range:138})
  const retain=streetSightlines(ctx,clear,true)
  for(const mesh of group.children)retain(mesh,mesh.material===gleam?glass:iron)
}
