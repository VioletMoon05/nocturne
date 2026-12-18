import * as THREE from 'three'
import { Draft, HALF, tint, rectangle, random } from './draft.js'
import { riverX } from './river.js'
import { southSpan } from './southSpan.js'
import { glint, arch, railing, post, slate, stone, dark, brass, iron, pearl, honey, green, red } from './tidework.js'

function spanPier(d,x,y,w,z,depth) {
  d.block(x,-1.812,z,w,.044+2,depth,0x272239,'stone',.969)
  d.solid(x,.165,z,rectangle(w-.239,depth-.327,.915),y-.602,0x433b50,'stone',.791)
  for(const [h,col] of [[.306,stone],[y-.816,slate],[y-.496,0x8a6060]])
    d.block(x,h,z,h<1?w:w*.881,.226,h<1?depth:depth*.883,col,'stone',.933)
  for(const s of [-1,1]) {
    d.block(x,y-.672,z+s*depth*.374,w*.588,.831,depth*.197,stone,'stone',.28)
    d.panel(x,.833,z+s*depth*.457,.707,y-1.511,0x31253b,'shade')
  }
}

function northViaduct(ctx,root) {
  const d=new Draft(ctx.materials,'Rivergate • North Quay exchange')
  const x=riverX(-227)
  d.at(x,0,-227,0,()=>{
    for(const dx of [-66.5,-26,26,66.5])spanPier(d,dx,6.571,7.3,0,11.876)
    d.block(0,6.223,0,153,.541,8.623,0x665261)
    d.block(0,6.741,0,153.114,.233,8.978,0x342c46)
    d.block(0,6.927,0,153.223,.083,9.066,0x9c766d,'metal')
    for(const s of [-1,1])d.at(0,0,0,s<0?Math.PI:0,()=>{
      for(const [cx,width] of [[-46.25,34.65],[0,46.23],[46.25,34.65]]){
        arch(d,cx,4.639,4.287,width,0,1.477,2.024,4.287,0x604958,0xe4945f,24)
        for(let i=-4;i<=4;i++) {
          const u=cx+width*i*.1,y=4.64+1.477*Math.sqrt(1-(i*.2)**2)
          d.block(u,y+.011,4.398,.343,.204,.138,0xb77b66,'metal')
          d.panel(u,y+.054,4.472,.161,.128,0xffae5a,'lamp')
          if(i%2===0)glint(ctx,d,u,y+.069,4.477,honey,.531)
        }
      }
      for(const dx of [-26,26]){
        d.block(dx,1.771,4.963,3.271,4.302,1.187,slate,'stone',.284)
        d.block(dx,5.929,4.884,4.181,.43,1.596,stone,'stone',.318)
        d.block(dx,6.348,4.767,3.964,1.397,1.87,0x745768,'stone',.373)
        d.solid(dx,7.728,4.771,rectangle(3.811,1.871,.273),2.924,0x694a57,'stone',.748)
        d.block(dx,10.478,4.718,2.997,.386,1.628,edgeTrim,'metal',.166)
        d.column(dx,10.829,4.748,.654,1.197,tint(0xffaf67,1.431),'lamp',.619,8)
        d.column(dx,12.016,4.748,.759,.613,0x664051,'metal',.166,8)
        for(const f of [-1,0,1]){
          d.block(dx+f*.688,7.178,5.703,.183,3.343,.135,0x5d3447,'metal')
          d.block(dx+f*.477,10.784,5.321,.082,1.291,.126,0x453349,'metal')
        }
        glint(ctx,d,dx,11.471,4.749,0xffb762,1.939,6.289,.707)
        d.column(dx,2.014,5.732,.194,.723,dx<0?red:green,'lamp',.191,6)
        glint(ctx,d,dx,2.367,5.898,dx<0?red:green,.812,2.941,.664)
      }
      railing(d,-70,70,7.012,4.39,.737,.51)
      for(let i=-8;i<=8;i++)if(Math.abs(i)!==3)post(ctx,d,8.75*i,6.966,4.272,1.914,0xffbb69,.842,3.252)
      d.block(0,6.538,4.414,146,.052,.138,0xb88155,'metal')
    })
  })
  const group=d.finish(root)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    group.visible=p.z<83||p.y>36
  })
}

