import { HALF, TAU, cos, sin } from './draft.js'
import { patch } from './pigment.js'
import { antique, copper, gilt, ivory, jet, pine, chrome, sides, arc, oval,
  stamp, stud, star } from './westBlockMetal.js'

// The Pacific selling office kept the engine order telegraph from its
// first ship. Astern orders are printed on red, ahead on deep green.
export function engineDial({g,line,disc,type,fill}){
  const navy='#101422',paper='#ffebbe',red='#9a1e1d',green='#123e3a'
  const point=(a,r)=>[160+r*sin(a),160-r*cos(a)]
  fill(navy,0,0,320,320)
  disc(paper,160,160,158)
  for(let i=-4;i<=4;i++){
    const a=TAU*i/12,c=i<0?red:i>0?green:navy
    g.save()
    g.translate(160,160)
    g.rotate(a)
    g.beginPath();g.arc(0,0,148,-HALF-.252,-HALF+.252)
    g.arc(0,0,89,-HALF+.252,-HALF-.252,true);g.closePath()
    g.fillStyle=c;g.fill()
    if(Math.abs(i)>2)g.rotate(Math.PI)
    const y=Math.abs(i)>2?116:-116
    const word=['STOP','SLOW','SLOW','HALF','FULL'][Math.abs(i)]
    type(word,0,Math.abs(i)===1?y+8:y,17,49,paper)
    if(Math.abs(i)===1)type('DEAD',0,y-8,12,41,paper)
    g.restore()
  }
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    line(navy,1,...point(a,85),...point(a,i%2?78:70))
  }
  type('ASTERN',106,149,12,42,red)
  type('AHEAD',214,149,12,42,green)
  type('P',160,116,36,41,navy,'Georgia','italic bold')
  type('PACIFIC  LINE',160,262,17,117,navy,'Georgia')
  type('No.  394',160,283,11,61,red)
}

function wheel(d,print){
  const point=(a,r,z)=>[sin(a)*r,cos(a)*r,z]
  const r=.662
  stamp(d,oval(0,0,r,r,48),.268,.129,antique,'brass')
  arc(d,0,0,.281,.669,.669,.076,0,TAU,copper,'brass',48)
  d.bezel(0,0,.278,.627,.031,gilt,'inlay',48)
  d.bezel(0,0,.278,.659,.013,chrome,'inlay',48)
  // Circular UV crop. Preserve the complete annular bronze casting.
  for(let j=0;j<48;j++){
    const a=j*TAU/48,b=(j+1)*TAU/48
    const q=(a,r=1)=>[sin(a)*r,cos(a)*r]
    print(d,'telegraph',[[0,0,.284],point(b,.61,.284),point(a,.61,.284)],[[0,0],q(b),q(a)])
    if(j%4===0)stud(d,...point(a,.631,.312),.012,ivory)
  }
  const angle=TAU/3
  const lever=(x,r,z)=>[sin(angle)*r+cos(angle)*x,cos(angle)*r-sin(angle)*x,z]
  d.rod([0,0,.316],point(-.524,.376,.316),.022,0xbd2823,'inlay',7,.01,true)
  const p=lever(.042,.319,.336),b=lever(-.042,.319,.336)
  d.face([lever(-.084,.02,.323),lever(.084,.02,.323),p,b],0x34222b,'brass')
  d.face([b,p,point(angle,.379,.345)],0xb21d24,'silkGlass')
  d.rod(point(angle,.128,.343),point(angle,.31,.343),.036,gilt,'inlay',7,.024)
  for(const s of sides){
    const branch=[lever(.035*s,.272,.338),lever(.088*s,.393,.338),
      lever(.095*s,.484,.342),lever(.047*s,.59,.343),lever(0,.629,.341)]
    d.chain(branch,.014,gilt,'inlay',6)
  }
  d.rod(point(angle,.615,.317),point(angle,.615,.377),.046,jet,'shell',10,.053,true)
  d.ball(...point(angle,.615,.381),.051,.051,.024,0x762b17,'inlay',8)
  d.rod([0,0,.294],[0,0,.364],.119,copper,'inlay',24,.089,true)
  d.ball(0,0,.364,.045,.045,.03,chrome,'inlay',10)
}

export function telegraph(d,print){
  d.at(7.54,2.025,0,0,()=>{
    for(const s of sides){
      // Concentric bell pulls, keyed to sockets in the window head.
      d.rod([.444*s,1.179,.2],[.444*s,.303,.2],.018,gilt,'inlay',6)
      d.rod([.057*s,.786,.212],[.441*s,.786,.212],.043,copper,'brass',6)
      d.rod([.443*s,.874,.2],[.443*s,.726,.2],.032,gilt,'inlay',6)
      star(d,s*.694,.618,.238,.091,.151)
    }
    d.column(0,.713,.203,.195,.107,copper,'inlay',.126,15)
    d.ball(0,.799,.203,.14,.076,.122,gilt,'inlay',10)
    d.column(0,.839,.203,.024,.078,chrome,'brass',.024,8)
    d.block(0,.53,.185,.124,.196,.153,antique,'brass',.014)
    d.block(0,-1.047,.183,.281,.454,.214,pine,'shell',.041)
    for(let i=-2;i<=2;i++) d.rod([.049*i,-1.034,.291],[.044*i,-.578,.287],.011,gilt,'inlay',5)
    d.block(0,-1.129,.237,.857,.095,.222,copper,'brass',.044)
    d.panel(0,-1.098,.356,.762,.022,gilt,'inlay')
    for(const x of sides){
      for(let i=0;i<4;i++){
        const a=.138+i*.056,b=.19+i*.056
        patch(d,[[x*a,-.733,.18],[x*b,-.759,.18],[x*(b+.133),-1.038,.18],[x*(a+.133),-1.038,.18]],
          [i%2?gilt:chrome,antique,jet,pine],'inlay')
      }
    }
    wheel(d,print)
  })
}
