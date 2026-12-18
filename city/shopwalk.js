import { portalCraft, laylight } from './portalCraft.js'
import { Draft, HALF, TAU, rounded, cos, sin, tint, random } from './draft.js'
import { patch, wash, spot } from './pigment.js'
import { streetSightlines } from './streetSightlines.js'
import { shopWindows } from './shopCases.js'
import { showOrder } from './shopOrders.js'
import { shopFaces } from './fronts.js'
import { frontKind } from './display.js'
import { names } from './finishes.js'
import { signPosition } from '../render/lightboxes.js'
import { impressions, title, titles, smallprint, affiche } from './lithographs.js'

const bay=3.017, sides=[-1,1]
const onyx=0x080e1e,marine=0x132341,mahogany=0x391729,bronze=0x673330,trim=0xb47b52
const opal=0xe7ad78, amber=0xffbb6f,ice=0x93cbdb
const sunblinds=[
  [0x621830,0x391425,0xdb855d],[0x194059,0x102335,0xb59174],
  [0x3e1333,0x2c1430,0xbb6445],[0x116060,0x234457,0xc7ab69],
  [0x44132d,0x230d21,0xb86943],[0x351f3a,0x132238,0xaaa183],
]
const stamp=[0,0,0,2,1,1,3,2]

// Keep backs, ledges and ironwork together by address. Only group
// one-sided geometry into directional runs. The valances, transoms and
// the pools of lantern light can be seen through the glass on either side.
function parcels(ctx,mats,name) {
  const d=new Draft(mats,name)
  const cuts=new Map()
  const split=()=>{
    for(const [key,batch] of d.data) {
      let tracks=cuts.get(key)
      if(!tracks){tracks=[];cuts.set(key,tracks)}
      const n=batch.i.length
      if(n>0&&tracks.at(-1)!==n)tracks.push(n)
    }
  }
  function build(){
    const group=d.finish(ctx.scene)
    const faceCull=streetSightlines(ctx)
    for(const mesh of group.children) {
      const name=mesh.name.split(' • ').at(-1)
      if(['metal','stone','lamp','house','advert','shade','gleam'].includes(name)&&mesh.geometry.index.count>1536)
        faceCull(mesh,cuts.get(name))
      if(name!=='lamp'&&name!=='advert'&&name!=='shade')ctx.reflectionLimits.push({mesh})
    }
    ctx.updates.push(()=>{group.visible=ctx.camera.position.y<67})
    return group
  }
  return {d,split,build}
}

function curve(d,x,y,z,col,w=2.652,depth=1.482){
  const n=13
  const edge=(j,k)=>{
    const t=j*2*HALF/n-HALF
    const a=HALF*(1-k)
    return [x+w*.5*sin(t)*cos(a),y+1.177*cos(t)*cos(a),z+depth*sin(a)]
  }
  for(let j=0;j<n;j++) {
    for(const [a,b]of [[1,.866],[.866,.681],[.681,.484],[.484,.284],[.284,.138],[.138,0]]){
      const f=[edge(j,b),edge(j+1,b),edge(j+1,a),edge(j,a)]
      const c=tint(col[j%2],a*.773+.192),e=tint(col[j%2],b*.824+.093)
      if(b===0)patch(d,f.slice(1),[e,c,c],'shade')
      else patch(d,f,[e,e,c,c],'shade')
      if(j%3===0&&b!==0)d.rod(edge(j,a),edge(j,b),.011,col[2],'metal',4)
    }
  }
  // A scalloped hem follows the elliptical rim around the base.
  const arc=Array.from({length:21},(_,j)=>{
    const t=2*HALF*j/20
    return [x-w*.5*cos(t),y,z+depth*sin(t)]
  })
  for(let i=0;i<20;i++) {
    const P=(t,h)=>arc[i].map((a,k)=>(1-t)*a+t*arc[i+1][k]+(k===1?h:0))
    d.face([P(0,0),P(0,-.141),P(.28,-.215),P(.72,-.215),P(1,-.141),P(1,0)],tint(col[i%2],.82),'shade')
    d.rod(P(0,-.071),P(1,-.071),.014,col[2],'lamp',4)
    if(i%5===0)d.rod([x,y-.083,z],P(0,-.077),.016,bronze,'metal',4)
  }
  d.face(arc,tint(col[1],.713),'shade')
}

