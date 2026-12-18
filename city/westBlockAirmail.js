import * as THREE from 'three'
import { Draft, TAU, cos, sin, tint } from './draft.js'
import { jet, midnight, copper, gilt, ivory, antique, chrome, sides, arc, oval, stamp, star, stud } from './westBlockMetal.js'

// The courier hangs over the postal hall's existing canopy. Its nose
// points along Grand, banked into a brass ring embedded in the parapet.
const yaw=.747,origin=[6.317,9.91,3.28]
const scarlet=0xeb5033,red=0xa12829,blue=0x376884,cream=0xffdfb3,frost=0xcde7d6
const bank=-.127
function wing(d,top){
  const span=top?3.872:3.381,chord=top?1.338:1.157,shift=top?.336:.115,height=top?.83:-.331
  const at=(u,v,h=0)=>{
    const x=u*span,k=Math.abs(u),shape=k<.935?1-.184*k:.833-(k-.935)*3.91
    const y=height+k*.098+Math.sin((v+.5)*Math.PI)*.067+h
    return [cos(bank)*x-sin(bank)*y,sin(bank)*x+cos(bank)*y,shift-.236*k+v*shape*chord]
  }
  const edges=[0,.172,.298,.436,.572,.659,.723,.777,.861,.925,.951,.981,1]
  for(const side of sides){
    for(let j=0;j<edges.length-1;j++){
      const a=side*edges[j],b=side*edges[j+1],tip=j>7||j===5
      const color=tip?scarlet:cream
      for(let k=0;k<3;k++){
        const t=-.5+k/3,u=t+1/3
        d.face([at(a,t),at(b,t),at(b,u),at(a,u)],color,'silkGlass')
        d.face([at(a,t,-.104),at(b,t,-.104),at(b,u,-.104),at(a,u,-.104)],
          tint(tip?scarlet:frost,(k===2?.8:.46)+.018*j),'silkGlass')
        d.rod(at(b,t,-.127),at(b,u,-.127),.014,antique,'brass',4)
        if(j===edges.length-2)d.face([at(b,t),at(b,u),at(b,u,-.104),at(b,t,-.104)],red,'inlay')
      }
      for(const v of [-.5,.5]){
        d.face([at(a,v),at(b,v),at(b,v,-.104),at(a,v,-.104)],tip?red:blue,'inlay')
        d.rod(at(a,v),at(b,v),.024,gilt,'shade',4)
      }
    }
    if(!top)continue
    const lamp=at(side*.914,.433,.043)
    d.ball(...lamp,.137,.066,.099,side<0?0xff3317:0x22d795,'shade',7)
  }
  return at
}

function flyingWires(d){
  const upper=wing(d,true),lower=wing(d,false)
  for(const s of sides){
    for(const u of [.182,.667]){
      for(const v of [-.33,.26])d.rod(upper(s*u,v,-.051),lower(s*u,v),.043,copper,'brass',6)
      d.rod(upper(s*u,-.344,-.071),lower(s*u,.287),.014,gilt,'inlay',5)
    }
    for(const v of [-.212,.202]){
      d.rod(upper(s*.194,v,-.095),lower(s*.671,v),.012,chrome,'inlay',4)
      d.rod(lower(s*.164,v),upper(s*.671,v,-.095),.012,gilt,'inlay',4)
    }
  }
}

function body(d){
  // Tapered fuselage sections with a three-colour cheatline underneath
  // the cockpit. The belly remains visible from the taxi rank.
  const rings=[[-2.344,.112,.102],[-2.158,.178,.174],[-1.411,.213,.261],[-.639,.346,.381],[-.23,.406,.467],
    [.217,.434,.503],[.969,.415,.477],[1.124,.408,.422]]
  const at=(a,[z,w,h])=>[w*cos(a),h*sin(a)+.079,z]
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<16;i++){
    const a=TAU*i/16,b=TAU*(i+1)/16
    const c=i===0||i===7?scarlet:i===8||i===15?blue:j===0||j>5?red:cream
    d.face([at(a,rings[j]),at(b,rings[j]),at(b,rings[j+1]),at(a,rings[j+1])],
      tint(c,.636+.277*Math.abs(sin(a+.385))),'silkGlass')
  }
  d.ball(0,.412,-.47,.316,.247,.389,jet,'shell',11)
  d.ball(0,.489,-.229,.328,.249,.166,0x587b91,'inlay',10)
  d.ball(0,.142,-2.018,1.053,.054,.356,scarlet,'silkGlass',10)
  d.ball(0,.508,-2.112,.054,.552,.326,scarlet,'silkGlass',10)
  for(const s of sides){
    d.rod([s*.212,-.276,.541],[s*.569,-.81,.462],.043,antique,'brass',6)
    d.rod([s*.139,-.264,-.212],[s*.569,-.81,.462],.038,copper,'brass',5)
    d.rod([s*.46,-.815,.466],[s*.679,-.815,.466],.201,jet,'shell',12,.199,true)
    d.rod([s*.479,-.815,.466],[s*.702,-.815,.466],.107,gilt,'inlay',10,.106,true)
    d.rod([s*.063,.343,-2.158],[s*.063,.972,-2.158],.044,ivory,'shade',5)
  }
  d.rod([0,.08,1.042],[0,.08,1.338],.499,scarlet,'silkGlass',20,.504,true)
  d.rod([0,.08,1.323],[0,.08,1.376],.462,midnight,'shell',20,.463,true)
  for(let i=0;i<9;i++){
    const a=i*TAU/9
    d.rod([.116*cos(a),.08+.116*sin(a),1.411],[.391*cos(a),.08+.391*sin(a),1.411],.049,chrome,'inlay',6,.082,true)
    stud(d,.417*cos(a),.08+.417*sin(a),1.487,.026,ivory)
  }
  arc(d,0,.08,1.424,.509,.509,.051,0,TAU,gilt,'shade',28)
  d.rod([0,.08,1.424],[0,.08,1.596],.119,copper,'brass',10)
}

