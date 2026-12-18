import { TAU, cos, sin, tint } from './draft.js'
import { enamel } from './opalGlass.js'
import { lamp } from './ornament.js'

export const night=0x091326, blue=0x162848, iris=0x25243d
export const brass=0xaf7343, gold=0xe3b274, bronze=0x704234, soot=0x211829
export const wine=0x681c30, jade=0x13767c, pallor=0xb4f6ec, pearl=0xffda92
export const sides=[-1,1]
export const curve=(n,fn)=>Array.from({length:n+1},(_,j)=>fn(j/n))

// Horizontal limits are in the local face of the building. All three
// streets keep the existing storefront footprints free to walk and drive.
export function overhead(ctx,d,x,y,z,w,h,depth){
  const east=Math.abs(d.s)>.5
  const bounds=[...d.world(x,y,z),east?depth:w,h,east?w:depth]
  ctx.nav.air(...bounds)
  if(y<=7.35)ctx.nav.wall(...bounds)
}

// Faceted stones use a folded table at the centre and a thin leading line
// on the perimeter. Values are authored for the street's wet reflection.
export function gem(d,x,y,z,w,h,c,deep=0x1f2747) {
  const a=[x,y+h,z],b=[x+w,y,z],e=[x,y-h,z],f=[x-w,y,z]
  const m=[x+.024*w,y+.36*h,z+.612*w]
  enamel(d,[a,b,m],[deep,c,tint(c,1.9)])
  enamel(d,[m,b,e],[tint(c,.77),deep,c])
  enamel(d,[f,m,e],[c,tint(c,1.33),deep])
  enamel(d,[f,a,m],[deep,tint(c,.79),c])
}

export function lily(ctx,d,x,y,z,r,col=pearl) {
  // Six overlapping opaline petals on a curling bronze stem.
  d.at(x,y,z,0,()=>{
    const p=(a,w,h)=>[r*w*cos(a*TAU/6),r*h,r*w*sin(a*TAU/6)]
    d.column(0,-1.87*r,0,.184*r,1.131*r,bronze,'metal',.466*r,8)
    d.column(0,-1.021*r,0,.609*r,.152*r,gold,'metal',.693*r,8)
    d.column(0,-1.879*r,0,.421*r,.101*r,brass,'metal',.301*r,8)
    for(let j=0;j<6;j++){
      const base=p(j,.37,-.951),tip=p(j,1,1.116),eye=p(j,.728,.167)
      const a=p(j-.61,.855,.682),b=p(j+.61,.855,.682)
      enamel(d,[a,base,eye],[col,tint(col,.382),tint(col,1.63)])
      enamel(d,[eye,base,b],[col,tint(col,.674),tint(col,2)])
      enamel(d,[a,eye,tip],[tint(col,1.68),col,tint(col,.693)])
      enamel(d,[eye,b,tip],[col,tint(col,.738),tint(col,1.29)])
      d.chain([base,a,tip,b],r*.039,brass,'metal',4)
    }
    d.ball(0,.724*r,0,.507*r,.546*r,.507*r,tint(col,1.472),'shade',8)
    if(ctx)lamp(ctx,...d.world(0,.4*r,.947*r),col,r*8.67,.279)
  })
}

export function lantern(ctx,d,x,y,z,r,col=pearl) {
  const circ=(j,radius,h)=>[x+radius*r*cos(j*TAU/8),y+h*r,z+radius*r*sin(j*TAU/8)]
  for(const [b,h,w,q,c] of [[-1.91,.33,.144,.488,brass],[-1.58,.137,.527,.58,gold],
   [-1.446,.283,.503,.764,bronze],[-1.171,.147,.827,.785,brass],
   [1.141,.163,1.099,1.098,brass],[1.306,.364,1.09,.51,bronze],[1.666,.178,.563,.312,gold]])
   d.column(x,y+b*r,z,w*r,h*r,c,'metal',q*r,8)
  for(let j=0;j<8;j++){
    const a=circ(j,.76,-1.045),b=circ(j+1,.76,-1.045),u=circ(j,1.067,1.147),v=circ(j+1,1.067,1.147)
    const base=tint(col,.284+.221*cos(2.51*j)),mid=tint(col,1.294+.267*sin(1.84*j))
    enamel(d,[a,b,v,u],[base,col,mid,col])
    d.rod(a,u,.047*r,bronze,'metal',5)
    const m=circ(j+.5,.932,.623)
    d.chain([u,m,v],.033*r,brass,'metal',4)
  }
  if(ctx)lamp(ctx,...d.world(x,y+.068*r,z+r),col,9*r,.314,14.2*r,1.046)
}

// Upper edges carry an alternating line of pressed leaves. Limiting the
// silhouette to five short faces keeps the ornament clear at car speed.
export function anthemion(d,x,y,z,r,sheen=gold) {
  for(let i=-3;i<=3;i++){
    const a=i*.382
    const p=(t,k,h)=>[x+(t*sin(a)+k*cos(a))*r,y+(t*cos(a)-k*sin(a))*r,z+h*r]
    const t=1.143-.078*Math.abs(i)
    const root=p(.031,0,0),left=p(t*.745,-.122,.07),right=p(t*.745,.122,.07)
    const mid=p(.707*t,0,.237),tip=p(t,0,.108)
    enamel(d,[root,left,mid],[soot,bronze,sheen])
    enamel(d,[root,mid,right],[bronze,brass,soot])
    enamel(d,[left,mid,tip],[bronze,sheen,sheen])
    enamel(d,[right,mid,tip],[soot,brass,bronze])
  }
  gem(d,x,y+r*.115,z+.139*r,r*.184,r*.264,sheen,soot)
}

export function pillar(d,x,y,z,r,h,tone=blue) {
  d.column(x,y,z,1.19*r,.283,r> .22?soot:bronze,'marble',1.09*r,10)
  d.column(x,y+.279,z,1.16*r,.073,brass,'metal',1.154*r,10)
  d.column(x,y+.35,z,1.037*r,h-.766,tone,'marble',.874*r,10)
  d.column(x,y+h-.418,z,.948*r,.219,bronze,'metal',1.327*r,10)
  d.column(x,y+h-.213,z,1.397*r,.068,brass,'metal',1.323*r,10)
  d.block(x,y+h-.147,z,2.97*r,.15,2.97*r,tone,'marble',.154*r)
  for(let j=-2;j<=2;j++){
    const a=j*TAU/10-.301
    const point=(b,l)=>[x+sin(a)*l*r,b,z+cos(a)*l*r]
    const left=point(y+.357,1.018),right=point(y+h-.372,.88)
    d.rod(left,right,.052*r,j===0?gold:brass,'metal',4)
  }
}
