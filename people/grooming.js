import { TAU, sin, cos, smooth, tint } from './form.js'
import { reach } from './reach.js'

// The barber and sitter occupy the centre chair at Vincent. Both hands
// work in the waist frame so breathing and elbow motion leave the blade
// just outside the sitter's temple. The comb takes a stroke between cuts.
export function groom(actor,side,time) {
  const phase=time*2.09
  const lift=.5-.5*cos(phase)
  const over=smooth((lift-.126)/.281)
  const snip=.5-.5*cos(3*phase)
  if(side<0){
    const cut=smooth((.72-lift)/.26)
    actor.bones[actor.rig.shear].rotation.y=-.048-.306*snip*cut
    reach(actor,side,[
      -.155+.029*sin(phase)-.044*over,
      1.514+.014*sin(phase)+.036*over+.003*snip,
      .496-.046*over-.007*snip
    ],[-.83,-1,-.1],[-2.146-.121*over,.029+.041*over,-.033])
  }else{
    reach(actor,side,[
      .134+.018*cos(phase+.47),
      1.439+.082*lift,
      .453+.012*sin(phase+.28)-.022*lift
    ],[.83,-1,-.1],[-2.096-.13*lift,-.047,.028])
  }
}

const shell=0x583022,amber=0xbd6737,nickel=0xb8bcca,gold=0xd7a464
function comb(f,x) {
  // Fine and coarse halves cut into the same strip of tortoiseshell.
  const start=x-.194,end=x+.022
  const back=u=>.744+.0027*sin(u*3.53)
  const points=[]
  for(let j=0;j<=16;j++) {
    const t=j/16
    points.push([start+t*(end-start),back(t),.002,j===0||j===16?.003:.0063,.0028])
  }
  f.sweep(points,.005,(a,j)=>tint(shell,amber,.53+.31*sin(2.63*j)+.129*cos(a)),7)
  for(let j=0;j<42;j++){
    const t=j<21?j*.027:.567+(j-21)*.017
    const u=start+t*(end-start)
    const y=back(t),r=j<21?.00168:.00114
    const c=tint(shell,0xe19043,.41+.284*sin(j*3.73))
    f.sweep([[u,y,.002,r],[u-.0011,.721,.003,r*.82],[u-.0023,.71+.0041*cos(7*t),.004,.00055]],r,c,5)
  }
}

function shears(f,rig,x) {
  const y=.737
  for(const s of [-1,1]) {
    f.at(s<0?rig.arms[-1].hand:rig.shear)
    const h=y+.00117*s
    const ring=[]
    for(let i=0;i<=18;i++){
      const a=TAU*i/18
      ring.push([x+.016+.0135*cos(a),h,s*.0205+.012*sin(a)])
    }
    f.sweep(ring,.00276,(a,j)=>tint(0x69422c,gold,.48+.28*cos(a)+.14*sin(j)),7,false,[0,1,0])
    f.sweep([[x+.026,h,s*.019,.0037],[x+.047,h,s*.012,.0032],
      [x+.064,h,s*.005,.0025],[x+.079,h,0,.004]],.003,nickel,7)
    // A narrow polished bevel on the steel catches the mirror lamps.
    f.sweep([[x+.077,h,0,.00112,.0057],[x+.097,h,-s*.002,.0011,.0048],
      [x+.161,h,-s*.001,.0009,.00165],[x+.173,h,0,.00062,.00074]],
      .002,a=>tint(0x696676,0xf1e4c4,.46+.43*cos(a)),6,true,[0,1,0])
  }
  f.at(rig.arms[-1].hand)
  f.oval(x+.079,y,0,.0056,.0035,.0056,gold,12,6)
}

export function workingHand(f,rig,x,s){
  const arm=rig.arms[s]
  const flesh=t=>tint(0x784537,0xcf9372,t)
  f.at(arm.hand)
  f.loft([[.754,.017,.031,.003,x],[.767,.023,.041,.002,x],[.793,.024,.044,.001,x],
    [.821,.026,.035,0,x],[.843,.028,.03,0,x],[.861,.03,.031,0,x]],a=>flesh(.49+.12*cos(a)),16)
  for(let i=0;i<4;i++){
    const z=-.027+i*.0185
    const y=.737+(i===0?.008:i===1?-.005:0)
    const r=i===0?.0081:.0097
    f.sweep([[x,.773,z,r*1.17],[x+s*.008,.756,z,r],[x+s*.003,y,z,r*.93],
      [x-s*.013,y-.005,z+.001,r*.86],[x-s*.021,y+.005,z+.002,r*.66]],
      r,(a,j)=>flesh(.43+.05*j+.065*cos(a)),8)
  }
  f.sweep([[x-s*.009,.811,.021,.017],[x-s*.022,.79,.037,.015],
    [x-s*.031,.764,.033,.012],[x-s*.024,.744,.023,.011],[x-s*.016,.74,.016,.008]],
    .011,(a,j)=>flesh(.38+.069*j+.08*cos(a)),9)
  if(s<0)shears(f,rig,x)
  else comb(f,x)
}
