import { frontGlass } from './shopGlass.js'
import { TAU, rounded, sin, cos, tint, random } from './draft.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { black, navy, slate, paint, wash, frame, pier, sill, ironWindow, lunette } from './lapidary.js'
import { door } from './overture.js'
import { lake } from './juneSwan.js'

// Hanging pool of light over the colonnade. The broad, dark outside has a
// single indigo glint on its rim. From below, a lamp warms the enamel cone.
export function pendant(ctx,d,x,y,z,top,r=.33,street=false) {
  const point=(a,w,k)=>[x+r*w*cos(a),y+r*k,z+r*w*sin(a)]
  d.column(x,y+1.148*r,z,.011,top-y-1.148*r,black,'dark',.011,6)
  d.column(x,y+r,z,.037,.186*r,0x140f1c,'dark',.028,8)
  for(let j=0;j<20;j++) {
    const u=TAU*j/20,v=TAU*(j+1)/20
    const c=j===7?0x202640:0x090912
    paint(d,[point(u,1,0),point(u,.637,1.071),point(v,.637,1.071),point(v,1,0)],
      [black,c,c,black])
    paint(d,[point(u,.611,1.05),point(u,.976,.019),point(v,.976,.019),point(v,.611,1.05)],
      [0xfff7dd,0xe7d3ae,0xe7d3ae,0xfff7dd])
  }
  d.column(x,y+r*1.065,z,r*.637,.018,black,'metal',r*.616,16)
  d.column(x,y-.009,z,r,.009,0x9a8571,'metal',r,20,0,false)
  const bulb=street?.314:.241
  d.ball(x,y+r*(street?.158:.194),z,r*bulb,r*bulb*.849,r*bulb,tint(0xfff8eb,1.36),'lamp',12)
  const [u,v,w]=d.world(x,y-.014,z)
  const strength=street?1.06:.907
  ctx.nav.wall(u,v-.062,w,r*2.022,1.384*r,r*2.022,true)
  lamp(ctx,u,v,w,0xffdfa4,r*6.117,.328,street?3.567:2.722,strength,'pendant')
  ctx.glow?.shaft?.(u,v,w,r*.84,r*2.28,y-.183,street?.298:.239)
  const l=r*3.51
  d.face([[x-l,.029,z+l],[x+l,.029,z+l],[x+l,.029,z-l],[x-l,.029,z-l]],
    tint(0xffbb78,.118),'bloom',[[0,0],[1,0],[1,1],[0,1]])
}

export function caféFront(ctx,d,obstacle) {
  const posts=[-11.87,-8.614,-5.006,-1.453,1.453,5.006,8.614,11.87]
  for(const x of posts) {
    const center=Math.abs(x)<2
    const w=center?.449:.583
    pier(d,x,13.141,w,6.626)
    obstacle(ctx,d,x,12.902,w*1.241,6.71,.823)
  }
  for(let i=0;i<7;i++) {
    const x=(posts[i]+posts[i+1])*.5,w=posts[i+1]-posts[i]-.462
    if(i===3){
      for(const side of [-1,1])door(ctx,d,side)
      lunette(d,x,3.114,13.048,2.496,4.961,0x984831,false)
      d.block(0,2.989,12.982,2.632,.121,.177,black,'marble')
      d.block(0,.013,12.619,2.721,.019,1.101,0x3f1e2e,'velvet')
      continue
    }
    d.block(x,.014,12.943,w,.422,.284,0x101829,'marble')
    d.block(x,.436,12.991,w,.081,.326,0x21233c,'metal')
    d.panel(x,.482,12.983,w+.091,4.164,0xd68449,'glass')
    d.panel(x,.482,13.017,w+.091,4.164,0x59314a,'glass')
    // Negative seals reserve the steamed panes, including the lettered pair.
    frontGlass(ctx,d,x,.564,13.033,w-.155,3.898,Math.abs(Math.abs(x)-6.81)<.2?-2:-1)
    ironWindow(d,x,.479,13.082,w,4.074)
    frame(d,x,.555,13.014,w,3.925,true)
    for(const s of [-1,1]) {
      d.block(x+s*w*.482,.252,12.954,.092,4.539,.312,0x15182a,'marble')
      d.panel(x+s*w*.476,.477,13.126,.017,4.07,0x573238,'metal')
    }
    obstacle(ctx,d,x,12.947,w,4.686,.452)
  }
  // A recessed head runs the length of the counter. The vertical seams of
  // the piers continue above into the first course of the street wall.
  d.block(0,4.526,12.948,24.117,2.149,.342,0x121931,'marble')
  d.block(0,4.597,13.811,24.161,.266,1.984,0x0b1020,'marble',.182)
  d.block(0,4.886,13.788,24.109,.047,1.857,0x26345a,'marble',.161)
  d.block(0,4.662,13.874,24.199,.069,1.991,0x1e253c,'marble',.162)
  d.block(0,4.583,13.765,23.788,.041,1.791,0x21121f,'shade',.139)
  ctx.nav.wall(...d.world(0,4.537,13.827),24.261,.421,2.107)
  sill(d,0,6.186,13.151,24.269,true)
  frame(d,0,5.074,13.137,5.791,1.069)
  label(d,31,0,5.223,13.19,5.203,.802,0xebb986)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)frame(d,s*(4.367+3.015*j),5.064,13.134,2.744,1.062)
    for(const k of [1.493,4.327,7.161,9.995])pendant(ctx,d,k*s,2.932,14.307,4.594,.344,true)
  }
}

