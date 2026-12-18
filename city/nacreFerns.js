import { TAU, sin, cos, random, tint } from './draft.js'
import { ribbon } from './quarterPetals.js'
import { sweep } from './quarterMould.js'
import { paint } from './lapidary.js'
import { ink, jade, brass, gilt, aqua } from './nacreFront.js'

const sides=[-1,1]
const soil=0x291b22,blue=0x133554,green=0x378c73
const leaves=[0x1d795b,0x3f894d,0x407e3e,0x59a36b,0x2c9668]

// Two rings and a crown, with the open rim buried in the soil. In a
// close view over the brass lip each stone catches a small curved glint.
function pebble(d,seed,col){
  const b=d.batch('brocade'),base=b.p.length/3
  const w=.028+.043*seed(),l=w*(.519+.396*seed()),h=w*(.281+.262*seed())
  d.vertex(b,w*.13,h,0,0,1,0,tint(col,1.466),w*.13,0)
  for(let i=0;i<8;i++){
    const a=i*TAU/8,r=.927+.133*seed(),s=sin(a),c=cos(a)
    const x=w*s*r,z=l*c*r
    for(const top of [false,true]){
      const u=s*h/w,v=top?.698:.097,t=c*h/l,n=1/Math.hypot(u,v,t)
      const p=top?x*.727+w*.061:x,q=top?z*.727:z
      d.vertex(b,p,top?h*.693:-.004,q,u*n,v*n,t*n,tint(col,top?.881:.294),p,q)
    }
    const k=base+1+2*i,j=base+1+2*((i+1)%8)
    b.i.push(base,k+1,j+1)
    b.i.push(k+1,k,j,k+1,j,j+1)
  }
}

// Cobalt-glazed pots. Each of the flutes shares the next one's edges,
// tapering into a narrow raised foot beneath the body of the urn.
function urn(d,id){
  const turns=16
  const seed=random(2941+id*771)
  const profile=[
    [.426,.021,ink],[.463,.058,blue],[.461,.079,brass],
    [.398,.13,ink],[.367,.166,jade],[.384,.205,gilt],
    [.483,.431,blue],[.526,.654,jade],[.504,.734,blue],
    [.533,.766,brass],[.569,.806,ink],[.571,.849,jade],
    [.529,.878,gilt],[.483,.856,green],[.458,.79,ink]
  ]
  const turn=(t,i,j=0)=>{
    const [r,h]=profile[i],a=t*TAU/turns
    return [(r+j)*sin(a),h,(r+j)*cos(a)]
  }
  for(let i=0;i<turns;i++){
    const u=.1*i,v=.1*id
    const uv=(x,y)=>[u+.05+.043*x,v+.05+.043*y]
    const patch=[uv(-1,-1),uv(1,-1),uv(1,1),uv(-1,1)]
    for(let j=1;j<profile.length;j++){
      const c=profile[j][2],f=j<=5?.73:1
      const pts=[turn(i,j-1),turn(i+1,j-1),turn(i+1,j),turn(i,j)]
      if(c===brass||c===gilt)d.face(pts,tint(c,f),'metal')
      else d.face(pts,tint(c,f),'tile',patch)
    }
    const p=turn(i+.5,5,-.002),c=turn(i+.5,6,.028),tip=turn(i+.5,8,.029)
    for(const s of sides){
      const u=turn(i+.5+s*.46,6,.006),v=turn(i+.5+s*.394,7,.006)
      paint(d,[p,u,c],[ink,jade,green],'tile',[uv(0,-1),uv(s,1),uv(0,1)])
      paint(d,[u,v,tip,c],[jade,blue,i%2?green:aqua,green],'tile',patch)
      if(i%2)paint(d,[turn(i+.5,6,.042),turn(i+.5+s*.186,7,.027),turn(i+.5,8,.036)],
        [brass,jade,gilt],'metal')
    }
  }
  d.disc(0,.793,0,.468,.468,soil,'brocade',turns)
  const stones=[0x453836,0x64443a,0x557047,0x435033,0x291a25,0x51444a]
  for(let j=0;j<39;j++){
    const a=2.39996*j,r=.401*Math.sqrt((j+.787)/39)
    d.at(r*sin(a),.793,r*cos(a),seed()*TAU,()=>pebble(d,seed,stones[j%6]))
  }
  d.column(0,0,0,.393,.04,ink,'tile',.429,turns,0,false)
}

// A fern frond has a long arched midrib with staggered paired leaflets.
// The outer fronds bend downwards over the rim as the inner ones open.
// A small twist over the length moves the highlights to alternate edges.
function frond(d,n,seed,wall){
  const old=n/12,phase=TAU*seed(),h=1.263-.586*old+.239*seed()
  const reach=(.326+.523*old+.175*seed())*(1-.253*wall)
  const ink=leaves[Math.floor(seed()*leaves.length)]
  const count=n<4?10:8
  const spine=t=>[
    .09*sin(4.31*t+phase)*t+.026*cos(phase),
    .812+h*t+(.325+.206*old)*sin(3.094*t)-.768*old*t*t,
    .079+reach*t*(.643+.269*t)
  ]
  const a=Array.from({length:10},(_,i)=>spine(i/9))
  sweep(d,a,.009,0x738352,'brocade',4)
  for(const s of sides)for(let i=0;i<count;i++){
    const t=.157+.789*(i+(s===1?.316:0))/count
    const mid=spine(t),tip=spine(Math.min(1,t+.119))
    const length=(.137+.097*seed())*(.639+.445*sin(t*Math.PI*1.213))
    const twist=.389*sin(4.12*t+phase)+.147*s
    const curl=.38-.461*old+.217*seed()
    const tone=tint(ink,.617+.239*seed()+.627*t)
    const p=(u,q)=>{
      const ridge=sin(Math.PI*u)
      const w=length*.243*ridge*q
      return [mid[0]+length*s*u*cos(twist),
        mid[1]+(tip[1]-mid[1])*u+length*(u*s*sin(twist)+ridge*curl)-Math.abs(w)*.462+w*.198,
        mid[2]+(tip[2]-mid[2])*u+length*.123*u*u+w]
    }
    ribbon(d,4,p,(j,q)=>tint(tone,[.48,.964,1.573,1.319,1.082][j]*(q?.659+.113*q:1.136)),
      phase+t,2,'brocade',.027,.079)
  }
}

export function gardenUrn(d,sx,sz){
  const id=2*sx+sz
  const seed=random(1265+id*257)
  urn(d,id)
  for(let j=0;j<13;j++){
    const a=id*1.19+j*2.39996
    const wall=Math.max(0,sin(a)*sx,cos(a)*sz)**3
    d.at(0,0,0,a,()=>frond(d,j,seed,wall))
  }
  for(let i=0;i<3;i++){
    const x=.22*sin(i*2.17),z=.24*cos(i*2.17)
    const y=1.117+.423*seed(),a=[]
    for(let k=0;k<=13;k++){
      const t=k*TAU/11,r=.084-.005*t
      a.push([x-r*cos(t),y+r*sin(t),z+.026*t])
    }
    sweep(d,[[x*.571,.789,z*.62],[x-.076,y-.193,z-.028],...a],.014,0x84bd56,'brocade',5)
  }
}