export function airMail(d){
  const [x,y,z]=origin
  const r=2.574
  // The cancellation stamp anchors the suspension arms.
  stamp(d,oval(x,y,r,r),1.031,1.018,midnight)
  stamp(d,oval(x,y,2.151,2.151),1.069,.034,0x173657,'silkGlass')
  arc(d,x,y,1.041,r,r,.069,0,TAU,ivory,'shade',36)
  arc(d,x,y,1.054,r-.164,r-.164,.14,0,TAU,scarlet,'inlay',36)
  for(let i=0;i<36;i++){
    const a=i*TAU/36,b=a+.106
    arc(d,x,y,1.068,r-.176,r-.176,.127,a,b,i%2?frost:blue,'shade',3)
  }
  // Inlaid meridians and one bright mail route, visible from under
  // the lower wing where the aircraft leaves the stamp in silhouette.
  for(const k of [.372,.674,.886,1])arc(d,x,y,1.075+k*.018,k*2.127,2.127,.027,0,TAU,chrome,'inlay',36)
  for(let i=-3;i<=3;i++){
    const v=i*.536
    d.panel(x,y+v,1.103,Math.sqrt(2.127**2-v*v)*2,.029,chrome,'inlay')
  }
  const path=t=>[x-1.466+t*2.879,y-1.227+1.436*sin(t*3.188)+.55*t,1.137]
  for(let i=0;i<18;i++)d.rod(path(i/18),path((i+.587)/18),.027,gilt,'shade',4)
  for(const t of [0,1]){
    const p=path(t)
    arc(d,p[0],p[1],p[2],.183,.183,.022,0,TAU,ivory,'shade',14)
    d.ball(...p,.104,.104,.073,scarlet,'silkGlass',7)
  }
  for(let j=0;j<3;j++){
    const strip=(u,v)=>[x-2.415-3.894*u,y+.719-j*.515+.244*sin(u*TAU)+v,1.108]
    for(let k=0;k<16;k++)d.face([strip(k/16,0),strip((k+1)/16,0),strip((k+1)/16,.136),strip(k/16,.136)],j===0?scarlet:j===1?frost:blue,'silkGlass')
    for(const t of [.48,.966]){
      const [u,v,w]=strip(t,.067)
      d.rod([u,v,.012],[u,v,w],.064,antique,'brass',5)
    }
  }
  for(const s of sides){
    d.rod([x+.831*s,y-.902,1.086],[x-.247,y-.304,z-.357],.081,copper,'brass',7)
    d.rod([x+.453*s,y+1.27,1.083],[x-.283,y+.337,z-.416],.047,gilt,'inlay',6)
    d.rod([x+s*3.237,y-.108,.021],[x+s*3.237,y-.108,.501],.044,antique,'brass',5)
    star(d,x+s*3.237,y-.108,.498,.296,.442,ivory,8)
  }
  d.at(x,y,z,yaw,()=>{flyingWires(d);body(d)})
}

// A windmilling two-blade propeller, deliberately geared slowly enough
// for the painted brass tips to be readable across the tram tracks.
export function propeller(surfaces,site){
  const d=new Draft(surfaces,'Grand • air mail propeller')
  for(const s of sides){
    d.face([[-.047*s,.101*s,0],[-.178*s,.862*s,0],[-.143*s,1.144*s,0],[.037*s,1.158*s,0],[.089*s,.373*s,0],[.053*s,.105*s,0]],gilt,'inlay')
    d.face([[-.144*s,1.026*s,.016],[.047*s,1.041*s,.016],[.037*s,1.158*s,.016],[-.143*s,1.144*s,.016]],ivory,'shade')
  }
  d.ball(0,0,.061,.197,.197,.243,gilt,'inlay',10)
  const bearing=new THREE.Group(),blades=d.finish(bearing)
  const [x,y,z]=origin
  bearing.position.set(-48-x-1.584*sin(yaw),y+.08,-61-z-1.584*cos(yaw))
  bearing.rotation.y=Math.PI+yaw
  site.add(bearing)
  return t=>{blades.rotation.z=1.217+t*.883-.571*cos(t*.623)}
}
