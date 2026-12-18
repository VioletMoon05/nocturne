import { TAU, HALF, tint, sin, cos } from './draft.js'
import { patch, spot } from './pigment.js'
import { cascade, pendant } from './southGarden.js'

const ivory=0xffe6bb,brass=0xe8a052,gold=0xffd28a,oak=0x523130,coal=0x141727
const dark=0x123639,mint=0x88dcc5,shade=0xf8944e
const sides=[-1,1]

// The residents at 244 Monroe shelter the plants behind a glazed
// bow. Each rib runs down to the original limestone balcony plate.
export function winterBay(ctx,d,x,y,z){
  d.at(x,y,z,0,()=>{
    const count=16
    const q=(i,h,b=1)=>{
      const a=-HALF+Math.PI*i/count
      return [1.922*b*sin(a),h,.821+.788*b*cos(a)]
    }
    const circles=[[2.13,1],[2.228,1.072],[2.397,.853],[2.561,.437],[2.608,.072]]
    const p=(i,j)=>q(i,...circles[j])
    const tints=[dark,0x34777b,0x9b5588,0xe08784]
    for(let i=0;i<count;i++){
      for(let j=0;j<4;j++){
        const color=tints[j]
        patch(d,[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],
          [tint(color,.564),tint(color,1.147),tint(color,1.384),tint(color,.613)],'shade')
        d.rod(p(i,j),p(i+1,j),j<2?.031:.012,j===1?gold:brass,j===1?'lamp':'metal',5)
        d.rod(p(i,j),p(i,j+1),.024,brass,'metal',6)
      }
      for(const h of [.07,.188,1.811])d.rod(q(i,h),q(i+1,h),.029,brass,'metal',5)
      if(i%4===0){
        d.rod(q(i,.135),q(i,2.13),.041,dark,'metal',7)
        d.rod(q(i,1.811),q(i+2,2.149),.014,brass,'metal',4)
        d.rod(q(i+4,1.811),q(i+2,2.149),.014,brass,'metal',4)
      }
      if(i%2===0){
        const [a,b,c]=q(i+1,.194)
        cascade(d,a,b,c,.377+.521*Math.abs(cos(i*1.719)),i+119,true)
      }
    }
    for(const s of sides){
      const x=s*1.741
      d.rod([x,0,.797],[x,2.173,.797],.066,dark,'metal',7)
      d.rod([x,2.189,-.03],[x,2.189,1.239],.069,brass,'metal',6)
      d.rod([1.934*s,.067,.817],[1.934*s,.067,.01],.061,brass,'metal',6)
      pendant(ctx,d,1.13*s,2.349,.993,.717,0xffd3b3)
      for(let k=0;k<3;k++)cascade(d,s*(1.459+k*.183),2.079,1.121-k*.053,.493+k*.294,76+k+s,true)
    }
    d.rod([-1.813,2.263,.79],[1.813,2.263,.79],.041,brass,'metal',6)
    d.rod([0,2.263,.79],[0,2.466,.79],.027,brass,'metal',6)
    pendant(ctx,d,0,2.351,.881,1.176,ivory,.883)
    d.rod([-1.939,.093,.744],[1.939,.093,.744],.067,dark,'metal',6)
    for(let i=0;i<count;i++){
      const a=q(i,.063),b=q(i+1,.063)
      d.face([[0,.063,.744],a,b],0x3c2931,'shade')
      d.face([a,b,q(i+1,.164),q(i,.164)],dark,'shade')
    }
  })
}

