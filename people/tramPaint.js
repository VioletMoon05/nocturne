import { TAU, sin, cos } from './form.js'

export const ink=0x090b16, iron=0x182338, steel=0x35445e, wine=0x54182b, wood=0x54252a
export const copper=0x804629, brass=0xbc8050, gold=0xf3b868, cream=0xffe2a7

// All of the panels, pinstripes and lettering are laid out from the reader's
// side of the vehicle, including those on the two angled corner lights.
export function facing(f,x,z,nx,nz) {
  const at=(u,y,d=0)=>[x+u*nz+d*nx,y,z-u*nx+d*nz]
  const shape=(points,c,d=0)=>f.patch(points.map(([u,y])=>at(u,y,d)),c)
  const outline=(u,y,w,h,k)=>{
    const a=u-w*.5,b=u+w*.5,l=y-h*.5,t=y+h*.5
    return k?[[a+k,l],[b-k,l],[b,l+k],[b,t-k],[b-k,t],[a+k,t],[a,t-k],[a,l+k]]:
      [[a,l],[b,l],[b,t],[a,t]]
  }
  const loop=(u,y,r,n=16)=>Array.from({length:n},(_,i)=>[u+r*cos(TAU*i/n),y+r*sin(TAU*i/n)])
  const panel=(u,y,w,h,c,d=0,cut=0)=>shape(outline(u,y,w,h,cut),c,d)
  const disc=(u,y,r,c,d,n=12)=>shape(loop(u,y,r,n),c,d)
  // Bevels are open rings. The gilt return no longer runs *behind* an
  // entire painted side panel where a distant camera could see it flash.
  const bevel=(a,b,c,from,to)=>{
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length
      f.patch([at(...a[i],from),at(...a[j],from),at(...b[j],to),at(...b[i],to)],c)
    }
  }
  const line=(path,r,c,d=0,n=5)=>f.stroke(path.map(([u,y,depth=d])=>at(u,y,depth)),r,c,n)
  return {at,shape,panel,disc,line,bevel,outline,loop}
}

// A signwriter's narrow capitals, in eighths of the cap height. Broad ends
// and open counters carry the destination in the dark at speed.
const letters={
  A:['003860','1353'],E:['68080060','0454'],I:['0868','3830','0060'],
  N:['00086068'],R:['00085867655404','3460'],S:['675818070514536261501001'],
  T:['0868','3830'],U:['080210506168'],V:['083068'],W:['0810355068'],
  X:['0860','0068'],1:['163830','1050'],2:['0618586765010060'],4:['50580464'],
  B:['00084857554404','4453514000'],C:['6658180701105062'],D:['00084867614000'],
  F:['000868','0454'],G:['66581807011050616434'],H:['0800','6860','0464'],
  K:['0800','0268','2460'],L:['080060'],M:['0008326860'],O:['185867615010010718'],
  P:['00085867655404'],Y:['083468','3430'],6:['6758180701105061531403'],9:['6414050718586761501001']
}
export function print(face,text,x,y,width,height,c,depth,weight=.13){
  const sizes=Array.from(text,ch=>ch==='W'?1.31:ch===' '?.64:1)
  const advance=width/(sizes.reduce((a,b)=>a+b,0)-.2),r=height*weight*.5
  let pen=x-width*.5
  for(let i=0;i<text.length;i++) {
    const ch=text[i],left=pen+r
    pen+=sizes[i]*advance
    if(ch===' ')continue
    for(const path of letters[ch]){
      let a,b
      for(let k=0;k<path.length;k+=2){
        const u=left+Number(path[k])*((sizes[i]-.2)*advance-2*r)/6
        const v=y+(Number(path[k+1])-4)*(height-2*r)/8
        if(k){
          const length=Math.hypot(u-a,v-b),du=(u-a)*r/length,dv=(v-b)*r/length
          const x0=a-.66*du,x1=u+.66*du,y0=b-.66*dv,y1=v+.66*dv
          face.shape([[x0+dv,y0-du],[x1+dv,y1-du],[x1-dv,y1+du],[x0-dv,y0+du]],c,depth)
        }
        a=u;b=v
      }
    }
  }
}

