import { HALF, cos, sin, tint } from './draft.js'
import { patch, wash } from './pigment.js'

const blue=0x111d31, ink=0x050913, iron=0x090d1d, warm=0x43212a

// This enclosed end of the musicians' gallery faces back towards the public
// roof. The saxophonist's lamp is on the east return. The window reveals have
// depth, so the back wall and curtain slide behind the glazing as you walk.
function curtain(d,sign) {
  const n=15
  const fold=(k,h)=>{
    const u=k/n
    const t=h/2.86
    const extent=sign===1?.491:.381
    const drop=sin((1-t)*Math.PI)
    const x=sign*(.993-u*(extent+.19*t-.071*drop))
    const z=-.739+.062*cos(3.18*k+.371*t)+.066*drop
    return [x,h+.594,z]
  }
  for(let i=0;i<n;i++){
    const lit=.27+.38*(1-cos(i*3.18+.172))+.136*sin(i*1.73)
    const value=sign===1?.981:.742
    for(let j=0;j<4;j++){
      const a=j*.703,b=(j+1)*.703
      const edge=h=>tint(h>1.65?0xa0594b:0x79323b,lit*value*(.392+.222*h))
      patch(d,[fold(i,a),fold(i+1,a),fold(i+1,b),fold(i,b)],
        [edge(a),edge(a),edge(b),edge(b)])
    }
  }
}

function lightwell(d) {
  d.block(0,.441,-1.317,1.961,3.113,.088,ink,'paint')
  wash(d,0,.493,-1.267,1.916,2.827,0x44182d,0xb66442)
  for(let j=-2;j<=2;j++){
    d.panel(j*.33,.54,-1.261,.008,2.802,0x743234,'paint')
  }
  for(const s of [-1,1]){
    d.block(s*1.017,.33,-.824,.14,3.236,1.211,0x230e1c,'paint')
    d.block(s*.895,.458,-.173,.193,3.069,.188,[.365,.424,.61],'slate')
    curtain(d,s)
  }
  // One opal ceiling light is glimpsed through the high transom. It is
  // a lit plane in the back room, so it never paints the street outside.
  d.rod([.093,2.884,-.942],[.093,3.454,-.942],.018,0x231823,'paint',5)
  d.column(.093,2.674,-.942,.061,.233,0xe99055,'paint',.251,17)
  d.column(.093,2.713,-.942,.102,.117,0xffd28b,'paint',.189,17)
  d.column(.093,2.884,-.942,.247,.034,warm,'paint',.247,17)
  d.block(0,.478,-.526,2.052,.103,1.156,0x26101c,'paint')
  d.block(0,3.417,-.57,2.042,.403,1.249,0x251221,'paint')
  for(const x of [-.763,-.391,0,.391,.763]){
    d.block(x,.573,-.208,x===0?.079:.036,2.847,.087,0x100a16,'paint')
    d.panel(x-.013,.591,-.161,.005,2.778,0x633035,'paint')
  }
  for(const h of [.565,.725,1.975,2.613,3.273]){
    d.block(0,h,-.173,1.667,h===2.613?.062:.037,.077,0x0c0b17,'paint')
    d.panel(0,h+.006,-.131,1.655,.006,0x49222a,'paint')
  }
  // Rim of the room on the stone nearest the glass. The lamp and window
  // retain the large areas of dark value between light sources.
  for(const s of [-1,1]){
    const x=.817*s
    patch(d,[[x,.635,-.119],[x+s*.101,.635,-.024],[x+s*.101,3.321,-.024],[x,3.321,-.119]],
      [0x30121d,0x12131f,0x1a1620,0x531e22])
    d.block(.861*s,.441,-.12,.034,3.087,.173,iron,'paint')
  }
  d.panel(0,.637,-.106,1.644,2.743,0x321634,'frost')
  for(const s of [-1,1]){
    d.rod([s*.722,3.151,-.103],[s*.471,2.713,-.103],.012,iron,'paint',4)
  }
  d.block(0,.351,-.047,1.863,.144,.364,0x101327,'paint',.033)
  d.block(0,.495,-.038,1.915,.048,.313,[.587,.59,.932],'slate',.016)
  patch(d,[[-.678,.546,-.161],[.671,.546,-.161],[.699,.546,.078],[-.689,.546,.078]],
    [0x4b1928,0x512735,0x221528,0x0d1422])
}

