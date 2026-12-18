import { TAU, cos, sin } from './draft.js'
import { wheel } from './movement.js'
import { side, coal, gold, brass, copper, ice, ivory, leaf, cable, bend } from './crownWire.js'
import { boxSign, blinds, counters } from './crownCounter.js'

const sienna=0x9c593a,bronze=0xd98642,honey=0xffcd79,slate=0x1a2841,lapis=0x15455d

// The tailor's lion is a folded bronze relief. A broad, fanned mane
// frames two smaller planes of cheek and a projecting carved muzzle.
// Keep the upper surfaces more polished than the recessed lower planes.
function mask(d){
  for(const s of side){
    const p=(x,y,z)=>[s*x,y,z]
    const plane=(points,c,v)=>leaf(d,points,c,'diffuser',s>0?v.map(q=>q*.79):v)
    const ridge=p(0,.978,1.302),brow=p(.811,.774,1.088)
    const temple=p(1.177,1.063,.731),top=p(0,1.754,.643)
    const bridge=p(.338,.097,1.377),nose=p(.314,-.696,1.83),ear=p(1.376,.682,.357)
    const jaw=p(.893,-1.361,.812),chin=p(0,-1.817,1.012)
    const fang=p(.641,-1.497,1.521),gum=p(0,-1.261,1.922)
    const snout=p(.863,-.951,1.537),tip=p(0,-.658,1.888)
    const cheek=p(1.296,-.403,.987),lip=p(.367,-.573,1.796)
    const corner=p(.986,.07,1.109),socket=p(.689,.392,1.241)
    const crown=p(.607,1.472,.978)
    plane([top,crown,ridge],bronze,[.53,1.31,.822])
    plane([crown,brow,ridge],honey,[.839,.423,.787])
    plane([crown,temple,brow],sienna,[1.24,1.54,.739])
    plane([temple,ear,brow],sienna,[.642,.383,.719])
    plane([ear,corner,brow],bronze,[.43,.524,1.313])
    plane([ridge,brow,bridge],sienna,[.971,1.389,.397])
    plane([brow,corner,socket],bronze,[1.74,.809,.353])
    plane([bridge,socket,brow],honey,[.372,.34,.986])
    plane([bridge,corner,socket],0x2c1b21,[.813,.772,.96])
    plane([bridge,corner,cheek],sienna,[1.33,1.31,.912])
    plane([bridge,cheek,lip],bronze,[.816,1.276,1.044])
    plane([lip,cheek,snout],sienna,[1.12,.74,.643])
    plane([ear,corner,cheek],sienna,[.344,1.264,.681])
    plane([cheek,jaw,snout],sienna,[1.164,.337,.804])
    plane([snout,jaw,fang],bronze,[.563,.364,.916])
    plane([jaw,chin,fang],sienna,[.449,.726,.529])
    plane([p(0,-1.53,1.448),chin,fang],bronze,[.911,.548,.799])
    plane([p(0,.259,1.527),ridge,bridge],bronze,[.811,1.215,.592])
    plane([p(0,.259,1.527),tip,bridge],honey,[.747,.996,.624])
    plane([tip,bridge,lip],bronze,[.852,.566,1.091])
    plane([lip,snout,nose],honey,[.816,.981,.791])
    plane([nose,snout,gum],honey,[1.134,.667,.887])
    plane([nose,gum,p(0,-.923,1.955)],bronze,[.93,.783,.677])
    plane([snout,fang,gum],bronze,[1.041,.416,.819])
    plane([gum,fang,p(0,-1.53,1.448)],0x301e28,[.43,.758,.633])
    const apex=p(0,-.991,2.027)
    leaf(d,[p(0,-.55,1.934),p(.382,-.628,1.913),p(.286,-.856,1.947),apex],coal,'enamel')
    d.rod(p(0,-.56,1.958),p(.363,-.642,1.957),.031,gold,'diffuser',6)
    d.rod(p(0,-1.257,1.928),p(.563,-1.392,1.612),.032,copper,'metal',6)
    const tear=p(.312,.099,1.464),cornerEye=p(.984,.354,1.304)
    leaf(d,[tear,p(.611,.401,1.439),cornerEye,p(.712,.054,1.389)],coal,'enamel')
    d.chain([tear,p(.732,.221,1.457),cornerEye],.066,ivory,'diffuser',7)
    d.chain([bridge,p(.688,.582,1.411),p(1.172,.617,1.181)],.063,brass,'metal',6)
    d.chain([p(.406,-.037,1.411),p(.939,-.209,1.257),p(1.264,-.038,.915)],.026,brass,'metal',5)
    d.chain([p(0,1.672,.792),p(.286,1.103,1.349),p(.091,.717,1.446)],.04,gold,'diffuser',5)
    // Raised ears cast a dark crescent between mane and temple.
    const upper=p(1.974,1.547,.637),fold=p(1.632,1.477,.818)
    plane([brow,fold,ear],sienna,[.814,.89,.31])
    plane([upper,fold,ear],bronze,[1.26,.55,.911])
    d.chain([p(1.049,1.162,.741),p(1.723,1.701,.793),upper,ear],.096,brass,'metal',7)
    d.rod(p(1.313,1.357,.811),p(1.66,1.632,.89),.047,gold,'diffuser',6)
    for(let k=0;k<3;k++){
      const x=.352+.125*k
      d.ball(...p(x,-1.102+.027*k,1.879-.079*k),.027,.03,.038,brass,'metal',6)
    }
    d.rod(fang,p(.621,-1.777,1.463),.093,ivory,'diffuser',6,.016,true)
  }
}