// A pierced compass rose in a double rim above each truck.
function rose(face,u,y,r,d,fine) {
  const rim=face.loop(u,y,r*.91)
  face.bevel(face.loop(u,y,r),rim,copper,d,d+.004)
  face.bevel(rim,face.loop(u,y,r*.81),gold,d+.004,d+.008)
  face.disc(u,y,r*.81,iron,d+.008,16)
  for(let i=0;i<8;i++) {
    const t=i*TAU/8,a=sin(t),b=cos(t),h=r*(i%2?.54:.77)
    face.shape([[u,y],[u+a*r*.21+b*r*.19,y+b*r*.21-a*r*.19],
      [u+a*h,y+b*h],[u+a*r*.21-b*r*.19,y+b*r*.21+a*r*.19]],i%2?brass:cream,d+(i%2?.012:.016))
  }
  if(fine)face.disc(u,y,r*.159,gold,d+.02,8)
}

export function roll(face,dir,y,w,h,fine) {
  const paint=dir<0?0x7f2031:0x155052
  const rim=face.outline(0,y,w+.023,h+.024,.033)
  face.bevel(face.outline(0,y,w+.057,h+.056,.048),rim,ink,.001,.006)
  face.bevel(rim,face.outline(0,y,w,h,.021),brass,.006,.011)
  face.panel(0,y,w,h,ink,.011,.021)
  face.panel(-w*.361,y,.254*w,h*.912,paint,.016,.014)
  print(face,'24',-w*.363,y,w*.205,h*.716,cream,.021,.137)
  print(face,dir<0?'WEST 144':'EAST 144',w*.123,y,w*.66,h*.53,cream,.021,.13)
  if(fine)for(const s of [-1,1]) {
    face.disc(w*.477*s,y,.011,brass,.018,7)
    face.panel(w*.122,y+h*.369*s,w*.623,.004,copper,.021)
  }
}

export function sidePaint(face,dir,fine) {
  const y=1.11
  const rim=face.outline(0,y,7.187,.638,.054)
  face.bevel(face.outline(0,y,7.228,.677,.061),rim,0x3a1022,-.001,.008)
  face.bevel(rim,face.outline(0,y,7.157,.609,.045),brass,.008,-.001)
  for(const s of [-1,1]){
    const x=s*2.595
    // The arched panel above each truck ends in three tapering speed lines.
    for(let j=-1;j<=1;j++){
      const a=s*(1.665+.069*Math.abs(j)),b=s*(3.38-.214*Math.abs(j)),v=y+j*.083
      const gap=j?.221:.239,u=x-s*gap,t=x+s*gap
      face.shape([[a,v-.022],[u,v-.014],[u,v+.014],[a,v+.023]],j?brass:gold,.012)
      face.shape([[t,v-.009],[b,v-.005],[b,v+.005],[t,v+.009]],j?brass:gold,.012)
    }
    rose(face,x,y,.239,.015,fine)
    if(fine) {
      for(const k of [-1,1]) {
        face.disc(s*3.504,y+k*.235,.014,gold,.012,7)
        if(s>0)face.panel(0,y+k*.202,2.906,.009,brass,.012)
        face.shape([[s*1.449,y+.203*k],[s*1.522,y+.121*k],[s*1.471,y+.184*k]],gold,.014)
      }
    }
  }
  print(face,'STAR AVENUE',0,y,2.887,.225,gold,.014,.1)
}

export function doorPaint(face,front,fine) {
  const y=1.317
  face.bevel(face.outline(0,y,.54,.173,.014),face.outline(0,y,.528,.155,.01),brass,.001,.005)
  face.panel(0,y,.528,.155,iron,.005,.01)
  if(fine)print(face,front?'ENTER':'EXIT',0,y,front?.453:.355,.093,cream,.008,.144)
  else face.panel(0,y,.389,.032,brass,.008)
}
