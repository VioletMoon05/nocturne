import { cos, sin, tint } from './draft.js'
import { plate } from './shopGlass.js'
import { knob, enamelDisc } from './shopRadio.js'

const night=0x160f1d,brass=0xb77949,cream=0xffdc98,wood=0x643329
const pair=[-1,1]

// Spring a bentwood arch from the base of the cabinet. The grille is
// real fretwork above woven silk so the recess survives a side view.
function cathedral(d) {
  const n=16,h=.536
  const outline=(i,r,z,b)=>i<0?[-r,b,z]:i>n?[r,b,z]:
    [-r*cos(Math.PI*i/n),h+r*sin(Math.PI*i/n),z]
  function field(key,r,z,b,c) {
    const [[lo,low],[hi],[,high]]=plate(key)
    const points=[],uv=[]
    for(let i=-1;i<=n+1;i++){
      const p=outline(i,r,z,b)
      points.push(p)
      uv.push([lo+(hi-lo)*(.5+p[0]/(2*r)),low+(high-low)*(p[1]-b)/(h+r-b)])
    }
    d.face(points,c,'stock',uv)
  }
  function band(a,b,z,w,c) {
    for(let i=-1;i<=n;i++){
      const p=(i,r,z)=>outline(i,r,z,.034)
      d.face([p(i,a,z),p(i+1,a,z),p(i+1,b,w),p(i,b,w)],tint(c,.737+.32*sin(i*.183)),'metal')
    }
  }
  band(.345,.345,-.157,.109,wood)
  band(.345,.314,.109,.14,brass)
  band(.314,.303,.14,.143,cream)
  field('walnut',.304,.139,.043,tint(0xd89672,1.45))
  field('cloth',.266,.142,.291,tint(0xffce98,1.244))
  band(.282,.274,.145,.156,night)
  for(let j=-4;j<=4;j++){
    const x=.0543*j,top=h+Math.sqrt(.27*.27-x*x)
    d.block(x,.277,.162,.021,top-.29,.025,night,'metal')
    d.panel(x-.008,.281,.177,.004,top-.29,brass)
    if(j%2===0)continue
    for(const s of pair)d.face([[x,.401,.182],[x+s*.061,.583,.182],[x+s*.061,.639,.182],[x,.478,.182]],night)
  }
  d.block(0,.255,.156,.534,.039,.052,wood,'metal',.012)
  d.panel(0,.264,.184,.514,.007,cream)
  d.print('dial',0,.116,.146,.314,.101,tint(0xfff4da,2.426))
  for(const s of pair)knob(d,s*.218,.163,.148,.043)
}

// The broad table set has a slotted brass grille, long amber tuning
// scale, separate volume and tone wheels and five piano-key presets.
function tabletop(d) {
  d.block(0,.043,0,.732,.574,.316,wood,'metal',.054)
  d.print('walnut',0,.053,.16,.624,.536,tint(0xe2a079,1.154))
  d.block(0,.597,0,.695,.047,.311,night,'metal',.032)
  d.panel(0,.607,.163,.631,.012,cream)
  const x=.115,y=.373
  d.rod([x,y,.158],[x,y,.169],.187,brass,'metal',24,.185,true)
  enamelDisc(d,'cloth',x,y,.17,.174,tint(0xffd69a,1.317),24)
  for(let i=-3;i<=3;i++){
    const t=i*.043,w=2*Math.sqrt(.181*.181-t*t)
    d.block(x,y+t-.009,.182,w,.025,.022,night,'metal')
    d.panel(x,y+t+.006,.195,w,.006,brass)
  }
  for(let j=0;j<5;j++)d.block(x+(j-2)*.061,.089,.169,.046,.052,.048,j===2?cream:brass,'metal')
  for(let j=0;j<3;j++)d.panel(-.204,.381+.034*j,.163,.167-.021*j,.011,cream)
  for(let j=0;j<2;j++)knob(d,-.205,.141+.139*j,.162,.043)
  d.print('dial',-.191,.477,.166,.214,.076,tint(0xffffff,2.899))
  for(const s of pair)for(let j=0;j<3;j++){
    const a=s*(.31+j*.016)
    d.panel(a,.107,.163-j*.015,.009,.468,brass)
  }
}

export function wireless(d,tall) {
  d.block(0,0,0,.778,.056,.37,night,'metal',.038)
  d.panel(0,.024,.186,.702,.013,brass)
  if(tall)cathedral(d)
  else tabletop(d)
}

export function valve(d,x,h,extra) {
  const r=.088
  const top=h+.328+extra
  d.column(x,h,.019,r,.068,night,'metal',.086,10)
  d.column(x,h+.057,.019,.091,.019,brass,'metal',.091,10)
  // A shouldered, silvered glass envelope. Two different highlights
  // follow the changing radius from the socket to the crown.
  const profile=[[h+.076,.061],[h+.122,.079],[top-.05,.083],[top,.063],[top+.048,.052],[top+.063,.027]]
  for(let j=0;j<profile.length-1;j++){
    const p=(i,j)=>{
      const [y,r]=profile[j],a=-1.96+.392*i
      return [x+r*sin(a),y,.019+r*cos(a)]
    }
    const color=j>=3?0xa3b9bb:j===2?0x855041:0x4c251f
    for(let i=0;i<10;i++){
      const bright=i===1?2.375:i===7?1.47:i===2||i===8?.37:.764
      d.face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],tint(color,bright),'metal')
    }
  }
  d.column(x,top+.062,.019,.027,.013,night,'metal',.019,7)
  const base=h+.112,z=.108
  d.panel(x,base,.105,.078,top-base-.036,night)
  for(const s of pair){
    d.panel(x+s*.026,base+.007,z,.009,top-base-.053,tint(0xff6734,3.36))
    d.panel(x+s*.014,base+.013,z,.007,top-base-.056,tint(0xffbe66,4.237))
  }
  for(const v of [base+.028,top-.074])d.panel(x,v,z+.002,.081,.006,brass)
  d.panel(x,h+.002,z+.002,.085,.043,wood)
  d.panel(x,h+.031,z+.004,.056,.006,cream)
}