// A dark paneled end wall with an arched velvet recess on the counter
// axis. Its two wide buttresses frame the bright vanishing row of lamps.
function vestibule(ctx,d,s,obstacle) {
  d.at(s*11.691,0,7.089,-s*Math.PI*.5,()=>{
    d.block(0,.049,-.051,9.327,6.037,.113,0x0a1120,'marble')
    for(const v of [-1,1]) {
      const u=v*1.955
      for(const h of [.146,.843,1.123,4.955,5.43]) {
        d.block(v*3.27,h,.033,2.691,.067,.118,0x1d263a,'marble')
      }
      frame(d,3.456*v,1.227,.034,2.148,3.511)
      frame(d,3.456*v,1.409,.037,1.791,3.135,true)
      d.block(u,.036,.064,.501,5.92,.179,0x0b1527,'marble',.072)
      d.block(u,.028,.091,.572,1.039,.303,navy,'marble',.037)
      for(const h of [.056,.212,.951,1.151,4.95,5.313])
        d.block(u,h,.087,.653,.103,.317,0x1b243c,'marble',.051)
      for(let i=-2;i<=2;i++)
        d.block(u+i*.089,1.25,.158,.042,3.726,.066,i===0?0x18213d:0x101832,'marble',.01)
      d.block(v*1.334,.025,.081,.172,3.611,.162,0x0a0e1e,'marble')
      d.panel(v*1.218,.091,.091,.022,3.531,0x3b2131,'shade')
    }
    const top=3.592,r=1.224
    wash(d,0,.034,.031,2.472,top-.034,0x190f1a,0x040710)
    for(let i=0;i<17;i++) {
      const x=(i-8)*.143
      wash(d,x,.079,.038,.031,top-.079,0x221322,0x070910)
    }
    const p=(i,r,z)=>[r*sin((i/12-1)*Math.PI*.5),top+r*cos((i/12-1)*Math.PI*.5),z]
    for(let j=0;j<24;j++) {
      d.face([[0,top,.032],p(j,r,.032),p(j+1,r,.032)],0x040710,'shade')
      for(const [a,b,z,w,c] of [[0,0,.028,.138,0x201324],[0,.103,.138,.164,0x18213a],
        [.103,.143,.164,.146,black],[.143,.18,.146,.135,slate],[.18,.241,.135,.057,navy]]) {
        d.face([p(j,r+a,z),p(j+1,r+a,z),p(j+1,r+b,w),p(j,r+b,w)],c,'shade')
      }
    }
    for(const h of [5.251,5.47,5.758])
      d.block(0,h,.067,9.591,.107,.225,h===5.47?slate:navy,'marble')
    if(ctx.art){
      lake(d,s)
      lamp(ctx,...d.world(0,2.273,.323),s>0?0xffa962:0x7bdafc,3.137,.298,3.81,.966)
    }
    obstacle(ctx,d,0,.063,9.379,5.92,.259)
    for(const x of [-1.955,1.955])obstacle(ctx,d,x,.118,.681,5.81,.284)
  })
}

