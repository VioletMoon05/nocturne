import { TAU,sin,cos,tint } from './draft.js'
import { plate } from './shopGlass.js'
import { paint } from './lapidary.js'

const ink=0x0b1732,gun=0x243646,copper=0xab5f44,brass=0xffb869,cream=0xffe8c4
const wine=0x65213c,red=0xe23442,jade=0x56cfc8,night=0x12263c
const sides=[-1,1],metal='metal'

// A lathed hat block and the bias cut covering it. Alter the height of
// each course round the head so the rim and the band have the same rake.
// Shared normals along the weave keep the highlights out of the seams.
function silk(d,cloth,color,rows,count,shape){
  const surface=d.batch('stock')
  const start=surface.p.length/3
  const [[l,v],[r],[,t]]=plate(cloth)
  const points=rows.map(row=>Array.from({length:count},(_,i)=>shape(row,sin(TAU*i/count),cos(TAU*i/count))))
  d.broad=true
  for(let j=0;j<rows.length;j++){
    for(let i=0;i<=count;i++){
      const k=i%count
      const p=points[j][k],left=points[j][(k+count-1)%count],right=points[j][(k+1)%count]
      const down=points[Math.max(0,j-1)][k],up=points[Math.min(points.length-1,j+1)][k]
      const [u,w,h]=right.map((q,m)=>q-left[m]),[a,b,c]=up.map((q,m)=>q-down[m])
      const nx=w*c-h*b,ny=h*a-u*c,nz=u*b-w*a
      const norm=1/Math.max(.000000001,Math.hypot(nx,ny,nz))
      const n=j/(rows.length-1)
      const facing=.817+.414*nz*norm+.147*nx*norm+.218*n
      const col=tint(color,facing)
      d.vertex(surface,...p,nx*norm,ny*norm,nz*norm,col,l+(r-l)*n,v+(t-v)*(.5-.5*cos(TAU*i/count)))
      if(i&&j){
        const k=start+j*(count+1)+i
        surface.i.push(k-count-2,k-count-1,k,k-count-2,k,k-1)
      }
    }
  }
  d.broad=false
  return points
}

function block(d){
  // Lacquer demonstration bust on its original brass stand.
  d.column(0,.306,0,.167,.039,brass,metal,.154,14)
  d.column(0,.345,0,.093,.082,copper,metal,.031,12)
  d.column(0,.427,0,.028,.343,brass,metal,.035,8)
  d.column(0,.716,0,.073,.124,ink,metal,.143,10)
  const round=([y,x,z,dx=0,dz=0],s,c)=>[s*x+dx,y,z*c+dz]
  silk(d,'silk',cream,[
    [1.221,.158,.102],[1.354,.122,.077],[1.457,.069,.07],
    [1.534,.068,.067,.013],[1.555,.079,.087,.023,.016],
    [1.636,.101,.103,.013,.024],[1.731,.117,.118,.003,.014],
    [1.798,.108,.111],[1.868,.032,.028]
  ],18,round)
  silk(d,'peacock',tint(0xf6f9ff,2.472),[
    [.771,.178,.099,.04],[.855,.166,.102,.033],[.961,.16,.107,.021],
    [1.104,.194,.131,.025],[1.193,.237,.143,.012],[1.261,.258,.136,0],
    [1.321,.221,.104],[1.356,.143,.094],[1.411,.071,.071]
  ],20,([y,x,z,dx=0],s,c)=>[(x+.007*sin(s*11))*s+dx,y-.035*s,.012+(z+.007*sin(12*s+y))*c])
  for(const sign of sides){
    // The scarf lifts from one shoulder and loops through the pin.
    const path=[]
    for(let j=0;j<=8;j++){
      const t=j/8,x=sign*(.197*(1-t)+.039)
      path.push([x-.042*t,1.309+.086*sin(t*3.3)+.046*t-sign*.018,.055+.077*t])
    }
    d.chain(path,.021,ink,'silk',6)
    d.chain(path.map(([x,y,z])=>[x,y+.02,z+.012]),.01,brass,metal,5)
  }
  for(let i=-7;i<=7;i++){
    const t=i/7
    d.ball(.149*t,1.259+.133*t*t,.189-.095*t*t,.014,.014,.014,tint(cream,2.106),metal,6)
  }
  d.rod([0,1.214,.142],[0,1.214,.203],.037,brass,metal,8,.034,true)
  d.ball(0,1.215,.206,.026,.029,.013,jade,metal,7)
  // Rolled brim, dark ribbon set into the crown and the drop at the ear.
  const felt=([y,x,z],s,c)=>[s*x,y+s*x*.397+.012*(1-c),z*c]
  const rows=[
    [1.698,.12,.116],[1.66,.272,.143],[1.688,.314,.168],[1.708,.311,.164],
    [1.724,.152,.135],[1.825,.146,.131],[1.905,.116,.092],
    [1.954,.052,.041],[1.957,.006,.006]]
  const fabric=silk(d,'silk',tint(red,1.84),rows,28,felt)
  d.chain(fabric[2].concat([fabric[2][0]]),.007,brass,metal,5)
  const ribbon=silk(d,'silk',ink,[[1.732,.158,.139],[1.788,.156,.138]],24,felt)
  d.chain(ribbon[1].concat([ribbon[1][0]]),.004,cream,metal,4)
  const x=-.096
  d.rod([x,1.727,.078],[x,1.727,.143],.041,brass,metal,11,.033,true)
  d.ball(x,1.727,.144,.027,.027,.017,tint(jade,1.842),metal,8)
  d.ball(x,1.557,.072,.019,.019,.017,cream,metal,7)
  d.rod([x,1.562,.068],[x,1.48,.073],.005,brass,metal,5)
  d.ball(x,1.474,.073,.014,.029,.014,jade,metal,7)
}

