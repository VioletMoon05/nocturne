import { TAU, cos, sin } from './draft.js'
import { wheel, hoop } from './movement.js'
import { lamp } from './ornament.js'

const pair=[-1,1],gilt=0xecab69,copper=0x964828,bronze=0x613233,ebony=0x101627
const pearl=0xffdfae,red=0xdb4123,jade=0x5be4d7,lake=0x20768c

function face(d,points,col,kind='metal'){
  const [a,b]=points,t=points.at(-1)
  if((b[0]-a[0])*(t[1]-a[1])<(b[1]-a[1])*(t[0]-a[0]))points.reverse()
  d.face(points,col,kind)
}
function bead(d,x,y,z,r,c){
  d.ball(x,y,z,r,r,r*.66,c,'lamp',6)
}
// Register just the faces wired to each contact on the rotating switch.
// The unlit glass stays in relief, even between pulses.
function contact(d,speed,phase,depth,emit){
  const batch=d.batch('lamp'),a=batch.color.length
  emit()
  const records=d.contacts??=[]
  records.push({a,b:batch.color.length,speed,phase,depth})
}

export function commutator(d,group){
  const lamps=group.children.find(o=>o.name.endsWith(' • lamp'))
  const colors=lamps.geometry.attributes.color
  const values=colors.array.slice(),contacts=d.contacts
  let last=-1
  return time=>{
    const tick=Math.floor(time*24)
    if(tick===last)return
    last=tick
    for(const {a,b,speed,phase,depth} of contacts){
      const peak=.5+.5*cos(tick*speed/24-phase)
      const light=1+depth*(2.63*peak**4-.857)
      for(let i=a;i<b;i++)colors.array[i]=light*values[i]
    }
    colors.needsUpdate=true
  }
}
function tube(d,points,r,c,k='lamp'){
  // Sweep each curved light as one bent tube. Separate rods at each
  // tangent would double the front faces at every crest of a wave.
  if(points.length>2&&points.every(a=>a[2]===points[0][2])){
    let prev
    for(let j=0;j<points.length;j++){
      const a=points[Math.max(0,j-1)],b=points[Math.min(j+1,points.length-1)]
      const dx=b[0]-a[0],dy=b[1]-a[1],f=r/Math.hypot(dx,dy)
      const [x,y,z]=points[j],ring=[]
      for(let i=0;i<6;i++){
        const t=TAU*i/6
        ring.push([x-dy*f*cos(t),y+dx*f*cos(t),z+r*sin(t)])
      }
      if(prev)for(let i=0;i<6;i++){
        const h=(i+1)%6
        d.face([prev[i],prev[h],ring[h],ring[i]],c,k)
      }
      prev=ring
    }
    return
  }
  d.chain(points,r,c,k,5)
}

// The steamship is a folded metal prow between layers of lighted water.
// The prow stands further forward than the bridge and the two funnels.
function liner(d) {
  wheel(d,.488,.247,.096,1.616,.081,0xcc3f33,'diffuser',36)
  hoop(d,.488,.247,.117,1.646,.044,0xff9a4e,'lamp',36)
  for(let i=0;i<2;i++){
    const x=-.602+i*.614,h=1.77-i*.27
    const p=(u,y)=>[x+u-y*.21,y,.168]
    face(d,[p(-.221,.462),p(.221,.462),p(.221,h),p(-.221,h)],ebony)
    for(const [dy,c] of [[.294,0x9c2132],[.194,0xffb763],[.127,0x971823]])
      tube(d,[p(-.216,h-dy),p(.21,h-dy)],.042,c)
  }
  for(let i=0;i<3;i++) {
    const w=.813+i*.413,x=-.39-i*.224,h=.791-i*.221,z=.213+.069*i
    d.block(x,h,z,w+.18,.273,.186,0xffdb92,'diffuser',.044)
    for(let j=0;j<4+i*2;j++)
      d.panel(x-w*.5+.099+j*.202,h+.087,z+.096,.143,.116,ebony,'metal')
    d.block(x,h+.249,z,w+.252,.062,.25,bronze,'metal',.038)
  }
  const nose=[1.652,.711,.756],keel=[.578,-1.289,.688],tail=[-1.833,.144,.391]
  face(d,[tail,[-1.389,-.753,.446],keel,nose],0x292b49)
  face(d,[nose,keel,[.647,.525,.542]],0x703326)
  tube(d,[tail,nose,keel],.04,pearl)
  tube(d,[[-1.652,-.531,.56],[.836,-.842,.729]],.059,0xff703b)
  for(let j=0;j<11;j++)bead(d,-1.434+j*.242,-.055+j*.037,.618+j*.013,.055,pearl)
  d.rod([.424,.52,.487],[.424,1.661,.29],.027,gilt,'metal')
  face(d,[[.414,1.651,.304],[-.208,1.555,.235],[.414,1.394,.324]],0xffdf9f,'lamp')
  for(let k=0;k<3;k++){
    const wave=[]
    for(let j=-24;j<=24;j++){
      const x=j*(2.453-.131*k)/24,y=-.734-.385*k+.254*cos(j*.275-k*.922)
      wave.push([x,y,.818+.061*k])
      if(j===-24)continue
      const a=wave.at(-2),b=wave.at(-1),lo=([x,y,z])=>[x,y-.263,z-.051]
      face(d,[a,b,lo(b),lo(a)],k===2?0x224572:lake,'diffuser')
    }
    contact(d,3.077,k*1.837,.796,()=>tube(d,wave,.046,k===1?jade:0xb3f4ea))
  }
}

