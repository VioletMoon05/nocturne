import { cos, sin, TAU } from './draft.js'
import { enamelSign } from './quayLitho.js'
import { grille } from './quayGates.js'
import { enamel, aureole, glassDrop } from './opalGlass.js'
import { bronze, brass, gold, pearl, night, jade, blue, sides } from './quayCraft.js'

const ebony=0x0c111d, copper=0xb16b45, amber=0xffb657, ruby=0xab3742
const pale=0x98d2be, amethyst=0xaa769c, aqua=0x73ced6

// Each cut piece is folded slightly below the opening of the old lamp.
// Profiles return to its bronze rebate and keep the original name above.
function cassette(d,x,y,z,w,h,n,hot,cold,pattern) {
  const u=w/n
  for(const s of sides) {
    d.block(x,y-.017,z+.5*h*s,w+.08,.045,.047,bronze,'metal',.012)
    d.block(x,y-.026,z+.5*h*s,w+.069,.012,.034,brass,'metal')
  }
  for(let j=0;j<n;j++){
    const C=x-w*.5+u*(j+.5)
    const p=(a,t,k=0)=>[C+u*a,y+k,z+h*t]
    const a=p(-.5,-.5),b=p(.5,-.5),c=p(.5,.5),e=p(-.5,.5)
    const v=pattern===2?.237:pattern===1?.347:.411
    const q=p(0,-v,-.034),l=p(-.391,0,-.051),r=p(.391,0,-.051),m=p(0,v,-.034)
    const center=p(0,0,-.086)
    const g=j%2===0?copper:cold
    enamel(d,[a,b,q],[g,night,cold])
    enamel(d,[a,e,l],[bronze,night,g])
    enamel(d,[b,c,r],[cold,bronze,g])
    enamel(d,[c,e,m],[night,cold,g])
    enamel(d,[a,l,q],[bronze,brass,hot])
    enamel(d,[b,q,r],[night,gold,brass])
    enamel(d,[e,l,m],[night,gold,brass])
    enamel(d,[c,m,r],[night,hot,brass])
    const glass=pattern===1||pattern===2&&j%2?pearl:hot
    enamel(d,[l,q,center],[cold,hot,glass])
    enamel(d,[q,r,center],[hot,bronze,glass])
    enamel(d,[r,m,center],[cold,hot,glass])
    enamel(d,[m,l,center],[hot,bronze,glass])
    d.rod(a,e,.016,bronze,'metal',4)
    if(j===n-1)d.rod(b,c,.016,bronze,'metal',4)
    if(j%2===0) {
      d.chain([q,l,m,r,q],.009,bronze,'metal',4)
      d.column(C,y-.104,z,.033,.024,copper,'metal',.053,6)
      d.column(C,y-.118,z,.022,.016,pearl,'shade',.03,6)
    }
  }
}

function panel(d,x,y,z,r,hot,cold,id) {
  // Register the brass against the two pendant shades embedded in the
  // original ribbed glass, including the left pane's off-centre lamp.
  d.at(x,y,z,0,()=>{
    const p=(u,v,a=0)=>[u*r,v*r,a*r]
    for(const s of sides){
      const left=p(.88*s,.117),up=p(0,1.143),low=p(0,-1.27)
      const a= p(.381*s,.647,.016)
      const b= p(.491*s,-.416,.014)
      d.chain([up,left,low],.011,bronze,'metal',4)
      const c=p(.944*s,-.276,.038)
      enamel(d,[left,b,c],[gold,cold,brass])
      enamel(d,[b,low,c],[night,hot,cold])
      if(id==='pen'||id==='verne'||id==='paper'){
        d.rod(a,p(s*1.38,.647,.016),.007,gold,'metal',4)
        d.rod(p(s*.911,.517,.016),p(s*1.367,.517,.017),.0045,brass,'metal',4)
      }else{
        enamel(d,[left,up,a],[night,brass,hot])
        d.rod(up,p(s*.449,1.291),.01,brass,'metal',4)
      }
    }
    d.rod(p(0,1.123),p(0,1.752),.008,bronze,'metal',4)
    glassDrop(d,0,-r*1.251,.018,r*.237,r*.487,hot,cold)
  })
}