function stripes(d,x,w,style,depth=1.827,y=4.182){
  const [red,blue,gilt]=style
  const n=Math.ceil(w/.432),step=w/n
  const run=i=>x-w*.5+i*step
  for(let i=0;i<n;i++){
    const a=run(i),b=run(i+1),c=i%2?red:blue
    const lip=y-.909
    const f=[[a,lip,depth],[b,lip,depth],[b,y,.212],[a,y,.212]]
    patch(d,f,[tint(c,.74),tint(c,.74),c,c],'shade')
    const edge=[[a,lip,depth],[a,lip-.219,depth],[a+.114,lip-.293,depth],[b-.114,lip-.293,depth],[b,lip-.219,depth],[b,lip,depth]]
    d.face(edge,tint(c,.819),'shade')
    d.panel((a+b)/2,lip-.182,depth+.004,step,.018,gilt,'lamp')
    if(i%5===0){
      d.rod([a,y-.03,.151],[a,lip-.13,depth-.066],.016,bronze,'metal',4)
      d.rod([a,lip-.389,.134],[a,lip-.14,depth-.076],.019,trim,'metal',4)
    }
  }
  d.block(x,y-.053,.186,w+.124,.106,.283,marine,'metal')
  d.block(x,y-.931,depth-.069,w-.026,.063,.094,onyx,'metal')
  for(const a of [x-w/2,x+w/2]){
    d.face([[a,y,.212],[a,y-.909,depth],[a,y-1.126,depth],[a,y-.992,.224]],blue,'shade')
    d.rod([a,y-1.1,depth],[a,y-1.315,.151],.021,bronze,'metal',5)
  }
}

function streamliner(d,x,y,w,depth,color,light,r=.579) {
  const z=.087+depth*.5
  laylight(d,x,y,z,w,depth-.211,light)
  const edge=rounded(w,depth,r,5)
  d.solid(x,y,z,edge,.455,color,'metal')
  for(const [h,c,t,offset] of [[-.018,trim,.052,.014],[.105,light,.049,.022],[.282,light,.031,.02],[.42,bronze,.077,.038]]){
    const skirt=rounded(w+offset*2,depth+offset*2,r+offset,5)
    d.solid(x,y+h,z,skirt,t,c,c===light?'lamp':'metal',1,false)
  }
  const soffit=rounded(w-.271,depth-.211,r-.126,5)
  d.face(soffit.map(([a,b])=>[x+a,y-.042,z+b]),tint(opal,.527),'lamp')
  const n=Math.max(7,Math.floor((w-1.8*r)/.593))
  for(let j=0;j<=n;j++) {
    const u=x+(j/n-.5)*(w-1.872*r)
    d.block(u,y-.066,z,.041,.047,depth-.228,bronze,'metal')
  }
  for(const s of sides){
    const u=x+w*s*.384
    d.rod([u,y+.411,z+depth*.381],[u,y+1.199,.08],.033,bronze,'metal',6)
  }
}

function mount(d,x,y,z,w,h,id,c=0xffdfbc){
  d.block(x,y-.058,z-.123,w+.116,h+.116,.229,onyx,'metal',.025)
  for(const side of sides){
    d.block(x+side*(w*.5+.009),y-.024,z-.019,.048,h+.049,.072,trim,'metal')
    d.block(x,y+(side>0?h:-.045),z-.019,w+.096,.045,.073,trim,'metal')
  }
  affiche(d,id,x,y,z+.002,w,h,c)
}