function bottle(d,x,y,z,h,r,t,seed) {
  const body=[0x111328,0x0c101b,0x17182b,0x271828,0x131724,0x141126][t]
  const cut=t%3===1
  const cap=t===4?.559:t===2?.496:t===0?.233:.335
  const shoulder=t===1?.41:t===4?.681:t===5?.773:.595+.117*seed
  const neck=shoulder+(t===5?.054:.143)
  const v=(height,r0,r1,top,c=body)=>d.column(x,y+h*height,z,r*r0,h*(top-height),c,'stone',r*r1,cut?6:8,0,false)
  v(.004,.991,1,shoulder)
  v(shoulder,1,cap,neck)
  v(neck,cap,cap,.945)
  v(.945,cap*1.12,cap*1.12,1,t%2===0?0x471c27:0x211324)
  if(t!==3)v(.214,1.018,1.018,t===1?.369:.496,t===0?0x50323b:t===4?0x282b41:0x221d2b)
  if(t===4||t===2)v(.531,1.008,1.008,.587,0x2e3247)
  if(t===2||t===5)v(.793,cap*1.04,cap*1.04,.889,.4<seed?0x68322c:0x40516a)
  const a=x-r*.424
  const u=y+h*(t!==3?.379:.286)
  d.panel(a,u,z+r*.901,r*.115,h*(shoulder-.4),0x52607c,'shade')
  if(t!==2)d.panel(x-.31*r*cap,y+h*neck,z+cap*r,.006,h*.104,0x59414d,'shade')
  d.panel(x+r*.927,y+.099*h,z+r*.431,.009,h*(shoulder-.101),0x693326,'shade')
}

export function caféWall(ctx,d,obstacle) {
  for(const s of [-1,1])vestibule(ctx,d,s,obstacle)
  d.block(0,.122,2.338,11.961,5.508,.173,navy,'marble')
  const next=random(364)
  for(const i of [-1,0,1]) {
    const x=i*3.443
    d.block(x,1.411,2.424,2.994,3.213,.128,black,'stone')
    d.at(x,0,2.499,0,()=>{
      // The cove light under each arch silhouettes the bottles. A single
      // return streak suggests the whole back edge of the polished shelf.
      const z=.014
      wash(d,0,1.431,z,2.647,.745,0x82442b,0x211627)
      wash(d,0,2.179,z,2.647,.702,0x6d392b,0x201524)
      wash(d,0,2.885,z,2.647,.713,0x71342a,0x171224)
      for(let j=0;j<24;j++) {
        const p=(a,r,h)=>[r*sin(a),3.598+r*cos(a),h]
        const a=(j/24-.5)*Math.PI,b=((j+1)/24-.5)*Math.PI
        paint(d,[[0,3.598,z],p(a,1.318,z),p(b,1.318,z)],[0x210f21,0x5d2f26,0x5d2f26])
        paint(d,[p(a,1.314,z),p(b,1.314,z),p(b,1.376,.129),p(a,1.376,.129)],
          [0x893d2a,0x893d2a,0x251626,0x251626])
        d.face([p(a,1.373,.121),p(b,1.373,.121),p(b,1.503,.133),p(a,1.503,.133)],0x0a0d1b,'shade')
      }
      for(const s of [-1,1]) {
        d.block(s*1.377,1.336,.038,.104,2.278,.153,0x101127,'marble')
        d.block(s*1.52,1.164,.041,.11,4.02,.188,slate,'marble')
      }
      for(let j=0;j<3;j++){
        const y=1.408+j*.724
        d.block(0,y,.143,2.781,.061,.271,0x141326,'metal')
        d.panel(0,y+.048,.277,2.732,.017,0x924032,'metal')
        const n=j===0?11:j===2?9:10
        for(let k=0;k<n;k++) {
          if(next()<.131)continue
          const p=(k-(n-1)*.5)*.216+(next()-.5)*.041
          const style=Math.floor(next()*6)
          bottle(d,p,y+.061,.153+.031*next(),.264+next()*.337,.041+.052*next(),style,next())
        }
      }
      lamp(ctx,...d.world(0,2.051,.261),0xec6334,2.317,.149)
    })
  }
  for(let i=-3;i<=3;i++)pendant(ctx,d,i*1.721,2.647,5.157,6.254,.286)
}

// Individually placed cups keep the marble visible between settings.
// A fine lip of ivory, a darker surface, and a little sky on the handle.
export function coffee(d,x,z,angle,full=true) {
  d.at(x,1.176,z,angle,()=>{
    d.column(0,.006,0,.084,.017,0x918589,'stone',.124,14)
    d.column(0,.023,0,.125,.004,0xd3b6a4,'stone',.124,14)
    const cup=0xbdaa9b
    d.column(0,.025,0,.038,.013,cup,'stone',.049,12)
    d.column(0,.038,0,.049,.036,cup,'stone',.066,12)
    d.column(0,.074,0,.066,.054,cup,'stone',.068,12,0,false)
    d.ring(0,.128,0,.066,.003,0xc3a385,'metal',12)
    d.disc(0,.124,0,.066,.066,full?0x37262b:0x81797a,'stone',12)
    const loop=[]
    for(let j=0;j<=8;j++) {
      const a=j/8*Math.PI
      loop.push([.058+.042*sin(a),.086+.024*cos(a),0])
    }
    d.chain(loop,.006,cup,'stone',5)
    if(full){
      d.rod([.067,.034,.073],[-.081,.031,.071],.004,0x735651,'metal',5)
      d.ball(-.076,.034,.072,.024,.004,.012,0xa1a0a3,'metal',6)
    }
    d.disc(0,.003,0,.159,.149,black,'shadow',10)
  })
}

