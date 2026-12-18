import { TAU, HALF, cos, sin } from './draft.js'
import { ink,steel,blue,pine,brass,bronze,rust,amber,bone,sides } from './lockWorksSkin.js'
import { chart } from './lockWorksType.js'
import { stamp } from './lockEtch.js'
import { shoreLamp } from './quayLights.js'
import { hawser,span } from './quayCordage.js'
import { steamship } from './channel.js'
import { waterLevel } from './river.js'

const red=0xb33c27, hemp=0xc49063, tan=0xb79a71

// The two mooring leads already carried by the liner set the cable centres.
// Their tarred cores are the distance mesh. Here we sleeve each one in laid
// hemp and show the seizing, fairlead and final turn about the quay bollard.
function berth(d){
  const {x,z}=steamship
  const p=[x-9.646,1.283+waterLevel,z+24.259]
  const [u,y,v]=p
  d.at(u,y,v,0,()=>{
    d.column(0,-.658,0,.25,.203,steel,'iron',.228,10)
    d.column(0,-.466,0,.219,.474,blue,'enamel',.188,12)
    d.column(0,-.038,0,.242,.106,bronze,'copper',.249,12)
    d.column(0,.072,0,.229,.037,brass,'brass',.197,12)
    for(let j=0;j<8;j++)d.column(.172*cos(j*TAU/8),.101,.172*sin(j*TAU/8),.024,.029,ink,'iron',.021,6)
    for(const [dy,q] of [[0,[4.456,3.829,-4.544]],[-.059,[5.212,3.997,-2.848]]]){
      const thick=dy===0?.073:.068
      const point=t=>[q[0]*t,dy+q[1]*t,q[2]*t]
      hawser(d,span(40,point),thick,dy===0?tan:hemp,10)
      for(const j of [.09,.163,.768,.848,.906]){
        d.rod(point(j),point(j+.028),thick+.012,ink,'iron',10,thick+.011,true)
        for(const a of [.005,.022])d.rod(point(j+a),point(j+a+.003),thick+.016,bronze,'copper',10)
      }
    }
    hawser(d,span(69,t=>[.246*sin(18*t+.178),-.434+.331*t,.247*cos(18*t+.178)]),.057,hemp,8)
  })
}

function gateWheel(d,x,y,z,r){
  d.pin(x,y,z-.251,.139,steel,'iron',.246,13)
  d.rim(x,y,z-.136,.181,.051,.079,bronze,'copper',16)
  d.rail(x,y,z,r,.043,red,'rust',28)
  d.rail(x,y,z-.028,r-.021,.025,rust,'rust',22)
  for(let j=0;j<6;j++){
    const a=j*TAU/6
    const q=(h,u,w)=>[x+h*cos(a+u),y+h*sin(a+u),z+w]
    d.rod(q(.075,-.211,-.059),q(r,0,0),.033,rust,'rust',7,.026)
    d.rod(q(r-.026,-.459,-.021),q(r*.624,-.113,-.024),.015,bronze,'copper',6)
    d.pin(...q(r,0,.026),.022,brass,'brass',.028,6)
  }
  d.pin(x,y,z-.068,.097,rust,'rust',.136,8)
  d.pin(x,y,z+.066,.071,brass,'brass',.042,6)
  d.pin(x,y,z+.101,.041,ink,'iron',.032,6)
}

