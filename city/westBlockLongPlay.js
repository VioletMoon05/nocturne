import { TAU, sin, cos } from './draft.js'
import { label } from './finishes.js'
import { offset, width, top, back, front } from './westBlockKeys.js'
import { copper, gilt, ivory, antique, chrome, jet, pine, sides,
  cut, arc, oval, stamp, piping } from './westBlockMetal.js'

const indigo=0x15182d,blue=0x488eaa,champagne=0xffdb90

// A bent soundboard hides the backs of the keys. The red felt continues
// below their fronts, then turns underneath into three rolled metal beads.
function roll(d){
  const lip=[[-.731,-.153],[-.614,.107],[-.463,.133],[-.445,.014],[-.07,.011],[-.048,-.599],
    [3.026,-.559],[3.045,-.163],[3.116,.177],[3.211,.177],[3.251,.078],[3.529,.078],[3.661,-.128]]
  const surface=['brass','inlay','silkGlass','shell','brass','shell','brocade','brass','silkGlass','inlay','shell','brass']
  const colors=[copper,ivory,gilt,pine,copper,jet,0xb92d38,gilt,champagne,antique,indigo,gilt]
  for(let j=0;j<44;j++){
    const left=(j-22)*width*.5,right=left+width*.5
    for(let i=0;i<lip.length-1;i++){
      const p=lip[i],q=lip[i+1]
      d.face([front(left,...p),front(left,...q),front(right,...q),front(right,...p)],colors[i],surface[i])
    }
    const anchor=(x,k)=>[x,top(x)-k,.04]
    for(const i of [0,lip.length-1]){
      const a=lip[i]
      d.face([anchor(left,a[0]),anchor(right,a[0]),front(right,...a),front(left,...a)],i?indigo:antique,'shell')
    }
    d.ball(...front((left+right)*.5,3.398,.142),.036,.036,.037,j%2?0xfe8641:ivory,'shade',6)
  }
  for(const s of sides){
    const x=11*s*width
    const edge=lip.map(a=>front(x,...a))
    const outer=edge.map(([x,y,z])=>[x+.169*s,y,z])
    for(let i=0;i<outer.length-1;i++){
      const a=outer[i],b=outer[i+1]
      d.face([a,b,[b[0],b[1],.038],[a[0],a[1],.038]],antique,'brass')
    }
    d.chain(outer,.052,gilt,'inlay',6)
    for(let i=0;i<edge.length-1;i++)d.face([edge[i],outer[i],outer[i+1],edge[i+1]],pine,'shell')
  }
}

// The pipe mouths are individually voiced in two stepped ranks behind
// the keyboard. Small brass overhangs pick up passing highlights.
function pipes(d){
  for(let i=0;i<22;i++){
    const x=(i-10.5)*width,y=top(x)+.586,z=back(x)-.793
    const h=1.43+1.62*(.5+.5*cos(x*1.31-.777))+.358*(i%2)
    d.column(x,y,z,.234,h,0x6e4a38,'brass',.189,9)
    d.block(x,y-.166,z,.102,.751,1.132,antique,'brass',.025)
    for(const j of [.227,h-.198,h-.064])d.column(x,y+j,z,.241,.059,gilt,'inlay',.24,9)
    d.panel(x,y+.316,z+.225,.214,h-.645,0x386484,'inlay')
    d.panel(x-.044,y+.316,z+.239,.038,h-.652,i%3?blue:0xc5d1bd,'silkGlass')
    d.block(x,y+h-.653,z+.198,.245,.158,.073,jet,'shell')
    d.rod([x-.154,y+h-.488,z+.174],[x+.154,y+h-.488,z+.174],.043,gilt,'inlay',6)
  }
}

// A single continuous return, drawn in local metres. Eased cubic spans
// keep the internal spiral of the clef smooth as it turns back on itself.
function clef(d){
  const spine=[]
  const bend=(a,b,c,e,n=13)=>{
    for(let j=0;j<n;j++){
      const t=j/n,u=1-t
      const p=k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*e[k]
      spine.push([p(0),p(1)])
    }
  }
  const A=[-.639,-2.752],B=[.041,-3.481],C=[-.483,2.817],D=[.737,3.016]
  const E=[-1.427,-.594],F=[1.453,-1.075],G=[-.683,-1.276]
  bend(A,[-1.062,-3.169],[-.662,-3.568],B)
  bend(B,[1.707,-3.347],[-.863,1.101],C,19)
  bend(C,[-.014,4.166],[.894,4.119],D)
  bend(D,[.634,1.479],[-1.54,.93],E,21)
  bend(E,[-1.326,-2.831],[1.6,-2.23],F,19)
  bend(F,[1.426,.493],[-.576,.566],G,23)
  bend(G,[-.685,-1.668],[.06,-1.878],[.293,-1.322],9)
  const rim=oval(0,0,1.965,4.237,38)
  stamp(d,rim,.414,.371,indigo)
  piping(d,rim,.461,.086,copper,'brass')
  arc(d,0,0,.506,1.786,4.046,.037,0,TAU,0x4da1b7,'shade',55)
  for(let i=0;i<spine.length-1;i++){
    const p=spine[i],q=spine[i+1],r=.093+.058*(1+sin(.173*i))
    const z=.611+.012*i*.287
    d.rod([...p,z],[...q,z+.004],r,gilt,'inlay',7)
    d.rod([...p,z+r*.93],[...q,z+.004+r*.93],.041,ivory,'shade',5)
  }
  d.ball(...A,.793,.249,.261,.237,ivory,'shade',10)
}

export function longPlay(d){
  d.at(offset,0,0,0,()=>{roll(d);pipes(d)})
  d.at(-9.444,10.864,1.057,-.195,()=>clef(d))
  for(const y of [8.55,12.74])d.rod([-9.437,y,.015],[-9.437,y,1.271],.103,copper,'brass',7)
  const fascia=cut(0,4.464,6.761,1.276,.221)
  stamp(d,fascia,.612,.461,0x192637)
  piping(d,fascia,.638,.041,gilt,'inlay')
  label(d,'LONG PLAY',0,4.575,.648,6.382,1.04,ivory)
  for(const s of sides){
    for(const j of [0,1]){
      const x=s*(4.603+5.87*j),y=5.094
      for(let i=0;i<5;i++)
        d.panel(x,y+.227*(i-2),.427,2.033,.022,i%2?gilt:chrome,'inlay')
      const u=x-.373,v=x+.421
      for(const t of [u,v]){
        const y0=t===u?4.764:5.017
        d.ball(t,y0,.507,.187,.117,.089,0xed915a,'silkGlass',8)
        d.rod([t+.137,y0,.534],[t+.137,y0+.754,.534],.033,gilt,'inlay',5)
      }
      d.rod([u+.126,5.51,.529],[v+.133,5.774,.529],.077,ivory,'silkGlass',5)
      d.rod([u+.137,4.773,.215],[u+.137,4.773,.526],.071,antique,'brass',6)
    }
    for(const j of [0,1,2]){
      const x=s*(3.017+3.017*j)
      d.block(x,.718,.259,.146,2.526,.157,indigo,'shell',.016)
      for(const t of sides)d.panel(x+t*.051,.792,.358,.023,2.348,gilt,'inlay')
      for(let i=0;i<4;i++)d.panel(x,.917+i*.539,.364,.181,.066,i%2?ivory:copper,'inlay')
    }
  }
}
