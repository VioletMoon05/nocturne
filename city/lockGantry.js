import { HALF,TAU,cos,sin,tint } from './draft.js'
import { glint } from './tidework.js'
import { coal,pine,bronze,oldBrass,brass,glow,sea,side,joint,curve,lamp } from './lockIron.js'
import { print } from './lockPaper.js'

// A bowed inspection gallery between the roof of the pumping station and
// the first signal tower. Both supports stay on the fixed western masonry.
const ink=0x141926,rust=0x6f4637,paint=0x273d3b
const deck=t=>8.846+.749*t+4.081*t*(1-t)
const rib=t=>5.686+1.283*t+3.102*Math.sqrt(Math.max(0,1-(2*t-1)**2))
const rail=(t,y,z)=>[221.598+t*20.34,y,-94.826+.868*t+z]
function bunting(n){
  const hawser=t=>9.089-4.963*t*(1-t)+.397*t
  for(const [a,w,h,c] of [[.153,.038,1.105,0x903221],[.207,.031,.751,0x284644],
    [.247,.024,.961,0x805033],[.645,.019,.613,0x923122],[.672,.041,.687,0x193537]]){
    const point=(u,v)=>{
      const t=a+w*u
      return rail(t+.002*v,hawser(t)-h*v+.05*v*cos(13*u),-.671+(.067*sin(12*u)+.046)*v)
    }
    for(let i=0;i<10;i++)for(let j=0;j<3;j++){
      const u=i*.1,v=j*.333
      n.face([point(u,v),point(u+.1,v),point(u+.1,v+.333),point(u,v+.333)],
        tint(j===1?0xcca96e:c,.74+.293*sin(i*1.67)),'shade')
    }
  }
}
function gallery(ctx,d,n){
  const bays=16
  for(let j=0;j<bays;j++){
    const t=j/bays,u=(j+1)/bays
    const a=deck(t),b=deck(u),c=rib(t),e=rib(u)
    d.face([rail(t,a,.667),rail(u,b,.667),rail(u,b,-.667),rail(t,a,-.667)],0x534239)
    d.face([rail(t,a-.134,-.667),rail(u,b-.134,-.667),rail(u,b-.134,.667),rail(t,a-.134,.667)],ink)
    d.rod(rail(t,c,-.601),rail(t,c,.601),.089,rust,'metal',4)
    n.rod(rail(t,a-.17,-.651),rail(u,b-.17,.651),.039,bronze,'metal',4)
    n.rod(rail(t,a-.17,.651),rail(u,b-.17,-.651),.035,rust,'metal',4)
    for(const s of side){
      const w=.628*s
      d.rod(rail(t,a-.066,w),rail(u,b-.066,w),.159,paint,'metal',4)
      d.rod(rail(t,c,w),rail(u,e,w),.135,ink,'metal',5)
      d.rod(rail(t,c-.092,w+s*.081),rail(u,e-.092,w+s*.081),.044,oldBrass,'metal',4)
      d.rod(rail(t,c,w),rail(t,a+.871,w),.062,paint,'metal',5)
      d.rod(rail(t,a+.913,w),rail(u,b+.913,w),.044,bronze,'metal',5)
      d.rod(rail(t,c,w),rail(u,b-.137,w),.051,rust,'metal',4)
      n.rod(rail(t,a+.487,w),rail(u,b+.487,w),.023,pine,'metal',4)
      n.rod(rail(t,a+.09,w),rail(u,b+.907,w),.024,pine,'metal',4)
      n.rod(rail(t,a+.902,w),rail(u,b+.09,w),.024,pine,'metal',4)
      const p=rail(t,c,w+s*.081),q=rail(u,e,w+s*.081)
      const tri=[p,q,rail(t,a-.122,w+s*.081)]
      if(j===0||j===15||j%4===1)n.face(tri,paint,'shade')
      n.face([rail(t-.011,c+.042,w*1.19),rail(t+.011,c+.042,w*1.19),rail(t,c+.242,w*1.19)],bronze,'shade')
      n.rod(rail(t,c+.112,w*1.17),rail(t,c+.112,w*1.204),.035,brass,'metal',5,.041,true)
      if(j%4===0){
        d.column(...rail(t,a-.047,w),.097,1.216,coal,'metal',.074,7)
        d.column(...rail(t,a+.957,w),.101,.076,oldBrass,'metal',.098,7)
      }
    }
    if(j===3||j===10||j===14){
      d.rod(rail(t,c,0),rail(t,c-.492,0),.026,coal,'metal')
      lamp(ctx,d,...rail(t,c-.756,0),j===10?sea:glow,.155)
    }
  }
  for(const s of side){
    const z=s*.675
    n.chain(curve(18,t=>rail(t,9.089-4.963*t*(1-t)+.397*t,z)),.031,coal,'metal',4)
    n.chain(curve(18,t=>rail(t,9.176-4.483*t*(1-t)+.417*t,z-.056)),.017,bronze,'metal',4)
  }
  bunting(n)
  ctx.nav.air(231.778,6.787,-94.426,20.469,4.978,2.411)
}

