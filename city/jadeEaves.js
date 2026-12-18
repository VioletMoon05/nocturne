import { HALF, TAU, cos, sin, random, tint } from './draft.js'
import { lamp } from './ornament.js'
import { patch } from './pigment.js'
import { print } from './quarterEngraving.js'

export const ink=0x111021,teal=0x0d4548,jade=0x23807a,blue=0x182739,brass=0x9e623a,gold=0xf4b55b
export const rose=0xec2043,claret=0x74142a,red=0xb02928,honey=0xffb867,ivory=0xffefbf,ice=0x44fff0
export const signs=[-1,1]

// Glazed pantiles laid on purlins. The concave pitch steepens near the wall,
// and the four ends sweep up independently of the pitch of the roof.
export function eave(d,x,y,z,w,depth,rise,lift,cap=false){
  const n=2*Math.max(10,Math.round(w/.573))
  const point=(i,j,dy=0)=>{
    const u=2*i/n-1,v=j/3
    const sweep=lift*(u**6)*(.56+.44*v)
    return [x+u*(w*.5-(1-v)*.43*depth),y+rise*(1-v)**2+sweep+dy,z+v*depth]
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<3;j++){
      const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),f=point(i,j+1)
      d.face([f,c,b,a],j%2?0x1f5d63:0x184851,'metal')
      d.rod(a,f,.037,jade,'metal',5)
      d.face([a,b,c,f].map(([p,q,r])=>[p,q-.134,r]),i%3?claret:0x41172b,'metal')
      if(i%3===1)d.rod(point(i,j,-.135),point(i,j+1,-.135),.041,brass,'metal',4)
    }
    const a=point(i,3),b=point(i+1,3)
    d.face([point(i,3,-.15),point(i+1,3,-.15),b,a],teal,'metal')
    d.rod(a,b,.026,gold,'metal',5)
    d.rod(point(i,3,-.15),point(i+1,3,-.15),.018,cap?ivory:0xffab54,'shade',4)
    d.rod([a[0],a[1]-.069,a[2]],[a[0],a[1]-.069,a[2]+.078],.048,gold,'metal',7,.041,true)
  }
  for(const side of signs){
    const end=side<0?0:n, [a,b,c]=point(end,3)
    for(let j=0;j<3;j++)d.rod(point(end,j),point(end,j+1),.098,gold,'metal',6)
    d.rod([a,b,c],[a+side*.233,b+.42,c+.175],.118,brass,'metal',6,.018)
    d.rod([a,b,c],[a+side*.098,b+.332,c-.012],.052,gold,'metal',5,.005)
    d.rod([a,b+.031,c],[a+side*.352,b+.165,c+.165],.045,ivory,'shade',4,.004)
    d.ball(a,b+.006,c,.1,.1,.1,red,'lamp',6)
  }
}

// One piecewise silk surface, its warp and paper ribs sharing edge vertices.
// Each lantern is a small pool of light with a retained hot band at the centre.
export function lantern(ctx,d,x,y,z,r,hue=rose,full=true,lit=false){
  const hot=hue===rose?0xff7444:hue===ice?0xc6ffec:0xffe99c
  const edge=hue===rose?0x94112a:hue===ice?0x0f8791:0xaa4225
  const rings=full?[[-1,.46,edge],[-.8,.79,hue],[-.39,.96,hot],[.13,1,tint(hot,1.58)],[.6,.9,hue],[.87,.71,hue],[1,.46,edge]]
    :[[-1,.45,edge],[-.6,.87,hue],[0,1,tint(hot,1.63)],[.6,.87,hue],[1,.45,edge]]
  const n=full?16:8
  const [[l,low],[u],[,v]]=d.materials.lacquerUV.silk
  // As the ring winds toward +z it runs right to left on the near side.
  const uv=(i,k)=>[u-(u-l)*i/(n/2),low+(v-low)*(.5+.5*rings[k][0])]
  const point=(i,k)=>[x+cos(TAU*i/n)*r*rings[k][1],y+r*1.17*rings[k][0],z+sin(TAU*i/n)*r*rings[k][1]]
  for(let i=0;i<n;i++){
    const m=.84+.14*sin(i*2.81)
    for(let k=1;k<rings.length;k++){
      const a=tint(rings[k-1][2],m),b=tint(rings[k][2],m)
      const pts=[point(i,k-1),point(i,k),point(i+1,k),point(i+1,k-1)]
      const start=i%(n/2)
      if(full)patch(d,pts,[a,b,b,a],'lacquer',[uv(start,k-1),uv(start,k),uv(start+1,k),uv(start+1,k-1)])
      else patch(d,pts,[a,b,b,a],'shade')
    }
  }
  for(const s of signs){
    d.column(x,y+r*(s*1.17-.096),z,.527*r,.192*r,brass,'metal',.527*r,n)
    if(full){
      d.ring(x,y+s*r*.944,z,.8*r,r*.028,0x963929,'metal',n)
      d.ring(x,y+s*r*1.042,z,.695*r,r*.027,gold,'metal',n)
    }
  }
  d.rod([x,y-r*1.2,z],[x-.06*r,y-r*1.69,z],r*.055,gold,'metal',4)
  d.column(x-r*.061,y-r*2.382,z,.169*r,.82*r,hue===ice?jade:red,'metal',.073*r,5)
  if(full){
    d.ball(x,y-1.534*r,z,.118*r,.135*r,.118*r,ivory,'shade',6)
    d.disc(x,y-r*1.07,z,.491*r,.491*r,ivory,'shade',8)
    for(let j=0;j<6;j++){
      const a=TAU*j/6
      d.rod([x-r*.062,y-r*1.74,z],[x+r*(.149*cos(a)-.094),y-r*(2.439+.097*sin(j*3.45)),z+r*.149*sin(a)],r*.026,
        j%2?brass:claret,'metal',3,r*.009)
    }
  }
  if(lit)lamp(ctx,...d.world(x,y,z),hue,r*10,.27,r*13,1.17)
  else if(full)ctx.glow(...d.world(x,y,z),hue,r*8,.18)
}

