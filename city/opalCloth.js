import { TAU, sin, cos, tint } from './draft.js'
import { paint } from './lapidary.js'
import { print } from './quarterEngraving.js'
import { pair, coal, brass, bronze, gold, ivory, relief, strut } from './opalLine.js'

const paper=0xedce98,wine=0x8a1741,ink=0x152641,spruce=0x124448
const wool=[0x375881,0x612d49,0xc6844c,0x176266,0xc04e4c,0x403966,0xab8946]

// Each crown is cut as several asymmetric elliptical rings. Pinch the front
// of the felt fedora, turn up one side of the cloche, sweep the velvet brim.
function blockHat(d,style,felt,ribbon){
  const n=16,C=style===0,F=style===1
  const crown=C?[[.158,.023],[.157,.029],[.131,.054],[.123,.093],[.119,.132],[.093,.171],[.051,.189],[.012,.191]]:
    F?[[.218,.036],[.218,.041],[.126,.039],[.123,.081],[.113,.155],[.099,.171],[.077,.158],[.009,.147]]:
      [[.241,.048],[.241,.057],[.127,.055],[.122,.097],[.104,.159],[.096,.169],[.052,.166],[.011,.163]]
  const point=(i,j)=>{
    const [r,h]=crown[j],a=i*TAU/n,t=sin(a),v=cos(a)
    const lift=j<2?(C?.028*t:F?.024*t*t-.018*v:.029*sin(2*a)+.013*t):C?.016*t:0
    const pinch=F&&j>=4?Math.max(0,v)*.022:0
    return [(r-pinch)*t,h+lift+.027,(r+Math.min(.021,r*.153))*v]
  }
  for(let i=0;i<n;i++){
    for(let j=0;j<7;j++){
      const color=j===2?ribbon:j===0?tint(ribbon,.73):j===6?tint(felt,.55):felt
      d.face([point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1)],color,'velvet')
    }
    d.face([point(i,7),point(i+1,7),[0,crown[7][1]+.027,0]],felt,'velvet')
    d.face([[0,.059,0],point(i+1,0),point(i,0)],tint(felt,.5),'velvet')
  }
  d.column(0,0,0,.083,.059,bronze,'metal',.093,10)
  d.at(.075,.098,.119,.539,()=>{
    for(const s of pair){
      const p=[0,.002,.021],q=[s*.043,.029,0],r=[s*.047,-.023,.001],t=[s*.063,.001,.023]
      paint(d,[p,q,t],[tint(ribbon,.32),ribbon,tint(ribbon,.74)])
      paint(d,[p,t,r],[tint(ribbon,.22),tint(ribbon,.62),ribbon])
    }
    d.ball(0,.003,.023,.012,.015,.009,ivory,'shade',6)
    if(!F){
      const main=t=>[.128*t-.061*t*t,.225*t-.068*t*t,-.023*t*t]
      for(let k=0;k<8;k++){
        const t=k/8,p=main(t),q=main(t+.125)
        for(const s of pair){
          const u=main(t+.111),size=.024*sin(Math.PI*(t+.089))
          u[0]+=size*s;u[1]-=.033;u[2]+=.008
          paint(d,[p,u,q],[tint(ribbon,.654),tint(paper,.264+t*.3),tint(ribbon,.93)])
        }
      }
    }
  })
}

export function millinery(ctx,d,id){
  const hats=id===5?[[1,0x435179,wine],[1,0x252338,paper],[2,0x6d493e,ink]]:
    id===9?[[1,spruce,paper],[0,wine,0xd6a44b],[2,0xbd8353,spruce]]:
    [[0,0xb7354c,paper],[2,ink,0xd1a159],[0,0x307880,wine]]
  for(let j=-1;j<=1;j++){
    const x=j*.649,z=j===0?.031:-.032,h=j===0?.956:j===-1?.707:.772,r=.279
    // Two paper-wrapped hat boxes with piping, catches and a knotted cord.
    d.column(x,.002,z,r,h-.002,j===0?(id===9?wine:spruce):id===5?0x61332a:ink,'hide',r,18)
    for(const y of [.059,h*.489,h-.047])d.column(x,y,z,r+.012,.023,brass,'metal',r+.012,18,0,false)
    for(const y of [.097,h*.489+.037,h-.111])d.column(x,y,z,r+.005,.023,paper,'velvet',r+.005,18,0,false)
    d.block(x,h*.663,z+r,.279,.096,.033,bronze,'metal',.012)
    print(d,'braid',x,h*.663+.018,z+r+.021,.258,.054,0xdab386)
    for(const s of pair)d.ball(x+.108*s,h*.386,z+.265,.018,.018,.013,brass,'metal',6)
    d.chain(Array.from({length:9},(_,i)=>[x+.027*(i-4),h*.386-.089*sin(i*Math.PI/8),z+.265+.045*sin(i*Math.PI/8)]),.006,paper,'velvet',4)
    d.at(x,h,z,j*.315-.173,()=>blockHat(d,...hats[j+1]))
  }
  relief(ctx,d,0,.009,0,1.924,1.184,.651)
}

