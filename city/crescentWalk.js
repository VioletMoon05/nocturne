import { TAU, HALF, sin, cos, tint } from './draft.js'

const charcoal=0x0a111e, patina=0x17313b, bronze=0x694338, edge=0xc9874c
const wine=0x571923, gold=0xa36b3e

// A solid cast bezel pinches the ironwork between its two shoulders.
// One web through the middle replaces the floating faces of the old badges.
function lozenge(d,x,y,z,w,h,depth,enamel,inset) {
  const rim=(size,dz)=>[[x,y-size*h,z+dz],[x+size*w,y,z+dz],
    [x,y+size*h,z+dz],[x-size*w,y,z+dz]]
  for(const side of [-1,1]){
    let a=rim(1,0)
    for(const [size,recess,color] of [[1,-.005,bronze],[.93,.002,gold],
      [.83,.004,edge],[.75,.003,gold],[.69,-.002,bronze],[.6,.002,enamel]]){
      const b=rim(size,side*(depth+recess))
      for(let j=0;j<4;j++){
        const k=(j+1)%4
        const face=[a[j],a[k],b[k],b[j]]
        d.face(side>0?face:face.reverse(),color,'metal')
      }
      a=b
    }
    const point=[x,y,z+side*(depth+.017)]
    for(let j=0;j<4;j++){
      const facet=[a[j],a[(j+1)%4],point]
      d.face(side>0?facet:facet.reverse(),tint(enamel,[1.,1.69,1.34,.82][j]),'metal')
    }
  }
  if(inset)d.rod([x,y,z-depth-.02],[x,y,z+depth+.02],.016,edge,'metal',8,.016,true)
}

// The eastern span keeps its original scrollwork. Repeat the points of
// the observatory dial in the space above the scrolls, on the walk side.
export function meridianGrille(d,z,s) {
  const pitch=22.994/10
  const face=z-s*.036
  for(let i=0;i<10;i++){
    const x=24+(i-4.5)*pitch
    for(const k of [-1,1]){
      const u=x+k*pitch/2
      if(k>0||i===0) {
        d.rod([u,.217,z-s*.062],[u,.855,z-s*.062],.011,bronze,'metal',5)
        for(const h of [.283,.781]) d.block(u,h,z,.134,.022,.137,gold,'metal')
      }
      for(let j=0;j<3;j++) {
        const v=x+k*(.21+.178*j)
        d.rod([x,.445+.069*j,face],[v,.916,face],.013,j===1?gold:bronze,'metal',7,.009)
      }
    }
    lozenge(d,x,.592,z,.089,.194,.057,patina,true)
  }
}

// Eleven mirrored bays on either side of the crown joint. Align each fourth
// upright with a lantern, leaving the clear walking width unchanged.
export function crescentRail(d,x) {
  const pitch=4.317/4
  const beam=(y,w,h,c)=>d.block(x,y,0,w,h,23.97,c,'metal')
  beam(.012,.159,.086,patina)
  beam(.098,.143,.015,bronze)
  beam(.184,.058,.037,charcoal)
  beam(.864,.063,.021,bronze)
  beam(.902,.123,.086,charcoal)
  d.block(x,.916,0,.136,.012,23.934,edge,'metal')
  beam(.989,.135,.022,bronze)
  // Rounded mahogany cap, rubbed to a lighter tone along its shoulders.
  d.rod([x,1.005,-11.974],[x,1.005,11.974],.064,0x58282a,'metal',24,.064,true)
  for(const s of [-1,1]){
    d.rod([x+s*.061,1.019,-11.985],[x+s*.061,1.019,11.985],.008,gold,'metal',10)
  }
  for(let j=-11;j<=11;j++){
    const z=j*pitch
    if(j%4){
      d.block(x,.11,z,.086,.795,.064,patina,'metal')
      for(const h of [.148,.825])d.block(x,h,z,.097,.056,.092,bronze,'metal')
    }
    if(j===11)continue
    const center=z+pitch/2
    // Open fan in each bay. The dark tracery reads against the sky and a
    // narrow chased brass line sits proud of the channel on the inside.
    const face=x-Math.sign(x)*.025
    const bar=(a,y,b,h,r,c)=>d.rod([x,y,center+a],[x,h,center+b],r,c,'metal',7)
    for(const s of [-1,1]){
      for(const l of [.142,.349])bar(s*l,.108,s*l,.91,.017,charcoal)
      bar(0,.22,s*.508,.752,.023,patina)
      bar(0,.396,s*.349,.857,.021,bronze)
      bar(0,.544,s*.142,.836,.019,bronze)
      bar(0,.295,s*.476,.902,.015,charcoal)
      d.rod([face,.22,center],[face,.752,center+s*.508],.006,gold,'metal',4)
      d.column(x,.698,center+s*.349,.026,.059,bronze,'metal',.026,8,0,false)
      for(const h of [.692,.754])d.column(x,h,center+s*.349,.029,.009,gold,'metal',.029,8)
    }
    d.block(x,.109,center,.044,.796,.041,charcoal,'metal')
    d.at(x,.41,center,HALF,()=>lozenge(d,0,0,0,.09,.151,.031,wine,false))
  }
}

export function opalStandard(d,x,z) {
  d.at(x,0,z,0,()=>{
    d.block(0,.012,0,.242,1.071,.248,patina,'marble',.035)
    for (const [y,w,h,col] of [[.015,.31,.101,charcoal],[.116,.286,.02,gold],
      [.136,.266,.058,bronze],[.846,.262,.035,bronze],[.888,.278,.027,gold],
      [.979,.273,.044,charcoal],[1.023,.293,.017,edge],[1.04,.303,.044,patina]])
      d.block(0,y,0,w,h,w,col,'metal',.038)
    for(let f=0;f<4;f++)d.at(0,0,0,f*HALF,()=>{
      d.panel(0,.206,.126,.144,.618,charcoal,'metal')
      for(const k of [-1,0,1]) {
        const y=.287-.05*Math.abs(k)
        d.block(k*.047,y,.132,.018,.761-y-.062*Math.abs(k),.014,k?bronze:gold,'metal')
      }
      d.face([[0,.654,.144],[.054,.721,.144],[0,.8,.144],[-.054,.721,.144]],edge,'metal')
      d.face([[0,.678,.149],[.031,.721,.149],[0,.773,.149],[-.031,.721,.149]],wine,'metal')
    })
    for(const [y,r,h,c] of [[1.138,.145,.016,edge],[1.161,.125,.042,charcoal],
      [1.205,.119,.011,gold],[1.448,.102,.014,bronze],[1.49,.099,.01,gold],
      [1.53,.121,.024,charcoal],[1.554,.111,.01,edge]])
      d.column(0,y,0,r,h,c,'metal',r,8)
    for(let k=0;k<8;k++){
      const a=(k+.5)*TAU/8
      const point=(r,y)=>[r*cos(a),y,r*sin(a)]
      d.rod(point(.112,1.19),point(.101,1.278),.012,bronze,'metal',4,.002)
      d.rod(point(.1,1.559),point(.017,1.645),.007,gold,'metal',4)
    }
    d.ball(0,1.651,0,.024,.038,.024,edge,'metal',6)
  })
}