const edgeTrim=0xbd7c5e
function railBridge(ctx,root) {
  const d=new Draft(ctx.materials,'Rivergate • South Point trestle')
  d.at(268,0,184,0,()=>{
    for(const x of [-65,-28,28,65])spanPier(d,x,6.839,6.359,0,13.36)
    d.block(0,6.934,0,249,.273,7.91,0x3f2939,'metal')
    for(let j=-60;j<=60;j++) {
      const x=j*2
      d.block(x,6.277,0,.193,.698,7.766,0x59313c,'metal')
      d.block(x,7.201,0,.335,.094,6.373,0x292032)
      if(j%4===0){
        d.block(x,5.794,0,.31,1.148,7.647,iron,'metal')
        d.block(x,5.769,0,.447,.062,7.96,0x81524c,'metal')
        for(const s of [-1,1]){
          d.block(x,5.763,s*2.147,.501,.065,.366,0xffaf6a,'lamp')
          if(Math.abs(x)<56)glint(ctx,d,x,5.821,s*2.147,0xff984a,.434)
        }
      }
    }
    for(const s of [-1,1])d.at(0,0,0,s<0?Math.PI:0,()=>{
      for(const v of [.791,2.169])d.block(0,7.261,v,246,.176,.079,0x79615c,'metal')
      for(const [y,h,w,col] of [[5.873,.157,.321,0x674048],[6.03,.779,.23,0x2b1e32],[6.798,.202,.39,0x754047],[7.005,.111,.137,brass]])
        d.block(0,y,3.718,249.127,h,w,col,'metal')
      railing(d,-66,66,7.12,3.872,.723,.537)
    })
    southSpan(ctx,d,root)
  })
  const group=d.finish(root)
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    group.visible=p.z> -154||p.y>36
  })
}

// The south train runs beyond the promenade. A head, scarf and hat cut
// into the glowing glass stay legible against the moving rooms at night.
function profile(coach,x,h,hat) {
  const tone=hat?0x291e31:0x47263a
  const silhouette=points=>coach.face(points.map(([u,v])=>[x+u,1.58+h*v,1.241]),tone,'shade')
  silhouette([[-.241,0],[.251,0],[.193,.197],[.066,.236],[-.118,.206],[-.213,.131]])
  silhouette([[-.066,.184],[.069,.176],[.074,.308],[-.069,.351]])
  silhouette([[-.123,.291],[-.048,.226],[.111,.246],[.129,.311],[.167,.335],[.099,.474],[-.048,.516],[-.136,.411]])
  if(hat){
    coach.panel(x,1.58+.441*h,1.245,.412,.045,tone,'shade')
    silhouette([[-.123,.455],[.125,.455],[.092,.57],[-.089,.59]])
  }
}

