import { TAU, cos, sin } from './draft.js'
import { cut, antique, copper, gilt, ivory, pine, ice, jet, sides, arc, star, cabochon, fold,
  oval, stamp, piping, stud } from './westBlockMetal.js'
import { patch } from './pigment.js'

const jade=0x4da887,sage=0x79b698,sea=0x428287,amethyst=0x8b669c,lilac=0xe5add7,bead=0xffc668

// Two independently cupped wings either side, with a dark trailing edge,
// leaded radial seams and one vein under the leading margin.
function wing(d,s,upper){
  const p=(t,u)=>{
    const a=Math.sin(Math.PI*t),w=(.031+.48*Math.pow(Math.max(a,0),.715))*(upper?1:.838)
    return [s*(.208+(upper?3.195:2.896)*t),
      .664+(upper?1.625:-1.095)*t+.26*a-.06*t*t+w*u,
      1.635+.58*t-.224*a+.206*u*a]
  }
  for(let i=0;i<16;i++){
    const a=i/16,b=(i+1)/16
    const lo=[p(a,-1),p(b,-1)],hi=[p(a,1),p(b,1)],mid=[p(a,.144),p(b,.144)]
    for(const q of mid)q[2]+=.145
    const close=upper?[0x403254,0x9875ae,lilac,0x75acb2]:[0x123951,0x366c74,0x9cd2be,0x6086a7]
    const tip=upper?[0x984849,0xf3a667,0xffecd3,lilac]:[0x575486,amethyst,lilac,0x45737c]
    fold(d,lo,hi,mid,i<11?close:tip,'silkGlass')
    const back=q=>[q[0],q[1],q[2]-.104]
    for(const pair of [lo,hi]){
      d.face([pair[0],pair[1],back(pair[1]),back(pair[0])],antique,'brass')
      d.rod(...pair,.033,gilt,'inlay',5)
    }
    d.rod(...mid,.015,antique,'brass',4)
    if(i%2===0){
      d.rod(lo[0],mid[1],.017,jet,'brass',4)
      d.rod(mid[1],hi[1],.017,jet,'brass',4)
    }
  }
  const end=p(.952,.554)
  cabochon(d,end[0],end[1],end[2]+.119,.101,upper?ivory:ice)
  d.rod(p(1,-1),p(1,1),.036,gilt,'inlay',6)
}

function dragonfly(d){
  for(const s of sides){
    const a=s*.849
    d.rod([a,1.228,.293],[s*.149,.649,1.464],.085,antique,'brass',6)
    d.rod([s*2.721,.839,.717],[s*2.064,1.67,1.556],.044,gilt,'brass',5)
    d.chain([[s*.093,1.415,1.73],[s*.368,1.847,1.71],[s*.703,1.959,1.643]],.027,gilt,'inlay',5)
    d.ball(s*.703,1.959,1.643,.067,.067,.067,bead,'shade',6)
    wing(d,s,true)
    wing(d,s,false)
    d.ball(s*.154,1.343,1.898,.146,.174,.169,gilt,'inlay',8)
    d.ball(s*.172,1.341,1.934,.134,.149,.167,0x8fdbaf,'silkGlass',9)
    d.ball(s*.154,1.404,2.074,.052,.061,.029,ivory,'shade',6)
  }
  d.ball(0,1.29,1.748,.283,.284,.271,pine,'shell',10)
  d.ball(0,.602,1.777,.331,.498,.341,copper,'brass',12)
  d.ball(0,.644,1.897,.284,.446,.354,0x297575,'silkGlass',12)
  cabochon(d,0,.737,2.25,.113,ivory)
  let last=[0,.267,1.797]
  for(let i=0;i<11;i++){
    const u=i/10,x=u*u*.587,r=.169-.08*u
    const next=[x,.052-.233*i,1.781-u*.872]
    d.rod(last,next,r,i%2?jade:sea,'silkGlass',8,r*.874)
    d.ball(...next,r*1.125,r*.337,r*1.124,gilt,'inlay',7)
    last=next
  }
  d.ball(...last,.093,.212,.091,ivory,'silkGlass',7)
}