export function laylights(d,id){
  const club=id==='savoy',dress=id==='etoile',buds=id==='fleurs',purple=id==='violetta'
  const paper=id==='paper',read=paper||id==='pen'||id==='verne',record=id==='records'
  const newFront=club||dress||buds||purple||read||record
  const c=club?amber:buds?pale:dress?aqua:purple?amethyst:record?0xff8a69:paper?pale:id==='verne'?0xe29149:id==='laMode'?0xff9492:id==='marlowe'?pale:pearl
  const cold=club||record?ruby:buds||paper?jade:purple?0x50356c:blue
  if(club||dress||buds||purple){
    // The older letters are deep in the recess and disappear beneath
    // the hood on approach. Carry the same name out to the leading edge.
    const sign=club?10:buds?14:dress?22:23
    d.block(0,3.974,.545,club?4.79:5.471,.951,.709,night,'marble',.053)
    d.block(0,4.017,.876,club?4.619:5.39,.838,.121,ebony,'metal',.034)
    enamelSign(d,sign,0,4.072,.941,4.297)
    for(const h of [4.004,4.863])d.block(0,h,.921,club?4.755:5.426,.045,.092,brass,'metal',.021)
    for(const s of sides){
      const x=s*(club?2.305:2.607)
      d.rod([x,4.048,.921],[x,4.851,.921],.023,gold,'metal',5)
    }
    cassette(d,0,3.453,.557,5.188,.719,club?13:dress?11:9,c,cold,club?1:buds?0:2)
    d.block(0,3.428,.978,5.251,.097,.062,bronze,'metal',.017)
    d.panel(0,3.471,1.011,5.136,.019,gold,'shade')
    for(const s of sides) {
      const x=s*2.531
      d.rod([x,1.659,.282],[x,1.852,.312],.078,bronze,'metal',8,.107,true)
      for(const u of [-1,1]) {
        const q=u*.107+x
        d.rod([q,1.846,.369],[q,2.816,.399],.014,bronze,'metal',5)
        d.chain([[q,2.614,.399],[x,2.491,.434],[q,2.341,.399]],.014,brass,'metal',4)
      }
      d.column(x,2.77,.302,.152,.084,brass,'metal',.124,7)
      d.column(x,2.849,.302,.121,.094,bronze,'metal',.059,7)
      glassDrop(d,x,2.373,.456,.139,.411,c,cold)
      aureole(d,x,2.47,.472,.911,1.894,c,.092)
    }
  }else if(record){
    cassette(d,0,3.624,1.01,7.706,1.338,17,c,blue,1)
    d.block(0,3.627,1.916,7.687,.153,.069,night,'metal',.016)
    for(const y of [3.665,3.729])d.panel(0,y,1.953,7.509,.023,c,'shade')
    for(const s of sides) {
      const u=2.355*s
      for(const j of [-1,1]){
        const a=.104*j
        d.rod([u+a,2.203,.337],[u+a,3.606,.337],.027,gold,'metal',5)
        d.chain([[u+a,3.379,.336],[u,3.162,.349],[u+a,2.918,.337]],.018,bronze,'metal',4)
      }
      glassDrop(d,u,2.786,.364,.144,.419,c,blue)
    }
  }else if(read){
    // Different camera heights reveal both the cast arms and the lamp
    // ferrules. All lamp stems meet the original grille behind the cornice.
    cassette(d,0,3.558,.732,6.955,.71,13,c,cold,2)
    for(let i=-5;i<5;i++){
      const x=(i+.5)*.542
      d.column(x,3.515,1.479,.083,.023,gold,'metal',.087,8)
      d.column(x,3.574,1.479,.109,.028,bronze,'metal',.123,8)
      for(const s of sides)d.rod([x+.121*s,3.479,1.479],[x+.206*s,3.634,1.386],.011,brass,'metal',4)
    }
  }
  if(newFront){
    const r=record?1.559:read?1.6355:1.466
    const h=record?3.753:read?3.66:3.439
    const y=.787+(.5+(160-106)/(320*.984))*(h-1.167)
    for(const s of sides){
      const lamp=s<0?214:161
      const center=s*.498*r+(lamp-160)*(.712*r)/(320*.984)
      panel(d,center,y,-.207,r*.168,c,cold,id)
      grille(d,id,s,r,c)
    }
  }else{
    for(const s of sides){
      const u=1.326*s
      for(const j of [-1,1]){
        const x=u+s*(.118+j*.034)
        d.rod([x,.481,.379],[x,2.641,.379],.013,bronze,'metal',4)
      }
      glassDrop(d,u+s*.119,1.416,.375,.107,.286,c,cold)
      d.panel(u+s*.119,2.836,.321,.343,.027,gold,'shade')
    }
    const x0=id==='market'?1.411:1.327
    for(let j=-5;j<=5;j++) {
      const x=(j/5)*x0*.87
      const dy=.329+.214*cos(j*.573)
      d.rod([x,2.972,.211],[x,2.972+dy,.211],.013,j%2?brass:bronze,'metal',4)
      glassDrop(d,x,2.936+dy,.233,.106,.213,c,cold)
    }
    d.block(0,2.931,.11,2*x0,.101,.287,bronze,'metal',.034)
    d.panel(0,2.953,.259,1.951*x0,.021,gold,'shade')
  }
}