function cars(ctx,root) {
  const coach=new Draft(ctx.materials,'South Point • the interurban')
  const r=random(50419)
  for(const cx of [-16,0,16])coach.at(cx,0,0,0,()=>{
    // Carmine lacquer, fluted steel belt rail, bowed ivory monitor roof.
    coach.block(0,.356,0,15.553,1.091,2.434,0x8f2842,'metal',.381)
    coach.block(0,1.442,0,15.42,1.484,2.377,0x9a6260,'metal',.396)
    coach.block(0,2.88,0,15.69,.151,2.594,0x612f47,'metal',.516)
    coach.solid(0,3.031,0,rectangle(15.673,2.528,.526),.281,0xb39287,'metal',.918)
    coach.block(0,3.274,0,11.872,.143,1.424,0x4c4556,'metal',.364)
    coach.block(0,.217,0,14.826,.462,2.148,0x191c31,'metal',.19)
    for(const u of [-5.114,-2.59,0,2.59,5.114]){
      coach.column(u,3.391,0,.34,.21,0x644453,'metal',.259,7)
      coach.column(u,3.577,0,.431,.084,0xca9878,'metal',.313,7)
    }
    for(const s of [-1,1]){
      coach.at(0,0,0,s<0?Math.PI:0,()=>{
        for(const yy of [.697,.844,1.361,2.718])coach.block(0,yy,1.218,14.891,.052,.043,0xf3aa74,'metal')
        for(let k=-5;k<=5;k++){
          const w=k===0?.804:.958,x=1.24*k
          coach.panel(x,1.519,1.198,w+.109,1.112,dark)
          coach.panel(x,1.582,1.214,w,.998,tint(0xffbc5f,.494+.92*r()),'lamp')
          coach.panel(x,2.338,1.225,w,.044,0x624537)
          if(k%3===0||r()<.34)profile(coach,x+.306*r()-.168,.92+.146*r(),r()>.36)
        }
        for(const f of [-1,1]){
          const seam=f*6.922
          coach.panel(seam,.539,1.224,.868,2.193,0x491d35,'shade')
          coach.panel(seam,.619,1.231,.802,2.052,0x96203b,'metal')
          coach.panel(seam,1.58,1.242,.609,.938,0xffa859,'lamp')
          for(const j of [-1,0,1])coach.panel(seam+.398*j,.654,1.253,.042,2.017,brass,'metal')
          coach.panel(seam,1.146,1.26,.568,.047,brass,'metal')
          coach.block(seam,.419,1.264,.869,.091,.136,0x644453,'metal')
          const x=4.786*f
          coach.block(x,.108,.787,2.771,.433,.59,0x14162b,'metal')
          for(const u of [-.914,.914])coach.rod([x+u,.341,.597],[x+u,.341,.923],.343,0x282036,'metal',8,.349,true)
        }
        coach.face([[0,.636,1.265],[.743,1.052,1.265],[0,1.431,1.265],[-.743,1.052,1.265]],0xffbb72,'shade')
        coach.face([[0,.736,1.277],[.544,1.052,1.277],[0,1.332,1.277],[-.544,1.052,1.277]],0x561b36,'shade')
        coach.panel(0,.917,1.29,.084,.286,0xffb15a,'lamp')
      })
      const cab=(cx*s>0)
      if(cab) {
        coach.at(7.79*s,0,0,s*HALF,()=>{
          for(const k of [-1,1]) {
            coach.panel(.361*k,1.62,-.072,.588,.867,0xf2a265,'lamp')
            coach.rod([.641*k,.937,0],[.641*k,.937,.132],.164,0x8b554c,'metal',8)
            coach.rod([.641*k,.937,.113],[.641*k,.937,.143],.112,s>0?pearl:red,'lamp',8,.112,true)
          }
        })
      } else coach.block(s*7.829,.892,0,.333,1.712,1.426,dark)
    }
  })
  const group=coach.finish(root)
  const lights=[]
  for(let i=-2;i<=2;i++){
    const dx=10.11*i
    const shade=ctx.water?.lamp?.(0,9.27,0,0xffaa55,.92)
    if(shade)lights.push({shade,dx})
  }
  const bell=[268,7.471,185.48,14.8]
  let travel=126,delay=5.91,direction=-1,previous=44,request=false
  let atPier=false,called=-31
  ctx.updates.push((dt,t,people)=>{
    const boat=people?.state?.boat
    const z=boat?.active?boat.position.z:44
    const p=ctx.camera.position
    if(z>=87&&previous<87)request=true
    if(z>177||z<60)request=false
    previous=z
    // Give a first visitor a passing service while they stop at the lookout.
    // An existing crossing always finishes its run before a new departure.
    const onPier=p.y<8&&p.x>201&&p.x<217&&p.z>139&&p.z<161
    if(onPier&&!atPier&&t-called>16){
      if(travel>=103)request=true
      called=t
    }
    atPier=onPier
    if(travel>=103) {
      if(delay===0)delay=16.74
      delay=Math.max(0,delay-dt)
      if(request||delay===0) {
        direction=request?1:-direction
        request=false
        delay=0
        travel=-96
      }
    } else travel+=14.8*dt
    const line=184+1.48*direction
    const x=268+travel*direction
    group.position.set(x,7.47,line)
    group.rotation.y=direction<0?Math.PI:0
    group.visible=travel<103&&(p.z> -120||p.y>33)
    for(const item of lights) {
      const l=item.shade
      l.x=x+item.dx
      l.z=line
      l.power=group.visible?THREE.MathUtils.smoothstep(l.x,204,209)*(1-THREE.MathUtils.smoothstep(l.x,321,329))*.851:0
    }
    bell[0]=x;bell[2]=line;bell[3]=14.8*direction
    ctx.localTrain=group.visible&&(p.x-x)**2+(p.z-line)**2<149**2?bell:null
  })
}

export function crossings(ctx,root) {
  northViaduct(ctx,root)
  railBridge(ctx,root)
  cars(ctx,root)
}
