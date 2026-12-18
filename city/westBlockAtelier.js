import { TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { copper, gilt, ivory, antique, claret, sides, stamp, piping,
  arc, cut, star, fin, stud, cabochon } from './westBlockMetal.js'
import { casework, marquee } from './westBlockCase.js'

const pearl=0xffefcd,garnet=0x9d2933
// A brass wall bracket holds the long earring of the cloche in the
// window. It has a cut amber core and a continuous turned metal cage.
function pendant(d){
  d.block(0,6.668,-1.287,.527,3.491,.264,claret,'marble',.078)
  for(const y of [6.824,9.806]){
    d.block(0,y,-1.219,.754,.197,.416,antique,'brass',.06)
    d.block(0,y+.018,-1.011,.65,.064,.064,gilt,'inlay')
  }
  d.rod([0,9.742,.148],[0,9.742,-1.36],.111,antique,'brass',8)
  d.rod([0,9.709,-.064],[0,8.241,-1.287],.077,gilt,'inlay',6)
  for(const r of [.619,.783]){
    d.ring(0,8.134,0,r,.041,gilt,'inlay',16)
    d.ring(0,8.004,0,r,.022,copper,'brass',16)
  }
  const glow=[0x9b331e,0xdb6331,0xffdda2,0xfba86a,0xffcd70,0xe66526,0xc84024]
  const section=[[.044,5.674],[.284,6.251],[.488,6.796],[.665,7.512],[.676,7.979],[.432,8.473],[.109,9.327]]
  const vertex=(a,i,r=1)=>[section[i][0]*cos(a)*r,section[i][1],section[i][0]*sin(a)*r]
  for(let i=0;i<12;i++){
    const a=TAU*i/12,b=TAU*(i+1)/12
    for(let j=0;j<section.length-1;j++){
      const k=j+1,c=tint(glow[j],i%2?.75:1.22),h=tint(glow[k],i%2?.71:1.05)
      patch(d,[vertex(a,j),vertex(b,j),vertex(b,k),vertex(a,k)],[c,c,h,h],'silkGlass')
      if(i%2===0)d.rod(vertex(a,j,1.074),vertex(a,k,1.074),.033+.0009*j,ivory,'inlay',5)
    }
    if(i%2===0){
      const p=vertex(a,4,1.104)
      d.ball(...p,.066,.103,.076,pearl,'shade',6)
    }
  }
  for(const y of [5.687,9.21]){
    d.column(0,y-.061,0,.166,.179,copper,'brass',.16,12)
    d.column(0,y,0,.18,.045,0xe99852,'inlay',.18,12)
  }
  d.column(0,9.319,0,.043,.362,gilt,'inlay',.038,8)
  d.ball(0,9.503,0,.181,.174,.181,pearl,'silkGlass',9)
  d.ball(0,5.459,0,.126,.226,.126,pearl,'silkGlass',10)
}

function spool(d,x,i){
  const panel=cut(x,4.211,2.848,1.387,.178)
  stamp(d,panel,.373,.316,claret,'brocade')
  piping(d,panel,.391,.028,copper,'brass')
  const rise=i===1?.131:0
  for(let j=0;j<2;j++){
    const y=5.315+.173*j+rise
    const curve=t=>[x+2.584*(t-.5),y-(j?.466:.663)*sin(t*Math.PI),.418+.057*sin(t*Math.PI)]
    const beads=Array.from({length:13},(_,i)=>curve(i/12))
    d.chain(beads,.0132,j?gilt:copper,'inlay',4)
    if(!j)for(let k=0;k<=16;k++){
      const p=curve(k/16)
      d.ball(p[0],p[1],p[2]+.031,.048,.048,.046,k%4?0xeeb677:pearl,'silkGlass',6)
    }
  }
  for(const s of sides){
    const u=x+1.29*s
    fin(d,u,5.144+rise,.461,.137,.492,gilt)
    cabochon(d,u,5.365+rise,.529,.072,garnet)
  }
  star(d,x,4.984+rise,.573,.172,.393,gilt,8)
  cabochon(d,x,4.972+rise,.656,.085,ivory)
  d.ball(x,4.531+rise,.546,.074,.154,.083,ivory,'silkGlass',7)
  for(let j=0;j<3;j++){
    const u=x+(j-1)*.218
    fin(d,u,5.482,.425,.204,j===1?.762:.542,gilt)
  }
}

function loom(d,x){
  d.block(x,.282,.244,.232,3.194,.209,claret,'marble',.032)
  for(const s of sides){
    d.block(x+s*.096,.404,.34,.049,2.922,.053,copper,'brass')
    d.panel(x+s*.098,.572,.374,.017,2.479,gilt,'inlay')
  }
  for(let j=0;j<3;j++){
    const y=.495+.062*j
    d.panel(x,y,.383,.314-j*.036,.025,j%2?ivory:gilt,'inlay')
  }
  arc(d,x,2.663,.378,.078,.176,.019,0,TAU,ivory,'inlay',13)
  d.panel(x,1.401,.38,.031,1.11,gilt,'inlay')
  fin(d,x,.914,.38,.144,.654,gilt)
}

export function atelier(d){
  marquee(d,'carlton',0,4.084,5.157,1.096,.772)
  d.at(-9.327,0,1.52,0,()=>pendant(d))
  for(const s of sides){
    for(let i=0;i<3;i++){
      spool(d,s*(4.521+i*3.017),i)
      loom(d,s*(i+1)*3.017)
    }
    const x=s*2.329
    // Folded leaves around the two existing hall lanterns.
    for(const t of sides){
      const u=x+t*.266
      d.block(u,.718,.172,.067,2.434,.121,antique,'brass',.024)
      d.panel(u,.806,.236,.021,2.298,gilt,'inlay')
      for(const y of [1.058,2.694])stud(d,u,y,.251,.036,ivory)
    }
    fin(d,x,.669,.226,.269,.903,gilt)
    cabochon(d,x,1.251,.282,.097,garnet)
    for(let i=0;i<3;i++)d.panel(x,2.894+i*.083,.358,.472-.114*i,.032,i===1?ivory:gilt,'inlay')
  }
  casework(d,'winter',-4.526,.772,.292,1.27,2.041,.753)
  casework(d,'tailor',-7.547,2.397,.311,1.084,.425,.642)
}
