import { TAU, HALF, sin, cos, random } from './draft.js'
import { paint, wash } from './lapidary.js'
import { lamp } from './ornament.js'
import { print } from './quarterEngraving.js'
import { pair, coal, iron, verdigris, brass, gold, bronze, jade, relief, strut } from './opalLine.js'
import { pavement, posies } from './opalMarket.js'
import { WALK } from './navigation.js'

const rose=0xf48385,lily=0xffbf7d,violet=0x87408b
const colors=[[0x78204b,rose],[0x68152c,lily],[],[0x163e42,0xffbb8d],[],[0x17434f,0x8edef1],[0x184b6c,jade]]
const span=3.017

function lower(d,style,deep,light,id){
  const high=style===3
  const y=high?.627:.332
  const band=id%3===1?'braid':id%3===2?'reedwork':'stream'
  for(const s of pair){
    for(let j=1;j<=3;j++){
      const x=span*s*(j+.5),w=high?2.418:2.556
      d.block(x,.012,.23,w,y,.17,deep,'marble',.046)
      d.block(x,.013,.248,w-.041,.059,.211,bronze,'metal',.025)
      d.block(x,y-.04,.214,w+.02,.067,.262,brass,'metal',.016)
      print(d,band,x,.093,.321,w-.087,Math.min(.377,y-.15),0xb69070)
      if(high)d.panel(x,.496,.32,w-.148,.029,brass,'shade')
      // Corners of the plate glass are pierced with brass clips.
      for(const e of pair){
        const u=x+e*1.026,h=high?.932:.573
        for(let i=0;i<2;i++){
          const v=u-i*.047*e
          d.panel(v,h,.263,.014,.418-.062*i,brass,'metal')
          d.panel(v-.174*e,h+.01+i*.046,.264,.371,.016,0x8e6946,'shade')
        }
        d.panel(u-.108*e,h+.154,.264,.027,.027,light,'shade')
      }
    }
    for(let j=1;j<=4;j++){
      const x=s*span*j
      d.block(x,.009,.316,.452,.401,.229,deep,'marble',.042)
      for(const b of [.108,.318])d.block(x,b,.341,.449,.027,.203,brass,'metal',.031)
      d.panel(x,.165,.434,.334,.101,bronze,'metal')
      for(const e of pair)d.panel(x+e*.114,.188,.44,.037,.037,light,'shade')
      const y=j===1?2.832:1.399
      for(const e of pair)d.panel(x+e*.129,.416,.399,.028,y-.441,brass,'metal')
      if(j>1)continue
      d.block(x,.621,.371,.321,.596,.097,bronze,'metal',.029)
      for(let i=0;i<5;i++)d.panel(x,.689+i*.097,.429,.242,.053,coal,'shade')
    }
  }
}

// Enamel hanging sign, flanked by removable blown-glass milk globes.
// All attachments return to a pier, clear of the shop awning and stoop.
function hanger(ctx,d,x,id,deep,c,style){
  const y=style===0?2.797:style===3?3.061:3.381,z=1.727
  strut(d,[x,y+.56,.224],[x,y+.56,3.139],.048)
  if(style===3){
    for(const v of [.414,1.65])strut(d,[x,3.809,v],[x,y+.56,v],.029,brass)
  }else{
    strut(d,[x,y+(style===0?1.059:1.459),.224],[x,y+.56,2.891],.034,bronze)
    strut(d,[x,y+.96,.254],[x,y+.56,1.694],.021)
  }
  for(const v of [.683,2.71])strut(d,[x,y+.253,v],[x,y+.56,v],.022)
  d.block(x,y-.315,z,.144,.631,2.579,brass,'metal',.051)
  d.block(x,y-.26,z,.163,.52,2.441,deep,'marble',.054)
  for(const s of pair)d.at(x+s*.089,y,z,s*HALF,()=>{
    print(d,'bay'+id,0,-.218,0,2.358,.444)
    for(const k of [-1,0,1])d.panel(k*.056,-.369,.017,.024,.074,c,'shade')
  })
  d.column(x,y-.181,3.092,.057,.814,brass,'metal',.057,8)
  d.ball(x,y-.17,3.09,.173,.244,.173,c,'diffuser',9)
  for(let j=0;j<4;j++){
    const a=j*HALF
    const p=(u,v)=>[x+u*cos(a),y-.17+v,3.09+u*sin(a)]
    strut(d,p(.073,.221),p(.179,0),.013,brass)
    strut(d,p(.179,0),p(.074,-.219),.012,bronze)
  }
  d.column(x,y-.507,3.092,.037,.13,brass,'metal',.116,8)
  ctx.glow(...d.world(x,y-.169,3.086),c,1.926,.196,'plate')
  relief(ctx,d,x,y-.447,1.72,.199,1.089,2.924)
}

