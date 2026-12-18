import { wingedDial, dado, serviceDesk } from './mercer.js'
import { Draft, sin, cos, HALF } from './draft.js'
import { arcade } from './mercerArcade.js'
import { crownGlass, travelCase } from './mercerVault.js'
import { finishCrossing } from './viaductInk.js'
import { sconce, footplate, grille } from './viaductIron.js'
import { transfer, tablet, headroom, motorPlate } from './viaductSigns.js'
import { crossover } from './viaductApron.js'
import { bowl, brace, transom } from './viaductTrusses.js'

// Looking along the crossing the two outer openings overlap exactly.
// Each transverse line is clipped to the street, including the walks.
// f=0 is the north frontage, f=1 is the west frontage.
const span=16.4, root=Math.SQRT2, half=6/root, kerb=2.82
const deep=1.869, length=span*root, angle=-Math.PI/4
const metre=(f,u)=>-u+(length+2*u)*f
const first=metre(5/24,half),last=length-first
const steps=(last-first)/6
const pierLine=half+.164
function at(s,u,y){
  return [99.4+(u-s)/root,y,35+(s+u)/root]
}
function point(f,u,y){
  const reach=span+root*u
  return [83+reach*(1-f),y,35+reach*f]
}
function height(f,u,wheel){
  const sill=wheel?Math.min(1,Math.max(0,(Math.abs(u)-kerb+.19)/.27)):+(Math.abs(u)>kerb)
  const ramp=Math.min(1,Math.min(f,1-f)*12)
  return .131+.193*sin(Math.PI*f)**2+.096*sill*ramp
}
function rise(x,z,wheel){
  const u=(x+z-134.4)/root
  const f=u>half?((z-x+64.4)/root+half)/(length+2*half):(z-35)/Math.max(.01,x+z-118)
  return height(Math.max(0,Math.min(1,f)),u,wheel)-.12
}
function admits(x,z,r,y){
  const u=(x+z-134.4)/root,s=(z-x+64.4)/root
  const alcove=s>=first+r&&s<=last-r
  const trim=y>1.74?.282:.124
  const sign=Math.abs(s-last+.116)<r+.129&&Math.abs(u+1.123)<r+.89
  const head=sign?4.09:Math.abs(u)>3.07?4.132:4.626
  return u-r>=-half+trim && u+r<=half+(alcove?deep:0)-trim && y+r<head
}

