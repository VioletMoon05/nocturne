import { TAU, sin, cos, tint } from './draft.js'

const amber=0xffb96e,cream=0xffedc8,copper=0x7b4435,gilt=0xe0a15a

// A chain of bevelled glass spears. The front and back faces are coupled
// in the shade material, so they also pick up the chandelier from the bridge.
function spear(d,x,y,z,r,length,power) {
  const p=[x,y,z],q=[x,y-length,z]
  const mid=[x,y-length*.37,z+r*.61]
  for(const s of [-1,1]){
    const a=[x+s*r,y-length*.347,z]
    const tone=s>0?cream:amber
    d.face([p,mid,a],tint(tone,power*(s>0?1.27:.73)),'shade')
    d.face([q,a,mid],tint(tone,power*(s>0?.76:.49)),'shade')
  }
}

export function festoon(d,i) {
  const h=(i%2?.19:.32)+(i%4===0?.17:0)
  // Embossed drum with lozenge openings and a skirt of graduated glass.
  for(const s of [-1,1]){
    const a=[s*.213,6.564,2.201],b=[0,6.71,2.23],c=[0,6.424,2.23]
    d.rod(a,b,.012,gilt,'metal',4)
    d.rod(c,a,.012,copper,'metal',4)
    d.face([a,[0,6.687,2.218],[0,6.45,2.218]],tint(s>0?0xffcc8c:0xffb062,.94),'shade')
    const x=s*.137
    d.rod([x,6.259,2.044],[x,6.108,2.044],.01,gilt,'metal',4)
    spear(d,x,6.12,2.044,.049,h*.86,.875)
  }
  spear(d,0,6.104-(i%2)*.139,2.063,.067,h+.035,1.285)
  spear(d,0,5.849,1.165,.048,.137+h*.44,.794)
  if(i%4===0){
    const a=[0,7.298,1.56],b=[0,7.009,2.154]
    d.rod(a,b,.024,copper,'metal',5)
    d.column(0,6.878,2.154,.071,.183,gilt,'metal',.044,7)
  }
}

// Alternating hung heights echo the taper of the window fanlights. The
// lowest pendant clears the camera, players and the line of the backrest.
export function bayLamp(d,i,north) {
  const h=(i%2===0?3.58:4.054)+(north?.083:0)
  const z=1.135
  // Ceiling anchors above the bay.
  d.column(0,8.312,z,.147,.33,copper,'metal',.25,10)
  d.column(0,h+.36,z,.016,8.016-h,gilt,'metal',.019,6)
  for(const [r,y,k,t,c] of [
    [.052,.363,.131,.029,copper],[.098,.291,.076,.052,gilt],
    [.329,.147,.158,.079,copper],[.353,.114,.045,.332,gilt],
    [.251,-.093,.207,.325,amber],[.258,-.132,.04,.26,copper],
    [.095,-.252,.12,.245,cream],[.11,-.288,.039,.109,gilt]
  ])d.column(0,h+y,z,r,k,c,c===cream||c===amber?'shade':'metal',t,12,TAU/24)
  for(let j=0;j<12;j++){
    const a=(j+.5)*TAU/12
    const point=(r,k)=>[sin(a)*r,h+k,z+cos(a)*r]
    d.rod(point(.262,-.12),point(.335,.147),.012,copper,'metal',4)
    d.rod(point(.334,.159),point(.066,.351),.009,gilt,'metal',4)
    if(!(j%2)){
      const [x,y,v]=point(.204,-.146)
      spear(d,x,y,v,.023,.163,.67)
    }
  }
  spear(d,0,h-.285,z,.057,.25,1.13)
  // Bronze ribs articulate each wall above the window rather than hiding
  // the skyline, with the crown joined to the curtain pole below.
  for(const s of [-1,1]) {
    const y=6.974
    for(let j=0;j<5;j++){
      const x=s*(.334+j*.262),m=.879-j*.128
      d.block(x,6.824,.255,.217,m,.081,0x522339,'marble',.014)
      d.panel(x,6.852,.302,.033,m-.042,tint(0xa35838,1-j*.122),'shade')
      d.face([[x-.08,y+.087,.303],[x,y+.178,.303],[x+.08,y+.087,.303]],gilt,'shade')
    }
    d.rod([s*.013,7.838,.324],[s*1.624,7.176,.324],.023,gilt,'metal',4)
  }
  return h
}