// The edge of the marble is a single rolled molding. Carry its shadow
// around the ends and break up the face with the thin ribs under the rail.
export function sodaFountain(d) {
  const rim=(h,b)=>rounded(12.018-2*b,1.414-2*b,.361-b,8).map(([x,z])=>[x,h,4.874+z])
  const first=rim(1.006,.061)
  d.face(first,black,'dark')
  let prior=first
  for(const [h,b,c,kind] of [
    [1.021,.061,0x232233,'stone'],[1.029,.018,0x12121f,'stone'],
    [1.044,.018,0x6b4d3e,'metal'],[1.054,.041,0x2a1c24,'stone'],
    [1.071,.041,0x252233,'stone'],[1.086,.011,0x474058,'slab'],
    [1.099,.002,0x68627b,'slab'],[1.135,0,0x6c6e8d,'slab'],
    [1.151,.004,0x787994,'slab'],[1.165,.013,0x85869c,'slab'],
    [1.174,.036,0x828399,'slab']]) {
      const next=rim(h,b)
      for(let j=0;j<prior.length;j++) {
        const t=(j+1)%prior.length
        d.face([prior[j],next[j],next[t],prior[t]],c,kind)
      }
      prior=next
  }
  d.face(prior.reverse(),0x7a7b92,'slab')
  d.block(0,1.173,4.214,11.468,.006,.022,0xa27249,'metal',.005)
  for(let i=-51;i<=51;i++) {
    const x=i*.109
    d.panel(x,.112,5.514,.066,.789,0x090d1a,'dark')
    d.panel(x-.033,.112,5.515,.011,.789,0x162344,'dark')
  }
  for(const [y,width,color] of [[.082,.029,0x171829],[.918,.034,0x181e33],
    [.959,.022,0x735b51],[.984,.024,0x080a13]]) {
    const q=rim(y,.046)
    for(let j=0;j<q.length;j++){
      const a=q[j],b=q[(j+1)%q.length]
      d.face([a,[a[0],y+width,a[2]],[b[0],y+width,b[2]],b],color,'stone')
    }
  }
  // A shallow damson runner is kept below the cue for a raised sole. The
  // near black under the counter lifts to a muted red into the room.
  const a=6.728
  const runner=[[5.441,0x070a15],[6.117,0x10112a],[7.071,0x391528],[8.389,0x55192d],[8.627,0x37142b]]
  for(let i=1;i<runner.length;i++){
    const [z0,c0]=runner[i-1],[z1,c1]=runner[i]
    paint(d,[[-a,.022,z0],[-a,.022,z1],[a,.022,z1],[a,.022,z0]],[c0,c1,c1,c0],'dark')
  }
  d.block(0,.021,8.612,a*2-.023,.003,.023,0x603340,'dark')
  for(const s of [-1,1])d.block(a*s,.021,7.034,.023,.003,3.174,0x431a2c,'dark')
}

