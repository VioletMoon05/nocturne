import { TAU, sin, cos, tint } from './draft.js'
import { enamel } from './opalGlass.js'

const brass=0x70432f, gold=0xc0874b, wick=0xffdfa1
const oxide=0x19343f, midnight=0x132138, tea=0x542638
const ribAngle=TAU/32

// The two skylights use the same amber and peacock glass as the rotunda.
// A gilded came runs through all fourteen ribs, drawing a long wing from
// the ridge at each gable to a pair of opposed points over the dance floor.
export function wingPrism(d,width,depth){
  const n=14, amber=0xde8752, jade=0x60b3ab
  const shoulder=j=>.315+.226*(1-Math.abs(j-7)/7)
  const cut=j=>.419+.412*(1-Math.abs(j-7)/7)
  for(const s of [-1,1]){
    const p=(j,u,h=0)=>[width*.5*s*u,1.051-.705*u+h,depth*(j/n-.5)]
    for(let i=0;i<n;i++){
      const j=i+1,k=Math.min(i,n-j)
      const hot=tint(k%2?amber:0xffca82,.66+.047*k)
      const edge=tint(k%2?0x572737:0x764035,.7+.041*k)
      const cold=tint(jade,.146+.088*k)
      const a=p(i,0),b=p(j,0),c=p(i,shoulder(i)),e=p(j,shoulder(j))
      const f=p(i,cut(i)),g=p(j,cut(j)),l=p(i,.903),r=p(j,.903)
      const v=p(i+.5,.09+.045*k,.032)
      enamel(d,[a,b,v],[brass,tea,hot])
      enamel(d,[b,e,v],[midnight,edge,hot])
      enamel(d,[e,c,v],[brass,tea,hot])
      enamel(d,[c,a,v],[edge,tea,hot])
      enamel(d,[c,e,g,f],[oxide,midnight,cold,k%2?oxide:cold])
      enamel(d,[f,g,r,l],[edge,brass,hot,tea])
      enamel(d,[l,r,p(j,1),p(i,1)],[midnight,oxide,brass,midnight])
      d.rod(c,e,.022,brass,'metal',5)
      d.rod(f,g,.018,gold,'metal',5)
    }
    d.rod(p(0,.904,.012),p(n,.904,.012),.03,gold,'metal',5)
    // The end lights are solid triangular fans, with each spoke pinned
    // to the ridge beam and a shallow copper skirt over the flashing.
    for(let i=0;i<8;i++){
      const u=i/4-1, v=(i+1)/4-1
      const q=k=>[width*.5*k,.346,s*depth*.5]
      const peak=[0,1.051,s*depth*.5]
      enamel(d,[q(u),peak,q(v)],[i%2?oxide:tea,i%2?amber:jade,brass])
      if(i)d.rod(peak,q(u),.018,brass,'metal',4)
    }
    d.block(0,.334,s*depth*.5,width+.047,.076,.113,brass,'metal',.029)
    d.at(0,1.128,s*(depth*.5-.036),0,()=>{
      d.column(0,0,0,.115,.086,brass,'metal',.096,8)
      d.column(0,.084,0,.087,.248,gold,'metal',.016,8)
    })
  }
}