// Hand-tooled cloth with three pleats over a hanger bar, falling forward
// between the two end posts, and a split fringe below the woven stripe.
function drape(d,x,drop,hue){
  const folds=[[.133,.897],[.152,.962],[.199,.989],[.241,.972],[.269,.92],
    [.279,.665],[.293,drop+.078],[.304,drop+.052],[.317,drop+.047],[.33,drop]]
  const at=(i,j)=>{
    const [z,h]=folds[j],u=i/18,a=u*TAU*3
    const p=.5-.5*cos(a),turn=sin(a+.32*j)*.009
    return [x+.591*(u-.5)+turn*.38,h+p*.018+.011*sin(u*4),z+p*.028+turn]
  }
  for(let i=0;i<18;i++){
    for(let j=0;j<9;j++){
      const c=j===6||j===8||i===1||i===16?paper:hue
      const tone=(k,l)=>tint(c,(.637-.367*cos(k*TAU/6+.634))*[.33,.82,.94,.79,.71,.689,.54,.51,.49,.46][l])
      const uv=(k,l)=>[k*.023+x,folds[l][1]*.623-.213*folds[l][0]]
      paint(d,[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)],
        [tone(i,j),tone(i,j+1),tone(i+1,j+1),tone(i+1,j)],'brocade',
        [uv(i,j),uv(i,j+1),uv(i+1,j+1),uv(i+1,j)])
    }
    const a=at(i,9),b=at(i+1,9)
    for(const p of [a,a.map((v,k)=>(v+b[k])*.5)]){
      const q=[p[0]+.004,p[1]-.056,p[2]+.009]
      paint(d,[p,q,[p[0]+.008,p[1],p[2]]],[bronze,gold,bronze])
    }
  }
}

export function bolts(ctx,d,id,rand){
  const velvet=id===3,span=1.213
  d.block(0,.002,0,2.482,.384,.532,0x743932,'walnut',.052)
  d.block(0,.071,0,2.494,.054,.548,brass,'metal',.036)
  for(const s of pair){
    d.block(s*span,.003,0,.079,1.099,.56,0x9b5235,'walnut',.021)
    d.block(s*span,1.095,0,.103,.047,.573,brass,'metal',.023)
    d.block(s*span,.227,.281,.031,.747,.018,brass,'metal')
  }
  for(let i=0;i<9;i++){
    const x=(i-4)*.256,h=.924+rand()*.353,z=-.072+rand()*.054,c=wool[(i+id)%7]
    // The rack closes the foot of the roll. Give the upper selvage the
    // only cap and let the wooden core project a little way into it.
    d.column(x,.337,z,.121,h,c,'brocade',.12,16,0,false)
    d.column(x,.337+h,z,.12,.012,tint(c,1.4),'brocade',.116,16)
    d.column(x,.345+h,z,.043,.031,0x815939,'walnut',.042,9)
    d.disc(x,.378+h,z,.031,.031,coal,'shade',9)
    const b=id%2===0?.437:.248
    for(const y of [b,1.15,1.196]){
      d.column(x,y,z,.123,.029,tint(paper,.536),'brocade',.123,16,0,false)
    }
    d.block(x,1.136,z+.122,.109,.091,.018,ink,'metal')
    for(let j=0;j<4;j++)d.panel(x+.021*(j-1.5),1.158,z+.132,.009,.041,j%2?bronze:paper,'shade')
  }
  strut(d,[-1.217,.921,.223],[1.217,.921,.223],.043)
  for(let i=-1;i<=1;i++)drape(d,.735*i,.223+rand()*.131,velvet?[wine,paper,spruce][i+1]:wool[(i+id+7)%7])
  relief(ctx,d,0,.017,0,2.522,1.538,.716)
}