function intake(d){
  // Three river-water takeoffs. The return disappears into the side of
  // the boiler house. Exposed pipe joints sit on double-bolted saddles.
  d.at(212.539,0,-104.519,-HALF,()=>{
    for(const [y,z,r,c] of [[1.574,.053,.135,bronze],[1.287,-.251,.201,pine],[1.932,.013,.053,brass]]){
    const stagger=c===pine?.423:c===brass?.814:0
    const line=t=>[-.539-stagger+t*(3.747+stagger),y,z]
    const elbow=t=>[-.539-stagger-.434*sin(t*HALF),y-.434+.434*cos(t*HALF),z]
      hawser(d,span(12,elbow),r,c,16,c===pine?'enamel':'copper')
      d.rod(line(0),line(1),r,c,c===pine?'enamel':'copper',16)
      const base=elbow(1)
      d.rod(base,[base[0],waterLevel-.21,z],r,c,c===pine?'enamel':'copper',12)
      for(const y of [.156,.676]){
        d.column(base[0],y,z,r+.049,.094,steel,'iron',r+.047,12)
        d.column(base[0],y+.037,z,r+.061,.027,bronze,'brass',r+.058,12)
      }
      for(const t of [.027,.229,.554,.67,.841]){
        d.rod(line(t),line(t+.045),r+.039,steel,'iron',12,r+.041,true)
        d.rod(line(t+.017),line(t+.027),r+.051,brass,'brass',12,r+.049,true)
      }
    }
    for(const x of [-.378,1.787]){
      d.mould(x,.079,-.137,.492,1.984,.671,0x685f54,'ashlar',.062)
      d.mould(x,.847,.219,.621,.166,.741,ink,'iron',.062)
      d.mould(x,1.377,.253,.168,1.317,.717,blue,'enamel',.046)
      for(const y of [.987,1.308,1.671,1.941]){
        d.mould(x,y,.293,.294,.104,.123,bronze,'copper',.024)
        for(const s of sides)d.pin(x+s*.093,y,.287,.026,brass,'brass',.031,6)
      }
    }
    d.mould(.62,1.34,.246,1.278,1.018,.55,ink,'iron',.128)
    d.mould(.62,1.394,.289,1.187,.873,.128,pine,'enamel',.081)
    d.rim(.664,1.581,.372,.402,.051,.093,brass,'brass',27)
    gateWheel(d,.664,1.565,.552,.328)
    for(const x of [.198,1.094])for(let j=0;j<3;j++)d.pin(x,1.201+.229*j,.278,.03,brass,'brass')
    d.mould(.647,2.036,.092,.837,.481,.138,blue,'iron',.073)
    chart(d,'brass',.647,1.856,.105,.711,.39)
    for(const s of sides)d.column(.649+s*.285,1.61,.011,.041,.47,bronze,'copper',.044,8)
    // Small relief branch to the north of the water plate. The fountain
    // on the outer pipe opens with the pump room's blowdown valve.
    d.column(-.224,1.567,.042,.071,.71,pine,'enamel',.073,11)
    for(const y of [1.819,1.956,2.189])d.column(-.224,y,.042,.095,.051,brass,'brass',.096,12)
    d.rod([-.224,2.271,.042],[-.347,2.337,.097],.073,bronze,'copper',10,.087,true)
    d.rod([-.344,2.338,.097],[-.361,2.346,.104],.067,ink,'iron',10,.064,true)
  })
}

function housing(d){
  d.at(212.393,0,-108.984,-HALF,()=>{
    d.mould(0,.379,.059,.927,1.779,.661,0x635a5e,'stone',.076)
    d.mould(0,1.031,.153,1.049,.197,.816,ink,'iron',.072)
    d.column(0,1.102,-.171,.341,1.126,pine,'enamel',.264,12)
    d.column(0,.621,-.173,.338,.753,steel,'iron',.442,12)
    for(const [y,r] of [[1.108,.457],[1.358,.48],[1.511,.369],[1.941,.309],[2.049,.325]]){
      d.column(0,y,-.17,r,.061,bronze,'copper',r+.013,14)
      d.column(0,y+.058,-.17,r+.017,.022,brass,'brass',r+.006,14)
    }
    d.pin(0,1.773,-.264,.318,ink,'iron',.542,24)
    d.rim(0,1.773,.313,.316,.063,.068,bronze,'copper',26)
    stamp(d,'gauge',0,1.516,.296,.514,.514,bone)
    d.rod([0,1.773,.308],[-.151,1.854,.309],.016,red,'rust',6)
    d.pin(0,1.773,.306,.036,brass,'brass')
    for(let j=0;j<8;j++)d.pin(.281*cos(TAU*j/8),1.773+.281*sin(TAU*j/8),.313,.016,brass,'brass')
    for(const s of sides){
      d.rod([s*.277,1.323,-.191],[s*.625,1.323,-.191],.13,bronze,'copper',12,.08,true)
      const f=t=>[s*(.614+.222*sin(t*HALF)),1.101+.222*cos(t*HALF),-.191]
      hawser(d,span(9,f),.084,bronze,9,'copper')
      d.column(s*.836,waterLevel-.041,-.191,.083,1.694,bronze,'copper',.086,10)
      for(const y of [.073,.711,1.034])d.column(s*.836,y,-.191,.113,.087,brass,'brass',.111,10)
    }
    d.mould(0,2.138,.013,.493,.198,.511,ink,'iron')
    for(const [h,r] of [[2.242,.178],[2.49,.192],[2.547,.166]])d.column(0,h,-.174,r,.059,brass,'brass',r-.034,12)
    d.column(0,2.283,-.174,.126,.223,amber,'opal',.123,20)
    for(let j=0;j<8;j++)d.column(.133*cos(TAU*j/8),2.286,-.174+.133*sin(TAU*j/8),.013,.229,ink,'iron',.011,5)
    d.column(0,2.591,-.174,.153,.107,blue,'enamel',.044,13)
    d.ball(0,2.711,-.174,.048,.064,.048,brass,'brass',7)
  })
}

export function hydraulicDock(d){
  d.at(211.619,0,-110.75,-HALF,()=>shoreLamp(d))
  berth(d)
  intake(d)
  housing(d)
}
