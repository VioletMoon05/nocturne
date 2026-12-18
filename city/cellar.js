import { cabinet, portiere } from './opalService.js'
import { clasp, lunarCabinet } from './opalLunettes.js'
import { opalPolish } from './opalPolish.js'
import { HALF, cos, sin, tint, random } from './draft.js'
import { patch, wash } from './pigment.js'
import { lamp } from './ornament.js'
import { decanter, bottleGlass } from './cellarGlass.js'

function surround(d,cy,rx,ry,z,dr,dz,front,back=front,legs=true,y0=.242) {
  const p=(r,k,t)=>[(rx+r)*cos(t),cy+(ry+r)*sin(t),z+k]
  const n=36
  for(let i=0;i<n;i++){
    const a=Math.PI*i/n,b=Math.PI*(i+1)/n
    patch(d,[p(0,0,a),p(0,dz,a),p(0,dz,b),p(0,0,b)],[back,front,front,back])
    patch(d,[p(0,dz,a),p(dr,dz,a),p(dr,dz,b),p(0,dz,b)],[front,front,front,front])
  }
  if(legs)for(const s of [-1,1]){
    const lap=dr>.06?.003:dr>.05?.006:.009
    d.block(s*(rx+dr/2),y0,z+dz/2,dr,cy-y0+lap,dz,front,'paint')
    d.panel(s*(rx+dr*.27),y0,z+dz+.002,dr*.417,cy-y0,back,'paint')
  }
}

export function opalWall(d) {
  d.block(0,-.009,0,10.39,8.033,.253,0x0d1224,'paint')
  d.block(0,-.005,.142,10.37,.182,.047,0x141a32,'paint')
  for(let i=0;i<72;i++)d.block(-5.124+i*.144,6.931,.134,.063,.316,.036,0x070d18,'paint')
  for(const h of [6.714,6.867,7.221,7.263]) {
    d.panel(0,h,.159,10.379,.023,0x1a2442,'paint')
    d.block(0,h-.063,.139,10.37,.063,.036,0x060c18,'paint')
  }
  for(const x of [-4.673,-2.318,-1.794,2.611,3.145,4.897]) {
    d.block(x,.156,.154,.049,6.495,.064,0x070b17,'paint')
    d.block(x-.037,.158,.165,.012,6.477,.033,0x1b2645,'paint')
    d.block(x,6.615,.178,.146,.055,.086,0x17213c,'paint')
  }
  for(const [x,w] of [[-3.456,2.31],[-2.043,.516],[.419,4.384],[2.864,.553],[4.016,1.723]]) {
    d.panel(x,6.552,.155,w,.043,0x17203c,'paint')
    d.panel(x,6.591,.154,w,.061,0x090e1b,'paint')
  }
  d.at(.414,0,.144,0,()=>{
    const y=4.363
    portiere(d)
    clasp(d)
    d.panel(0,.068,.012,2.694,y-.068,0x090a03,'paint')
    for(let i=0;i<44;i++) {
      const p=a=>[1.347*cos(a),y+1.39*sin(a),.012]
      d.face([[0,y,.012],p(Math.PI*i/44),p(Math.PI*(i+1)/44)],0x090a03,'paint')
    }
    surround(d,y,1.334,1.385,0,.066,.118,0x141f42,0x0a1021)
    surround(d,y,1.398,1.458,0,.169,.136,0x080d1a,0x141b33)
    surround(d,y,1.569,1.647,0,.048,.144,0x111831,0x18203b)
    surround(d,y,1.627,1.718,0,.041,.104,0x070b17,0x0e1323)
    d.face([[-.155,6.119,.167],[-.053,5.886,.167],[.055,5.886,.167],[.155,6.119,.167]],0x161f39,'paint')
    d.ball(0,6.131,.156,.169,.159,.025,0x0a0f1c,'paint',18)
    d.block(0,.054,.051,2.539,.186,.147,0x0a0c0f,'paint')
    for(let i=-2;i<=2;i++)d.panel(i*.449,.274,.02,.016,2.103,0x11100e,'paint')
    d.block(0,.053,.189,2.453,.027,.198,0x13162b,'paint')
  })
}