function mane(d){
  wheel(d,0,-.018,.046,2.838,1.191,coal,'metal',36)
  wheel(d,0,-.018,.092,2.714,.106,lapis,'enamel',36)
  for(const [r,c] of [[2.78,brass],[2.914,ice]])cable(d,0,-.018,.14,r,r,0,TAU,.047,c,c===ice?'diffuser':'metal',40)
  for(let j=0;j<30;j++){
    const a=TAU*j/30,q=(r,u,z)=>[r*sin(a)+u*cos(a),r*cos(a)-u*sin(a),z]
    const low=1.053+.326*cos(a*2)
    const tip=3.26+.46*cos(a*10)
    const apex=q(tip,0,.392),base=q(low,0,.567)
    const mid=q(2.114,0,.811)
    for(const s of side){
      const c=s>0?sienna:bronze
      const u=q(2.626,.218*s,.288),t=q(1.432,.164*s,.26)
      leaf(d,[base,t,mid],c,'diffuser',[.356,.617,1.111])
      leaf(d,[t,u,mid],c,'diffuser',[.587,.361,1.168])
      leaf(d,[u,apex,mid],c,'diffuser',[.389,1.419,.932])
    }
    d.rod(apex,mid,.034,j%3?gold:ice,'diffuser',5)
    d.rod(mid,base,.043,brass,'metal',6)
  }
  mask(d)
  // Heavy brass door-knocker ring below the muzzle. Only the lower arc
  // is visible, with the head of the pivot set in the central escutcheon.
  cable(d,0,-1.924,1.905,.726,.753,2.282,TAU+.862,.089,gold,'metal',22)
  for(const s of side)d.ball(s*.491,-1.343,1.884,.151,.154,.131,brass,'metal',8)
}

export function regent(ctx,d,fine){
  if(fine){
    for(const s of side)counters(d,'regent',2,s)
    return
  }
  blinds(ctx,d,'regent')
  d.at(0,9.689,1.314,0,()=>mane(d))
  for(const s of side){
    boxSign(d,'regent',s,7.624*s,4.667,5.018,.948,.765,1)
    for(let j=0;j<8;j++){
      const reach=11.273-.563*j
      const a=[s*(2.246+.162*j),6.243+.436*j,.858]
      const b=[s*reach,6.247+.436*j,.726]
      const points=Array.from({length:13},(_,k)=>{
        const t=k/12
        return [a[0]+(b[0]-a[0])*t,a[1]+.76*sin(t*Math.PI*.692)*j*.134,.856+.371*t]
      })
      bend(d,points,.094,slate,'enamel')
      bend(d,points.map(([x,y,z])=>[x,y+.056,z+.102]),.034,j%3?gold:ice,'diffuser',5)
      const v=points.at(-1)
      wheel(d,v[0],v[1],v[2]+.166,.119,v[2]+.327,brass,'metal',8)
      wheel(d,v[0],v[1],v[2]+.186,.081,.023,j%2?ivory:ice,'diffuser',8)
    }
    // Fluted pilasters hold up the thin, curved returns.
    for(const j of [0,1,2]){
      const x=s*(11.927-j*.261),h=2.314+j*.461
      d.block(x,4.379,.401,.201,h,.614,slate,'enamel',.062)
      d.panel(x,4.521,.722,.061,h-.31,j===1?ice:gold,'diffuser')
    }
  }
  ctx.nav.air(...d.world(0,4.481,.862),1.891,7.911,24.27)
  ctx.nav.air(...d.world(0,5.949,2.215),2.595,7.511,7.921)
}