// The two acute corners of the diagonal give different clearances than
// an ordinary portal. Measure against each cut of the stone directly.
const cut=(half-.148)*root
function pier(points){
  return points.map(([x,z],i)=>{
    const [a,b]=points[(i+1)%points.length],len=Math.hypot(a-x,b-z)
    return {x,z,len,nx:(b-z)/len,nz:(x-a)/len}
  })
}
const edge=(s,u)=>{
  const [x,,z]=at(s,u,0)
  return [x,z]
}
const sides=[
  pier([[82.922,35.706],[83.706,34.922],[99.478-cut,34.922],[82.922,51.478-cut]]),
  pier([[99.478+cut,34.922],[108.294,34.922],[109.078,35.706],[109.078,60.294],
    [108.294,61.078],[83.706,61.078],[82.922,60.294],[82.922,51.478+cut],
    edge(last-.046,half-.148),edge(last-.046,half+deep-.148),
    edge(first+.046,half+deep-.148),edge(first+.046,half-.148)])
]
function room(x,z,q){
  let best=Infinity,inside=false,nx=0,nz=0
  for(const side of sides){
    for(const e of side){
      const a=x-e.x,b=z-e.z,d=a*e.nx+b*e.nz
      if((b>=0)!==(b>=e.nx*e.len) && d*e.nx<0)inside=!inside
      const t=Math.min(e.len,Math.max(0,b*e.nx-a*e.nz))
      const dx=a+t*e.nz,dz=b-t*e.nx
      const dist=dx*dx+dz*dz
      if(dist<best){
        best=dist
        if(q){nx=dist>0?dx:e.nx;nz=dist>0?dz:e.nz}
      }
    }
  }
  const dist=(inside?-1:1)*Math.sqrt(best)
  if(q){q.nx=nx/(dist||1);q.nz=nz/(dist||1)}
  return dist
}
function gallery(d,s,t,h,k,end){
  const a=half,b=half+deep+.761
  d.face([at(s,a,h),at(t,a,k),at(t,b,k),at(s,b,h)],0x8f7759,'course',
    [[a,s],[a,t],[b,t],[b,s]])
  d.face([at(s,a,5.42),at(s,b,5.42),at(t,b,5.42),at(t,a,5.42)],0x67452e,'enamel',
    [[s,a],[s,b],[t,b],[t,a]])
  d.face([at(s,b,.119),at(t,b,.119),at(t,b,5.42),at(s,b,5.42)],0x806452,'enamel',
    [[s,.119],[t,.119],[t,5.42],[s,5.42]])
  if(end){
    const u=end===1?s:t
    const pts=[at(u,a,.119),at(u,b,.119),at(u,b,5.42),at(u,a,5.42)]
    const uv=[[a,.119],[b,.119],[b,5.42],[a,5.42]]
    d.face(end===1?pts:pts.reverse(),0x744c40,'enamel',end===1?uv:uv.reverse())
  }
}
function colonnade(d,art){
  for(let i=0;i<24;i++){
    const s=i/24,t=(i+1)/24
    const m=metre
    function floor(a,b,walk,col){
      const p=(f,u)=>point(f,u,height(f,walk?half:0))
      d.face([p(s,a),p(t,a),p(t,b),p(s,b)],col,'course',
        [[a,m(s,a)],[a,m(t,a)],[b,m(t,b)],[b,m(s,b)]])
    }
    floor(-kerb,kerb,false,0x4f4c5a)
    d.face([point(s,-half,5.42),point(s,half,5.42),point(t,half,5.42),point(t,-half,5.42)],0x786b57,'enamel',
      [[m(s,-half),-half],[m(s,half),half],[m(t,half),half],[m(t,-half),-half]])
    for(const dir of [-1,1]){
      floor(dir<0?-half:kerb,dir<0?-kerb:half,true,0x937e6b)
      const side=(u,y,h,col,kind='enamel')=>{
        const pts=[point(s,u,y(s)),point(t,u,y(t)),point(t,u,h(t)),point(s,u,h(s))]
        const uv=pts.map(([x,y,z])=>[(z-x+64.4)/root,y])
        d.face(dir>0?pts:pts.reverse(),col,kind,dir>0?uv:uv.reverse())
      }
      side(dir*kerb,f=>height(f,0)-.009,f=>height(f,half),0x8d6252)
      if(dir>0&&i>=5&&i<19){
        gallery(d,m(s,half),m(t,half),height(s,half),height(t,half),i===5?1:i===18?2:0)
        continue
      }
      side(dir*half,()=>.123,()=>1.068,0x3d2433)
      // A real recess for the scale ship. Leave its tile dado, the two
      // blind corners and the exact road/footway envelopes untouched.
      const casework=art&&dir<0&&i>=2&&i<22
      side(dir*half,()=>casework?3.908:1.068,()=>5.42,0x82685c)
      side(dir*(half-.104),()=>3.917,()=>4.281,0x927353,'metal')
      side(dir*(half-.11),()=>3.947,()=>4.021,0xffdaa3,'lamp')
    }
  }
}
const coal=0x131522,iron=0x343042, copper=0x8e4532,brass=0xb67e4e,pearl=0xffcc82
function shaft(ctx,d,s){
  const [x,,z]=at(s,pierLine,0)
  ctx.nav.wall(x,.123,z,.827,5.26,.827,true)
  d.at(x,0,z,angle,()=>{
    d.block(0,.121,0,.641,.535,.641,iron,'metal',.137)
    d.block(0,.642,0,.574,.184,.574,copper,'metal',.117)
    // Both ends of this shaft are buried in the shoe and capital.
    d.column(0,.804,0,.321,3.19,0x594341,'metal',.278,12,0,false)
    for(let i=0;i<12;i++){
      const a=HALF*i/3
      d.rod([.32*sin(a),.861,.32*cos(a)],[.28*sin(a),3.869,.28*cos(a)],.014,
        i%2?copper:coal,'metal',4)
    }
    for(const y of [.617,.797,1.113,3.729,3.93])
      d.column(0,y,0,y>3?.31:.343,.054,brass,'metal',y>3?.312:.347,12)
    d.column(0,3.949,0,.338,.369,0x65412d,'metal',.448,8)
    d.block(0,4.281,0,.791,.202,.791,coal,'metal',.14)
    for(const a of [0,HALF,2*HALF,3*HALF])d.at(0,0,0,a,()=>{
      for(let j=-2;j<=2;j++){
        const x=.071*j
        d.rod([x*.6,3.993,.333],[x,4.316,.412],.018,brass,'metal',5)
      }
    })
  })
}