// A shared porte-cochère over 175 and 177. Half-elliptical in plan.
// All jewel glass and cames are bent to the same rib rather than placed
// on a straight billboard. The underside is visible from either stair.
export function conservatory(ctx,d){
  const rim=(t,r=1,h=0)=>{
    const a=HALF*t
    return [2.732*r*sin(a),3.653+h+.052*(1-r)-.016*cos(a),12.75+2.168*r*cos(a)]
  }
  const rail=(t,h,dz=0)=>{
    const p=rim(t,1,h)
    p[2]+=dz
    return p
  }
  const n=28
  for(let i=0;i<n;i++){
    const u=2*i/n-1,v=2*(i+1)/n-1
    const x=(u+v)/2
    const shine=.5+.5*cos(Math.PI*x*7)
    const champagne=tint(0xe49553,.619+.396*shine)
    const smoke=tint(0x538d85,.721+.408*shine)
    const colors=[dark,smoke,champagne,0x4b2826,0xd7873b]
    const cuts=[.03,.35,.78,.85,.969,1]
    for(let k=0;k<cuts.length-1;k++){
      const a=cuts[k],b=cuts[k+1],c=colors[k],y=(1-b)*.35
      patch(d,[rim(u,a),rim(v,a),rim(v,b),rim(u,b)],
        [tint(c,1+y),tint(c,1.34+y),tint(c,1.14),tint(c,.841)],'shade')
      if(i%2===0&&k>1)d.rod(rim(u,b,-.015),rim(v,b,-.015),.014,brass,'metal',5)
    }
    d.rod(rim(u,.014,-.023),rim(u,1,-.023),.021,i%2?oak:brass,'metal',5)
    d.rod(rim(u,.352,-.016),rim(v,.352,-.016),.027,brass,'metal',5)
    d.rod(rim(u,.784,-.015),rim(v,.784,-.015),.021,coal,'metal',4)
    d.face([rail(u,-.113),rail(v,-.113),rail(v,.153),rail(u,.153)],dark,'metal')
    for(const y of [-.123,-.067,.138])d.rod(rail(u,y),rail(v,y),y===-.123?.038:.023,brass,'metal',6)
    for(const t of [u,x]){
      const [a,b,z]=rail(t,-.011,.014)
      d.ball(a,b,z,.033,.037,.031,tint(gold,i%2?1.747:1.174),'diffuser',6)
    }
  }
  // Two scroll braces die into the existing stone supports. At the
  // sidewalk edge no part intrudes below the existing header.
  for(const s of sides){
    const at=(y,z)=>[s*2.35,y,z]
    d.chain([at(2.864,12.474),at(3.209,12.698),at(3.392,12.881),at(3.502,13.199),at(3.521,13.78)],.041,brass,'metal',8)
    d.rod(at(3.507,12.443),at(3.507,13.849),.057,coal,'metal',7)
    d.column(2.348*s,3.481,13.679,.091,.166,brass,'metal',.074,7)
    // The side sails flare upwards, setting off the folded gunmetal
    // behind each facet of the fan. A darker outer band frames the jewel.
    const p=(t,y,dz=0)=>[s*t,y,14.917-.133*t*t+dz]
    const leaf=(x,h,w,k,shift)=>{
      const spine=[],lower=[],upper=[]
      for(let j=0;j<=8;j++){
        const t=j/8
        const u=.178+(x-.178)*t
        const y=3.827+(h-3.827)*t+.043*sin(t*TAU)
        const r=w*Math.pow(Math.max(0,sin(Math.PI*t)),.623)
        spine.push(p(u,y,shift))
        lower.push(p(u+r*.7,y-r,shift))
        upper.push(p(u-r*.7,y+r,shift))
      }
      for(let j=0;j<8;j++){
        const k2=1.132-.42*cos(TAU*j/9)
        for(const [side,m] of [[lower,.69],[upper,1.14]]){
          const A=spine[j],B=spine[j+1],C=side[j+1],D=side[j]
          const group=j===0?[A,B,C]:j===7?[A,B,D]:[A,B,C,D]
          patch(d,group,[tint(k,1.43*m),tint(k,1.71*m),tint(k,k2*m),tint(k,.82*m)].slice(0,group.length),'shade')
          d.rod(D,C,.016,brass,'metal',5)
        }
      }
      d.chain(spine,.012,gold,'lamp',4)
    }
    for(let j=0;j<5;j++){
      const u=2.591-j*.431
      const y=4.07+.231*j
      leaf(u,y,.084+j*.024,[shade,0x6ecaac,0x197c81,0xe8ab56,0x608d82][j],.002*j)
    }
    const scroll=[]
    for(let j=0;j<=34;j++){
      const a=TAU*j/34
      const r=.318-.219*j/34
      scroll.push(p(1.974+r*cos(a+.146),4.527+r*sin(a+.146),.044))
    }
    d.chain(scroll,.021,brass,'metal',6)
    const [rx,ry,rz]=scroll.at(-1)
    d.ball(rx,ry,rz,.076,.082,.076,tint(gold,1.23),'diffuser',9)
    d.chain([p(.001,5.306,.028),p(.343,5.193,.028),p(.802,4.842,.028),p(1.389,4.559,.028),
      p(2.131,4.228,.051),p(2.569,4.049,.126),p(2.631,3.766,.049)],.032,brass,'metal',6)
    d.rod(p(2.631,3.766,.049),[s*2.625,3.675,13.371],.028,brass,'metal',6)
  }
  // Grounded jade setting holding a rose-cut, warm crescent.
  const z=14.982,h=4.368
  const circle=(r,i,dz=0)=>[r*cos(TAU*i/32),h+r*sin(TAU*i/32),z+dz]
  for(let i=0;i<32;i++){
    const A=circle(.542,i),B=circle(.542,i+1)
    d.face([[0,h,z],A,B],i%2?dark:0x234348,'lamp')
    d.rod(A,B,.043,brass,'metal',8)
    d.rod(circle(.457,i,.019),circle(.457,i+1,.019),.012,gold,'lamp',5)
    const [u,v]=circle(.498,i+.5)
    d.ball(u,v,z+.029,.013,.013,.011,gold,'lamp',5)
  }
  const moon=(a,inner)=>{
    const f=Math.PI/3+a*4*Math.PI/3
    const u=.366*cos(f),v=.366*sin(f)
    return [u+(inner?.135*sin(Math.PI*a):0),h+v,z+.033]
  }
  for(let j=0;j<21;j++){
    const a=j/21,b=(j+1)/21
    const A=moon(a),B=moon(b),C=moon(b,true),D=moon(a,true)
    const p=j===0?[A,B,C]:j===20?[A,B,D]:[A,B,C,D]
    d.face(p,tint(gold,2.416),'shade')
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,x=.146,y=h+.003
    const u=(t,r)=>[x+r*cos(t),y+r*sin(t),z+.048]
    const tip=u(a,i%2===0?.234:.159)
    d.face([u(a-.211,.044),tip,u(a,.023)],tint(0xffc367,2.21),'shade')
    d.face([u(a,.023),tip,u(a+.211,.044)],tint(0xffebae,2.42),'shade')
  }
  d.ball(.146,h+.003,z+.064,.046,.046,.048,tint(ivory,2.8),'diffuser',10)
  d.column(0,4.87,z-.03,.037,.43,brass,'metal',.015,9)
  d.column(0,5.217,z-.03,.026,.146,brass,'metal',.011,9)
  d.ball(0,5.273,z-.03,.076,.137,.063,tint(mint,1.325),'diffuser',10)
  for(const s of sides){
    const [x,y,z]=d.world(s*1.13,3.467,13.641)
    ctx.glow(x,y,z,0xffb859,1.771,.184,'porch')
    ctx.lights.push({x,y,z,color:0xffad5a,radius:4.236,strength:.936})
    spot(d,1.154*s,.019,14.23,1.052,1.12,0x75352b,false,18)
  }
  ctx.glow(...d.world(.145,h,z+.117),0xffc36a,2.126,.211,'porch')
}