function picture(ctx,d,x,y,w,index,depth,lit=true) {
  const h=w*1.375
  const base=depth-.212
  for(const s of sides){
    const u=x+s*w*.342
    for(const v of [y+.122*h,y+.859*h]){
      d.block(u,v,-.733+base*.5,.182,.131,base+1.484,onyx,'metal')
      d.rod([u,v,base],[u,v-1.593,-1.319],.067,bronze,'metal',5)
    }
    d.block(u,y-.274,base-.181,.155,h+.682,.124,bronze,'metal')
    d.rod([u,y+.227,base-.251],[x-s*w*.342,y+h-.211,base-.251],.051,bronze,'metal',5)
  }
  mount(d,x,y,depth,w,h,index,lit?0xeca478:0xa36c5b)
  for(const s of sides){
    const u=x+w*.266*s
    d.chain([[u,y+h-.188,base],[u,y+h+.57,base],[u,y+h+.57,depth+.676],[u,y+h+.292,depth+.676]],.044,bronze,'metal',6)
    d.column(u,y+h+.104,depth+.676,.273,.25,onyx,'metal',.107,10)
    d.column(u,y+h+.073,depth+.676,.227,.036,amber,'lamp',.221,10)
    if(lit)spot(d,u,y+h-.769,depth+.037,.45*w,.355*h,0x7f5126,true,14)
  }
  if(lit)ctx.glow?.(...d.world(x,y+h*.823,depth+.339),0xff9551,w*1.096,.107,'plate')
}


function rosette(d,rng,x,y,z,r,petal) {
  // Some face the street. Smaller, less mature heads nod into the glass.
  const phase=rng()*TAU,tilt=(rng()-.5)*1.623,roll=(rng()-.5)*1.264
  const c=cos(tilt),s=sin(tilt),u=cos(roll),v=sin(roll)
  const p=(i,b,h,f)=>{
    const a=i*.913+phase
    const dx=b*cos(a)-h*sin(a),dy=b*sin(a)+h*cos(a)
    return [x+r*(c*dx-s*f),y+r*(u*dy+v*(c*f+s*dx)),z+r*(u*(c*f+s*dx)-v*dy)]
  }
  for(let i=0;i<7;i++) {
    const scale=.783+rng()*.243,b=i*.004,f=.26+.26*rng(),w=.513
    const rim=i%2===0?.504:.331
    patch(d,[p(i,-.061,.083,b),p(i,-w*.833,.544,.12),p(i,-w*.57,scale,f),p(i,w*.366,scale,f+.128),p(i,w,.481,.08),p(i,.061,.06,b)],
      [tint(petal,.153),tint(petal,.299),tint(petal,rim+.061),tint(petal,rim),tint(petal,.34),tint(petal,.138)],'shade')
  }
  d.face(Array.from({length:7},(_,i)=>p(i,.191,.087,.295)),0xbe7246,'shade')
}
export function windowBox(d,x,seed){
  const rng=random(seed)
  d.block(x,.678,.193,2.162,.262,.338,mahogany,'metal',.038)
  for(const y of [.679,.909])d.block(x,y,.196,2.191,.023,.379,trim,'metal',.034)
  d.block(x,.932,.194,2.101,.019,.279,0x251524,'stone')
  for(let j=-4;j<=4;j++)d.panel(x+j*.231,.721,.373,.013,.182,bronze,'metal')
  const palette=seed%3===2?[0xb53149,0xee687a,0xc6565e]:seed%3===0?[0xe85a32,0xe89961,0xa22d21]:[0xab2939,0xe59c81,0xdb5b44]
  for(let j=0;j<27;j++) {
    const a=x-1+j*.077+rng()*.041,h=.093+rng()*.253
    const b=.95+h,z=.151+rng()*.131
    const u=rng()*.177-.098
    const leaf=0x304735+(j%5)*0x020102
    const c=[a+u*.5,b-.014,z+.038]
    if(j%2){
      d.rod([a,.946,.193],c,.007,leaf,'metal',4,.005)
      rosette(d,rng,c[0],b,c[2],.047+rng()*.061,palette[Math.floor(rng()*3)])
    }
    for(const s of sides){
      const q=a+s*(.063+rng()*.066),t=b-.071+rng()*.065
      const o=[a,.957,z],b0=[q,t,z+.032],k=[a+(q-a)*.46,t-.101,z+.074]
      const l=[k[0]-.018,t-.062,z+.119]
      patch(d,[o,k,b0,l],[tint(leaf,.32),tint(leaf,1.16),tint(leaf,1.6),leaf],'shade')
    }
    if(j%4===1){
      const p=[a,.939,.397],v=[a+u,.712-rng()*.124,.425]
      d.rod([a,.954,.274],p,.009,leaf,'stone',4)
      d.rod(p,v,.006,leaf,'stone',4)
      for(let i=0;i<6;i++){
        const g=i*.16,t=.044* (i%2?1:-1),k=a+u*g,y=.939*(1-g)+v[1]*g,z=.406+.021*g
        patch(d,[[k,y,z],[k+t,y+.017,z+.003],[k+t*1.761,y-.032,z],[k+t*.547,y-.051,z-.003]],
          [leaf,tint(leaf,1.52),leaf,tint(leaf,.72)],'shade')
      }
    }
  }
}

