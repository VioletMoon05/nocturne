import {HALF,tint} from './draft.js'
import {iron,rim,brass} from './larkBrass.js'
import {trim} from './larkCraft.js'

// The night express on the parallel track has no platform here. These are
// the table bays seen from The Lark, not another piece of yellow glazing.
const velvet=0x681d2b,walnut=0x573022,cream=0xf2ce87
const drops=[.123,.192,.808,.269,.074,.152,.681,.133,.358]
function blind(d,x,y,w,h,col) {
  // Roll up inside the transom rather than scaling the pattern.
  const low=.008,high=low+.479*Math.min(h/.82,1)
  d.panel(x,y-h,1.156,w,h,col,'larkPaper',
    [[.009,low],[.49,low],[.49,high],[.009,high]])
  d.block(x,y-h-.019,1.147,w,.022,.025,brass,'metal')
  if(h>.26){
    d.panel(x,y-h-.078,1.17,.006,.059,rim,'metal')
    d.panel(x,y-h-.086,1.171,.032,.018,rim,'metal')
  }
}

function table(d,x,id) {
  const light=id%3!==2
  const h=drops[id%drops.length]
  const curtain=id%4?velvet:0x174349
  const tintShade=light?0xe5b57b:0x88759c
  d.panel(x,1.913,1.174,1.374,.194,light?0xf7b354:0x88687a,'shade')
  blind(d,x,1.878,1.37,h,tintShade)
  for(const s of [-1,1]){
    // Two pleats per curtain, held back at the height of the lamp shades.
    const point=(a,k)=>[x+s*(.669-.041*a+(k===1?.018*a:0)),[1.003,1.318,1.878][k],a%2?1.189:1.133]
    for(let i=0;i<4;i++)for(let k=0;k<2;k++){
      const p=[point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1)]
      d.face(s>0?p.reverse():p,tint(curtain,i%2?.82:1.82))
    }
    d.block(x+s*.622,1.317,1.18,.123,.031,.018,rim,'metal')
    const u=x+.549*s
    d.block(u,.229,.753,.169,1.042,.794,velvet,'hide',.052)
    d.block(u,1.218,.754,.177,.054,.768,walnut,'walnut',.058)
    d.block(u,1.259,.756,.113,.019,.697,brass,'metal')
  }
  d.block(x,.836,.727,.715,.071,.795,walnut,'walnut')
  d.block(x,.906,.728,.667,.016,.759,cream)
  // Flared reading lamp with a dark finial and brass binding. The polyline
  // is visible from both the cars and the ends of the elevated platform.
  d.column(x,.923,.859,.087,.047,brass,'metal',.042,9)
  d.column(x,.969,.859,.017,.342,rim,'metal',.012,7)
  d.column(x,1.296,.859,.152,.155,light?0xffda8e:0xa15a48,light?'lamp':'shade',.078,10)
  d.column(x,1.285,.859,.155,.018,rim,'metal',.156,10)
  d.column(x,1.448,.859,.079,.013,rim,'metal',.079,10)
  d.column(x,1.458,.859,.029,.027,brass,'metal',.011,6)
}

export function supper(d,index){
  d.block(0,.009,0,.093,2.43,4.578,walnut,'walnut')
  for(const s of [-1,1])d.at(0,0,0,s*HALF,()=>{
    for(let i=-1;i<=1;i++){
      const a=i*1.489
      trim(d,[[a-.704,.833,.049],[a+.704,.833,.049],[a+.704,2.341,.049],[a-.704,2.341,.049]],4,true,[1.76,1.23,1.04])
      table(d,a,3*index+i+1+(s<0?4:0))
    }
    for(const x of [-2.236,-.746,.746,2.236]) {
      d.block(x,.852,.605,.066,1.451,1.147,walnut,'walnut')
      d.panel(x,.947,1.182,.026,1.239,rim,'metal')
    }
    for(const j of [-1,1]) {
      const x=3.17*j
      blind(d,x,2.083,1.358,.281+((index+j+1)%3)*.16,0xe2ba8b)
      d.block(x,2.219,.539,.774,.104,.096,0xffbe79,'lamp')
      d.panel(x,.514,1.313,.784,.022,rim,'metal')
      d.panel(x,.477,1.313,.683,.009,iron)
    }
  })
}
