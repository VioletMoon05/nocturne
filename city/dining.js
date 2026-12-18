import { BLACK, BRONZE, BRASS, HALF, TAU, sin, cos, tint, random } from './draft.js'
import { lamp } from './ornament.js'

const ink=0x110c14, walnut=0x311920, edge=0xb98054, gilt=0xe9a65b
const cream=0xffdb89

// Closely viewed bentwood chairs need a single unbroken rail. Use a moving
// section along each loop so the gilded thread follows the tangent.
function bentwood(d,points,r,base,n) {
  const batch=d.batch('metal')
  const ebony=tint(base,1),bronze=tint(0xad6d46,.496)
  let last
  for(let j=0;j<points.length;j++) {
    const prev=points[Math.max(0,j-1)],next=points[Math.min(points.length-1,j+1)]
    const x=next[0]-prev[0],y=next[1]-prev[1],z=next[2]-prev[2]
    const a=1/Math.hypot(x,y),b=1/Math.hypot(x,y,z)
    const u=-y*a,v=x*a
    const ox=v*z*b,oy=-u*z*b,oz=(u*y-v*x)*b
    const [px,py,pz]=points[j],start=batch.p.length/3
    for(let i=0;i<n;i++) {
      const angle=i*TAU/n,c=cos(angle),s=sin(angle)
      const nx=u*c+ox*s,ny=v*c+oy*s,nz=oz*s
      const pigment=i===n-1?bronze:ebony
      d.vertex(batch,px+r*nx,py+r*ny,pz+r*nz,nx,ny,nz,pigment,i/n,j*.061)
      if(j) {
        const q=(i+1)%n
        batch.i.push(last+i,start+i,start+q,last+i,start+q,last+q)
      }
    }
    last=start
  }
}

function chair(ctx,d,u,v,angle) {
  d.at(u,0,v,angle,()=>{
    const back=[[-.137,.344,.119]]
    for(const s of [-1,1]) {
      d.rod([s*.149,.009,-.132],[s*.119,.346,-.109],.011,ink,'metal',6,.017,true)
      d.rod([s*.164,.009,.162],[s*.137,.346,.119],.011,ink,'metal',6,.017,true)
      d.rod([s*.141,.123,.151],[s*.136,.123,-.131],.009,walnut,'metal',5)
    }
    d.column(0,.31,0,.169,.043,ink,'metal',.183,16)
    d.column(0,.353,0,.178,.021,walnut,'metal',.185,16)
    d.ball(0,.375,0,.183,.031,.173,0x53162a,'velvet',12)
    d.ring(0,.38,0,.174,.006,0x8b5140,'metal',22)
    d.rod([-.142,.156,.143],[.142,.156,.143],.011,ink,'metal',5)
    for(let i=-8;i<=8;i++) {
      const a=i*HALF/8
      back.push([.147*sin(a),.604+.129*cos(a),.167+.037*cos(a)])
    }
    back.push([.137,.344,.119])
    bentwood(d,back,.018,ink,10)
    const loop=[[-.064,.365,.167],[-.091,.47,.178],[-.108,.548,.184]]
    for(let i=-7;i<=7;i++) {
      const a=i*HALF/7
      loop.push([.109*sin(a),.601+.088*cos(a),.185+.022*cos(a)])
    }
    loop.push([.108,.548,.184],[.091,.47,.178],[.064,.365,.167])
    bentwood(d,loop,.009,walnut,8)
    d.disc(0,.0089,0,.236,.226,0x080813,'shadow',16)
    ctx.nav.wall(...d.world(0,0,0),.449,.421,.449,true)
    const a=Math.abs(d.s),b=Math.abs(d.c)
    ctx.nav.wall(...d.world(0,.396,.178),.351*b+.104*a,.357,.351*a+.104*b)
  })
}

function place(d,a) {
  d.at(.277*sin(a),.578,.277*cos(a),a,()=>{
    d.disc(0,.001,0,.121,.121,0x241625,'metal',20)
    d.column(0,.002,0,.085,.009,0xc7b39b,'metal',.107,20)
    d.column(0,.011,0,.107,.0026,0xe8ad67,'metal',.109,20)
    d.disc(0,.014,0,.101,.101,0xc9b9b1,'marble',20)
    d.ring(0,.015,0,.077,.0018,edge,'metal',18)
    d.disc(0,.0145,0,.073,.073,0x897579,'marble',20)
    d.face([[-.053,.016,.033],[.013,.017,.061],[.049,.025,-.067]],0xc4b1ad,'shade')
    d.face([[.018,.021,.053],[.04,.017,.034],[.049,.025,-.067]],0xb9948b,'shade')
    for(const s of [-1,1]) {
      d.rod([s*.132,.005,.079],[s*.132,.005,-.046],.0035,0xffd293,'metal',5,.0025,true)
      if(s<0)for(let i=-1;i<=1;i++)d.rod([s*.132,.005,-.044],[s*.132+i*.006,.009,-.083],.002,edge,'metal',4)
      else d.block(.131,.004,-.06,.012,.004,.047,0xe9aa7d,'metal',.0018)
    }
  })
}