function arch(ctx,d,x,w,rand) {
  const rx=w/2,ry=1.013+.34*w
  const cy=2.708,back=-.033
  d.panel(x,.164,back,w,cy-.164,0x150e19,'paint')
  d.at(x,0,back,0,()=>{
    for(let i=0;i<30;i++) {
      const pt=t=>[rx*cos(t),cy+ry*sin(t),0]
      d.face([[0,cy,0],pt(i*Math.PI/30),pt((i+1)*Math.PI/30)],0x27101d,'paint')
    }
    surround(d,cy,rx*.898,ry-.219,.026,.044,.044,0xb75632,0x5c2142,false)
    surround(d,cy,rx*.952,ry-.088,.024,.043,.061,0x742929,0xfdb359,false)
    surround(d,cy,rx,ry,.039,.071,.287,0x2b1726,0xb95835)
    surround(d,cy,rx+.068,ry+.085,.043,.054,.314,0x141225,0x552c2f,true,.233)
    surround(d,cy,rx+.142,ry+.177,.031,.044,.336,0x0b1223,0x202344,true,.225)
    for(const y of [1.186,1.929,2.652]) {
      const top=y>2
      d.block(0,y-.071,.161,w+.046,.071,.337,0x161327,'paint')
      d.block(0,y-.079,.338,w+.052,.027,.018,0x372333,'paint')
      d.block(0,y-.022,.344,w+.04,.006,.014,0x7d4541,'paint')
      d.block(0,y+.004,.086,w-.018,.016,.104,tint(0xffbc64,1.152),'paint')
      wash(d,0,y+.001,.029,w*.988,top?.548:.596,top?0xb35831:0xc57647,0x281425)
      const count=Math.floor(w/.114)
      for(let j=0;j<count;j++) {
        if(rand()>.868)continue
        const u=-(w*.463)+(j+.5)*w*.926/count
        const h=.251+rand()*.244
        decanter(d,u,y+.008,.187+.042*rand(),.035+.018*rand(),h,rand,.885+.265*rand())
      }
      lamp(ctx,...d.world(0,y+.058,.219),0xff943e,w*.687,.205)
    }
    d.block(0,.918,.318,w+.161,.217,.687,0x131731,'paint')
    d.block(0,1.115,.449,w+.165,.056,.583,0xb8b4d5,'opal')
    for(let i=0;i<Math.floor(w/.122);i++) {
      if(rand()<.401)continue
      const u=-w*.45+(i+.5)*.105
      decanter(d,u,1.173,.548+.037*rand(),.032+.015*rand(),.227+rand()*.177,rand,1.172)
    }
  })
}

export function cellar(ctx,d) {
  d.materials.bottleGlass??=bottleGlass()
  d.materials=opalPolish(ctx,'salon',d.materials)
  const rand=random(473)
  d.at(10.411,0,0,-HALF,()=>{
    cabinet(d)
    d.block(6.678,.014,-.488,10.292,7.569,.864,0x10152b,'paint')
    d.block(6.679,.011,.186,10.299,1.089,.915,0x101531,'paint')
    d.block(6.69,1.102,.646,10.312,.052,.201,0x525e90,'opal')
    const openings=[[2.796,1.938],[4.42,.746],[6.382,1.948],[8.522,1.424],[10.638,1.873]]
    for(const [z,w] of openings)arch(ctx,d,z,w,rand)
    lunarCabinet(d,openings)
    for(const u of [1.747,3.924,4.993,7.562,9.487,11.656]){
      d.block(u,.077,.173,.126,6.296,.455,0x0c1021,'paint')
      d.block(u,.27,.407,.05,5.572,.043,0x141930,'paint')
      d.block(u,5.844,.315,.222,.225,.289,0x171b36,'paint')
      d.block(u,6.096,.289,.273,.041,.217,0x442739,'paint')
    }
    for(const h of [5.738,6.219,6.294,6.635])d.block(6.667,h,.129,10.339,.041,.186,0x191e3a,'paint')
  })
  ctx.nav.wall(11.067,96,6.686,2.726,7.38,10.32)
}

export function carpet(d) {
  const points=[]
  for(let j=0;j<14;j++)for(let i=0;i<15;i++){
    const x=2.564+i*.602,z=-1.399+j*1.072
    const e=Math.exp(-((x-6.52)**2*.32+(z-4.268)**2*.091))
    const c=[.0017+.071*e,.0035+.0081*e,.0164+.037*e]
    points.push([[x,.023,z],c])
    if(i&&j) {
      const q=[16,15,0,1].map(k=>points[points.length-1-k])
      patch(d,q.map(a=>a[0]),q.map(a=>a[1]))
    }
  }
  for(const [x,z,a,b] of [[7.487,3.884,.381,.321],[7.535,4.704,.393,.312],[7.571,5.436,.368,.287],[7.614,6.23,.375,.248]]) {
    d.disc(x,.024,z,a,b,0x140f24,'paint',28)
    d.disc(x-.021,.025,z,a*.767,b*.679,0x211025,'paint',28)
    d.disc(x-.013,.026,z,a*.786,b*.491,0x110e25,'paint',28)
  }
}
