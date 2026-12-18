import { TAU, HALF, sin, cos, tint } from './draft.js'
import { hawser, span } from './quayCordage.js'

const coal=0x181c25,oil=0x214048,green=0x36645d,rose=0x845343,copper=0xaa6940,gilt=0xd4985d,polish=0xffcf82
const sides=[-1,1]

// Turned profile with a dark rabbet on each side of the bright lip.
function casting(d,rows,n=12){
  for(let i=1;i<rows.length;i++){
    const [y,r]=rows[i-1],[h,a,c]=rows[i]
    d.column(0,y,0,r,h-y,c,c===coal?'iron':c===oil||c===green?'enamel':'brass',a,n,Math.PI/n,false)
  }
}

function petal(d,r,y,h,w,depth){
  const p=[0,y,r],q=[0,y+h*.49,r+depth],m=[0,y+h,r*.88]
  for(const s of sides){
    const x=[s*w,y+h*.372,r+.004]
    d.face([p,x,q],s<0?rose:gilt,'brass')
    d.face([q,x,m],s<0?copper:polish,'brass')
  }
}

// Folded finials echo the lamplighter's shell in the balustrade.
function scroll(d,s){
  const path=span(22,t=>{
    const a=4.263*t-2.131,r=.147-.093*t
    return [s*(.341+r*sin(a)),3.162+r*cos(a),0]
  })
  const [x,y]=path[0]
  const arc=span(12,t=>[s*.071+(x-s*.071)*t,2.691+(y-2.691)*t+.067*sin(t*Math.PI),.008*sin(t*Math.PI)])
  hawser(d,arc.concat(path.slice(1)),.021,copper,7,'brass')
  d.button(path.at(-1)[0],path.at(-1)[1],-.021,.04,gilt)
  d.rod([s*.067,3.053,0],[s*.279,3.238,0],.023,green,'enamel',6,.029)
  for(let j=0;j<4;j++){
    const u=j*.18,r=arc[3+j*2],a=[s*(.078+u*.23),3.044+u*.201,0]
    d.rod(r,a,.007,copper,'brass',5,.011)
  }
  d.rod([s*.088,3.348,0],[s*.299,3.305,0],.019,gilt,'brass',6,.011)
  for(const k of sides){
    const p=[s*.058,2.724,k*.052],q=[s*.125,3.003,k*.051]
    d.face([p,q,[s*.069,2.939,k*.083]],k>0?gilt:rose,'brass')
    d.face([q,[s*.082,3.046,k*.064],[s*.069,2.939,k*.083]],k>0?rose:copper,'brass')
  }
}

// Prismatic amber panels with overlapping tulip-shaped stays.
function shade(d){
  for(let j=0;j<8;j++){
    const a=(j-.5)*TAU/8,b=a+TAU/8
    const edge=(u,t,z=0)=>{
      const r=.177+t*.096+z
      return [r*((1-u)*sin(a)+u*sin(b)),3.496+.491*t,r*((1-u)*cos(a)+u*cos(b))]
    }
    d.face([edge(0,0),edge(1,0),edge(1,1),edge(0,1)],0xffffff,'globe',[[0,0],[1,0],[1,1],[0,1]])
    d.rod(edge(0,0,.008),edge(0,1,.011),.011,coal,'iron',6,.017)
    d.rod(edge(0,0,.018),edge(0,1,.025),.0041,copper,'brass',5,.0053)
    for(const s of sides){
      const u=.5+s*.49
      d.rod(edge(u,.992,.013),edge(.5,.812,.011),.0063,coal,'iron',5)
      d.rod(edge(u,.014,.011),edge(.5,.202,.013),.0045,copper,'brass',5)
      d.face([edge(u,.986,.017),edge(.5,1,.017),edge(.5,.908,.02)],s<0?rose:copper,'brass')
    }
    d.rod(edge(.5,.996,.011),edge(.5,.814,.013),.0055,oil,'enamel',5)
    d.rod(edge(.5,.876,.008),edge(.5,.876,.036),.022,green,'enamel',8,.012,true)
    d.rod(edge(.5,.042,.006),edge(.5,.042,.027),.011,rose,'brass',6,.009,true)
    const dome=(y,r)=>[r*sin(a),y,r*cos(a)]
    for(const [p,q,r] of [[dome(4.078,.325),dome(4.138,.183),.012],[dome(4.131,.182),dome(4.209,.131),.0085]])
      d.rod(p,q,r,gilt,'brass',6)
  }
}

export function shoreLamp(d){
  d.block(0,.128,0,.495,.159,.515,0x6a6064,'ashlar',.106)
  d.block(0,.276,0,.466,.025,.487,0x938079,'ashlar',.081)
  d.block(0,.293,0,.391,.056,.396,coal,'iron',.071)
  for(const s of sides)for(const t of sides){
    d.column(s*.142,.343,t*.143,.019,.022,copper,'brass',.018,6)
    d.column(s*.142,.364,t*.143,.011,.012,coal,'iron',.012,7)
  }
  casting(d,[[.337,.185],[.366,.185,coal],[.379,.183,gilt],[.407,.161,rose],
    [.451,.154,oil],[.47,.151,gilt],[.862,.125,oil],[.881,.142,copper],
    [.904,.143,coal],[.919,.139,gilt],[.956,.132,green],[.976,.105,rose],
    [.981,.107,polish],[1.066,.081,copper],[1.083,.089,coal],[1.112,.088,rose],
    [1.123,.084,gilt],[1.224,.071,oil],[2.58,.057,oil],[2.602,.067,gilt],
    [2.659,.083,rose],[2.684,.085,gilt],[2.737,.077,oil],[2.759,.069,copper],
    [3.021,.069,oil],[3.052,.08,rose],[3.071,.081,gilt],[3.101,.073,coal],
    [3.268,.092,oil],[3.305,.119,green],[3.315,.124,gilt],[3.341,.124,copper],
    [3.383,.159,coal],[3.394,.221,gilt],[3.407,.229,copper],[3.44,.206,green],
    [3.457,.202,polish],[3.467,.197,coal],[3.501,.176,copper]])
  for(let i=0;i<12;i++)d.at(0,0,0,i*TAU/12,()=>{
    d.rod([0,.409,.156],[0,.882,.124],.012,i%3===0?copper:green,'enamel',5,.007)
    d.rod([0,1.125,.073],[0,2.608,.055],.006,i%3===0?copper:green,'enamel',5,.004)
    if(i%3===0){
      petal(d,.157,.469,.409,.054,.041)
      petal(d,.074,1.135,.205,.018,.018)
      d.button(0,.604,.187,.017,green,'enamel')
    }
    d.rod([0,3.305,.113],[0,3.391,.181],.011,copper,'brass',6,.012)
    d.button(0,3.422,.209,.012,polish,'brass',6)
  })
  for(const s of sides)scroll(d,s)
  shade(d)
  casting(d,[[3.978,.27],[3.999,.297,copper],[4.014,.303,polish],[4.049,.311,oil],
    [4.058,.329,gilt],[4.08,.323,rose],[4.135,.173,green],[4.194,.132,oil],
    [4.205,.14,copper],[4.222,.13,gilt],[4.253,.087,coal],[4.268,.078,rose],
    [4.28,.077,polish],[4.313,.044,oil],[4.339,.029,gilt],[4.466,.006,copper]],16)
  for(let i=0;i<8;i++)d.at(0,0,0,i*TAU/8,()=>petal(d,.31,4.017,.039,.044,.014))
  d.disc(0,3.5,0,.184,.184,0xecd29e,'brass',12)
  d.disc(0,3.981,0,.281,.281,0xd99c61,'brass',16)
}