function placard(d,s,k,colour,kind) {
  const x=(k+.5)*s*bay
  const w=1.274
  for(const a of sides){
    const u=x+a*w*.352
    d.rod([u,2.692,.093],[u,4.121,.077],.011,trim,'metal',4)
    d.rod([u,.532,.144],[u,.993,.126],.013,bronze,'metal',4)
  }
  mount(d,x,.977,.196,w,1.749,kind,colour)
}
function brassTransom(d,x,kind,palette,on,tall) {
  const width=1.966
  const depth=.293
  const y=tall?2.617:2.371
  const p=(x1,y1,z=depth)=>[x+x1,y+y1,z]
  const corners=[p(-width*.5,.231),p(-width*.386,.008),p(width*.386,.008),p(width*.5,.231),
                 p(width*.386,.437),p(-width*.386,.437)]
  d.face(corners,palette,'metal')
  d.chain(corners.concat([corners[0]]),.012,trim,'metal',4)
  d.panel(x,y+.034,depth+.005,1.616,.375,onyx,'metal')
  smallprint(d,kind,on,x,y+.028,depth+.014,1.41,.364)
  for(const s of sides)d.rod(p(s*.737,.411),p(s*.737,4.161-y,.208),.01,bronze,'metal',4)
}

// Thin bronze door cassettes and lighting behind opaline glass give the
// closed entrances their own depth when viewed along the sidewalk.
function nameLamp(ctx,d,x,id) {
  const c=id%3===0?0xed9a6d:id%3===1?ice:opal
  d.block(x,1.904,.224,.302,1.128,.252,onyx,'metal',.04)
  d.column(x,1.984,.318,.112,.853,c,'lamp',.122,8)
  for(const h of [1.977,2.054,2.764,2.831])d.column(x,h,.318,.139,.039,bronze,'metal',.138,8)
  d.panel(x,2.044,.439,.022,.747,bronze,'metal')
  spot(d,x,2.39,.364,.414,.963,id%3===1?0x2b5169:0x8a4f27,true,12)
  ctx.glow?.(...d.world(x,2.466,.489),c,1.139,.184,'plate')
}


