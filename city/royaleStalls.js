import { HALF, tint } from './draft.js'
import { paint, wash, stroke } from './lapidary.js'
import { enamel, uv, seatNumber } from './royalePrint.js'
import { fanlight, paving, roundel, runner } from './royaleWeave.js'

const bronze=0x764037,night=0x170e20,gold=0xa86440,wine=0x441027
const sides=[-1,1]
const profile=[[-.368,.337],[.368,.337],[.38,.816],[.354,.898],
  [.297,.946],[.161,.969],[-.161,.969],[-.297,.946],[-.354,.898],[-.38,.816]]

// A curved shoulder tilts back from the seat pan. The welt ends where
// it meets the two arms. Each chair has its own row and seat etched in
// the small brass plate, facing the patron approaching from behind.
export function chair(d,x,z,row,index) {
  d.block(x,.047,z,.589,.401,.437,0x140e1b,'stone')
  d.block(x,.409,z-.072,.71,.121,.561,0x671528,'velvet',.068)
  const edge=profile.map(([u,v])=>[x+u,v,z+.286+.046*(v-.337)/.643])
  const front=edge.map(([u,v,k])=>[u,v,k-.147])
  const [[a,b],,[r,t]]=uv('backrest')
  const coords=profile.map(([u,v])=>[a+(.5+u/.762)*(r-a),b+(v-.337)*(t-b)/.637])
  d.face(edge,tint(0xffd8d5,.471),'royaleInlay',coords)
  d.face(front.slice().reverse(),0x791c30,'velvet')
  for(let i=0;i<profile.length;i++){
    const j=(i+1)%profile.length
    const top=i>2&&i<8
    d.face([front[i],front[j],edge[j],edge[i]],top?0x8f3946:wine,'velvet')
    if(!top)continue
    const p=([x,y,z])=>[x,y-.014,z+.003]
    d.face([edge[i],edge[j],p(edge[j]),p(edge[i])],0xbd7051,'metal')
  }
  d.panel(x,.851,z+.337,.119,.079,night,'metal')
  d.panel(x,.858,z+.339,.104,.066,tint(0xffd497,.437),'royaleInlay',seatNumber(row,index))
  for(const s of sides) {
    const u=x+s*.381
    d.block(u,.603,z-.004,.078,.076,.598,0x53232b,'metal')
    d.block(u,.615,z-.279,.081,.048,.061,bronze,'metal')
  }
}

function passage(d){
  for(const s of sides) {
    const x=s*4.63
    runner(d,x,-3.108,.026,1.239,10.262,2,12,0xc17c8d,.476)
    for(const t of sides)for(let j=0;j<5;j++)d.at(x+.511*t,0,-3.106+(j-2)*2.034,HALF,()=>{
      paving(d,'braid',0,.027,0,2.031,.148,tint(0xe09672,.193))
    })
  }
  for(let j=0;j<4;j++){
    const z=-3.12-1.456*j
    for(const s of sides){
      for(const [x,w]of [[2.132,2.905],[7.691,4.791]]){
        // A dark shadow under the riser is kept clear of the gangways.
        const p=(u,v)=>[s*x+u*w,.018,z+v]
        for(const t of sides){
          paint(d,[p(-.5,0),p(.5,0),p(.5,.552*t),p(-.5,.552*t)],
            [0x080811,0x080811,0x181225,0x181225])
        }
      }
      for(const a of [3.103,5.802]){
        d.at(s*(a+(a<4?.423:-.423)),0,z,HALF*s*(a<4?1:-1),()=>{
          d.panel(0,.151,0,.289,.193,night,'metal')
          d.panel(0,.196,.006,.159,.018,0x98452c,'shade')
          d.panel(0,.229,.006,.211,.022,0xc26c36,'shade')
        })
      }
    }
  }
}

function mural(d,x,y,z,w,h,color,reverse){
  const [a,b,c,e]=uv('cranes')
  d.panel(x,y,z,w,h,color,'royaleInlay',reverse?[b,a,e,c]:[a,b,c,e])
}