// A street canopy must be hung high enough for delivery lorries, the tram
// and the third-person camera. The straps share the sag of the suspension.
export function festoons(ctx,d){
  const rand=random(402)
  const span=(a,b,sag,count,phase)=>{
    const pt=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*t*(1-t)*sag,a[2]+(b[2]-a[2])*t]
    for(let i=0;i<=count;i++){
      const p=pt(i/(count+1)),q=pt((i+1)/(count+1))
      d.rod(p,q,.023,ink,'metal',4)
      if(!i)continue
      const [x,y,z]=p
      const r=i%4===phase?.415:.275+.019*rand()
      const height=.32+rand()*.57
      const color=i%4===phase?honey:rose
      d.rod(p,[x,y-height,z],.014,brass,'metal',4)
      lantern(ctx,d,x,y-height-r*1.22,z,r,color,false)
      if(i%4===phase)ctx.glow(x,y-height-r,z,color,r*8,.185)
    }
  }
  span([13.29,10.6,-84.78],[34.8,11.8,-88.6],2.48,12,2)
  span([13.28,14.8,-90.9],[34.2,12.1,-102.1],3.19,12,1)
  span([37.6,12.51,-82.71],[38.8,10.38,-61],2.48,12,1)
  span([50.21,13.76,-82.8],[44.75,14.8,-61],3.47,11,2)
  span([56.66,11.27,-82.6],[59.79,10.89,-61],2.21,11,0)
}

export function post(d,x,y,z,r,h,slim=false){
  const n=slim?8:12
  d.column(x,y,z,r*1.36,.26,blue,'marble',r*1.19,n)
  d.column(x,y+.26,z,r*1.21,h-.47,claret,'metal',r*.92,n)
  for(const [v,a,b,c] of [[.25,.08,1.39,brass],[.37,.028,1.25,gold],[h-.57,.05,1.09,gold],[h-.42,.22,1.21,teal],[h-.23,.23,1.36,brass]]){
    d.column(x,y+v,z,r*b,a,c,'metal',r*b,n)
  }
  if(slim)return
  for(const side of signs){
    d.rod([x+side*.75*r,y+.41,z+.99*r],[x+side*.67*r,y+h-.59,z+.731*r],.015,gold,'metal',5)
    d.rod([x,y+h-.651,z],[x+side*.607,y+h-.186,z],.139,red,'metal',4,.084)
    d.rod([x+side*.278,y+h-.466,z+.112],[x+side*.56,y+h-.205,z+.112],.038,brass,'metal',5)
  }
  for(let i=0;i<3;i++){
    d.block(x,y+h-.447+i*.133,z+.151*i,.614+.51*i,.142,.521,i===1?brass:teal,'metal',.048)
  }
}

export function cornerDragon(ctx,d){
  d.at(33.21,4.15,-81.21,-HALF/2,()=>{
    const w=4.95,h=w*1408/768
    d.block(0,.01,-.229,w+.132,h+.01,.412,blue,'metal',.092)
    print(d,'dragon',0,0,0,w,h,tint(0xffffff,1.29))
    for(const s of signs){
      d.block(s*(w*.5+.036),-.091,-.16,.126,h+.21,.482,brass,'metal',.04)
      d.rod([s*(w*.5+.046),.074,.079],[s*(w*.5+.046),h-.07,.079],.023,honey,'lamp',6)
      for(const y of [.02,1.83,6.11,h-.21]){
        d.block(s*(w*.5+.041),y,-.156,.204,.144,.61,gold,'metal',.036)
        d.rod([s*2.36,y+.091,-.34],[s*.514,y+.611,-3.67],.076,brass,'metal',6)
      }
      for(let k=0;k<3;k++)d.block(s*(w*.5+.109+.09*k),1.839+.274*k,-.197,.083,3.19-.549*k,.279,k===1?gold:teal,'metal')
    }
    for(const y of [-.13,1.761,h-.018])d.block(0,y,-.152,w+.327,.129,.54,brass,'metal',.021)
    const x=w*(555/768-.5),y=h*(1-479/1408)
    d.ball(x,y,.05,.324,.324,.243,tint(ivory,1.8),'lamp',18)
    for(let i=0;i<7;i++){
      const a=TAU*i/7
      d.rod([x+.282*cos(a),y+.284*sin(a),.128],[x+.164*cos(a+.54),y+.16*sin(a+.54),.26],.02,brass,'metal',5,.007)
    }
    lamp(ctx,...d.world(x,y,.304),honey,5.25,.457)
    lamp(ctx,...d.world(0,4.31,.267),ice,8.3,.22,11,.74)
    lamp(ctx,...d.world(0,.68,.29),rose,6.31,.28,9,.91)
    eave(d,0,h+.211,-.82,5.89,1.71,.76,.66,true)
    for(const s of signs){
      post(d,s*1.946,-.172,-.293,.12,.85,true)
      d.rod([s*1.923,-.05,-.152],[s*1.923,-.371,-.152],.021,brass,'metal')
      lantern(ctx,d,s*1.923,-.664,-.152,.252)
    }
  })
  ctx.nav.wall(33.13,3.72,-81.13,4.17,10.64,4.17)
  ctx.nav.air(33.13,3.72,-81.13,4.4,10.68,4.4)
  ctx.nav.tower(33.13,3.72,-81.13,4.4,10.68,4.4,.63)
}