// The pulls stand slightly proud of the incised plate. At the street the
// joining seam must be dark right down the centre of the two closed doors.
function entrance(ctx,d,kind,type,seed) {
  const r=type%3===2?1.435:1.32
  const round=type%3===0
  const hot=[0xd59264,0xab7354,0xd9725e,0xf9b778,0x96cad6,0xf1b060,0xdb936c][kind]
  const radius=round?r:1.151
  for(const s of sides) {
    const u=s*r*.511,x=s*(r+.196)
    d.block(x,.192,.248,.172,2.828,.183,bronze,'metal',.028)
    d.panel(x,.391,.346,.096,2.372,onyx,'metal')
    d.panel(x,.444,.351,.026,2.249,trim,'metal')
    d.block(x,.169,.228,.254,.282,.278,mahogany,'metal',.044)
    for(const y of [.421,2.693,2.876,2.971])d.block(x,y,.219,.226,.041,.245,trim,'metal')
    d.at(0,0,-.35,0,()=>{
      for(const y of [.351,1.947])d.panel(u,y,.192,r-.089,.041,bronze,'metal')
      const handle=.141*s
      d.panel(handle,.913,.222,.141,.976,bronze,'metal')
      d.panel(handle,.946,.235,.104,.907,onyx,'metal')
      for(const a of sides) {
        const h=1.392+a*.361
        d.rod([handle,h,.229],[handle,h,.338],.038,trim,'metal',6,.032)
      }
      d.rod([handle,1.025,.337],[handle,1.759,.337],.028,opal,'metal',6,.028,true)
      d.panel(u,.391,.206,.838*r,.316,0x4b2929,'metal')
      for(const h of [.431,.668])d.panel(u,h,.217,.761*r,.012,trim,'metal')
      d.panel(u,1.678,.196,.806*r,.072,0x493331,'metal')
    })
  }
  const y=2.729
  d.block(0,y,.266,3.376,.321,.189,onyx,'metal',.092)
  d.panel(0,y+.013,.367,3.162,.276,0x3f2631,'metal')
  if(round){
    for(let j=-4;j<=4;j++) {
      const a=HALF*j/5
      d.rod([0,y+.293,.203],[radius*sin(a),y+.244+radius*cos(a),.212],.014,trim,'metal',4)
    }
  }else{
    for(const s of sides)for(let i=0;i<3;i++) {
      const w=radius*(.251-.061*i)
      d.panel(s*(radius-w*.5),3.159+i*.088,.241,w,.028,trim,'metal')
    }
  }
  for(const s of sides)for(let i=0;i<3;i++){
    const w=.683-.107*i
    d.panel(s*(.353+w*.5),y+.153-i*.051,.378,w,.021,i===0?hot:trim,i===0?'lamp':'metal')
  }
  d.face([[-.292,y+.163,.391],[0,y+.019,.391],[.292,y+.163,.391],[0,y+.297,.391]],trim,'metal')
  d.panel(0,y+.124,.398,.139,.072,hot,'lamp')
  for(const s of sides)d.panel(s*.199,y+.148,.399,.084,.033,hot,'lamp')
  // Downlight, scalloped fringe and house livery over the door.
  if(type%3!==2&&(kind===0||kind===1||kind===3||kind===5)){
    const shade=sunblinds[seed%sunblinds.length]
    const w=3.746,z=1.334
    laylight(d,0,3.218,.692,w,1.017,opal)
    d.solid(0,3.218,.698,rounded(w,1.289,.194,3),.156,shade[1],'metal')
    d.block(0,3.211,.692,w-.247,.021,1.017,0xb97849,'lamp',.102)
    d.panel(0,3.223,z+.016,w-.242,.127,shade[0],'shade')
    d.panel(0,3.241,z+.022,w-.242,.019,shade[2],'lamp')
    for(const s of sides)d.rod([s*1.503,3.311,1.138],[s*1.503,4.192,.206],.018,bronze,'metal',4)
    for(let k=-8;k<=8;k++){
      const x=.194*k
      d.panel(x,3.292,z+.024,.029,.029,amber,'lamp')
    }
  }
  for(const s of sides){
    const u=s*1.834
    d.panel(u,.152,.104,.241,2.613,onyx,'metal')
    d.panel(u,.331,.121,.096,1.899,bronze,'metal')
  }
  spot(d,0,2.863,.418,1.612,.822,tint(hot,.118),true,12)
  spot(d,0,.144,.417,1.631,.816,tint(hot,.069),false,12)
  ctx.glow?.(...d.world(0,2.965,.548),hot,2.126,.107,'plate')
}