function shaft(d,sign) {
  d.at(1.012*sign,0,-.033,0,()=>{
    d.block(0,-.394,-.119,.267,4.683,.47,0x071123,'paint',.034)
    for(let j=0;j<3;j++){
      const x=(j-1)*.073,z=.114-.014*Math.abs(j-1)
      d.block(x,.328,z,.048,3.719,.064,0x0b1728,'paint',.008)
      d.panel(x-.012,.347,z+.033,.017,3.708,[.655,.708,1.049],'slate')
      d.panel(x+.014,.421,z+.034,.006,3.581,0x273759,'paint')
    }
    for(const [h,w,t,c]of [[.001,.281,.192,iron],[.193,.293,.063,blue],[.258,.275,.022,ink],[.286,.296,.038,0x18213a],
      [3.388,.263,.046,ink],[3.487,.292,.043,blue],[3.537,.283,.016,0x34486a],[3.614,.275,.053,blue]]){
      d.block(0,h,.029,w,t,.272,c,'paint',.014)
    }
    // Shaped base and inlaid lip in the angle of the two walls.
    for(let k=0;k<3;k++){
      d.block(-sign*(.027*k),.31+.034*k,.014,.247-.042*k,.026,.282,[.418,.597,1.133],'slate',.018)
      d.block(0,3.757+.066*k,.036,.248+.023*k,.066,.265+.023*k,iron,'paint',.014)
    }
  })
}

// North and west elevations. The light is broken at each return rather
// than being a uniform band around this very narrow projecting room.
function masonry(d,width,vents) {
  d.block(0,-.419,-.048,width,4.741,.089,0x091124,'paint')
  const step=(width-.121)/vents
  for(let i=0;i<vents;i++){
    const x=(i-(vents-1)*.5)*step
    d.block(x,.172,.001,step-.064,3.854,.059,[.39,.43,.799],'slate')
    d.panel(x,.821,.034,step-.138,2.546,0x050915,'paint')
    for(let j=0;j<3;j++){
      const a=x+(j-1)*.109
      wash(d,a,.891,.039,.078,2.347,0x1f1425,i%3===0?0x6b2c35:0x19233b)
      for(let k=0;k<3;k++)d.panel(a,1.641+k*.624,.047,.086,.027,iron,'paint')
    }
    d.block(x,.673,.003,step-.052,.17,.174,0x0c1324,'paint')
    d.block(x,.827,.023,step-.012,.047,.155,0x20314c,'paint')
    for(const s of [-1,1]){
      const u=x+s*(step*.5-.027)
      d.block(u,-.287,.041,.051,4.323,.088,blue,'paint')
      d.panel(u-.014,-.169,.087,.012,4.213,0x27365c,'paint')
    }
  }
}

export function oriel(ctx,d) {
  d.at(-5.163,0,-13.078,0,()=>{
    d.block(0,-.573,-1.48,2.297,.942,2.871,iron,'paint',.031)
    d.block(0,-.412,-2.139,2.232,4.632,1.661,ink,'paint')
    for(const s of [-1,1]){
      d.block(s*1.03,.306,-.74,.218,3.659,1.422,blue,'paint')
      shaft(d,s)
    }
    lightwell(d)
    d.at(-1.134,0,-1.506,-HALF,()=>masonry(d,2.902,4))
    d.at(0,0,-2.983,Math.PI,()=>masonry(d,2.141,3))
    d.block(0,3.381,-1.423,2.337,.85,3.082,ink,'paint',.062)
    for(const [h,k,e,color] of [[-.651,.173,.091,iron],[-.478,.056,.149,blue],[-.429,.046,.094,0x121b39],
      [3.387,.074,.074,blue],[3.46,.029,.126,iron],[3.519,.028,.1,blue],
      [3.945,.088,.037,0x0f192d],[4.123,.074,.137,iron],[4.196,.039,.16,blue],[4.236,.082,.106,ink],
      [4.318,.071,.067,0x17223c]]){
      d.block(0,h,-1.46,2.23+e,k,2.986+e,color,'paint',.027)
    }
    for(let i=0;i<14;i++){
      d.block((i-6.5)*.143,3.823,.123,.061,.117,.039,blue,'paint')
    }
    // Narrow setback at the head of the street wall.
    d.block(.04,4.388,-1.478,2.139,.181,2.921,iron,'paint',.122)
    d.block(.027,4.564,-1.482,2.172,.082,2.943,0x1f2e4d,'paint',.126)
    d.block(.017,4.646,-1.488,2.017,.168,2.77,0x0c1424,'paint',.079)
    d.block(.017,4.814,-1.488,1.908,.234,2.67,[.277,.322,.58],'slate',.083)
    d.block(.017,5.048,-1.488,1.966,.085,2.736,blue,'paint',.093)
    // True supports beneath the projecting wall, visible from the avenue.
    for(const x of [-.947,.713]) {
      for(const [k,w,len] of [[0,.317,2.98],[1,.279,2.861],[2,.241,2.437],[3,.221,2.262]]){
        d.block(x,-1.203-k*.447,-len*.5,w,.491,len,0x0b1321,'paint',.036)
      }
      const strut=[[x,-.961,-2.667],[x,-2.241,-2.203],[x,-4.133,-1.221],[x,-6.528,.573]]
      d.chain(strut,.147,blue,'paint',6)
      d.chain(strut.map(([a,b,c])=>[a+.12,b,c]),.019,0x283856,'paint',4)
    }
  })
  ctx.nav.wall(-5.191,96,-14.568,2.332,5.146,3.047)
  ctx.nav.air(-5.19,92.029,-14.514,2.352,3.97,3.056)
}