// Ebonized legs, foot rail, deep oxblood leather. A hard division between
// light and shade across a single crown carries the row into the distance.
export function counterSeat(d,x) {
  const z=6.329
  const leg=(a,b,t)=>[x+a*(.161-.039*t),.024+.626*t,z+b*(.156-.034*t)]
  for(const a of [-1,1])for(const b of [-1,1]) {
    d.rod(leg(a,b,0),leg(a,b,1),.02,0x080b14,'stone',5,.033,true)
    d.rod(leg(a,b,.01),leg(a,b,.089),.022,0x332430,'metal',5)
    d.rod(leg(a,b,.817),leg(a,b,.859),.034,0x281a24,'stone',5)
    const [u,v,w]=leg(a,b,0)
    d.disc(u,.026,w,.052,.05,black,'shadow',7)
    d.face([[u-.026,.027,w],[u-.033,.027,w+.45],[u+.034,.027,w+.462],[u+.026,.027,w]],0x050919,'shadow')
  }
  for(const s of [-1,1]) {
    d.rod(leg(s,1,.326),leg(s,-1,.326),.014,0x130f21,'stone',5)
    d.rod(leg(1,s,.328),leg(-1,s,.328),.014,0x241b26,'stone',5)
  }
  d.column(x,.619,z,.197,.049,0x0a0d1b,'dark',.233,18)
  d.disc(x,.025,z+.546,.344,.377,0x08081c,'shadow',18)
  const segments=24
  const p=(j,y,r)=>[x+cos(j*TAU/segments)*r,y,z+sin(j*TAU/segments)*.947*r]
  const levels=[[.646,.228],[.656,.249],[.667,.255],[.674,.256],[.738,.257],[.761,.25],[.78,.221]]
  const hot=[0x140d1d,0x2c1020,0x9e545d,0x471a2b,0x421126,0x702039,0xa04357]
  const dim=[0x080914,0x0c0816,0x1a1521,0x140a19,0x0c0a15,0x120917,0x1f1320]
  const pigments=Array.from({length:segments+1},(_,j)=>hot.map((value,k)=>{
    const a=TAU*j/segments,c=sin(a+.091)
    const split=c>.11?1:c<-.14?0:(c+.14)*4
    const r=tint(value,(.79+.21*cos(a+.1))*split)
    const b=tint(dim[k],1.-split)
    return [b[0]+r[0],b[1]+r[1],b[2]+r[2]]
  }))
  const dye=(j,k)=>pigments[j][k]
  for(let k=0;k<segments;k++){
    for(let i=0;i<levels.length-1;i++){
      const a=levels[i],b=levels[i+1]
      paint(d,[p(k,...a),p(k,...b),p(k+1,...b),p(k+1,...a)],
        [dye(k,i),dye(k,i+1),dye(k+1,i+1),dye(k+1,i)],'dark')
    }
    const hotSide=k<segments*.5
    paint(d,[[x,.788,z],p(k+1,.78,.221),p(k,.78,.221)],
      [hotSide?0x8b3046:0x0b0817,dye(k+1,6),dye(k,6)],'dark')
  }
}

// A curved back catches a narrow band of red above the shadow of the seat.
// The inside radius clears the broad shoulders on the two occupied tables.
export function slipper(d,x,side) {
  d.at(x,0,10.673,-side*Math.PI*.5,()=>{
    const edge=12, outline=rounded(.685,.533,.158,3)
    const profile=(height,size,depth)=>outline.map(([u,w])=>[u*size,height,.019+depth*w])
    let previous=profile(.023,.879,.909)
    for(const [h,w,q,color] of [
      [.087,.88,.91,0x0b0c19],[.095,.924,.933,0x471326],
      [.349,.976,.991,0x241028],[.373,.974,.986,0x0b0a15],
      [.399,1,1,0x601733],[.459,.987,.996,0x4d112b],[.481,.926,.931,0x671734]]){
      const line=profile(h,w,q)
      for(let j=0;j<line.length;j++){
        const k=(j+1)%line.length
        d.face([previous[j],line[j],line[k],previous[k]],color,'velvet')
      }
      previous=line
    }
    d.face(previous.reverse(),0x601431,'velvet')
    const ring=Array.from({length:edge+1},(_,j)=>{
      const a=2.839*(j/edge-.5)
      const c=cos(a),s=sin(a)
      const h=.685+.311*Math.sqrt(c)
      return [
        [.346,.121,.167,.264],
        [.362,.123,.171,h-.034],
        [.356,.117,.168,h-.007],
        [.351,.107,.165,h],
        [.322,.073,.146,h-.006],
        [.317,.069,.139,h-.031],
        [.314,.069,.139,.437]
      ].map(([r,b,rise,y])=>[s*r,y,-b-rise*c])
    })
    const lip=(j,k)=>ring[j][k]
    const shades=[0x140a19,0x41122a,0x89243d,0x622139,0x3e1323,0x61142a,0x200d1c]
    for(let j=0;j<edge;j++){
      for(let k=0;k<6;k++){
        const a=tint(shades[k],1-.2*cos(j*.51)),b=tint(shades[k+1],1-.21*cos(j*.61))
        paint(d,[lip(j,k),lip(j,k+1),lip(j+1,k+1),lip(j+1,k)],[a,b,b,a],'velvet')
      }
      d.face([lip(j,0),lip(j+1,0),lip(j+1,6),lip(j,6)],0x160c1a,'dark')
    }
    for(const j of [0,edge]){
      const end=ring[j]
      d.face(j===edge?end:end.reverse(),0x481526,'velvet')
    }
    d.disc(0,.023,0,.416,.316,black,'shadow',14)
  })
}