function orders(ctx,d,kind,type,seed,order,name) {
  const col=sunblinds[seed%sunblinds.length]
  const rows=type===5
  entrance(ctx,d,kind,type,seed)
  portalCraft(d,type,kind)
  // Houses of fashion retain six individual shell awnings. The confectioner
  // and the florist opposite have long striped canvas blinds.
  if(kind===4||kind===2) {
    const light=kind===4?ice:0xf9755c
    if(!rows)streamliner(d,0,3.959,8.466,2.127,marine,light,.792)
    for(const t of sides){
      if(!rows)streamliner(d,t*8.309,3.921,7.944,1.382,marine,light)
      else for(const v of [3.945,4.096])d.panel(t*7.086,v,1.854,8.814,.046,light,'lamp')
    }
  } else if(kind===6) {
    if(!rows)streamliner(d,0,3.947,6.648,2.248,mahogany,opal,.399)
    for(const s of sides) {
      for(let i=1;i<4;i++) {
        const x=s*(i+.5)*bay
        const apex=[[x-1.117,3.051,.331],[x-.974,3.438,.331],[x-.579,3.744,.331],[x,3.894,.331],[x+.579,3.744,.331],[x+.974,3.438,.331],[x+1.117,3.051,.331]]
        d.chain(apex,.022,opal,'lamp',5)
      }
    }
  } else if(!rows) {
    for(const s of sides){
      if(kind===0||kind===5&&seed%3===2){
        for(let i=1;i<4;i++)curve(d,s*(i+.5)*bay,3.048,.247,col)
      } else stripes(d,s*7.548,8.679,col,kind===3?1.936:1.547)
    }
  }
  for(const s of sides) {
    if(type%3===2)nameLamp(ctx,d,s*2.316,kind)
    if(kind===3){
      windowBox(d,1.5*s*bay,1139+seed+s)
      windowBox(d,2.5*s*bay,1007+seed+s)
    }
    const {slot,label,subject}=order.cells.find(cell=>cell.label!=null&&cell.slot*s>0)
    const tall=subject==='gown'||subject==='suit'
    brassTransom(d,(slot+s*.5)*bay,kind,col[kind===6?0:1],label,tall)
    // Fine brass lines in the arch spandrels draw the windows into groups.
    for(let j=1;j<4;j++){
      const x=s*(j+.5)*bay
      for(const r of sides){
        d.panel(x+r*.97,4.873,.201,.022,.934,bronze,'metal')
        d.panel(x+r*.931,4.937,.204,.016,.808,trim,'metal')
      }
      const upper=s===order.first?order.high:3
      if(j===2&&!(upper===1&&kind===2&&name==='SHELLAC'))
        smallprint(d,kind,upper,x,4.921,.206,1.768,.825)
      else for(let b=0;b<3;b++)d.panel(x,5.186+.132*b,.21,1.486-(Math.abs(b-1)*.256),.025,b===1?trim:bronze,'metal')
    }
  }
  const s=seed%2?-1:1
  placard(d,s,kind===6?2:3,0xfbc498,kind)
  if(kind===0||kind===1||kind===2||kind===4||kind===5) {
    const x=-s*bay*1.5
    for(const u of sides){
      const z=.169
      d.panel(x+u*.913,.625,z,.036,2.315,bronze,'metal')
      d.panel(x+u*.923,.736,z+.012,.012,2.153,trim,'metal')
      d.rod([x+u*.923,2.887,z],[x,3.517,z],.024,bronze,'metal',4)
    }
  }
  for(const y of [.217,.421])for(const sign of sides)d.panel(sign*7.568,y,.242,8.811,.032,bronze,'metal')
}

// Billboards use high empty sections of masonry. Keep the lanterns at
// both ends of the elevated, the lift and the aerial route unobstructed.
const boards=[
  [1,0,0,5.566,1,9.251,4.876,2.348],
  [1,1,3,-6.071,4,9.778,4.706,1.786],
  [0,1,1,3.427,3,7.347,5.056,2.226],
  [0,0,3,-5.143,0,8.417,4.074,2.242],
  [-1,0,0,-6.473,7,8.996,5.886,1.913],
  [0,-1,1,5.81,0,8.444,5.423,2.211],
  [1,-1,2,4.635,3,9.174,5.116,2.395],
  [1,-1,3,4.915,6,9.644,4.394,2.252],
  [2,0,0,4.486,2,9.793,5.675,2.294],
  [-1,1,2,-6.625,5,8.784,4.812,1.879],
  [1,2,2,-3.616,7,8.798,5.785,2.081],
  [-1,-1,0,-.814,4,9.668,5.218,2.531],
  [0,0,2,4.873,2,7.336,5.243,2.127],
  [-2,1,2,-4.897,6,9.96,6.631,2.217],
  [2,1,2,3.036,0,7.882,5.497,2.131],
]

