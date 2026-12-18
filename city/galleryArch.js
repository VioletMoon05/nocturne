import {tint} from './draft.js'
import {galleryShift} from './galleryShift.js'
import {galleryUnderframe} from './galleryUnderframe.js'

const gun=0x1f3248,night=0x0d1420,iron=0x455676
const brass=0xb3794e,gilt=0xe9b773,copper=0x754632,jade=0x376468,cream=0xffca86
const white=0xffffff,blue=0x9eddda,signs=[-1,1]
const mix=(a,b,t)=>a+(b-a)*t

// A swept section. The first and last balustrades turn square to the wall.
// Space the rivet plates by distance along the path.
function bend(route,bays,start,end,camber){
  const pts=[],n=bays*2
  let distance=0
  for(const [a,b,c,d] of route){
    for(let i=pts.length?1:0;i<=56;i++){
      const t=i/56,q=1-t,v=k=>q*q*q*a[k]+3*t*q*q*b[k]+3*t*t*q*c[k]+t*t*t*d[k]
      const g=k=>q*q*(b[k]-a[k])+2*q*t*(c[k]-b[k])+t*t*(d[k]-c[k])
      const x=v(0),z=v(1),dx=g(0),dz=g(1),m=1/Math.hypot(dx,dz)
      const prev=pts[pts.length-1]
      if(prev)distance+=Math.hypot(x-prev.x,z-prev.z)
      pts.push({x,z,nx:-dz*m,nz:dx*m,length:distance})
    }
  }
  let j=1
  return Array.from({length:n+1},(_,i)=>{
    const u=i/n,s=distance*u
    while(j<pts.length-1&&s>pts[j].length)j++
    const a=pts[j-1],b=pts[j],f=(s-a.length)/(b.length-a.length)
    const x=mix(a.x,b.x,f),z=mix(a.z,b.z,f),nx=mix(a.nx,b.nx,f),nz=mix(a.nz,b.nz,f)
    const y=mix(start,end,u*u*(3-2*u))+4*camber*u*(1-u)
    const p=(w,h)=>[x+nx*w,y+h,z+nz*w]
    return {x,y,z,u,p,nx,nz}
  })
}

// The higher camera and balloon see the same bends. Group two or three
// adjacent bays under each box and split its camera record at the cell line.
function enclose(ctx,d){
  const metal=d.batch('metal').p,glass=d.batch('gleam').p
  let first=metal.length,second=glass.length
  return ()=>{
    let x0=Infinity,y0=x0,z0=x0,x1=-x0,y1=x1,z1=x1
    const add=(p,i)=>{
      const a=p.view()
      for(;i<a.length;i+=3){
        const x=a[i],y=a[i+1],z=a[i+2]
        x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z)
        x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z)
      }
    }
    add(metal,first);add(glass,second)
    first=metal.length;second=glass.length
    const w=x1-x0+.064,h=y1-y0+.064,l=z1-z0+.064
    ctx.nav.air((x0+x1)/2,y0-.032,(z0+z1)/2,w,h,l)
    for(let i=Math.round((x0-.18)/48);i<=Math.round((x1+.18)/48);i++)
      for(let j=Math.round((z0-.18)/48);j<=Math.round((z1+.18)/48);j++){
        const x=Math.max(x0-.18,i*48-24),a=Math.min(x1+.18,i*48+24)
        const z=Math.max(z0-.18,j*48-24),b=Math.min(z1+.18,j*48+24)
        ctx.nav.tower((x+a)/2,y0-.032,(z+b)/2,a-x,h,b-z,0)
      }
  }
}

