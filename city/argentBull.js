import { TAU, cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'

const night=0x0e1e31,jade=0x123f43,verdigris=0x459d8b
const copper=0xac6239,brass=0xd99354,gilt=0xffcd7e,bone=0xffe6b2
const sides=[-1,1]
function radial(d,x,y,z,r,w,col,kind='metal',n=72) {
  const p=(i,r)=>[x+r*sin(i*TAU/n),y+r*cos(i*TAU/n),z]
  for(let j=0;j<n;j++)d.face([p(j,r),p(j+1,r),p(j+1,r+w),p(j,r+w)],col,kind)
}

function aurora(d) {
  // A pair of shallow folded fans catch different light at each half rib.
  const R=4.37,ox=0,oy=.16
  const at=(a,r,u)=>[ox+r*sin(a),oy+r*cos(a),u]
  for(let i=-21;i<=21;i++){
    const a=i*.096,h=R+.58*cos(8.1*a)**2,e=a-.046,f=a+.046
    const glass=i%2?0x2b9483:0x1e766d
    patch(d,[at(e,.87,.13),at(a,.87,.19),at(a,h,.231),at(e,h-.86,.115)],[gilt,gilt,glass,night])
    patch(d,[at(a,.87,.19),at(f,.87,.13),at(f,h-.86,.115),at(a,h,.231)],[bone,gilt,night,verdigris])
    d.rod(at(a,1.29,.203),at(a,h,.249),.024,brass,'metal',5,.048)
    d.rod(at(a,h-.49,.258),at(a,h,.265),.028,i%4?0xdeb375:bone,'lamp',4,.002)
  }
  for(const [r,w,c,k] of [[1.7,.371,jade,'metal'],[2.071,.143,copper,'metal'],[2.216,.03,gilt,'lamp'],[2.319,.12,brass,'metal'],[2.533,.046,verdigris,'lamp'],[2.661,.043,gilt,'metal']])radial(d,0,.16,k==='lamp'?.379:.34,r,w,c,k)
  for (const s of sides) {
    // Strata carry out past the sun into the piers. Edges are tapered,
    // leaving apertures through to the dark fluting and the ribbed glass.
    for(let i=0;i<7;i++) {
      const y=1.9-.5*i,u=y-.432,x=10.36-i*.69
      const a=[s*1.6,y-.6,.24],b=[s*x,y+.354,.28],c=[s*(x-.7),u+.36,.28],e=[s*1.92,u-.65,.24],f=[s*(x-.5),y+.154,.53]
      const face=(pts,c,k='metal')=>d.face(s>0?pts:pts.reverse(),c,k)
      face([a,e,f],i%2?brass:0xf2c685)
      face([e,c,f],0x74432c)
      face([a,f,b],i%2?gilt:bone,'shade')
      face([b,f,c],brass)
      d.rod(a,b,.023,0xe3a359,'lamp',4)
    }
  }
}

// Hand-placed seams between planes are important here. The forehead is a broad
// convex keystone, the chin nearly free of the mount, the horns sweep forward.
function bull(d){
  for(const s of sides) {
    const p=(x,y,z)=>[x*s,y,z]
    const plate=(col,...pts)=>d.face(s===1?pts:pts.reverse(),col,'metal')
    const gem=(col,...pts)=>d.face(pts,col,'paint')
    const seam=(a,b,w,col=brass,end=w)=>d.rod(a,b,w,col,'metal',6,end)
    const a=p(0,1.974,.762),b=p(.717,1.864,.61),c=p(1.405,1.522,.686),e=p(1.731,.784,.991)
    const f=p(1.508,.411,1.305),g=p(.95,.633,1.864),h=p(.505,.414,2.081),i=p(0,.606,2.194)
    const j=p(0,1.427,1.781),k=p(.858,1.246,1.434),l=p(1.417,.867,1.434)
    const m=p(.539,-.343,2.142),n=p(.693,-1.069,2.359),o=p(.871,-.741,1.508),q=p(1.286,-.117,1.323)
    const r=p(1.115,-.58,.765),t=p(.694,-1.819,.815),u=p(.568,-2.144,1.62)
    const v=p(0,-2.246,2.046),w=p(0,-1.821,2.751),x=p(0,-.944,2.62),y=p(0,-.052,2.241)
    const lip=p(.557,-1.924,2.432),nose=p(.863,-1.512,2.276)
    plate(gilt,a,j,b)
    plate(brass,b,j,k)
    plate(0x874630,b,k,c)
    plate(copper,c,k,l)
    plate(0x723729,c,l,e)
    plate(0x552e25,e,l,f)
    plate(0xe5974f,j,i,k)
    plate(0x994931,i,h,k)
    plate(brass,k,h,g)
    plate(0xc48048,k,g,l)
    plate(bone,g,f,l)
    plate(0x874833,e,f,q)
    plate(0x9c5c39,q,r,e)
    plate(brass,o,r,q)
    plate(0xaa5630,n,t,o)
    plate(0xb6743c,t,r,o)
    plate(0x361c1e,n,u,t)
    plate(0x9e502b,i,y,h)
    plate(0xe68c43,y,m,h)
    plate(0xa44c27,y,x,m)
    plate(0xffb865,x,n,m)
    plate(0x923e22,m,n,o)
    plate(0x602c1d,o,q,m)
    plate(0xffb954,n,x,nose)
    plate(0x9b512c,nose,x,w)
    plate(0x86472d,nose,w,lip)
    plate(0x8c4226,nose,u,n)
    plate(0x7e3a22,u,nose,lip)
    plate(0x331822,v,u,lip)
    plate(0xa85033,v,lip,w)
    // Carry the casting back into the mount. The undercut is visible in
    // profile from the side street, well below the gilt planes of the nose.
    const base=p(0,-2.05,.5)
    plate(0x6d3323,t,u,base)
    plate(0x582724,v,base,u)
    const edge=[a,b,c,e,r,t,base]
    for(let z=0;z<edge.length-1;z++){
      const a=edge[z],b=edge[z+1]
      const aa=[a[0]*.85,a[1]*.9,.19],bb=[b[0]*.85,b[1]*.9,.19]
      plate(z%2?0xa16043:0x60332b,a,b,bb,aa)
      seam(a,b,.018,0xeda669,.032)
    }
    seam(r,o,.024,0xffbc6b,.016)
    seam(o,n,.013,brass,.024)
    seam(q,o,.013,brass,.02)
    // Nostrils and warm reflections in the deep-set eyes.
    const eye=p(.657,.305,1.967),tip=p(1.427,.443,1.369),under=p(.955,.064,1.679)
    plate(0x471d18,g,h,eye)
    plate(0x321821,g,eye,tip)
    plate(0x5c2720,g,tip,f)
    plate(0x8c3e1f,h,m,eye)
    plate(0x703118,eye,m,under)
    plate(0x763021,under,m,q)
    plate(0x8a442c,f,tip,q)
    plate(0xe29c56,q,tip,under)
    seam(f,q,.021,brass,.007)
    gem(0x351624,eye,under,tip)
    gem(0xffae56,p(.795,.265,1.913),p(.977,.163,1.764),p(1.322,.397,1.499))
    gem(0xfff6bb,p(.939,.231,1.837),p(.977,.204,1.817),p(1.239,.36,1.63))
    seam(h,g,.026,gilt,.069);seam(g,f,.069,brass,.01)
    seam(x,y,.041,gilt,.008);seam(h,n,.016,gilt,.004)
    const nostril=[p(.234,-1.336,2.748),p(.642,-1.22,2.516),p(.72,-1.366,2.508),p(.555,-1.618,2.604)]
    gem(0x2b1418,...nostril)
    seam(nostril[0],nostril[1],.013,bone,.048)
    seam(nostril[1],nostril[2],.043,gilt,.022)
    seam(v,lip,.016,brass,.034)
    // Ear shells.
    const aa=p(1.435,.643,.62),bb=p(2.741,.639,.879),cc=p(2.308,.027,.929),dd=p(1.516,-.272,.446),ee=p(2.573,.46,.583)
    plate(0x793821,aa,dd,ee)
    plate(0xffc66c,aa,ee,bb)
    plate(0xc5682d,cc,bb,ee)
    plate(0x773821,dd,cc,ee)
    seam(aa,bb,.114,brass,.015)
    seam(bb,cc,.017,brass,.086)
    // Variable plane section horn, catching a silver edge at the points.
    const section=(t,u)=>{
      const x=1.274+4.538*t-.915*t**3,y=1.2-.992*t+3.16*t**4,z=.726-.664*t+1.208*t*t
      const a=Math.atan2(-.992+12.64*t**3,4.538-2.745*t*t)
      const r=.61*Math.pow(Math.max(.0001,1-t),.772)
      return p(x-sin(a)*r*cos(u),y+cos(a)*r*cos(u),z+r*sin(u))
    }
    for(let t=0;t<16;t++)for(let k=0;k<10;k++){
      const l=t/16,q=(t+1)/16,a=k*TAU/10,b=(k+1)*TAU/10
      const bg=[brass,bone,brass,copper,0x5c2822,0x3b1820,0x6b3023,0x5b3d33,copper,gilt][k]
      const col=t>12?[gilt,bone,bone,0xda9256,brass,brass,copper,brass,gilt,bone][k]:bg
      plate(tint(col,t===1||t===3?.54:1),section(l,b),section(q,b),section(q,a),section(l,a))
      if(k===1||k===3)seam(section(l,a),section(q,a),.023,k===3?gilt:bone,.022)
    }
    for(let l=1;l<=3;l++) {
      const r=.105*l
      d.chain([p(r,.742,2.154-r*.398),p(r*1.44,1.237,1.936-r*.51),p(r*2,1.83-r*.21,1.138)],.011,gilt,'metal',4)
    }
  }
  const hoop=[]
  for(let i=0;i<=40;i++){
    const u=TAU*i/40
    hoop.push([.457*sin(u),-2.042+.471*cos(u),2.775-.127*cos(u)])
  }
  d.chain(hoop,.059,gilt,'metal',7)
  radial(d,0,-2.052,2.944,.424,.014,0xffd890,'shade')
}

export function aureus(d){
  d.at(0,11.824,13.542,0,()=>{
    aurora(d)
    bull(d)
  })
}