export function tailorRow(ctx) {
  const {d,split,build}=parcels(ctx,ctx.materials,'Star Avenue • shop blinds and placards')
  const windows=shopWindows(ctx,sunblinds)
  const seen=[],reserved=[]
  // Blades carry fixed lettering even when the adjoining shop is laid out
  // earlier in the ring. Reserve those titles before fitting the fascias.
  function reserve(shops){
    for(const {i,j,k,x,z,word}of shops)
      if(signPosition(i,j,k)!==null)reserved.push({x,z,word})
  }
  function dress({i,j,k,x,z,a,type,word,style,ring},reserveOnly=false) {
    const kind=frontKind(i,j,k)
    const seed=(Math.imul(i+21,713567)^Math.imul(j+34,307053)^Math.imul(k+11,766633))>>>0
    const fixed=signPosition(i,j,k)!==null||i===1&&j===1&&k===3||i===0&&j===0&&k===1||
      i===0&&j===-1&&k===0||i===-1&&j===1&&k===1||i===1&&j===-1&&k===3
    const gap=96.98
    const distance=b=>(x-b.x)**2+(z-b.z)**2
    const similar=seen.filter(b=>distance(b)<gap*gap)
    const logo=(i===0&&j===0&&k===1)||(i===1&&j===1&&k===3)||(i===0&&j===1&&k===3)
    let special=-1
    const custom=similar.some(b=>b.word===word)||seed%5===2||i===0&&j===1&&k===1
    if(!fixed&&!logo&&(custom||reserved.some(b=>b.word===word&&distance(b)<64*64))){
      // A substitute for a crowded blade uses a different name from its
      // window poster. Keep the other houses' original printing priority.
      const which=!custom?(stamp[kind]+2)%4:seed%5<3?stamp[kind]:(seed>>3)&3
      for(let t=0;t<4;t++){
        const n=(which+t)%4
        if(similar.some(b=>b.kind===kind&&b.special===n))continue
        special=n
        break
      }
    }
    const central=ring<2||ring===2&&style===0&&seed%4===3
    const hasBill=i<4&&ring<4&&seed%4<3&&!(i===0&&j===-3&&k===2)
    const bill=central?kind===6?2:3:hasBill?2:0
    const name=special===-1?names[word]:titles[kind][special]
    const near=seen.filter(b=>b.kind===kind).sort((a,b)=>distance(a)-distance(b))
    const order=showOrder(kind,seed,(seed%2?-1:1)*bill,near)
    const {first,style:variation,stalls,pattern}=order
    seen.push({x,z,kind,special,word:special===-1?word:null,first,style:variation,stalls,pattern})
    if(reserveOnly)return
    windows.place(x,z,a,type,kind,seed,central,order,name,logo)
    d.at(x,0,z,a,()=>{
      if(logo) {
        // Preserve the meridian dial at Atlas. Their larger blade already
        // spells out the company name above the door.
        for(const side of sides)for(let j=0;j<4;j++){
          const w=1.641-.224*j
          d.panel(side*(.448+w*.5),5.521-.141*j,.278,w,.029,j===0?trim:bronze,'metal')
        }
        for(const a of [-1,0,1]){
          const u=.202*a, r=a===0?.326:.2
          d.face([[u-.082,5.329,.283],[u,5.329-r,.283],[u+.082,5.329,.283],[u,5.329+r,.283]],a===0?0xd4a063:0x8c6454,'lamp')
        }
      } else if(special!==-1) {
        const [y,depth,w,h]=shopFaces[style]
        title(d,kind,special,0,y,depth,w*1.049,h*1.123)
      }
      // Leave retail on the canal and the two new interior entrances to
      // their own commissions. All other props stop in the existing returns.
      if(i===1&&j===0&&k===3||i===0&&j===-1&&k%2===0||i>=4)return
      if(central)orders(ctx,d,kind,type,seed,order,name)
      else if(bill)placard(d,seed%2?-1:1,bill,0xd1997e,kind)
    })
    split()
    return logo||special!==-1
  }
  function finish(){
    for(const [i,j,k,u,index,y,w,depth]of boards){
      d.at(i*48,0,j*48,HALF*k,()=>d.at(0,0,13,0,()=>picture(ctx,d,u,y,w,index,depth)))
      split()
    }
    windows.finish()
    build()
  }
  return {reserve,dress,finish}
}