function casement(ctx,d,id,kind,style,s,c,light){
  // Copper vents, fitted night glass and small enamel inserts fill the
  // broad dark band above the actual cabinets. Main name stays visible.
  const h=style===2?5.116:4.845
  const home=style===3?5.361:h
  const base=style===2?1.027:1.169
  for(const a of pair){
    for(let j=1;j<=3;j++){
      const x=a*(j+.5)*span,y=home
      d.block(x,y,.294,2.641,base,.342,coal,'marble',.067)
      const b=y+.127,u=b+base-.261
      wash(d,x,b,.488,2.347,base-.261,0x232036,c)
      d.block(x,y+.022,.488,2.731,.082,.091,bronze,'metal')
      if(kind===3){
        const c=(b+u)*.5
        for(let k=0;k<7;k++){
          const v=k*TAU/7
          const at=(r,a)=>[x+.967*r*cos(a),c+.392*r*sin(a),.527]
          paint(d,[at(.131,v),at(.658,v-.289),at(1,v),at(.658,v+.289)],
            [bronze,0x58565f,k%2?light:jade,0x353e48])
        }
        d.ball(x,c,.531,.091,.111,.068,gold,'shade',5)
      }else if(kind===5){
        for(const s of pair)for(let i=0;i<3;i++){
          const y=b+i*.157
          paint(d,[[x,y,.532],[x+s*.197,y+.19,.567],[x+s*1.041,y+.267,.508],
            [x+s*.889,y+.146,.563]],[0x3a3852,i===2?light:brass,0x75a5bf,0x0e3744])
        }
        d.panel(x,b,.56,.033,.422,brass,'shade')
      }else if(kind===1&&id===8){
        for(let k=-2;k<=2;k++){
          const v=x+.423*k,m=(b+u)*.5
          paint(d,[[v,b+.08,.504],[v+.191,m,.524],[v,u-.096,.504],[v-.19,m,.511]],
            [bronze,brass,k%2?light:rose,0x773034])
        }
      }else for(let k=-4;k<=4;k++){
        const p=x+.256*k,q=x+.1*k
        paint(d,[[q-.023,b,.502],[p-.042,u,.496],[p+.022,u,.496],[q+.023,b,.502]],
          [bronze,k%2?light:brass,brass,coal])
      }
      if(j===2&&a===-s){
        d.block(x,y+.258,.551,2.586,.629,.133,brass,'metal')
        print(d,'bay'+id,x,y+.321,.623,2.438,.471)
      }else if(kind<2&&id!==8||kind===6)for(let k=-1;k<=1;k++){
        d.block(x+.128*k,b+.036,.538,.061,.201+(k===0?.157:0),.074,light,'shade')
      }
    }
    const x=2.926*a
    for(let k=0;k<3;k++){
      const p=(3.096+k*.109)*a
      d.block(p,4.531-k*.106,.537,.064,1.617+.21*k,.142,k===1?light:brass,k===1?'shade':'metal')
    }
    d.block(x,6.283,.352,5.492,.119,.738,iron,'marble',.03)
    d.panel(x,6.314,.743,5.333,.025,light,'shade')
  }
  // Offset the local pool to show the texture on passing faces.
  lamp(ctx,...d.world(-s*4.668,3.198,1.782),light,2.781,.055,6.06,1.24,'plate')
  hanger(ctx,d,s*(style===0?2.838:3.177),id,c,light,style)
}

function flowerBox(ctx,d,id,s,c){
  const x=s*6.057
  const rand=random(id*31+261)
  d.at(x,6.52,.685,0,()=>{
    d.block(0,0,0,5.616,.314,1.32,c,'marble',.143)
    d.block(0,.324,0,5.583,.079,1.292,brass,'metal',.104)
    for(let j=-3;j<=3;j++){
      d.column(j*.732,.401,.017,.244,.386,verdigris,'marble',.312,8)
      posies(d,j*.732,.646,.021,1.082,7,(j+id+4)%5,rand)
      if(j%2===0){
        strut(d,[j*.73,-.812,-.389],[j*.73,.01,.53],.043,brass)
        const count=7+Math.floor(8*rand())
        for(let k=0;k<count;k++){
          const w=.187-.007*k
          const x=j*.73+.164*sin(k*.857),y=.966-k*.13
          paint(d,[[x-w,y,.61],[x,y-w,.83],[x+w,y,.664],[x,y+w,.734]],[0x254436,0x638269,0x244449,0x7c8259])
          if(k%2===1)d.ball(x,y,.798,w*.571,w*.654,w*.445,k%3?violet:rose,'shade',5)
        }
      }
    }
    relief(ctx,d,0,0,0,5.661,1.308,1.331)
  })
}

function silkCurtain(d,x,y,z,width,drop,c,e){
  // Pleated fabric takes a catenary silhouette. Lower gilt tassels
  // return to a real pair of brass bosses outside the oculus.
  let before
  for(let j=0;j<=28;j++){
    const f=j/28,bend=sin(Math.PI*f),depth=z+.164*sin(TAU*f*7)
    const a=[x+(f-.5)*width,y-.517*bend,depth]
    const b=[a[0],y-.207-drop*bend,depth+.217]
    const knot=[b[0],b[1]-.058,b[2]+.018]
    const glow=j%4===1?e:j%4===0?c:0x280f27
    if(before){
      paint(d,[before.a,a,b,before.b],[before.glow,glow,c,before.glow])
      paint(d,[before.b,b,knot,before.knot],[brass,gold,bronze,brass])
    }
    if(j%4===2)d.ball(b[0],b[1]-.119,b[2],.047,.079,.055,gold,'shade',5)
    before={a,b,knot,glow}
  }
  for(const s of pair)d.block(x+width*.5*s,y-.437,z-.258,.172,.661,.791,bronze,'metal')
}

export function dressBay(ctx,d,id,kind,style){
  const [deep,light]=colors[kind],s=id%4<2?-1:1
  d.at(0,WALK,0,0,()=>{
    lower(d,style,deep,light,id)
    pavement(ctx,d,kind,id,s)
  })
  casement(ctx,d,id,kind,style,s,deep,light)
  if(kind===3)flowerBox(ctx,d,id,s,deep)
  if(kind<=1)for(const e of pair)
    silkCurtain(d,e*7.524,7.769,.733,8.496,1.273,deep,id%2?0x993344:0x703458)
}