function sideWall(d,s){
  for(const v of [-8.995,-5.523,-2.156,.951]){
    d.at(11.791*s,0,v,-s*HALF,()=>{
      fanlight(d,0,3.168,.012,.721,.974,0xbf8861)
      d.block(0,1.048,.034,.348,1.471,.048,night,'metal')
      for(const i of [-1,0,1])d.panel(i*.096,1.114+.433*Math.abs(i),.267,.019,1.369-.433*Math.abs(i),gold,'shade')
      for(const t of sides){
        d.rod([.094*t,2.648,.344],[.159*t,3.278,.397],.013,bronze,'metal',4)
        d.panel(.256*t,1.021,.049,.034,2.226,bronze,'metal')
      }
      for(const h of [2.623,3.264])d.column(0,h,.302,.194,.05,bronze,'metal',.189,8)
    })
  }
  for(const v of [-7.268,-3.873,-.544]){
    d.at(11.791*s,0,v,-s*HALF,()=>{
      d.panel(0,.456,.016,2.637,3.66,night,'metal')
      const c=tint(0xf2b489,.176)
      if(v===-3.873)enamel(d,'rose',0,1.381,.027,1.62,1.622,c)
      else mural(d,0,1.347,.027,2.45,1.674,c,s<0)
      for(const t of sides){
        d.panel(1.246*t,1.313,.031,.021,1.75,bronze,'shade')
        d.panel(1.314*t,1.276,.011,.014,1.834,gold,'metal')
      }
      for(const y of [1.286,3.061])d.panel(0,y,.037,2.506,.033,bronze,'metal')
      enamel(d,'braid',0,.672,.026,2.445,.351,c)
    })
  }
  for(const x of [9.508,10.624]){
    const u=s*x
    d.panel(u,.53,-11.453,.024,5.424,bronze,'shade')
    if(x>10)continue
    fanlight(d,s*10.608,3.546,-11.459,.973,1.647,0x975456)
    for(let j=-3;j<=3;j++)d.panel(s*(10.608+j*.194),.716+.409*Math.abs(j),-11.455,.063,2.718-.409*Math.abs(j),gold,'metal')
  }
}

function exitSign(d,x){
  d.at(x,0,0,0,()=>{
    fanlight(d,0,3.586,.012,.751,.855,0x925248)
    d.block(0,3.023,.027,1.226,.433,.074,night,'metal')
    for(const q of [3.028,3.426])d.panel(0,q,.072,1.182,.017,bronze,'shade')
    const letter=(a,b,c,e)=>stroke(d,a,3.112+b,c,3.112+e,.074,.026,0x69b394)
    letter(-.422,0,-.422,.257)
    for(const y of [0,.132,.256])letter(-.422,y,-.279,y)
    letter(-.193,0,-.027,.257);letter(-.193,.257,-.027,0)
    letter(.091,0,.091,.257);letter(.315,0,.315,.257);letter(.197,.257,.433,.257)
    for(const s of sides){
      d.panel(s*.798,.054,.067,.042,2.775,bronze,'metal')
      d.panel(s*.798,1.163,.069,.014,1.598,gold,'shade')
    }
  })
}

function booth(d){
  d.at(0,0,1.894,Math.PI,()=>{
    for(const s of sides){
      exitSign(d,s*4.625)
      for(const x of [6.964,10.024]){
        const w=2.914
        d.panel(x*s,.421,.019,w,3.79,0x271228,'marble')
        if(x<9)mural(d,x*s,1.466,.029,w-.433,1.782,0x805344,s<0)
        else for(let j=-1;j<=1;j++)enamel(d,'pilaster',(x+.735*j)*s,.853,.029,.685,2.771,0x604344)
        for(const i of [-1,1])d.panel((x+.486*w*i)*s,.438,.037,.033,3.751,bronze,'metal')
      }
      d.panel(s*.838,4.812,.611,.667,1.013,0x1e1121,'metal')
      wash(d,s*.838,5.164,.639,.561,.452,0x291422,0xb05838)
      for(let j=0;j<4;j++)d.panel(s*.838,5.174+j*.128,.65,.574,.033,night,'metal')
      for(const y of [4.641,5.999])d.panel(s*.691,y,.604,1.119,.04,bronze,'shade')
    }
    d.panel(0,.421,.019,6.293,3.79,0x271228,'marble')
    enamel(d,'sky',0,1.459,.027,6.067,1.854,0x825348)
    for(const s of sides)d.panel(3.077*s,.438,.037,.034,3.751,bronze,'metal')
    for(const y of [4.359,5.861])d.block(0,y,.025,23.423,.057,.136,bronze,'metal')
    for(const x of [-8.606,0,8.606])d.block(x,.301,.025,x===0?7.449:6.177,.057,.136,bronze,'metal')
    for(let i=-7;i<=7;i++){
      if(!i)continue
      enamel(d,'braid',i*1.542,4.738,.014,1.541,.358,0x814a42)
    }
    for(const k of [0,1])d.rod([0,5.193,.601+k*.179],[0,5.193,.677+k*.179],.264-.032*k,bronze,'metal',12,.246-.023*k)
  })
}

export function dressStalls(d) {
  passage(d)
  booth(d)
  for(const z of [-8.982,-5.535,-2.116,.961]){
    d.block(0,6.264,z,23.574,.096,.111,0x311526,'metal')
    d.block(0,6.245,z,23.582,.023,.048,bronze,'metal')
  }
  for(const s of sides){
    sideWall(d,s)
    for(const u of [3.423,9.183])d.block(u*s,6.232,-4.767,.038,.022,13.251,bronze,'metal')
    for(let j=-2;j<=2;j++)roundel(d,'rosework',s*6.363,6.274,-4.69+j*2.81,1.21,0x693c32,true)
  }
}
