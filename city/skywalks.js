import { HALF, sin, cos, rectangle } from './draft.js'
import { Wall } from './masonry.js'

const steel=0x111b2d, cleat=0x1b2946, blue=0x273450
const silver=0x354368, black=0x060c19, bronze=0x9e7047

// A continuous masonry arch carries the elevated promenade. The arch is
// sprung inside each tower shoulder. Short radial joints catch the dawn on
// both faces while the lower crescent remains in shadow from the street.
export function viaduct(b,x,z,r,d,top,rise,seed) {
  const w=new Wall(b,x,z,0,0,HALF,.84,seed)
  const count=24
  const rings=(angle)=>{
    const point=(spread,fall,off)=>w.point(spread*sin(angle),top-rise+fall*cos(angle)-1.041,off)
    const plane=s=>[
      point(r,rise,s*(d+.009)),
      point(r+.009,rise+.239,s*(d+.121)),
      point(r+.227,rise+.301,s*(d+.121)),
      point(r+.563,rise+.713,s*(d+.045)),
      point(r+.633,rise+.778,s*d),
      w.point((r+.633)*sin(angle),top,d*s),
    ]
    return [plane(-1),plane(1)]
  }
  let a=rings(-HALF)
  const tone=[cleat,silver,steel,bronze,blue]
  const role=[22,29,24,40,28]
  for(let i=1;i<=count;i++){
    const p=rings((2*i/count-1)*HALF)
    w.plane(a[0][0],p[0][0],p[1][0],a[1][0],black,3,1,24)
    for(let j=0;j<5;j++) {
      const n=j+1
      w.plane(p[1][j],p[1][n],a[1][n],a[1][j],tone[j],1,1,role[j],i*.599)
      w.plane(a[0][j],a[0][n],p[0][n],p[0][j],tone[j],1,1,role[j],i*.47)
    }
    a=p
  }
  for(const direction of [-1,1]){
    const wall=new Wall(b,x,z,0,d,HALF*direction,.81,seed)
    wall.pier(0,top-1.214,.215,1.041,1.59,cleat,28,5,-.228,true)
    wall.pier(0,top-1.048,.233,.687,1.238,blue,30,1,.158,true)
    for(const sign of [-1,1]){
      wall.pier(r*.813*sign,top-rise*.336,.243,.749,rise*.336+.186,cleat,28,4,-.173,true)
    }
  }
  b.nav.air(x,top-rise-1.05,z,2*d+.55,rise+1.523,2*r+1.4)
}

// A covered passage from the garment exchange to the offices of the
// steamship line. It crosses the concourse beyond the two trolley wires.
export function eastPassage(b) {
  const x=192,z=24,soffit=31.346,span=25.86,d=2.26
  viaduct(b,x,z,span*.5,d,soffit+.136,5.391,81.1)
  const band=(y,height,width,color,role,pitch=2.48)=>{
    const shape=rectangle(width,span)
    b.band(x,y,z,shape,height,color,role,92.36,pitch,4.73)
  }
  band(soffit,.743,4.927,steel,28,.291)
  band(soffit+.743,.146,5.11,blue,40,1.491)
  band(soffit+.889,4.192,2*d,black,31,3.212)
  band(soffit+5.081,.288,4.878,black,24)
  band(soffit+5.369,.471,5.187,blue,29,.588)
  band(soffit+5.84,.169,5.41,silver,22)
  band(soffit+6.009,.684,3.55,steel,9)
  for(const side of [-1,1]){
    const wall=new Wall(b,x,z,0,d,side*HALF,.86,91.21)
    for(let i=-3;i<=3;i++){
      const width=i%2?.316:.446
      const u=i*span/8
      wall.pier(u,soffit+.147,.382,width,5.297,cleat,28,3,-.091,true)
      if(i%2===0)wall.pier(u,soffit+3.741,.431,.686,1.636,steel,30,1,.129,true)
    }
    wall.pier(0,soffit+.038,.621,1.63,1.706,black,43,1,.131,true)
  }
}
