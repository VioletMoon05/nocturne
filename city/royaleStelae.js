import {Draft, TAU, HALF, cos, sin} from './draft.js'
import {paint} from './lapidary.js'
import {mercerPrint} from './mercerPrint.js'
import {dispatch} from './royaleDispatch.js'

// At the two blind corners a pair of castings face across the tracks.
// Both fit inside the existing piers. The only added light comes from
// glass set into the ironwork, backlit by the lamps already overhead.
const sides=[-1,1]
const black=0x0d111d,steel=0x22304a,night=0x182844,blue=0x42647d
const amber=0xe98338,copper=0x935132,bronze=0xb77447,gold=0xffc875
const ivory=0xffebb6,pearl=0xd2e9e4,claret=0x561631,red=0xb33131
const jade=0x285358,pool=0x71bfbc,metal='metal',glass='shade'

function panel(d,points,col,m=metal){
  const [a,b]=points,last=points[points.length-1]
  const flip=(b[0]-a[0])*(last[1]-a[1])<(b[1]-a[1])*(last[0]-a[0])
  const pts=flip?points.slice().reverse():points
  if(Array.isArray(col))paint(d,pts,flip?col.slice().reverse():col,m)
  else d.face(pts,col,m)
}

function disc(d,x,h,z,r,c,m=metal,n=18){
  d.rod([x,h,z-.021],[x,h,z],r,c,m,n,r*.971,true)
}

function sunrise(d,x,h,r,warm){
  const n=24
  const point=(j,q,b=.112)=>[x+q*cos(TAU*j/n),h+q*sin(TAU*j/n),b]
  for(let i=0;i<n;i++){
    panel(d,[[x,h,.102],point(i,r),point(i+1,r)],warm
      ?[gold,i%2?red:amber,copper]
      :[pearl,i%2?blue:pool,jade],glass)
    d.rod(point(i,r,.114),point(i+1,r,.114),.011,bronze,metal,5)
    if(i%3===0)d.rod(point(i,r,.114),point(i,r+.077,.118),.012,gold,metal,5,.003)
  }
}

function jambs(d,warm){
  d.block(0,.253,.04,.921,3.332,.078,black,metal,.017)
  for(const [v,r,w] of [[.048,.263,.985],[.292,.101,.941],[.393,.117,.905],[3.41,.064,.964],[3.474,.141,.992]]){
    d.block(0,v,.069,w,r,.159,steel,'marble',.037)
    d.block(0,v+r-.037,.148,w+.009,.021,.023,v<.285?bronze:gold,metal,.009)
  }
  for(const s of sides){
    d.column(s*.419,.51,.114,.038,2.888,bronze,metal,.049,9)
    d.column(s*.389,.515,.117,.017,2.901,black,metal,.017,7)
    for(const h of [.521,1.439,2.501,3.317]){
      d.column(.42*s,h,.117,.052,.091,copper,metal,.051,8)
      d.column(.42*s,h+.031,.117,.054,.026,gold,metal,.054,8)
      disc(d,.42*s,h+.042,.174,.024,warm?red:pool,glass,9)
    }
    for(let k=0;k<4;k++){
      const x=(.337-.059*k)*s,y=2.792+.159*k
      d.block(x,y,.092,.028,3.44-y,.021,k%2?gold:bronze,metal,.008)
      d.rod([x,y,.099],[x+s*.034,y-.143,.096],.016,k?bronze:gold,metal,5,.005)
    }
  }
  d.panel(0,.516,.082,.746,2.891,warm?0x331425:night,'marble')
  for(let j=-6;j<=6;j++){
    const x=j*.053,h=.636+Math.abs(j)*.058
    d.panel(x,h,.087,.007,2.784-h,j%2?copper:blue,metal)
  }
  for(const s of sides)for(let j=0;j<3;j++){
    const h=.536+j*.042
    d.rod([s*.331,h,.106],[s*.074,h,.106],.005,gold,metal,4)
  }
  disc(d,0,.583,.143,.064,bronze)
  disc(d,0,.583,.154,.046,warm?amber:pool,glass,12)
}

