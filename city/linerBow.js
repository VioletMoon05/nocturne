import {HALF,TAU,cos,sin,tint} from './draft.js'
import {arc,bend} from './terminalCraft.js'
import {glint} from './tidework.js'

const ivory=0xebd2a3,gold=0xe2a15d,brass=0xa36138,steel=0x364152
const night=0x101322,bronze=0x6c3c30,silver=0x7e8587
const pair=[-1,1]

// The casting sits over the upper strake. A recessed black mouth behind
// the shackle makes the two cheeks and the length of old chain visible.
export function bower(d,span,rose) {
  const x=span*.511,y=5.725
  d.at(x,y,.059,0,()=>{
    for(const [z,r,q,tone,k] of [
      [.092,.998,.907,steel,'metal'],[.148,.919,.858,bronze,'nickel'],
      [.192,.813,.771,gold,'nickel'],[.227,.719,.622,night,'metal']
    ])d.rod([0,0,z-.167],[0,0,z],r,tone,k,24,q,true)
    for(let i=0;i<12;i++){
      const u=.882*cos(i*TAU/12),v=.882*sin(i*TAU/12)
      d.rod([u,v,.088],[u,v,.189],.041,silver,'nickel',5,.034,true)
    }
    // Two interlocking chain links and the bow pin.
    for(const j of [0,1]){
      d.at(0,.223-j*.254,.312+j*.023,j?HALF:0,()=>{
        arc(d,0,0,0,.113,.196,.045,silver,'nickel',12,0,TAU)
      })
    }
    d.rod([-.219,-.279,.293],[.219,-.279,.293],.093,brass,'nickel',8,.093,true)
    d.block(0,-1.989,.321,.34,1.671,.246,steel,'metal',.06)
    d.panel(0,-1.611,.468,.154,1.178,0x4f4b4b,'nickel')
    d.block(0,-2.039,.316,.658,.413,.393,night,'metal',.101)
    d.rod([0,-1.833,.446],[0,-1.833,.596],.146,bronze,'nickel',10,.104,true)
    for(const s of pair) {
      d.rod([.158*s,-1.865,.318],[.886*s,-1.634,.336],.173,steel,'metal',7,.147)
      d.rod([.831*s,-1.67,.339],[1.277*s,-1.031,.238],.136,silver,'metal',7,.096)
      // A triangular fluke has a forged ridge facing the channel.
      const tip=[1.334*s,-.54,.209],lo=[.746*s,-1.438,.343],hi=[1.612*s,-1.257,.296]
      const ridge=[1.208*s,-1.204,.503]
      for(const [a,b,tone] of [[lo,hi,night],[hi,tip,bronze],[tip,lo,silver]]){
        const points=[a,b,ridge]
        d.face(s>0?points:points.reverse(),tone,'metal')
      }
      d.rod(tip,hi,.033,gold,'nickel',4)
    }
    d.rod([0,2.773,-.167],[0,2.773,.104],1.074,bronze,'nickel',24,.967,true)
    d.rod([0,2.773,.089],[0,2.773,.15],.913,night,'metal',24,.884,true)
    rose(d,0,2.773,.199,.834)
    for(const s of pair)for(let j=-1;j<=1;j++){
      const a=.867*s,b=(s<0?x-.054:span-x-.079)*s
      const u=2.814+.179*j+.056*a,v=u+.314*j*s+.075*b
      d.rod([a,u,.128],[b,v,.137],j===0?.067:.041,j===0?gold:brass,j===0?'glass':'nickel',5)
    }
  })
}

// A painted load line, a second set of stem steps and the capping of the
// last two forecastle plates. Keep the lettering on the preceding plate.
export function stemBay(d,span) {
  for(let j=0;j<14;j++){
    const x=.804+.104*j
    d.panel(x,1.258+.312*j,.063,j%2?.245:.411,.079,j%2?silver:ivory,'shell')
  }
  for(let j=0;j<3;j++){
    const p=(a,y,z)=>[span*a,y+.367*a+.229*j,z]
    const q=[[0,8.471,.131],[.51,8.521,.142],[1,8.91,.147]]
    bend(d,q.map(v=>p(...v)),.071-j*.011,j===1?gold:bronze,j===1?'glass':'nickel')
  }
}

export function waterMarks(d){
  // Fresh-water and salt-water Plimsoll marks fore and aft.
  for(const [x,z] of [[-17.942,11.819],[16.667,11.819]]){
    const y=1.469
    arc(d,x,y,z,.209,.209,.026,ivory,'shell',20,0,TAU)
    d.panel(x,y-.018,z+.044,.743,.049,ivory,'shell')
    for(const s of pair)d.panel(x+.304*s,y+.127,z+.051,.104,.076,ivory,'shell')
    for(let j=0;j<5;j++)d.panel(x+.617,y-.18+.09*j,z+.047,.183,.027,ivory,'shell')
    d.panel(x+.724,y-.181,z+.051,.036,.388,ivory,'shell')
  }
}

// Fairleads and bollards over each return. The chain falls from the
// horizontal cable lifter to a pair of deck pipes before the bow flare.
export function forecastle(ctx,d){
  for(const s of pair){
    d.at(58.339,10.296,s*2.791,0,()=>{
      d.block(0,.037,0,3.097,.267,2.171,steel,'metal',.268)
      for(const q of pair){
        d.block(.981*q,.262,0,.179,1.087,1.399,night,'shell',.064)
        d.rod([.314*q,1.076,0],[1.288*q,1.076,0],.537,bronze,'nickel',12,.491,true)
        d.rod([1.26*q,1.076,0],[1.436*q,1.076,0],.349,silver,'metal',11,.327,true)
      }
      d.rod([-.533,1.076,0],[.533,1.076,0],.629,brass,'metal',15,.629,true)
      for(let j=0;j<9;j++){
        const t=j/8
        const x=1.831+t*2.813,y=.424+.234*t
        d.at(x,y,.229*t,j%2?0:.19,()=>{
          if(j%2)d.rod([-.283,0,0],[.282,0,0],.067,steel,'metal',6)
          else arc(d,0,0,0,.233,.109,.051,silver,'metal',10,0,TAU)
        })
      }
    })
    for(const [x,z,h] of [[61.882,4.114,10.586],[-61.78,6.186,9.682]]){
      d.block(x,h,s*z,2.181,.199,.829,steel,'metal',.162)
      for(const q of pair){
        d.column(x+q*.571,h+.152,s*z,.232,.534,night,'metal',.243,9)
        d.column(x+q*.571,h+.674,s*z,.327,.097,gold,'nickel',.289,9)
      }
    }
  }
  for(const [x,y] of [[65.423,10.98],[-65.837,9.816]]){
    d.column(x,y,0,.198,1.107,brass,'metal',.111,9)
    d.column(x,y+1.102,0,.203,.303,tint(ivory,1.918),'glass',.155,7)
    d.column(x,y+1.377,0,.247,.178,bronze,'nickel',.051,8)
    glint(ctx,d,x,y+1.234,0,ivory,1.117,2.541,.337)
  }
}