// A sloped leaded skylight above every pair of lantern windows. Each pane
// follows the actual cut of its roof course, from the eave to the finial.
export function lanternLight(d,tiers){
  for(let j=0;j<16;j++)d.at(0,0,0,j*TAU/16,()=>{
    const odd=j%2,kelvin=.697+.171*cos(j*.786+.622)+.094*cos(j*3.079)
    const flame=tint(odd?0xeb8c47:0x5cb8ba,kelvin)
    const dark=odd?tea:oxide,light=tint(odd?0xffb568:0x98dbc7,kelvin)
    const opal=odd?0x662d35:0x12576a
    const sill=tiers.map(([y,r],i)=>{
      const w=sin(ribAngle)*r,z=cos(ribAngle)*r
      const a=[0,.053,.041,.019,.011][i]
      const e=[.823,.786,.608,.334,.083][i]
      return [[-e*w,y+a,z+.036],[e*w,y+a,z+.036],[0,y+a+.081,z+.077]]
    })
    for(const [a,b,p] of [sill[0],sill[sill.length-1]]){
      d.rod(a,p,.048,brass,'metal',5)
      d.rod(b,p,.048,brass,'metal',5)
      d.rod(p,[0,p[1]-.133,p[2]-.132],.044,brass,'metal',4)
    }
    for(let k=1;k<sill.length;k++){
      const [a,b,p]=sill[k-1],[c,e,q]=sill[k]
      const edge=k===1?dark:midnight
      const hot=k===1?light:k===3?flame:opal
      const last=k===1?flame:k===2?light:k===3?opal:dark
      enamel(d,[a,p,c],[dark,hot,edge])
      enamel(d,[p,q,c],[hot,last,edge])
      enamel(d,[b,e,q],[edge,dark,last])
      enamel(d,[p,b,q],[opal,edge,last])
      d.rod(a,c,.03,brass,'metal',4,.023)
      d.rod(b,e,.03,brass,'metal',4,.023)
      d.rod(p,q,.023,odd?brass:gold,'metal',4,.017)
      if(k<4){
        d.rod(c,q,.028,brass,'metal',4)
        d.rod(e,q,.028,brass,'metal',4)
      }
    }
    // Curved gilt arch on top of each pane catches the last light. Small
    // keystones cover the junction between the gutter and the long ribs.
    const z=4.729
    for(const s of [-1,1]){
      const a=[.658*s,1.179,z],b=[s*.133,1.179,z]
      const v=[.179*s,1.685,z+.056],p=[s*.614,2.352,z]
      d.rod(a,v,.037,brass,'metal',5)
      d.rod(p,v,.024,brass,'metal',5)
      enamel(d,[b,a,v],[midnight,dark,odd?brass:gold])
      enamel(d,[p,v,[s*.648,1.979,z]],[dark,wick,opal])
      d.rod([s*.744,1.153,z-.025],[s*.744,2.452,z-.025],.041,brass,'metal',5)
      d.rod([s*.725,1.182,z+.011],[s*.725,2.46,z+.011],.011,gold,'metal',4)
      for(let i=0;i<7;i++){
        const q=(t,r)=>[s*(.112+r*sin(t*TAU/28)),1.981+r*cos(t*TAU/28)*.692,4.808]
        const a=q(i,.592),b=q(i+1,.592),c=q(i+1,.497),e=q(i,.497)
        enamel(d,[a,b,c,e],[i%2?brass:dark,midnight,i%2?brass:light,dark])
        enamel(d,[a,b,q(i+1,.62),q(i,.62)],[brass,gold,brass,midnight])
      }
      d.rod([s*.706,1.981,z-.024],[s*.706,1.981,4.812],.027,brass,'metal',4)
      d.rod([s*.113,2.392,z-.023],[s*.113,2.392,4.814],.024,brass,'metal',4)
    }
    const base=2.528
    d.block(0,base,4.929,1.914,.032,.043,brass,'metal')
    for(let i=-4;i<=4;i++){
      const x=i*.184
      const a=[x-.062,base+.051,4.894],b=[x+.061,base+.051,4.894]
      const tip=[x,base+.124,4.933],m=[x,base+.073,4.998]
      enamel(d,[a,tip,m],[midnight,brass,i%2?gold:brass])
      enamel(d,[m,tip,b],[brass,brass,midnight])
    }
    const y=1.694
    d.rod([0,y,4.624],[0,y,z+.037],.097,brass,'metal',8)
    d.rod([-.181,y,z+.047],[.181,y,z+.047],.022,brass,'metal',4)
    enamel(d,[[0,y+.293,z+.038],[.119,y,z+.042],[0,y-.261,z+.038],[-.119,y,z+.042]],
      [flame,light,tint(wick,1.67),flame])
  })
}