// Clipped and folded silver feathers. The ridge of each piece is
// raised independently so the reflection travels along the trailing edge.
function crane(d){
  sunrise(d,-.058,2.635,.225,true)
  for(let k=0;k<2;k++){
    const x=k?.005:-.043
    d.chain([[x,.883,.151],[x-.04,1.151,.171],[x+.033*k,1.569,.179]],.014,k?bronze:gold,metal,5)
    d.rod([x,.893,.159],[x-.074,.845,.151],.011,gold,metal,4)
    disc(d,x-.04,1.149,.186,.023,copper,metal,8)
  }
  for(let j=-2;j<=2;j++){
    const base=[.033*j,.651,.192],tip=[.178*j,.956-.059*Math.abs(j),.194]
    const l=[j*.131-.061,.764,.179],r=[j*.131+.061,.764,.179]
    const q=[j*.131,.783,.224]
    panel(d,[base,l,q],[blue,pool,jade])
    panel(d,[base,r,q],[copper,jade,gold])
    panel(d,[tip,l,q],[gold,pool,blue])
    panel(d,[tip,r,q],[gold,bronze,jade])
  }
  const contour=[
    [-.25,1.622,.142],[-.207,1.832,.152],[-.082,1.935,.147],
    [.159,1.709,.148],[.304,1.243,.127],[.031,1.45,.163],[-.111,1.47,.169]
  ]
  for(let j=0;j<contour.length;j++){
    const k=(j+1)%contour.length
    panel(d,[contour[j],contour[k],[-.071,1.671,.205]],[blue,j%3?pearl:gold,ivory])
  }
  const neck=[[-.189,1.738,.088],[-.21,1.907,.069],[-.174,2.052,.048],[-.031,2.243,.042],
    [.021,2.407,.043],[.012,2.551,.057],[-.037,2.606,.07]]
  for(let j=1;j<neck.length;j++){
    const q=(k,s)=>[neck[k][0]+neck[k][2]*s,neck[k][1],s?.154:.213]
    for(const s of sides)panel(d,[q(j-1,s),q(j-1,0),q(j,0),q(j,s)],s>0?[pool,ivory,pearl,blue]:[steel,gold,ivory,pool])
  }
  const head=[[-.159,2.593,.191],[-.128,2.66,.186],[-.031,2.681,.18],[.053,2.599,.168],[-.039,2.567,.182]]
  const eye=[-.094,2.625,.223]
  for(let i=0;i<head.length;i++)panel(d,[eye,head[i],head[(i+1)%head.length]],[pearl,i===1?red:ivory,i===1?red:blue])
  panel(d,[head[0],[-.352,2.489,.199],[-.127,2.625,.204]],[copper,gold,ivory])
  disc(d,eye[0],eye[1],.229,.021,black,metal,8)
  disc(d,eye[0]-.004,eye[1]+.003,.231,.007,pearl,glass,6)
  for(let j=0;j<7;j++){
    const u=j/6
    const base=[-.171+u*.201,1.72-.164*u,.212]
    const tip=[.115+.233*sin(u*2.392),2.486-.955*u,.161]
    const mid=[.045+.162*u,2.038-.452*u,.235]
    const a=[mid[0]-.051,mid[1]-.016,.194],b=[mid[0]+.063,mid[1]+.012,.183]
    panel(d,[a,base,mid],[copper,jade,pool]);panel(d,[mid,base,b],[gold,pearl,blue])
    panel(d,[a,tip,mid],[blue,pearl,pool]);panel(d,[mid,tip,b],[gold,pearl,copper])
  }
}
// A second foyer faces the first across the tracks. The split bouts and
// ebony fingerboard are discrete from the soundboard and four strings.
function cello(d){
  sunrise(d,0,2.821,.218,false)
  for(const s of sides){
    for(let i=0;i<3;i++) {
      const x=s*(.171+i*.073),y=2.031+.131*i
      const lo=[x-.024*s,y-.379,.129],hi=[x+.012*s,y+.117,.126],p=[x-.097*s,y-.197,.133]
      const mid=[x-.033*s,y-.164,.168]
      panel(d,[lo,mid,p],[claret,bronze,gold])
      panel(d,[mid,hi,p],[gold,pearl,jade])
      panel(d,[lo,mid,hi],[copper,gold,blue])
    }
  }
  const profile=[
    [.852,.013],[.886,.143],[.971,.249],[1.069,.294],[1.212,.286],[1.343,.217],
    [1.386,.28],[1.414,.201],[1.493,.145],[1.582,.148],[1.639,.206],[1.664,.239],
    [1.709,.186],[1.788,.212],[1.882,.218],[1.969,.166],[2.024,.097],[2.039,.036]
  ]
  for(const s of sides){
    const point=(i,k)=>[profile[i][1]*s*k,profile[i][0],.214-.045*k*k]
    for(let i=1;i<profile.length;i++){
      for(const [a,b] of [[0,.57],[.57,1]]){
        const warm=s>0
        panel(d,[point(i-1,a),point(i-1,b),point(i,b),point(i,a)],
          b<1?[amber,warm?red:bronze,red,copper]:[red,claret,copper,amber])
      }
      const u=point(i-1,1),v=point(i,1)
      panel(d,[u,v,[v[0],v[1],.113],[u[0],u[1],.113]],copper)
      d.rod(u,v,.012,gold,metal,5)
    }
    const sound=[[.146,1.32],[.193,1.316],[.169,1.349],[.095,1.395],[.073,1.473],[.094,1.501],[.112,1.478]]
    d.chain(sound.map(([x,y])=>[s*x,y,.213]),.009,black,metal,5)
    for(const [x,y] of [sound[0],sound.at(-1)])disc(d,s*x,y,.219,.021,black,metal,8)
    d.rod([s*.023,2.666,.131],[s*.118,2.708,.137],.014,gold,metal,6,.017)
    d.rod([s*.023,2.744,.131],[s*.11,2.778,.137],.014,gold,metal,6,.017)
    for(const y of [2.7,2.766])disc(d,s*.104,y,.163,.029,copper,metal,8)
  }
  d.block(0,.648,.148,.022,.231,.025,gold,metal)
  d.rod([0,1.935,.146],[0,2.854,.15],.062,bronze,metal,8,.036)
  disc(d,0,2.83,.179,.077,gold)
  disc(d,0,2.83,.194,.063,jade)
  disc(d,0,2.83,.212,.036,ivory,glass)
  panel(d,[[-.023,.846,.207],[.023,.846,.207],[.067,1.136,.226],[-.067,1.136,.226]],black)
  panel(d,[[-.063,1.555,.228],[.063,1.555,.228],[.033,2.719,.183],[-.033,2.719,.183]],black)
  d.block(0,1.366,.219,.157,.039,.028,ivory,metal,.012)
  for(let j=-1.5;j<=1.5;j++){
    d.rod([j*.021,1.061,.228],[j*.022,1.406,.242],.0037,ivory,metal,4)
    d.rod([j*.022,1.406,.242],[j*.012,2.738,.197],.0037,ivory,metal,4)
  }
}

export function stelae(ctx){
  const d=new Draft({...ctx.materials,mercerPrint:mercerPrint(ctx)},'Star Avenue • Crane and Cello')
  dispatch(ctx,d)
  for(const s of sides){
    const [x,z]=s>0?[60.535,35.465]:[83.465,12.535]
    d.at(x,.12,z,s>0?1.5*HALF:-.5*HALF,()=>{
      jambs(d,s>0)
      if(s>0)crane(d)
      else cello(d)
    })
  }
  const group=d.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:group,x:72,z:24,range:39})
  ctx.updates.push(()=>{
    const p=ctx.camera.position
    group.visible=p.y<33&&(p.x-72)**2+(p.z-24)**2<73**2
  })
}