// Deep chords rest on the gallery columns. The run stops at the skewed
// wall on the other side, so no trim projects out of the street reveal.
function girder(d,s,index){
  const low=-Math.min(half,Math.min(s,length-s)-.316)
  const hi=half+(index===0||index===6?0:deep)
  d.at(...at(s,0,0),angle,()=>{
    const width=hi-low,x=(hi+low)*.5
    d.block(x,4.868,0,width,.557,.314,iron,'metal')
    for(const y of [4.811,5.246,5.361])d.block(x,y,0,width-.024,.069,.451,copper,'metal')
    for(const y of [4.786,5.317])d.block(x,y,0,width-.046,.031,.428,brass,'metal')
    d.block(pierLine,4.451,0,.721,.379,.72,iron,'metal',.103)
    brace(d,pierLine,1,index<2?0x315063:0x815336)
    if(low<=-half)brace(d,low,-1,0x4a3945)
    for(const dir of [-1,1]){
      const limit=dir<0?low:hi
      if(dir<0&&low>-half){
        // This cropped joist ends over the road. Carry its shoe on the
        // soffit, above the height of the tall vehicles in the centre.
        d.block(limit+.32,4.691,0,.64,.148,.391,iron,'metal',.036)
        d.block(limit+.315,4.674,0,.581,.031,.433,brass,'metal')
        continue
      }
      for(let i=0;i<3;i++){
        const w=.186+.181*i
        d.block(limit-dir*(w*.5+.036),4.285+.185*i,0,w,.204,.371,iron,'metal',.023)
      }
    }
    for(let k=0;k<2;k++)d.at(0,0,0,k*Math.PI,()=>{
      const center=k?-x:x
      d.panel(center,4.928,.164,width-.406,.269,coal,'metal')
      const n=Math.round((width-.473)/.447)
      for(let j=0;j<n;j++){
        const x=center+((j+.5)/n-.5)*(width-.473)
        // A stamped chevron in the recess leaves the projecting
        // edges and occlusion to the much thicker joist above it.
        for(const side of [-1,1]){
          const w=x+side*.153
          const face=[[x,5.088,.178],[w,5.003,.166],[w,5.042,.166],[x,5.151,.178]]
          d.face(side>0?face:face.reverse(),brass,'metal')
        }
        if(j%4===1)d.panel(x,4.981,.18,.064,.061,0xbc774f,'lamp')
      }
    })
  })
}
function lantern(ctx,d,s,j){
  const light=j<2?0xbdd2ff:pearl
  d.at(...at(s,0,0),angle,()=>{
    transom(d,steps,pierLine,j)
    for(const x of [-1.392,1.392])d.block(x,5.116,0,.421,.316,steps-.117,iron,'metal',.044)
    d.block(0,5.337,0,2.678,.082,steps-.281,coal,'metal')
    if(ctx.art)crownGlass(d,steps,j,light)
    else if(j===2||j===3)bowl(d,light,j)
    else for(let i=-2;i<=2;i++){
      const w=2.214-.291*Math.abs(i),y=4.819+.081*Math.abs(i)
      d.block(0,y,i*.339,w,.092,.227,light,'lamp',.04)
      for(const sign of [-1,1]){
        d.block(sign*(w*.5+.012),y-.052,i*.339,.068,.371,.29,copper,'metal')
        d.block(sign*(w*.5-.109),y-.026,i*.339,.033,.11,.291,brass,'metal')
      }
    }
    const [x,y,z]=d.world(0,j===2||j===3?4.681:4.791,0)
    ctx.glow(x,y,z,light,2.79,.135,'sconce')
    ctx.lights.push({x,y,z,color:light,radius:5.617,strength:.39})
  })
}
function pane(d,j){
  // A leaded sun fan above smoked doors, backlit from the existing shops.
  const colour=j<2?0x7384aa:j===4?0xba5231:0xbb7340
  const office=Math.floor(j/2),counter=j%2===0
  const work=[[16,17],[7,5],[19,18],[4,21],[22,20],[6,23]][j]
  const frame=[0x1f3952,0x284b42,0x622d30][office]
  const r=.977
  serviceDesk(d,office,counter)
  const tint=[0xceeeff,0x8ab3ee,0xfed8b2,0xffbf82,0xfa845a,0xf8eac2][j]
  d.panel(0,.476,.079,1.96,.721,iron,'metal')
  d.block(0,1.167,-.343,.051,1.627,.718,coal,'metal')
  for(const dir of [-1,1]){
    transfer(d,work[dir===1?1:0],.483*dir,1.146,-.683,.967,1.751,tint)
    d.block(dir*1.007,.416,.058,.086,3.542,.097,copper,'metal',.021)
    d.block(dir*.044,.531,.074,.043,2.53,.05,brass,'metal')
    if(!counter)d.block(dir*.201,1.412,.093,.043,.428,.051,brass,'metal',.014)
    d.panel(dir*.517,.609,.087,.839,.444,frame,'metal')
    for(const edge of [.76,.865])d.panel(dir*edge,1.137,.089,.019,1.793,iron,'metal')
    for(const y of [1.26,2.582]){
      d.panel(dir*.506,y,.096,.923,.019,copper,'metal')
      d.rod([dir*.694,y,.116],[dir*.861,y+(y<2?.163:-.163),.116],.018,brass,'metal',4)
    }
  }
  for(const y of [1.109,2.757,2.898])d.block(0,y,.069,2.018,.048,.084,copper,'metal')
  if(counter){
    // A drawer for the forms and a brass grille with a low opening.
    // The service rail stays flush with the original door return.
    d.block(0,1.148,.063,2.089,.139,.114,frame,'metal')
    d.block(0,1.261,.083,2.092,.043,.102,brass,'metal')
    for(let i=-4;i<=4;i++){
      const x=i*.162,y=Math.abs(i)>1?1.271:1.553
      d.rod([x,y,.097],[x,2.264,.097],.015,brass,'metal',4)
    }
    d.block(0,1.523,.091,.654,.046,.044,copper,'metal')
    d.block(0,2.232,.121,1.428,.372,.141,frame,'metal',.048)
    transfer(d,12+office,0,2.259,.198,1.296,.313,0xffefcc)
  }
  const p=(a,k,h)=>[k*r*sin(a),2.928+.891*k*cos(a),h]
  for(let i=0;i<14;i++){
    const a=(i-7)*Math.PI/14,b=(i-6)*Math.PI/14
    const hue=i%2?colour:office===0?0x304364:0x764037
    d.face([[0,2.928,.036],p(b,1,.036),p(a,1,.036)],hue,'lamp')
    const band=counter?.617:.408
    const rail=(r,u,v,c)=>d.face([p(a,u,v),p(b,u,v),p(b,r,v),p(a,r,v)],c,'metal')
    const inset=counter&&i%2===0?-.093:0
    d.face([p(a-.017+inset,band,.111),p(a+.017+inset,band,.111),p(a+.009,1,.111),p(a-.009,1,.111)],iron,'metal')
    if(i%2===1)d.rod([0,2.928,.082],p(a+inset,band,.082),.019,iron,'metal',4)
    rail(1.054,.971,.128,brass)
    rail(band+.019,band-.025,.118,copper)
    if(counter)rail(band-.075,band-.102,.105,frame)
  }
  d.block(0,2.913,.102,2.119,.084,.163,frame,'metal',.03)
  d.rod([0,2.979,.061],[0,2.979,.19],.109,brass,'metal',10,.091,true)
}
function fittings(ctx,d){
  d.at(99.4,0,35,Math.PI,()=>motorPlate(d,8))
  d.at(83,0,51.4,-HALF,()=>motorPlate(d,9))
  d.at(...at(last-.116,-1.123,0),angle,()=>headroom(d,4.132,1.634,()=>4.856))
  for(let i=0;i<=6;i++){
    const s=first+i*steps
    shaft(ctx,d,s)
    girder(d,s,i)
    if(i===6)continue
    const c=s+steps*.5
    lantern(ctx,d,c,i)
    d.at(...at(c,half+deep,0),angle-HALF,()=>{
      pane(d,i)
      if(i!==5)d.at(-steps*.5,0,0,0,()=>sconce(ctx,d,i<2,true))
    })
  }
  for(let i=0;i<5;i++){
    const s=half+(length-2*half)*(i+.5)/5
    d.at(...at(s,-half,0),angle+HALF,()=>{
      dado(d,(length-2*half)/5,i<2)
      if(ctx.art)return
      if(i%2===0)sconce(ctx,d,i<1)
      else{
        tablet(d,i===1?2:1,2.11,2.379)
        grille(d,1.749,1.193,.663,i===1?0x312d43:0x774226)
      }
      for(const x of [-1.273,1.273]){
        d.block(x,.122,.038,.206,4.973,.136,coal,'metal',.029)
        d.block(x,.419,.09,.038,3.865,.049,copper,'metal')
      }
    })
    if(i===1||i===3){
      const u=-kerb-.281,f=(s+u)/(length+2*u)
      d.at(...at(s,u,height(f,half)),angle,footplate)
    }
  }
  for(const s of [-.67,length+.67])d.at(...at(s,half,0),angle-HALF,()=>{
    const dir=s<0?1:-1
    d.at(dir*1.69,0,0,0,()=>wingedDial(ctx,d,s<0))
    d.at(-dir*.267,0,0,0,()=>dado(d,6.586,s<0))
    sconce(ctx,d,s<0)
    d.at(s<0?-1.453:1.453,0,0,0,()=>ctx.art?travelCase(d,s<0):grille(d,1.73,1.539,1.21,0x4f3134))
  })
}
export function eastCrossing(ctx,materials){
  ctx.openFronts.add('2,1,2')
  ctx.openFronts.add('2,1,3')
  ctx.nav.passage(96,48,rise,admits,true,room)
  const d=new Draft(materials,'Diagonal crossing • colonnade')
  colonnade(d,ctx.art)
  crossover(d,kerb,5.81,(t,u)=>[99.4+t+root*u,35-t,-u-root*t])
  crossover(d,kerb,4.741,(t,u)=>[83-t,51.4+t+root*u,length+u+root*t])
  fittings(ctx,d)
  if(ctx.art)arcade(ctx,d,{at,half,length,angle,first,steps})
  finishCrossing(ctx,d)
}