export function galleryArc(ctx,d,{post,plate,lamp,cut}){
  const shift=galleryShift(ctx)
  const beam=(a,b,r,c)=>d.rod(a,b,r,c,'metal',r>.182?4:3)
  const panel=(n,pts,c=white,k=1,reverse=false,half=0)=>plate(d,n,pts,tint(c,k),reverse,half)
  const stock=(pts,c,s=1)=>d.face(s<0?pts.reverse():pts,c,'metal')
  const strip=(a,b,w,h,v,j)=>[a.p(w,h),b.p(w,h),b.p(v,j),a.p(v,j)]
  const stripe=(a,b,w,h,j,c,k=1)=>panel(-1,strip(a,b,w,h,w,j),c,k)
  const line=(a,b,w,h,r,c)=>beam(a.p(w,h),b.p(w,h),r,c)
  const shield=enclose(ctx,d)
  return function span({route,type,start,end,bays,half:r,rise,camber}){
    const work=type==='works',office=type==='office',high=type==='skew'
    const frames=bend(route,bays,start,end,camber)
    if(!high)shift(frames,r,work)
    const wall=work?copper:office?jade:gun
    const roof=high?2.841:office?3.833:3.319
    const lights=work?[3,3,0,0,3,32,0,3,1,0,0,1,3,32,3,0]:
                      [3,0,32,3,3,1,33,3,1,0,32,33,2,3,1,0,32,3]
    const bottom=p=>-.737-rise*(2*p.u-1)**4
    const underside=galleryUnderframe(d,{r,office,work,bays,bottom,beam,panel})
    function shoe(f,s){
      // Twin cast-iron brackets and a crossbeam seat the first bay.
      const h=roof+1.041,w=r+.427
      d.at(f.x,f.y,f.z,s<0?Math.PI:0,()=>{
        const solid=(x,y,z,b,h,l,c)=>d.block(x,y,z,b,h,l,c,'metal')
        solid(0,-.614,.6695,2*w+.416,roof+.951,1.376,night)
        solid(0,-.56,2.614,2*w+.367,.337,.341,gun)
        solid(0,-.593,2.634,2*w+.417,.091,.409,brass)
        solid(0,roof+.173,1.027,2*w+1.116,.439,2.177,wall)
        solid(0,roof+.532,1.101,2*w+.884,.178,2.191,brass)
        solid(0,roof+.682,.747,2*w-.185,.528,1.766,iron)
        for(const q of signs){
          const x=w*q
          solid(x,-rise-.572,.763,.871,h+rise,1.33,gun)
          solid(x,-rise+.154,1.337,.454,h+rise-.037,.686,wall)
          solid(x,-rise-.571,1.273,.793,.581,.744,copper)
          solid(x,-.51,1.293,.894,.578,.848,brass)
          solid(x,roof-.351,1.211,.981,.687,.969,iron)
          for(const k of signs)post(d,x+k*.213,.121,1.577,roof-.576,.052,gilt)
          panel(24,[[x,-rise-.516,.825],[x,-rise-.516,2.614],[x,-.356,2.614],[x,-.356,.825]],white,.878)
          beam([x,-rise-.481,.86],[x,-.423,2.614],.165,iron)
        }
        // A stepped fan over the lintel is visible from across the junction.
        for(let k=-3;k<=3;k++){
          const top=roof+2.063-.319*Math.abs(k)
          solid(k*.303,roof+.742,1.569,.241,top-roof-.742,.346,k===0?gilt:brass)
        }
      })
    }
    // Riveted knee braces carry the inward thrust to the main pier.
    // The first high ties pick up the eaves over the swept part.
    function thrust(from,to,middle){
      const cap=roof+(office?2.77:2.24)
      for(const s of signs){
        const w=s*(r-.218),highPoint=from.p(w,cap)
        const lower=from.p(w,-rise-.433),soffit=to.p(w,-.464)
        const centre=[mix(lower[0],soffit[0],.44),mix(lower[1],soffit[1],.44)-.345,mix(lower[2],soffit[2],.44)]
        beam(lower,centre,.212,gun)
        beam(centre,soffit,.189,iron)
        beam(centre,[centre[0],from.y-.411,centre[2]],.119,brass)
        beam(lower,soffit,.079,brass)
        panel(24,[lower,[soffit[0],lower[1],soffit[2]],soffit,[lower[0],soffit[1],lower[2]]],white,.718)
        if(high)continue
        beam(from.p(w,roof),highPoint,.218,iron)
        beam(from.p(w,roof+.58),from.p(w,roof+3.083),.127,brass)
        beam(highPoint,middle.p(w,roof-.214),.128,gun)
        beam(highPoint,middle.p(w,roof+.132),.068,gilt)
      }
    }
    function pendant(f,i){
      if(!high&&i>1&&i<bays-2){
        underside.chandelier(f,i)
        return
      }
      const s=high?.875:1.381
      const y=high?-1.469:-1.657
      beam(f.p(0,-.538),f.p(0,y+.2),.058,gun)
      const [x,v,z]=f.p(0,y)
      lamp(d,x,v,z,i%3===1&&work?0xa8f5eb:cream,s)
      d.fire(x,v-.14,z,0xff9f51,s*3.954,.214,'pendant')
    }
    function deck(a,b,k,j,part){
      const w=r+.105,t=bottom(a),q=bottom(b)
      // Solid steel floor and a paneled soffit, separated from the conduits.
      stock(strip(a,b,-w,-.176,w,-.176),night)
      stock(strip(a,b,w,.049,-w,.049),iron)
      const soffit=high?26:work?(k%4?23:21):k%3===1?21:13
      panel(soffit,strip(a,b,-w,-.217,w,-.217),white,high?.411:work?.591:.745,false,part)
      for(const s of signs){
        const u=s*w
        panel(work?22:office?20:8,strip(a,b,u,-.464,u,.198),white,office?.965:.711,false,part)
        line(a,b,u,-.463,.081,brass)
        stripe(a,b,s*(w+.014),-.283,-.213,cream,office?1.275:.613)
        const v=s*(w-.168)
        beam(a.p(v,t),b.p(v,q),.204,gun)
        beam(a.p(v+s*.115,t-.115),b.p(v+s*.115,q-.115),.065,brass)
        if(!j){
          beam(a.p(v,t),a.p(v,-.211),.092,iron)
          if(a.u<.218||a.u>.782)beam(a.p(v,t),frames[2*k+2].p(v,-.329),.081,brass)
        }
        if(!high)line(a,b,u*.611,-.474,.063,k%3?copper:brass)
      }
      if(!j){
        beam(a.p(-w,-.392),a.p(w,-.392),.132,iron)
        if(!high)beam(a.p(-w*.881,-.495),frames[k*2+2].p(w*.881,-.495),.089,gun)
      }
      if(work)line(a,b,0,-.558,.082,gun)
    }
    function rooms(a,b,f,k,s){
      const room=lights[k]
      const t=s*(r-.316),z=s*(r-1.352),h=roof-.442
      const lit=room===3?.421:room===32?2.26:work?1.592:1.781
      // Window, walking aisle, plaster and a separate lit ceiling. The
      // rail cuts across the moving coats, below the clerestory lights.
      stock(strip(a,b,t,.237,z,.237),iron,s)
      panel(room,strip(a,b,z,.129,z,h),white,lit*(k%2?.899:1.064),k%3===1)
      panel(13,strip(a,b,z,h-.016,t,h-.016),room===3?gun:white,room===3?.522:1.683)
      if(k===2||k===6||k===14){
        const u=z+s*.109
        panel(6,strip(a,b,u,.129,u,h-.918),white,.863,k%2===1)
      }
      if(room!==3&&k%3!==2){
        const u=z+s*.307
        const [x,y,v]=f.p(u,h)
        post(d,x,y-.433,v,.469,.022,brass)
        d.column(x,y-.431,v,.257,.154,brass,'metal',.082,6,0,false)
        const p=(j,w,a)=>[x+f.nz*w+f.nx*a,y+j,v-f.nx*w+f.nz*a]
        panel(-1,[p(-.444,-.183,-.183),p(-.444,.183,-.183),p(-.444,.183,.183),
          p(-.444,-.183,.183)],cream,2.32)
      }
      // The glass is rebated into the frame. The apron and transom
      // remain on the face of the ironwork, clear of the glazing.
      const glass=t-s*.043
      panel(office?25:7,strip(a,b,glass,.124,glass,h),white,office?.958:.817)
      panel(8,strip(a,b,t,-.093,t,.456),white,.664)
      panel(22,strip(a,b,t,h-.078,t,h+.321),white,.785)
      const outer=s*r
      const sill=work?.776:.724
      panel(work?10:9,strip(a,b,outer,.16,outer,sill-.062),white,.796)
      beam(a.p(t,.058),a.p(t,roof-.083),.091,wall)
      beam(a.p(outer,.065),a.p(outer,sill+.071),.054,gun)
      line(a,b,outer,sill,.057,gilt)
      // The deep diagonal frames are offset from both the glass and rail.
      if(work){
        const v=s*(r+.073)
        const lo=k%2===0?.233:h+.109,hi=k%2===0?h+.109:.233
        beam(a.p(v,lo),b.p(v,hi),.134,iron)
        beam(a.p(v+s*.092,lo+.023),b.p(v+s*.092,hi+.023),.039,brass)
      }else{
        const u=s*(r+.102)
        beam(a.p(u,.182),a.p(u,roof-.25),.128,gun)
        beam(a.p(u+s*.107,.798),a.p(u+s*.107,roof-.387),.039,brass)
        beam(a.p(u,1.263),f.p(u,roof-.469),.067,jade)
        beam(b.p(u,1.263),f.p(u,roof-.469),.067,jade)
      }
    }
    function crossing(a,b,k,s){
      const outside=(r-.031)*s
      line(a,b,outside,roof-.258,.152,iron)
      beam(a.p(outside,-.242),a.p(outside,roof-.119),.139,gun)
      const h=k%2===0?-.118:roof-.202,j=k%2===0?roof-.202:-.118
      beam(a.p(outside,h),b.p(outside,j),.149,iron)
      beam(a.p(outside+s*.103,h),b.p(outside+s*.103,j),.047,brass)
      line(a,b,outside,.953,.041,gilt)
      panel(10,strip(a,b,outside,.084,outside,.956),white,.623)
      if(k<2||k>13||k===7||k===8){
        const inner=outside-.214*s
        panel(k%2?3:1,strip(a,b,inner,.018,inner,2.438),white,.846)
        panel(7,strip(a,b,inner+s*.067,.018,inner+s*.067,2.438),white,.653)
      }
    }
    function brow(a,b,s,k,j,part){
      const y=roof,u=s*(r+.142)
      panel(office?27:8,strip(a,b,u,y-.549,u,y-.113),white,office?.829:.48,false,part)
      stripe(a,b,u+s*.021,y-.189,y-.139,gilt,work?.567:1.766)
      line(a,b,u,y-.513,.089,brass)
      if(high)return
      const z=s*(r-.397),v=s*(r+.195)
      stock(strip(a,b,z,y-.521,v,y-.581),iron,s)
      stock(strip(a,b,v,y-.115,z,y+.276),wall,s)
      stripe(a,b,v,y-.244,y-.206,cream,work?.832:.69)
      if(!j){
        beam(a.p(v,y-.156),a.p(0,y+.492),.067,brass)
        if(office)panel(19,strip(a,frames[k*2+2],z,y+.016,z,y+.701),white,.729)
      }
      if(office)line(a,b,z,y+.683,.049,gun)
    }
    function crown(a,b,k,j,part){
      const w=r-.398
      if(high){
        stock(strip(a,b,r,roof-.181,-r,roof-.181),night)
        return
      }
      for(const s of signs){
        brow(a,b,s,k,j,part)
        panel(15,strip(a,b,w*s,roof+.271,0,roof+.509),blue,.518)
      }
      line(a,b,0,roof+.506,.122,wall)
    }
    shoe(frames[0],1)
    thrust(frames[0],frames[5],frames[10])
    shield()
    for(let k=0;k<bays;k++){
      const a=frames[2*k],b=frames[2*k+2],f=frames[2*k+1]
      // On the outside of a bend, split the soffit and cornice to
      // keep their flanges round while each window stays flat.
      const round=!high&&(a.nx*b.nx+a.nz*b.nz<.963)
      for(let j=0;j<=(round?1:0);j++){
        const u=j?f:a,v=j||!round?b:f
        const part=round?j+1:0
        deck(u,v,k,j,part)
        crown(u,v,k,j,part)
        if(high)for(const s of signs)brow(u,v,s,k,j,part)
      }
      for(const s of signs)if(high)crossing(a,b,k,s);else rooms(a,b,f,k,s)
      underside.bay(a,b,f,k)
      if(high?k===4||k===12:k%4===1)pendant(f,k)
      if(k%3===2||k===bays-1)shield()
    }
    shoe(frames.at(-1),-1)
    thrust(frames.at(-1),frames.at(-6),frames.at(-11))
    shield()
    cut(type)
  }
}