function petal(d,x,y,z,r,t){
  const at=(u,v,w)=>[x+r*(u*cos(t)-v*sin(t)),y+r*(u*sin(t)+v*cos(t)),z+w*r]
  const tip=at(1,0,.13),left=at(.713,.343,.083),right=at(.64,-.277,.014)
  const mid=at(.642,0,.35),core=at(.037,0,0)
  patch(d,[core,left,mid],[0x573653,0xb47db1,lilac],'silkGlass')
  patch(d,[core,mid,right],[amethyst,lilac,0x784887],'silkGlass')
  patch(d,[left,tip,mid],[0x9d6a9e,lilac,0xffcea5],'silkGlass')
  patch(d,[right,tip,mid],[0x633e6c,lilac,0xc678ab],'silkGlass')
  d.chain([core,left,tip,right,core],r*.027,gilt,'inlay',4)
}

function violets(d,x,y,z,r){
  for(let i=0;i<5;i++)petal(d,x,y,z,r,.277+TAU*i/5)
  d.ball(x,y,z+r*.073,.214*r,.214*r,.18*r,gilt,'silkGlass',8)
}

function flowerBox(d,x){
  const rim=cut(x,.801,1.892,2.159,.223)
  stamp(d,rim,.214,.099,pine)
  piping(d,rim,.247,.029,copper,'brass')
  piping(d,cut(x,.878,1.744,2.001,.22),.246,.012,gilt,'inlay')
  for(const side of sides){
    for(let i=0;i<4;i++){
      const a=x+side*(.482+i*.091),v=1.184+.319*i
      d.chain([[x,1.042,.25],[a-.172*side,v,.269],[a,v+.31,.27]],.011,gilt,'inlay',4)
      d.face([[a-.16*side,v,.243],[a-.261*side,v+.197,.262],[a-.11*side,v+.223,.265]],sea,'silkGlass')
    }
    for(let j=0;j<3;j++)d.rod([x,.989+j*.052,.293],[x+side*(.421+j*.099),.989+j*.052,.293],.013,gilt,'inlay',5)
  }
  for(const [dx,y,r] of [[-.137,2.485,.286],[-.367,2.022,.351],[.322,2.214,.289],[.013,1.697,.339],[.391,1.564,.223]]){
    d.rod([x,1.172,.252],[x+dx,y,.27],.018,sage,'inlay',5)
    violets(d,x+dx,y,.278,r)
  }
  stamp(d,[[x-.223,.992],[x+.223,.992],[x+.302,1.333],[x-.302,1.333]],.301,.053,copper,'brass')
  d.panel(x,1.278,.31,.638,.047,gilt,'inlay')
}

export function violetta(d){
  d.at(-8.171,9.484,0,-.34,()=>{
    const frame=oval(0,.402,2.687,2.687,40)
    // Keep the backplate near the wall, the wings turn out to the corner.
    d.at(0,0,0,.34,()=>{
      stamp(d,frame,.574,.392,0x172c35)
      arc(d,0,.402,.613,2.608,2.608,.064,0,TAU,gilt,'inlay',48)
      arc(d,0,.402,.619,2.473,2.473,.037,0,TAU,lilac,'shade',48)
      for(let i=0;i<32;i++){
        const a=TAU*i/32
        const polar=(r,v)=>[cos(a+v)*r,.402+sin(a+v)*r,.628]
        patch(d,[polar(.237,0),polar(2.294,-.038),polar(2.294,.038)],
          [pine,i%2?0x417b7f:0x3a334f,i%2?0xad92a2:0x5e4b61],'inlay')
        if(i%2===0)stud(d,2.382*cos(a),.402+2.382*sin(a),.648,.046,ivory)
      }
      for(const s of sides){
        d.block(s*1.172, -2.851,.164,.226,1.494,.429,copper,'brass',.032)
        d.panel(s*1.172,-2.81,.396,.051,1.39,gilt,'inlay')
      }
      star(d,0,3.248,.697,.328,.691,ivory,8)
    })
    dragonfly(d)
  })
  flowerBox(d,-10.559)
}