// The headframe of a small hand winch spans the covered slip. The landward
// upright is set against a stair stringer, the outer one behind the mooring.
function winch(ctx,d,n){
  const x=229.418,z=-98.279
  joint(d,n,x,0,z,-HALF,()=>{
    const point=(t,b=0,z=0)=>[-(2.023+b*(.12+.88*sin(Math.PI*t)))*cos(Math.PI*t),3.204+(2.149+b)*sin(Math.PI*t),z]
    for(const s of side){
      const u=2.023*s
      d.column(u,-.08,0,.102,3.432,pine,'metal',.082,8)
      for(const y of [.617,2.73,2.904,3.133])d.column(u,y,0,.127,.077,oldBrass,'metal',.121,7)
      n.column(u+.057,1,.068,.021,1.683,oldBrass,'metal',.021,5)
      n.column(u-.057,1,.068,.021,1.683,bronze,'metal',.021,5)
      for(const a of side)d.rod([u,2.669,.112*a],[u,3.564,.378*a],.046,rust,'metal',5)
      const a=s<0?0:1
      d.rod([u,3.606,-.412],[u,3.606,.412],.062,bronze,'metal',5)
      for(const k of side)d.rod([u,3.603,k*.373],point(.073+.854*a,.084,k*.126),.056,pine,'metal',5)
    }
    const count=16
    for(let j=0;j<count;j++){
      const t=j/count,u=(j+1)/count
      for(const [r,c] of [[-.034,oldBrass],[.217,paint]])d.rod(point(t,r),point(u,r),r<0?.078:.104,c,'metal',6)
      d.rod(point(t,.035),point(u,.198),.031,bronze,'metal',4)
      n.rod(point(t,.033),point(t,.24),.025,pine,'metal',4)
      if(j%3===2)n.rod(point(t,.084,-.136),point(t,.084,.136),.038,brass,'metal',6,.038,true)
    }
    for(const s of side){
      d.block(s*2.025,3.552,0,.193,.128,.843,coal,'metal',.021)
      d.column(s*2.025,3.672,0,.087,.234,oldBrass,'metal',.051,8)
    }
    // Slung wheel, winding rope and an enamel anchor visible on both sides.
    d.rod([0,5.304,0],[0,4.984,0],.048,rust,'metal')
    d.rod([0,4.941,-.093],[0,4.941,.093],.319,bronze,'metal',14,.319,true)
    for(const s of side)n.at(0,4.941,.099*s,s>0?0:Math.PI,()=>{
      n.chain(curve(16,t=>[.293*cos(TAU*t),.293*sin(TAU*t),0]),.019,oldBrass,'metal',4)
      print(n,'arrow',0,-.204,.004,.332,.402)
    })
    for(let j=0;j<2;j++)d.chain(curve(11,t=>[.151+j*.164+1.729*t,5.061-.146*j-1.921*t-.569*t*(1-t),j*.073]),.026,0x9b734c,'metal',4)
    d.rod([1.973,2.931,.086],[1.297,2.916,.136],.044,oldBrass,'metal',5)
    d.rod([1.895,2.523,0],[1.403,2.918,.136],.033,bronze,'metal',4)
    d.rod([1.377,2.967,.136],[1.377,2.427,.136],.022,bronze,'metal',5)
    lamp(ctx,d,1.377,2.346,.136,glow,.127)
    glint(ctx,d,-2.023,3.619,-.294,0xffac54,.389,1.802,.274)
  })
  ctx.nav.air(x,-.134,z,.88,5.792,4.38)
}

export function gantry(ctx,d,n){
  gallery(ctx,d,n)
  winch(ctx,d,n)
}