// Cabochons run in radial bands under the cupola, including the lower
// ring seen only when crossing the threshold looking straight upward.
export function cupolaGlass(d,edge,r) {
  for(let j=0;j<16;j++){
    const p=(u,v,h=0)=>edge(j+u,5.221+h,v-r)
    for(const [a,b,c] of [[.882,1.301,gold],[2.757,3.314,pale]]){
      const m=p(.5,a,-.027),l=p(.037,(a+b)*.5),right=p(.963,(a+b)*.5),tip=p(.5,b)
      const center=p(.5,(a+b)*.5,-.087)
      enamel(d,[m,l,center],[night,jade,pearl])
      enamel(d,[l,tip,center],[bronze,gold,c])
      enamel(d,[tip,right,center],[night,c,pearl])
      enamel(d,[right,m,center],[jade,blue,brass])
      d.chain([m,l,tip,right,m],.017,bronze,'metal',4)
    }
    const m=p(.5,2.048,-.057)
    for(const s of sides){
      const a=p(.5+.454*s,1.547),b=p(.5+.436*s,2.614)
      d.chain([a,m,b],.019,bronze,'metal',4)
    }
    d.column(...p(.5,2.049,-.082),.049,.112,j%2?pearl:amber,'shade',.057,6)
  }
  for(const f of [.879,1.307,2.773,3.339]) {
    const band=Array.from({length:33},(_,j)=>edge(j/2,5.212,f-r))
    d.chain(band,.021,brass,'metal',5)
  }
  const z=1.286
  for(const [a,r,h,c,k] of [[5.193,.751,.121,bronze,.819],[5.168,.713,.036,gold,.728],
    [5.029,.522,.143,0xa4453b,.671],[4.962,.472,.077,bronze,.525],[4.845,.318,.129,pearl,.444],
    [4.789,.276,.062,brass,.34],[4.668,.038,.129,bronze,.129]])
    d.column(0,a,z,r,h,c,c===pearl?'shade':'metal',k,16)
  for(let j=0;j<16;j++){
    const a=TAU*j/16
    const at=(v,h)=>[v*cos(a),h,z+v*sin(a)]
    d.chain([at(.677,5.146),at(.501,5.023),at(.32,4.836)],.019,j%2?brass:gold,'metal',4)
  }
}
