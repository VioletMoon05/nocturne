import { sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { antique, copper, gilt, ivory, jet, claret, sides, arc, cabochon,
  cut, piping, stamp, fold, star, fin } from './westBlockMetal.js'
import { swan } from './westBlockSwan.js'

const shell=[0x7c1929,0xe54a29,0xee9a54,0xa92328],silk=[0x651c36,0xd53745,0xff8350,0x952336]
const rose=[0x47243d,0xa53149,0xe44d37,0x662038],lapis=0x243752

// Nineteen pinched blades share a pivot. The satin faces, raised reed,
// scalloped edges and pearl end-pieces all change as the view skims them.
function fan(d){
  const delta=1.397/9.5,n=19
  for(let i=0;i<n;i++){
    const k=i-9,a=k*delta,s=Math.abs(k),weight=1-s/10
    const size=1-.013*s+(s%2?-.014:.016)
    const front=.834-.19*s/9
    const at=(r,u,z)=>[5.56*r*sin(a+u*delta),.817+6.734*r*cos(a+u*delta),z]
    const low=at(.158,-.479,front),high=at(.158,.479,front)
    const p=at(size,-.479,front),q=at(size,.479,front),tip=at(size+.048,0,front+.164)
    const foot=at(.128,0,front+.059),crown=at(size-.022,0,front+.191)
    const back=a=>[a[0],a[1],.097]
    const colors=(s%3===0?shell:s%3===1?silk:rose).map(c=>tint(c,.67+.33*weight))
    fold(d,[low,p],[high,q],[foot,crown],colors,'silkGlass')
    patch(d,[p,tip,crown],[colors[1],ivory,colors[2]],'silkGlass')
    patch(d,[q,tip,crown],[colors[3],copper,colors[2]],'silkGlass')
    const edge=[low,p,tip,q,high]
    for(let j=0;j<4;j++){
      const a=edge[j],b=edge[j+1]
      d.face([a,b,back(b),back(a)],k%2?claret:antique,k%2?'shell':'brass')
    }
    d.chain([p,tip,q],.043,gilt,'inlay',5)
    d.rod(low,p,.039,gilt,'inlay',6)
    d.rod(foot,crown,.016,ivory,'inlay',5)
    for(const side of sides){
      const start=at(.332,.343*side,front+.073)
      const end=at(size-.077,.343*side,front+.104)
      d.rod(start,end,.011,copper,'brass',4,.026)
      const high=at(size-.055,.31*side,front+.117)
      d.rod(high,at(size-.213,.096*side,front+.197),.016,ivory,'inlay',5)
    }
    const [x,y,z]=at(size-.131,0,front+.217)
    cabochon(d,x,y,z,s%2?.082:.117,ivory)
    d.rod(at(.695,0,.036),at(.695,0,front),.096,antique,'brass',6)
    d.rod(tip,at(size+.069,0,tip[2]),.059,copper,'inlay',7)
    d.ball(...at(size+.072,0,tip[2]),.082,.082,.082,ivory,'shade',7)
  }
  for(const [r,w,c] of [[.854,.069,gilt],[.573,.028,copper],[.501,.124,claret]])
    arc(d,0,.817,1.076,r*5.552,r*6.734,w,.177,Math.PI-.177,c,'inlay',42)
  // The little pin above the crest is echoed in the couture print.
  star(d,0,8.172,1.142,.419,.712,ivory,8)
}

function pedestal(d){
  for(let i=0;i<5;i++){
    const w=5.198+.85*i,z=1.115+.181*i
    d.block(0,.051+.159*i,z*.5+.002*i,w,.158,z,i%2?lapis:claret,'marble',.149)
    d.block(0,.076+.159*i,z,w-.269,.049,.137,i%2?gilt:ivory,i%2?'inlay':'shade',.056)
  }
  const crest=[[-4.202,1.653],[-3.917,1.051],[-2.438,.721],[2.438,.721],[3.917,1.051],[4.202,1.653]]
  stamp(d,crest,1.139,1.121,claret)
  for(const s of sides){
    for(let j=0;j<4;j++){
      const wave=t=>{
        const h=t*t*(3-2*t),a=.083*j
        return [s*(.16+(3.622-.389*j)*t),.79+j*.123+(.839-.593*a)*h,2.061+j*.061]
      }
      const line=Array.from({length:17},(_,i)=>wave(i/16))
      for(let i=0;i<16;i++){
        const [a,b,c]=line[i],[p,q,r]=line[i+1]
        d.face([line[i],line[i+1],[p,q-.116,r],[a,b-.116,c]],j%2?claret:lapis,'shell')
      }
      d.chain(line,j%2?.036:.024,j%2?gilt:ivory,j%2?'inlay':'shade',6)
    }
    d.block(s*4.024,.793,.923,.269,1.711,1.431,antique,'brass',.08)
    fin(d,s*4.024,1.14,1.811,.481,1.603,ivory)
    cabochon(d,s*4.024,1.347,1.936,.133,0xff8748)
  }
  const seal=cut(0,.465,.923,1.052,.281)
  stamp(d,seal,2.611,1.029,jet)
  piping(d,seal,2.616,.052,gilt,'inlay')
  star(d,0,.982,2.639,.374,.478,ivory,8)
  cabochon(d,0,.982,2.723,.087,0xe4652f)
}

// The silk fan occupies the unlit bay between the old vertical enamel
// sign and the inhabited balcony. Both original silhouettes stay clear.
export function couture(d){
  d.at(-.036,5.361,0,0,()=>{
    fan(d)
    swan(d)
    pedestal(d)
  })
}
