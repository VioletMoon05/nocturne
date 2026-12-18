import { HALF, cos, sin } from './draft.js'

const bronze=0x965038,green=0x285452,edge=0xd49a55,coal=0x131926
const blue=0x253958,bronzeDark=0x592f30,signs=[-1,1]

// A split knee brace runs from the transverse girder to the head of
// each column. Its outer foot stays in the deeper gallery section.
export function brace(d,x,side,colour){
  const tip=x-side*1.147
  d.block(tip,4.707,0,.284,.137,.326,colour,'metal',.054)
  d.block(tip,4.753,0,.336,.044,.392,edge,'metal',.041)
  const p=(j,w,t=0)=>{
    const a=j*HALF/6
    return [tip+side*1.147*(1-cos(a)),4.754-.565*sin(a)+t,w]
  }
  for(let j=0;j<6;j++) {
    const a=p(j,-.117),b=p(j,.117),c=p(j+1,.117),v=p(j+1,-.117)
    d.face(side===1?[a,v,c,b]:[b,c,v,a],bronze,'metal')
    for(const s of signs){
      const w=s*.117
      const face=[p(j,w),p(j+1,w),p(j+1,w,.086),p(j,w,.086)]
      d.face(s*side===1?face:face.reverse(),colour,'metal')
      d.rod(p(j,w,.023),p(j+1,w,.023),.022,edge,'metal',4)
    }
    if(j>2){
      const [u,h]=p(j,0)
      d.rod([u,h+.062,0],[u,4.796,0],.042,green,'metal',5)
    }
  }
}

// The square coffers beside the road are trimmed along the gallery
// face. Between shafts a narrow fan of opal panes hides the return.
export function transom(d,step,x,index){
  const cool=index<2,coat=cool?blue:bronzeDark
  d.at(x,0,0,-HALF,()=>{
    const h=step*.5-.224
    const p=(a,k,v)=>[h*sin(a)*k,4.471+.562*cos(a)*k,v]
    for(let j=0;j<10;j++){
      const a=(j-5)*HALF/5,b=a+HALF/5
      const colour=cool?(j%2?0x637d9b:0x4f5777):(j%2?0xbe6d44:0x643839)
      d.face([[0,4.471,.051],p(b,1,.051),p(a,1,.051)],colour,'lamp')
      d.rod(p(a,1,.106),p(b,1,.106),.038,coat,'metal',4)
      d.rod([0,4.471,.086],p(a,1,.086),.015,coal,'metal',4)
    }
    d.block(0,4.387,.057,step,.116,.312,coat,'metal')
    d.block(0,4.365,.048,step,.038,.328,edge,'metal')
    d.block(0,5.113,.037,step,.291,.402,coal,'metal')
    for(const s of signs){
      d.rod([s*h,4.476,.051],[s*h*.71,5.126,.051],.074,coat,'metal',4)
      d.rod([s*h,4.476,.102],[s*h*.71,5.126,.102],.023,edge,'metal',4)
    }
  })
}

// A larger folded glass bowl takes the middle two bays. The ridge is
// a little lower than the bars at the two mouths of the crossing.
export function bowl(d,light,index){
  const rate=index===3?.931:1
  const p=(i,r,y)=>[r*cos(i*HALF/4)*1.124*rate,y,r*sin(i*HALF/4)*.817*rate]
  for(let i=0;i<16;i++){
    const band=(r,y,u,t,c,k='metal')=>d.face([p(i,r,y),p(i,u,t),p(i+1,u,t),p(i+1,r,y)],c,k)
    band(1.061,5.164,1.124,5.327,blue)
    band(1.031,5.047,1.106,5.174,bronze)
    band(.962,5.024,1.051,5.059,edge)
    band(.723,4.815,.994,5.043,i%2?light:0xe1a465,'lamp')
    band(.672,4.788,.758,4.84,bronze)
    band(.183,4.717,.703,4.802,light,'lamp')
    if(!(i%2)){
      d.rod(p(i,.703,4.779),p(i,1.027,5.06),.025,coal,'metal',4)
      d.rod(p(i,.151,4.681),p(i,.736,4.786),.017,bronze,'metal',4)
    }
  }
  d.column(0,4.667,0,.137,.076,edge,'metal',.238,10)
}