function flute(d,u,v,h,wine) {
  d.at(u,.579,v,0,()=>{
    d.column(0,0,0,.027,.0032,0xd39d6b,'metal',.022,10)
    d.column(0,.003,0,.021,.006,0xaea9b2,'crystal',.005,10)
    const b=h-.074
    d.column(0,.008,0,.0036,b-.006,0xc1a48c,'metal',.0024,6)
    d.column(0,b,0,.004,.018,0x766681,'glass',.025,10)
    d.column(0,b+.018,0,.025,.023,0x605266,'glass',.029,10)
    d.column(0,b+.041,0,.029,.033,0x665169,'glass',.024,10,0,false)
    d.ring(0,h,0,.024,.00156,0xc2aa85,'metal',12)
    if(wine) {
      d.column(0,b+.002,0,.003,.017,0x390b13,'dark',.022,10)
      d.column(0,b+.019,0,.022,.014,0x4c111a,'dark',.026,10)
      d.ring(0,b+.034,0,.025,.0011,0xe7a151,'metal',10)
    }
    for(const s of [-1,1]) {
      const c=s>0?0xf7d697:0xb6a392
      const p=[[.004*s,b,.003],[.023*s,b+.019,.011],[.028*s,b+.039,.009],[.023*s,h,.009]]
      d.chain(p,s>0?.00157:.0013,c,'shade',4)
    }
    d.rod([.02,h-.002,.012],[.006,h-.001,.023],.0018,0xf5e9cd,'shade',4)
  })
}

function lampada(ctx,d) {
  let base=.577
  for(const [r,h,c,t] of [[.057,.011,walnut,.051],[.051,.007,edge,.046],[.043,.009,BRONZE,.019],[.019,.05,gilt,.007],
    [.007,.019,edge,.016],[.017,.053,BRONZE,.029],[.029,.022,edge,.013],[.013,.037,walnut,.014]]) {
    d.column(0,base,0,r,h,c,'metal',t,12)
    base+=h
  }
  d.ball(0,.743,0,.013,.023,.013,cream,'lamp',8)
  d.ring(0,.793,0,.091,.004,walnut,'metal',20)
  d.ring(0,.922,0,.054,.005,BRONZE,'metal',20)
  d.ball(0,.937,0,.012,.017,.012,gilt,'metal',8)
  for(let i=0;i<8;i++) {
    let prev
    const a=i*TAU/8
    for(let j=0;j<5;j++) {
      const t=j/4,b=a+t*TAU/8
      const dx=sin(b),dz=cos(b),f=sin(t*Math.PI),r=.091+.014*f
      const p=[[r*dx,.793-.017*f,r*dz],[.087*dx,.822-.008*f,.087*dz],
        [.058*dx,.906,.058*dz],[.054*dx,.922,.054*dz]]
      if(!j)d.chain(p,.0035,0x623421,'metal',5)
      if(prev) {
        for(let k=0;k<3;k++) {
          const c=[0xf39c43,0xffda78,0xfeb64e][k]
          d.face([prev[k],p[k],p[k+1],prev[k+1]],tint(c,(i%2?.87:1.07)*(j===2||j===3?1.25:1)),'shade')
        }
        d.rod(prev[0],p[0],.0038,0x823d21,'metal',4)
        d.rod(prev[3],p[3],.0029,0x5f3829,'metal',4)
      }
      prev=p
    }
  }
  d.column(0,.818,0,.034,.104,0xffd371,'lamp',.022,8)
  lamp(ctx,...d.world(0,.854,0),0xffa24d,.873,.346,2.78,1.23,'pendant')
  ctx.nav.wall(...d.world(0,.579,0),.219,.379,.219,true)
}

function dining(ctx,d,s) {
  const u=2.091*s, v=2.411
  d.at(u,0,v,0,()=>{
    const rand=random(s+2085)
    const base=.416
    const cols=[0x342037,0x25152b,0x171323,0x26162b]
    let last
    for(let i=0;i<=72;i++) {
      const a=i*TAU/72,dx=sin(a),dz=cos(a)
      const hem=.059+.041*sin(5*a+.58)+.07*(.5+cos(3*a+.219)*.5)
      const fold=sin(18*a+.2)+.193*cos(11*a)+.135*cos(29*a)
      const bend=.033*fold+.003*rand()
      const p=[[base,.577],[base+.012,.563],[base+.029+.42*bend,.411],[base+.071+bend,hem],[base+.07+bend,hem+.009]]
              .map(([r,y])=>[dx*r,y,dz*r])
      if(last) {
        for(let k=0;k<3;k++) {
          const tinting=k===0?0x693444:cols[i%4]
          d.face([last[k+1],p[k+1],p[k],last[k]],tinting,'velvet')
        }
        d.rod(last[3],p[3],.004,0x42232b,'metal',4)
      }
      last=p
    }
    d.column(0,.009,0,.221,.019,ink,'metal',.177,10)
    d.column(0,.028,0,.076,.532,ink,'metal',.065,10)
    d.column(0,.523,0,.413,.054,0x512536,'velvet',.416,36)
    d.disc(0,.5774,0,.416,.416,0x835744,'velvet',36)
    d.disc(0,.011,0,.487,.473,0x040613,'shadow',24)
    place(d,-s*1.471)
    place(d,s*2.814)
    place(d,s*.314)
    flute(d,-s*.143,-.112,.149,true)
    flute(d,-s*.116,.138,.131,false)
    flute(d,s*.139,-.088,.165,true)
    lampada(ctx,d)
    ctx.nav.wall(...d.world(0,0,0),.911,.594,.911,true)
  })
  chair(ctx,d,1.737*s,2.352,-s*1.733)
  chair(ctx,d,2.018*s,1.917,-s*2.94)
  chair(ctx,d,2.025*s,2.873,-s*.211)
}

export function furnishBallroom(ctx,d) {
  d.at(46,96,-48,HALF,()=>{
    dining(ctx,d,-1)
    dining(ctx,d,1)
  })
}