// Brass wire broadcast tower with concentric illuminated transmission arcs.
function aerial(d) {
  for(const s of pair) {
    for(let i=0;i<4;i++){
      const r=.563+.391*i,p=[]
      for(let j=-8;j<=8;j++){
        const a=.103*j
        p.push([s*r*cos(a),.411+r*sin(a),.263+i*.062])
      }
      contact(d,4.087,i*1.291,.967,()=>tube(d,p,i===3?.061:.047,i%2?jade:0x2e89a5))
      bead(d,...p[0],.059,pearl)
      bead(d,...p.at(-1),.059,pearl)
    }
    const leg=t=>[s*(.874-.802*t),-1.755+2.116*t,.585+.168*t]
    tube(d,[leg(0),leg(1)],.057,gilt)
    for(let i=0;i<4;i++){
      const a=leg(i/4),b=leg((i+1)/4)
      d.rod(a,[-b[0],b[1],b[2]],.029,pearl,'diffuser',4)
    }
  }
  wheel(d,0,.395,.807,.254,.327,copper,'metal',16)
  hoop(d,0,.395,.825,.213,.059,pearl,'lamp',24)
  tube(d,[[0,.345,.638],[0,1.672,.469]],.036,gilt)
  bead(d,0,1.713,.464,.114,red)
  bead(d,0,.395,.837,.112,0xff5f38)
  for(let i=0;i<3;i++)
    d.block(0,-1.919+i*.132,.526,2.421-i*.363,.084,.447,i%2?copper:jade,i%2?'metal':'lamp',.038)
}

function engine(d){
  for(const s of pair){
    const p=(x,y,z)=>[x*s,y,z]
    // Converging boiler, cab roof and the two side windows.
    face(d,[p(0,-1.87,.526),p(1.47,-1.21,.337),p(.911,1.417,.249),p(0,1.68,.331)],0x932834,'diffuser')
    face(d,[p(.037,.63,.39),p(.849,.612,.279),p(.746,1.204,.272),p(.058,1.339,.369)],0x242036)
    tube(d,[p(0,1.337,.399),p(.76,1.219,.289),p(.889,.517,.31)],.035,pearl)
    tube(d,[p(0,1.69,.368),p(.932,1.443,.267),p(1.132,1.102,.224)],.071,red)
    for(let i=0;i<4;i++){
      const a=p(.287,-.067-.211*i,.622)
      const b=p(1.828+i*.161,.719-.342*i,.168)
      face(d,[a,b,[b[0],b[1]+.112,b[2]]],0xffaa61,'diffuser')
      contact(d,4.17,i*1.236,.817,()=>tube(d,[a,b],.031,i%2?0xe7732b:pearl))
    }
    for(let j=0;j<7;j++){
      tube(d,[p(.128+.164*j,-.818,.855-.026*j),p(.16+.16*j,-1.743+j*.078,.886-.051*j)],.028,j%2?gilt:0xb54936)
    }
    tube(d,[p(0,-1.821,.914),p(1.614,-1.189,.524)],.068,gilt)
  }
  for(const [r,z,c,k] of [[.95,.61,ebony,'metal'],[.913,.714,0xa83229,'diffuser'],[.79,.8,gilt,'metal'],[.68,.891,ebony,'metal'],[.413,.981,0xc76536,'diffuser'],[.35,1.047,pearl,'lamp']]){
    wheel(d,0,-.129,z,r,.182,c,k,32)
  }
  for(let j=0;j<14;j++){
    const a=j*TAU/14
    bead(d,.572*cos(a),.572*sin(a)-.129,.904,.049,0xffad66)
  }
}

// An aigrette of cut glass. Pressed facets fold about the centre of
// each feather and sit behind the jewelled tie pin in the middle.
function aigrette(d){
  for(let i=-6;i<=6;i++){
    const a=i*.228,h=3.192-.221*Math.abs(i)
    const point=(t,s,z)=>[(h*t*sin(a)+s*cos(a))*1.33,-1.264+h*t*cos(a)-s*sin(a),z]
    const tail=point(0,0,.471),crown=point(1,0,.248)
    const right=point(.851,.219,.274),left=point(.851,-.219,.274),rib=point(.657,0,.691)
    face(d,[tail,left,rib],i%2?0x44264a:0x134952,'diffuser')
    face(d,[tail,rib,right],i%2?0xc16060:0x51bfad,'diffuser')
    face(d,[left,crown,rib],i%2?0xe48266:0x86e5d1,'diffuser')
    face(d,[crown,right,rib],gilt,'diffuser')
    tube(d,[tail,rib,crown],.022,i%2?gilt:pearl)
    contact(d,2.853,i*.518,.981,()=>bead(d,...crown,.069,i%2?pearl:jade))
  }
  const gem=(r,z,c,k)=>wheel(d,0,-.899,z,r,.126,c,k,10)
  gem(.733,.72,gilt,'metal')
  gem(.661,.814,0x172330,'metal')
  gem(.548,.908,jade,'diffuser')
  for(let i=0;i<8;i++){
    const p=j=>[.499*cos(TAU*j/8),-.899+.499*sin(TAU*j/8),.92]
    face(d,[p(i),p(i+1),[0,-.899,1.161]],i%2?0x177083:0x4fcac1,'diffuser')
  }
  for(const s of pair){
    for(let j=0;j<3;j++)tube(d,[[.55*s,-1.028-j*.079,.806],[(1.876-j*.183)*s,-1.41-j*.152,.414]],.036,j%2?jade:pearl)
  }
}

