import { cos, sin, TAU } from './draft.js'
import { hawser, span } from './quayCordage.js'

const dark=0x181f29,blue=0x203d46,bronze=0x966248,brass=0xd29159,gold=0xffc47c
const ends=[-1,1]

// The North Star's own artist designed these three bearings. The longer
// rays face the cardinal directions, like the devices on her funnels.
function bearing(d,r){
  const t=(a,l,h)=>[r*sin(a)*l,r*cos(a)*l,h]
  d.rod([0,0,-.031],[0,0,.037],r,dark,'iron',24,r,true)
  d.rod([0,0,.036],[0,0,.067],r*.936,blue,'enamel',24,r*.886,true)
  for(const [l,h,s,c] of [[.977,.051,.045,brass],[.812,.072,.019,gold]]){
    hawser(d,span(24,a=>t(a*TAU,l,h)),r*s,c,5,'brass')
  }
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    const point=t(a,j%2?.527:.856,.083)
    for(const s of ends){
      const root=t(a+s*TAU/16,.271,.068)
      d.face([[0,0,.117],point,root],s<0?gold:bronze,'brass')
      d.ridge(root,point,.0042,s<0?brass:bronze)
    }
    d.button(...t(a+TAU/16,.883,.069),r*.038,gold)
  }
  d.button(0,0,.106,r*.118,0x814434)
  d.button(0,0,.114,r*.079,gold)
}

// The old arch and its dark stanchions are retained. The rail fits into
// the actual metal collars beneath the timber cap, clear of the legend.
export function starRail(d){
  for(const [h,k,r,c] of [[.342,.076,.091,dark],[.406,.021,.098,brass],[1.026,.022,.098,brass],
    [1.048,.073,.095,blue],[1.118,.036,.12,bronze]])d.block(0,h,0,7.368,k,r,c,c===dark||c===blue?'iron':'brass')
  for(let j=-4;j<=4;j++){
    const u=j*.839
    d.block(u,.408,0,.055,.648,.063,blue,'iron',.008)
    for(const y of [.423, .956]){
      d.block(u,y,0,.095,.069,.094,bronze,'brass',.012)
      d.block(u,y+.027,.003,.112,.018,.096,gold,'brass',.012)
    }
    d.button(u,1.081,.042,.021,gold)
    if(j%3===0)d.at(u,.729,.044,0,()=>bearing(d,j===0?.291:.167))
    else{
      d.ridge([u,.511,.041],[u,.938,.041],.006,brass)
      for(const s of ends){
        const p=[u,.566,.041],q=[u+s*.045,.732,.048],r=[u,.914,.041]
        d.face([p,q,r],s>0?bronze:brass,'brass')
      }
      d.button(u,.735,.041,.033,gold)
      d.button(u,.736,.056,.021,blue,'enamel')
    }
  }
  for(const s of ends){
    // Three aligned wakes change in elevation and depth. Each folds
    // back around a forged scroll before returning to the lower track.
    for(let j=0;j<4;j++){
      const u=j*.839
      const path=span(19,t=>[s*(u+t*.839),.724+.193*sin(t*Math.PI*1.724-.695),-.013])
      for(const [h,z,r,c] of [[.033,.038,.014,brass],[-.007,.017,.026,blue],[-.046,.035,.011,bronze]]){
        hawser(d,path.map(([x,y,k])=>[x,y+h,z+k]),r,c,5,c===blue?'iron':'brass')
      }
      for(let i=1;i<5;i++){
        const p=path[3+i*2]
        const q=[s*(u+.362+i*.084),1.036,.004]
        d.rod(p,q,.011,i%2?bronze:brass,'brass',5,.016)
      }
      const hub=[s*(u+.421),.448,.024]
      for(const i of [4,7,10,13,16])d.rod(hub,path[i],.014,i===10?gold:bronze,'brass',6,.008)
      d.block(hub[0],.411,0,.123,.052,.102,blue,'enamel',.012)
      d.button(hub[0],.448,.048,.029,brass)
      d.button(hub[0],.447,.06,.014,blue,'enamel')
      hawser(d,span(12,t=>{
        const a=t*5.057-.61,r=.133-.074*t
        return [s*(u+.214+r*sin(a)),.62+r*cos(a),.015]
      }),.013,gold,5,'brass')
      d.rod([s*(u+.01),.626,0],[s*(u+.125),.678,.015],.018,blue,'enamel',5,.012)
    }
    d.rod([s*3.34,.497,0],[s*3.658,.969,0],.031,bronze,'brass',6)
    d.rod([s*3.645,.443,0],[s*3.358,.959,0],.023,brass,'brass',6)
  }
}