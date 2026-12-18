import { TAU, tint, sin, cos } from './draft.js'
import { glint } from './tidework.js'

export const coal=0x17222a,verdigris=0x22504b,pine=0x173535,oldBrass=0xb47d42,
  brass=0xdda65e,stone=0xa09079,slate=0x3c4149,bronze=0x6c4934,glow=0xffaa43,sea=0x5de6b1
export const side=[-1,1]
export const curve=(n,f)=>Array.from({length:n+1},(_,j)=>f(j/n))
export function joint(d,n,x,y,z,yaw,draw){d.at(x,y,z,yaw,()=>n.at(x,y,z,yaw,draw))}

export function lamp(ctx,d,x,y,z,c,r=.147){
  const tone=c===sea?0x7affc9:0xffc564
  d.column(x,y-.279,z,.48*r,.062,coal,'metal',1.18*r,8)
  d.column(x,y-.229,z,1.16*r,.034,oldBrass,'metal',r,8)
  d.column(x,y-.196,z,r*.925,.375,tint(tone,1.826),'lamp',r,8)
  d.column(x,y+.174,z,r*1.293,.035,oldBrass,'metal',r*1.293,8)
  d.column(x,y+.208,z,r*1.321,.127,coal,'metal',r*.44,8)
  d.column(x,y+.321,z,r*.411,.063,brass,'metal',r*.244,7)
  for(let j=0;j<6;j++){
    const a=j*TAU/6
    d.column(x+r*cos(a),y-.196,z+r*sin(a),.013,.375,coal,'metal',.014,4,0,false)
  }
  glint(ctx,d,x,y,z,c,.798,2.78,.51)
  const [u,h,v]=d.world(x,y,z)
  ctx.lights.push({x:u,y:h,z:v,color:c,radius:c===sea?5.749:4.923,strength:1.118})
}

export function bracket(ctx,d,x,y,z,c){
  d.block(x,y+.119,z,.176,.585,.228,coal,'metal',.041)
  d.rod([x,y+.625,z+.062],[x,y+.625,z+.697],.047,bronze,'metal')
  d.rod([x,y+.19,z+.079],[x,y+.625,z+.486],.036,oldBrass,'metal',4)
  d.rod([x,y+.313,z+.597],[x,y+.625,z+.597],.023,coal,'metal')
  lamp(ctx,d,x,y,z+.597,c)
}

// A flat strap is twisted into facing volutes between every pair of
// uprights. Shear the two scrolls with the handrail on the inclined run.
function strap(n,points,color,w=.029){
  for(let j=1;j<points.length;j++){
    const [x,y,z]=points[j-1],[u,v]=points[j]
    const t=w*.54/Math.hypot(x-u,y-v),a=t*(y-v),b=t*(u-x)
    n.face([[x-a,y-b,z],[u-a,v-b,z],[u+a,v+b,z],[x+a,y+b,z]],color,'shade')
  }
}
export function scrollRail(d,n,a,b,y,z,endY=y){
  const k=(endY-y)/(b-a),count=Math.max(1,Math.round((b-a)/1.07))
  const w=(b-a)/count
  for(const [h,r,col] of [[.108,.051,coal],[.853,.038,coal],[.924,.066,oldBrass],[.966,.028,brass]]){
    d.rod([a,y+h,z],[b,endY+h,z],r,col,'metal',5)
  }
  for(let j=0;j<=count;j++){
    const x=a+j*w,f=y+(x-a)*k
    d.column(x,f-.103,z,.043,1.057,coal,'metal',.035,5,0,false)
    if(j%3===0||j===count){
      d.column(x,f-.042,z,.08,.258,bronze,'metal',.057,7)
      d.column(x,f+.783,z,.063,.134,oldBrass,'metal',.078,7)
      d.ball(x,f+1,z,.065,.094,.065,brass,'metal',6)
    }
    if(j===count)continue
    const mid=x+w*.5,h=f+.54*w*k
    const P=(u,v)=>[mid+w*u,h+v+k*w*u,z]
    for(const s of side){
      const points=curve(16,t=>{
        const a=t*7.52-2.374,r=.225*(1-.837*t)
        return P(s*(.248+r*cos(a)),.521+r*sin(a))
      })
      strap(n,[P(0,.117),...points],0x181e23,.041)
      const Q=(u,v)=>[mid+w*u,h+v+k*w*u,z+.011]
      strap(n,[Q(s*.466,.163),Q(s*.404,.198),Q(s*.32,.287),Q(s*.297,.352)],0x232020)
      strap(n,[P(0,.853),P(.116*s,.726),P(.205*s,.688)],0x201f22)
    }
    // The pressed lozenges overlap the curled iron strips in elevation.
    // Give them a ridge so the two dies stay apart as the player moves.
    for(const [lo,middle,hi,span,color] of [
      [.571,.696,.804,.054,0x765938],[.148,.359,.49,.037,0x24202a]]){
      const rim=[P(0,lo),P(-span,middle),P(0,hi),P(span,middle)]
      const hub=P(0,middle)
      for(const p of rim)p[2]+=.017
      hub[2]+=.042
      for(let i=0;i<4;i++)n.face([rim[i],rim[(i+1)%4],hub],i<2?color:tint(color,1.32),'shade')
    }
  }
}

export function framed(d,n,x,y,z,width,height,color,round=.37){
  const w=width*.5,v=height-round
  d.panel(x,y,z,width,v,color,'lockGlass')
  const rim=curve(16,t=>[x-w*cos(Math.PI*t),y+v+round*sin(Math.PI*t),z+.006])
  for(let i=1;i<rim.length;i++)d.face([[x,y+v,z],rim[i],rim[i-1]],color,'lockGlass')
  d.chain(rim,.047,oldBrass,'metal',5)
  for(const s of side)d.block(x+w*s,y,z,.127,v,.146,coal,'metal')
  d.block(x,y-.096,z,width+.22,.142,.193,slate,'stone',.026)
  d.panel(x,y+v-.059,z+.036,width,.083,coal)
  for(let j=-2;j<=2;j++){
    const u=j*.31*w
    d.panel(x+u,y,z+.052,.034,height-.164*j*j*round,coal)
    if(j!==0)n.rod([x,y+v,z+.04],[x+u*.931,y+v+round*Math.sqrt(1-u*u/(w*w)),z+.05],.019,coal,'metal',4)
  }
  for(let i=1;i<3;i++)n.panel(x,y+v*i/3,z+.064,width,.032,0x2e2b2c)
}