function backplate(d,id){
  const n=2.56,accent=id===2?0xff9759:jade
  // Stepped return and bronze rim on the backplate.
  wheel(d,0,0,-.027,n+.052,1.16,bronze,'metal',52)
  wheel(d,0,0,.024,n,.074,ebony,'metal',52)
  for(let i=0;i<4;i++){
    const z=-.172-.234*i
    d.rod([0,0,z-.043],[0,0,z],n+.079,i===0?gilt:i===3?0x7e3c35:copper,'metal',52,n+.094,true)
  }
  for(const [r,w,c,k] of [[n-.016,.028,accent,'lamp'],[n-.1,.047,gilt,'metal'],[n-.302,.04,copper,'metal']])hoop(d,0,0,.043,r,w,c,k,54)
  for(let j=0;j<44;j++){
    const a=TAU*j/44,b=(n-.221)
    if(j%2)bead(d,b*sin(a),b*cos(a),.057,.038,j%3?gilt:accent)
    else d.rod([(b-.087)*sin(a),(b-.087)*cos(a),.066],[(b+.093)*sin(a),(b+.093)*cos(a),.066],.02,gilt,'metal',4)
  }
}

function pylon(d) {
  // Air between the uprights lets the windows show through the signal.
  for(let j=-5;j<=5;j++){
    const x=j*.362,n=Math.abs(j),h=5.951-.664*n
    d.block(x,-2.288+.287*n,-.539,.347,h,1.033,ebony,'metal',.042)
    d.block(x,h-2.748+.287*n,-.491,.286,.377,1.094,copper,'metal',.042)
    d.panel(x,h-2.669+.287*n,.063,.072,.269,n%2?0xed572f:pearl,'diffuser')
    d.panel(x,-2.204+.287*n,-.011,.034,h-.571,0x28595e,'diffuser')
  }
  d.column(0,3.448,-.41,.053,1.112,gilt,'metal',.037,8)
  contact(d,3.053,.931,.91,()=>bead(d,0,4.553,-.41,.115,0xf9583c))
  for(const s of pair){
    const x=1.766*s
    d.chain([[x,-.446,.074],[s*1.885,.413,.082],[s*1.846,1.376,.053]],.035,bronze,'metal',5)
    d.rod([s*1.778,-.421,.071],[s*1.12,-1.74,.532],.035,gilt,'metal',4)
  }
}
function tiara(d){
  // A scalloped shell, with a separate channel of light set beneath
  // each pressed feather. Turn the lip back to the masonry.
  const p=(a,r,z)=>[1.26*r*sin(a),-1.718+r*cos(a),z]
  for(let i=-8;i<8;i++){
    const a=i*.184,b=(i+1)*.184,m=(a+b)*.5,h=4.082-1.123*Math.abs(m)
    const left=p(a,h-.256,-.096),tip=p(m,h,-.032),right=p(b,h-.256,-.096),foot=p(a,0,-.216)
    face(d,[foot,left,tip],0x173948)
    face(d,[foot,tip,right],0x611e36)
    for(const end of [left,right]){
      d.face([end,[end[0],end[1],-1.216],[tip[0],tip[1],-1.216],tip],bronze,'metal')
      d.rod(end,tip,.031,gilt,'metal',5)
    }
    bead(d,tip[0],tip[1],-.008,.063,pearl)
  }
  d.block(0,-2.338,-.351,4.981,.557,1.055,ebony,'metal',.125)
  d.block(0,-2.184,-.266,4.81,.065,1.056,bronze,'metal',.128)
  d.panel(0,-2.263,.211,4.257,.036,pearl,'lamp')
}

export function relief(ctx,d,id) {
  if(id===1)pylon(d)
  else if(id===3)tiara(d)
  else backplate(d,id)
  const draw=[liner,aerial,engine,aigrette][id]
  draw(d)
  const x=id===0?.488:0,y=[.248,.392,-.124,-.871][id]
  lamp(ctx,...d.world(x,y,1.086),[0xd2432c,0xff6534,0xffac66,0x44fde1][id],[4.27,1.63,4.2,2.65][id],id===2?.486:.243)
}
