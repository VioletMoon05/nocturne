import { cos, sin, tint } from './draft.js'
import { posy } from './opalRoses.js'
import { menuCard } from './opalRegister.js'
import { settee } from './opalUpholstery.js'

const wine=0x762241, dim=0x341729, oak=0x482623, copper=0x996046, brass=0xc18747, ivory=0xdec69b
const side=[-1,1]

// Overlapping velvet flutes on the original hotel settee. The upholstery
// is curved at both ends, leaving the edge of the plinth in shadow.
function tufted(d) {
  const n=15,stride=.179
  for(let k=0;k<n;k++){
    const x=(k-7)*stride
    const p=(i,j)=>{
      const a=(i/5-.5)*Math.PI,b=(j/6-.5)*Math.PI
      return [x+.0895*sin(a),1.093+.251*sin(b),.189+.108*cos(a)*cos(b)-.039*sin(b)]
    }
    const col=(i,j)=>tint(wine,.41+.115*j+.36*cos((i-3)*.877)+.079*cos(1.348*k))
    for(let j=0;j<6;j++)for(let i=0;i<5;i++) {
      const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),e=p(i,j+1)
      d.face([a,b,c,e],col(i,j),'velvet')
    }
    d.ball(x,1.121,.298,.013,.015,.01,brass,'metal',6)
    d.rod([x-.088,.862,.366],[x-.088,.872,.992],.003,dim,'velvet',4)
  }
  d.rod([-1.41,1.331,.132],[1.41,1.331,.132],.02,copper,'metal',8)
  for(let j=-1;j<=1;j++){
    const x=j*.872
    d.block(x,.833,.622,.861,.074,.788,j?0x7e2244:wine,'velvet',.074)
    d.block(x,.842,1.014,.74,.009,.012,copper,'metal')
  }
  for(const s of side) {
    const u=s*1.462
    d.rod([u,.991,.056],[u,.991,1.047],.126,0x57162d,'velvet',12,.126,true)
    for(const [z,r,c] of [[1.042,.114,brass],[1.053,.094,dim],[1.06,.062,copper],[1.071,.031,brass]]){
      d.rod([u,.991,z],[u,.991,z+.013],r,c,'metal',10,r,true)
    }
    for(const y of [.13,.535,.681,.719]) d.block(u,y,1.101,.126,.022,.051,copper,'metal',.011)
    d.block(u,.153,1.108,.056,.524,.041,oak,'metal')
    d.block(u,.177,1.136,.011,.474,.019,brass,'metal')
  }
  d.block(0,.096,1.037,2.86,.037,.043,copper,'metal')
  d.block(0,.718,1.062,2.854,.029,.048,copper,'metal')
  for(let i=-18;i<=18;i++){
    const x=i*.071
    d.ball(x,.735,1.103,.01,.01,.006,brass,'metal',5)
    const h=.358-.159*cos(i*.34)
    d.block(x,.165,1.062,.048,h,.027,i%2?dim:oak,'metal')
  }
}

function stationery(d,s) {
  d.block(0,0,0,.169,.007,.237,wine,'velvet',.003)
  d.block(0,.007,0,.161,.004,.232,ivory,'stone')
  if(d.materials.opalLetter)menuCard(d,s)
  else{
    d.block(0,.011,-.065,.116,.002,.018,copper,'metal')
    for(let i=0;i<7;i++){
      const w=.067+.029*sin(i*2.11+s)
      d.block(-.054+w*.5,.011,-.034+.018*i,w,.002,.004,dim,'metal')
      d.block(.049,.011,-.034+.018*i,.022,.002,.004,wine,'metal')
    }
  }
  d.rod([.071,.016,-.106],[.044,.015,.054],.005,oak,'metal',7)
  d.rod([.044,.015,.054],[.042,.015,.071],.005,brass,'metal',7,.0007)
}

export function opalParlour(d,section=draw=>draw()) {
  for(const s of side)section(()=>{
    const x=8.729*s
    d.at(x,0,5.112,0,()=>d.materials.opalLetter?settee(d):tufted(d))
    d.at(x,0,7.719,0,()=>{
      // Drink rests, the handwritten cocktail list and a single posy
      // leave the vintage champagne glass on the east side of each table.
      for(const [h,r,c] of [[.717,.542,copper],[.729,.479,brass],[.731,.467,oak]])d.ring(0,h,0,r,.006,c,'metal',24)
      d.disc(.239,.732,.107,.086,.086,wine,'velvet',16)
      d.ring(.239,.733,.107,.079,.002,brass,'metal',16)
      posy(d,-.196,-.061,.89+s*.563,.732)
      d.at(.077,.732,-.197,.411*s,()=>stationery(d,s))
      for(const [y,w,h,c] of [[.012,.295,.028,copper],[.031,.271,.03,dim],[.072,.238,.036,copper],[.621,.131,.043,copper],[.648,.289,.026,brass]]){
        d.column(0,y,0,w,h,c,'metal',w+.009,12)
      }
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4
        d.rod([.236*sin(a),.093,.236*cos(a)],[.097*sin(a),.614,.097*cos(a)],.011,brass,'metal',5)
      }
    })
  })
}