function hatCase(d,raised){
  const h=raised?.373:.268
  const color=raised?wine:night
  d.column(0,0,0,.187,.017,brass,metal,.186,16)
  d.column(0,.017,0,.185,h-.024,color,'silk',.179,16)
  d.column(0,h-.033,0,.19,.035,brass,metal,.189,16)
  d.column(0,h,0,.192,.074,color,'silk',.193,16)
  d.column(0,h+.068,0,.189,.012,copper,metal,.184,16)
  for(const s of sides){
    const x=s*.104
    d.rod([x,h+.075,0],[x,h+.102,0],.012,brass,metal,7)
    d.panel(.042*s,h*.468,.188,.007,.091,brass)
  }
  d.chain([[-.104,h+.099,0],[-.061,h+.128,0],[.07,h+.128,0],[.104,h+.099,0]],.012,ink,metal,6)
  d.print('brass',0,h*.454,.185,.081,.1,brass)
  d.rod([0,h*.626,.185],[0,h*.626,.197],.033,color,metal,9,.028,true)
  d.rod([0,h*.626,.197],[0,h*.626,.202],.021,jade,metal,6,.012,true)
}

function theatre(d){
  d.print('linen',0,0,-.313,2.182,2.359,0x333039)
  // Graduated silk sun behind the silhouette. Keep the opening dark at
  // the lower corners, where the navy hat boxes and luggage clasps sit.
  for(let i=0;i<28;i++){
    const p=(k,r,z)=>[r*sin(TAU*k/28),1.336+r*cos(TAU*k/28),z]
    const a=p(i,.886,-.287),b=p(i+1,.886,-.287),o=p(i,0,-.265)
    const tintA=i%2?0xbc5543:0xc86b46
    paint(d,[b,a,o],[tintA,tintA,tint(cream,1.898)],'stock')
    d.rod(a,b,.019,brass,metal,5)
    if(!(i%2))d.rod(p(i,.478,-.269),p(i,.877,-.271),.007,tint(brass,1.613),metal,4)
  }
  for(const s of sides){
    for(let j=0;j<7;j++){
      const path=(i,t)=>{
        const u=1.094-(.329-.164*sin(TAU*t*.5))*i/7
        return [s*u,.031+t*2.334,-.11+.054*cos(1.344*i+.5*t)]
      }
      for(let k=0;k<4;k++){
        const t=k/4,v=(k+1)/4
        d.face([path(j,t),path(j+1,t),path(j+1,v),path(j,v)],tint(wine,.724+.079*j))
      }
      if(j===6)d.chain([0,.25,.5,.75,1].map(t=>path(7,t)),.013,brass,metal,5)
    }
    d.block(s*.866,1.073,-.038,.264,.049,.061,brass,metal,.017)
    d.column(s*.901,.77,-.024,.029,.203,brass,metal,.013,7)
    d.rod([s*.901,.972,-.021],[s*.901,1.1,-.025],.012,copper,metal,6)
    d.block(s*.764,.034,-.09,.049,2.33,.12,ink,metal,.013)
    d.column(s*.762,1.214,-.014,.024,.707,tint(cream,2.626),metal,.024,9)
    for(const y of [1.179,1.376,1.728,1.925])d.column(s*.762,y,-.012,.039,.042,brass,metal,.038,9)
  }
  d.block(0,0,0,1.939,.253,.419,gun,'silk',.029)
  d.print('walnut',0,.019,.212,1.844,.219,0x995751)
  for(const y of [.023,.208])d.panel(0,y,.219,1.896,.019,brass)
  d.block(0,.25,0,.937,.057,.417,night,metal,.013)
  d.print('brass',0,.282,.213,.869,.013,brass)
  d.print('seat',0,.031,.227,.711,.179,0xdba565)
}

// All coordinates relative to a sill of the original shop stock batch.
// Both glass and cutter remain in place, at z=.162 on the shop frontage.
export function summerWindow(d){
  theatre(d)
  d.at(0,0,-.014,.121,()=>block(d))
  d.at(-.587,.253,-.001,-.331,()=>hatCase(d,true))
  d.at(.577,.253,-.015,.437,()=>hatCase(d,false))
}