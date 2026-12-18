import { TAU, sin, cos, random, tint } from './draft.js'
import { night, brass, gilt, jade, pearl, sides } from './nacreFront.js'
import { number } from './nacreMosaic.js'

const green=0x409b87,undyed=0xf8e7c3,honey=0xd4a24e,soot=0x181228

// A folded piece has rolled hems, a softer belly and its own transverse
// woven band. Project the cloth continuously over the turned edge.
function folded(d,width,cloth,stripe,phase){
  const profile=[[.183,.002],[-.183,.002],[-.219,.018],[-.228,.041],
    [-.209,.067],[-.161,.075],[.129,.076],[.204,.067],[.222,.05],[.225,.024],[.214,.009]]
  const cuts=[-1,-.963,-.816,-.781,-.756,-.651,-.29,.24,.652,.756,.781,.816,.96,1]
  const point=(u,j)=>{
    const [z,y]=profile[j%profile.length]
    const fold=sin(u*9+phase)
    return [u*width,y*(.943+.041*fold-.16*u**10),z+.009*fold+.012*sin(j*.539+phase)]
  }
  const uv=(u,j)=>[u*width*.7+phase,j*.068]
  for(let k=1;k<cuts.length;k++){
    const a=cuts[k-1],b=cuts[k]
    const band=k===3||k===5||k===9||k===11
    for(let j=0;j<profile.length;j++){
      const light=j>=4&&j<=6?1:j===8?.76:.533
      const pts=[point(a,j),point(a,j+1),point(b,j+1),point(b,j)]
      d.face(pts,tint(band?stripe:cloth,light),'brocade',[uv(a,j),uv(a,j+1),uv(b,j+1),uv(b,j)])
    }
  }
  for(const sign of sides)d.face(profile.map((_,j)=>point(sign,j)),tint(cloth,.641),'brocade')
}

function roll(d,x,y,cloth){
  const r=.109
  d.rod([x,y,-.203],[x,y,.179],r,cloth,'brocade',14,r,true)
  for(const z of [-.139,-.114,.123])d.rod([x,y,z],[x,y,z+.014],r+.003,green,'brocade',14)
  const line=[]
  for(let i=0;i<21;i++){
    const a=i*TAU/10,s=.015+i*.0041
    line.push([x+s*cos(a),y+s*sin(a),.181])
  }
  d.chain(line,.006,tint(cloth,.543),'brocade',4)
}

export function linen(d,i){
  const rand=random(7841+311*i)
  for(const s of sides){
    const x=(1.194+rand()*.2)*s
    const height=1+Math.floor(rand()*3)
    const pile=s>0&&i%2===0
    d.at(x,.559,.452,s*(.037+rand()*.142),()=>{
      for(let j=0;j<height;j++){
        const plain=j%2===0
        d.at(.017*rand(),j*.071,.038*rand(),.071*rand(),()=>{
          folded(d,.272+rand()*.083,plain?undyed:green,plain?green:pearl,rand()*2)
        })
      }
      if(pile){
        for(const side of sides)roll(d,side*.107,height*.071+.107,side>0?undyed:green)
        roll(d,-.003,height*.071+.293,pearl)
      }
    })
  }
  for(const s of sides){
    const x=s*1.812
    d.block(x,.529,.163,.087,.558,.067,brass,'metal',.014)
    for(const y of [.653,.931])d.ball(x,y,.196,.022,.022,.014,gilt,'metal',6)
  }
  if(i===0||i===3){
    const x=i===3?.561:-.572
    d.at(x,.558,.382,-.26,()=>{
      d.block(0,0,0,.397,.051,.217,0x782836,'hide',.019)
      for(const s of sides){
        d.block(s*.139,.039,0,.031,.021,.219,honey,'metal')
        d.block(s*.129,.029,.108,.063,.077,.026,brass,'metal',.01)
      }
      d.block(0,.05,0,.389,.049,.211,jade,'hide',.021)
      d.block(0,.096,0,.099,.014,.044,honey,'metal',.009)
    })
  }
}

export function locker(d,x,id){
  // Enamel, inset vents, a name plate and an offset brass pull.
  const base=id%2?0x153940:0x174043
  d.block(x,1.19,.091,.452,2.235,.054,base,'metal',.012)
  d.block(x,1.249,.121,.379,2.121,.034,id%2?jade:0x206461,'metal',.012)
  d.block(x,1.365,.118,.302,1.307,.051,base,'metal',.013)
  for(let j=0;j<4;j++){
    const y=2.804+j*.057
    d.panel(x,y,.142,.236,.024,soot,'metal')
    d.block(x,y+.017,.15,.241,.012,.019,brass,'metal')
  }
  const h=3.138
  d.block(x,h-.024,.158,.208,.131,.062,brass,'metal',.013)
  d.panel(x,h,.197,.172,.087,0xf9ddb0,'nacre',number(id))
  const q=x-.132
  d.block(q,1.727,.167,.062,.384,.062,brass,'metal',.027)
  d.block(q,1.762,.199,.041,.307,.027,night,'metal')
  for(const y of [1.839,2.018])d.rod([q,y,.201],[q,y,.266],.014,brass,'metal',6)
  d.column(q,1.816,.252,.018,.224,gilt,'metal',.018,7)
  if(id%5===0){
    d.rod([q,1.737,.182],[q,1.737,.282],.007,gilt,'metal',6)
    d.ball(q,1.737,.288,.016,.018,.012,brass,'metal',7)
    d.block(q,1.631,.29,.058,.092,.011,brass,'metal',.007)
    d.panel(q,1.659,.297,.052,.031,0xffecba,'nacre',number(id))
  }
}
