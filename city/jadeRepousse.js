import { HALF, TAU, sin, cos, tint } from './draft.js'
import { patch } from './pigment.js'
import { brass, gold, honey, ivory, jade, ice, teal, rose, claret, signs } from './jadeEaves.js'

// The hammered copper work follows the shop's original enamel drawing.
// Measure the dies on the printed plate, allowing for its two-pixel bleed.
const sx=4.95/764, sy=9.075/1404
const at=(x,y,z)=>[(x-384)*sx,(1406-y)*sy,z]
const blue=0x06253a,green=0x34d9b6,white=0xb1ffea,sun=0xffdd84
const line=(d,radius,color,knots,kind='shade')=>{
  for(let j=1;j<knots.length;j++){
    const a=knots[j-1],b=knots[j]
    d.rod(at(...a),at(...b),a[3]??radius,color,kind,6,b[3]??radius)
  }
}
const fan=(d,c,knots,color,low)=>{
  const top=at(...c)
  for(let i=0;i<knots.length;i++){
    const a=at(...knots[i]),b=at(...knots[(i+1)%knots.length])
    patch(d,[a,b,top],[low[i%low.length],low[(i+1)%low.length],color],'shade')
  }
}

// Alternate the beveled scale shoulders and taper the return into the
// fire at the tail. Each ring sits in a plane perpendicular to the spine.
function serpent(d){
  const runs=[
    [355,350,60,399,70,652,349,675,23],
    [349,675,628,698,630,808,379,858,20],
    [379,858,128,908,287,1065,487,1044,18],
    [487,1044,590,1034,644,983,647,891,10]
  ]
  const sections=[]
  for(const [a,b,c,e,f,g,h,i,count] of runs){
    for(let j=0;j<count;j++){
      const p=j/count,q=1-p
      const x=q*q*q*a+3*q*q*p*c+3*q*p*p*f+p*p*p*h
      const y=q*q*q*b+3*q*q*p*e+3*q*p*p*g+p*p*p*i
      const dx=q*q*(c-a)+2*q*p*(f-c)+p*p*(h-f)
      const dy=q*q*(e-b)+2*q*p*(g-e)+p*p*(i-g)
      const length=Math.hypot(dx,dy),u=dx/length,v=dy/length
      const n=sections.length,taper=Math.min(1,.08+n*.093,(71.1-n)*.12)
      const crown=.084+.037*sin(n*.218)+.032*cos(n*.133)
      sections.push((k,z,t=0)=>at(x-v*k*taper+u*t,y+u*k*taper+v*t,.014+taper*(crown+z)))
    }
  }
  const rims=[-67,-58,-45,-27,0,27,45,58,67]
  const height=[-.034,.047,.122,.173,.194,.173,.122,.047,-.034]
  const colors=[0x83301d,sun,0x226570,green,blue,0x32d0b3,0x154153,0xffb342,claret]
  for(let j=1;j<sections.length;j++){
    const a=sections[j-1],b=sections[j]
    for(let k=1;k<rims.length;k++){
      const u=rims[k-1],v=rims[k],lo=height[k-1],hi=height[k]
      const x=colors[k-1],y=colors[k]
      const ridge=j%2?.883:1.027
      patch(d,[a(u,lo),b(u,lo),b(v,hi),a(v,hi)],[x,tint(x,ridge),tint(y,ridge),y],'shade')
    }
    for(const s of signs){
      d.rod(a(56*s,.071),b(56*s,.071),.019,s>0?sun:honey,'lamp',5)
      d.rod(a(37*s,.153),b(37*s,.153),.012,ice,'shade',4)
      if(j<8||j>67||j%2===0)continue
      const high=b(s*18,.238,-1),tip=b(s*2,.211,7)
      patch(d,[a(s*32,.175),a(s*8,.208),high],[blue,teal,s>0?white:ice],'shade')
      patch(d,[a(s*8,.208),tip,high],[teal,green,white],'shade')
      patch(d,[tip,high,b(s*35,.167,5)],[0x116477,ice,blue],'shade')
    }
    if(j<11||j>65||j%2)continue
    const r=a(61,.052),tip=a(j%4?92:106,.101,25),peak=b(66,.134,4)
    patch(d,[r,tip,peak],[claret,sun,rose],'shade')
    patch(d,[r,peak,b(48,.116,9)],[brass,rose,claret],'shade')
    d.rod(r,tip,.014,gold,'metal',5,.004)
  }
}

function visage(d){
  // A red, folded comb behind the horns. The tips return into the
  // lacquer on the billboard and cast a second silhouette from below.
  for(const [x,y,a,b,c,e] of [
    [119,236,285,229,331,284],[75,305,185,303,315,309],
    [119,424,195,365,310,347],[142,478,230,406,330,369],
    [258,535,281,437,350,397],[354,549,375,465,417,418]
  ]){
    const tip=at(x,y,.032),shoulder=at(a,b,.193),root=at(c,e,.263)
    const wing=at(a-5,b+(x<180&&y<330?34:-35),.064)
    patch(d,[tip,shoulder,root],[honey,rose,0x701932],'shade')
    patch(d,[tip,wing,shoulder],[gold,0x511226,0xec3155],'shade')
    patch(d,[root,shoulder,wing],[claret,0xff6e41,0x942035],'shade')
    d.rod(tip,shoulder,.009,sun,'shade',5,.021)
    d.rod(shoulder,root,.02,honey,'shade',5,.036)
  }
  for(const horn of [
    [[366,261,.24,.145],[317,201,.25,.108],[246,167,.222,.083],[188,158,.17,.058],[121,114,.041,.006]],
    [[249,169,.249,.077],[211,131,.188,.056],[198,98,.079,.007]],
    [[440,262,.262,.112],[389,158,.225,.082],[341,134,.18,.051],[298,93,.042,.006]],
    [[395,170,.232,.061],[373,122,.18,.049],[324,83,.055,.006]]
  ]){
    line(d,.05,gold,horn,'metal')
    line(d,.017,sun,horn.map(([x,y,z,r])=>[x,y,z+r,.004+.16*r]))
  }
  fan(d,[412,310,.421],[[242,246,.096],[305,294,.241],[334,262,.226],
    [408,235,.255],[483,272,.29],[512,312,.26],[462,369,.287],
    [426,417,.15],[371,382,.18],[349,357,.195],[304,323,.197]],ice,
    [teal,blue,green,0x063343,0x18435a,0x108478])
  fan(d,[564,256,.461],[[467,278,.291],[542,217,.202],[613,199,.142],[662,267,.17],
    [581,305,.333],[533,323,.327],[465,349,.318]],0x37bea2,[blue,teal,jade,0x14393f])
  fan(d,[480,382,.324],[[561,310,.222],[460,329,.219],[430,371,.24],[469,403,.19],
    [515,404,.184],[552,357,.074],[509,384,.212]],rose,[claret,0x441425,0xb82526])
  line(d,.018,ice,[[240,246,.127],[303,303,.251],[334,266,.233],[408,232,.261],
    [479,263,.319],[538,219,.219],[598,206,.215],[644,252,.192],[657,273,.17]])
  line(d,.021,sun,[[342,278,.344],[378,256,.359],[412,254,.381],[454,276,.414],
    [481,277,.365],[501,260,.331,.006]])
  line(d,.015,honey,[[440,369,.266],[472,392,.324],[521,393,.256],[554,356,.12,.004]])
  d.ball(...at(415,287,.418),.17,.121,.064,blue,'metal',12)
  d.ball(...at(421,284,.474),.109,.099,.052,tint(sun,1.56),'lamp',12)
  d.ball(...at(427,284,.517),.039,.083,.019,blue,'metal',9)
  d.ball(...at(435,277,.538),.023,.028,.018,ivory,'shade',6)
  d.ball(...at(594,246,.381),.113,.064,.045,blue,'metal',10)
  line(d,.017,sun,[[549,248,.442,.006],[577,225,.425],[612,227,.342]])
  for(const [x,y,z,sign] of [[598,297,.352,1],[521,321,.351,1],[501,390,.292,-1]]){
    line(d,.01,ivory,[[x-6,y,z,.066],[x+2,y+30*sign,z+.021,.004]])
  }
  // Two free-standing wire whiskers curl in front of the mane.
  line(d,.012,sun,[[606,275,.42,.022],[658,271,.47],[690,294,.498],[688,331,.521],
    [641,383,.513],[628,422,.462],[650,458,.427],[688,456,.413],[699,432,.371],[681,417,.354],[659,426,.342,.004]])
  line(d,.012,ivory,[[468,332,.43,.024],[424,368,.509],[378,376,.552],
    [319,368,.567],[270,401,.51],[247,465,.482],[272,505,.442],[342,524,.378],
    [383,505,.336],[391,475,.296],[375,465,.263],[366,484,.212,.004]])
}

export function repousse(d){
  d.at(33.21,4.15,-81.21,-HALF/2,()=>{
    serpent(d)
    visage(d)
    const center=at(555,479,.063)
    for(let j=0;j<18;j++){
      const angle=j*TAU/18
      const p=(r,z,t=0)=>[center[0]+r*cos(angle+t),center[1]+r*sin(angle+t),z]
      d.rod(p(.424,.098),p(.565,.105),.021,j%2?brass:sun,j%2?'metal':'shade',5,.011)
      d.rod(p(.383,.108),p(.383,.108,TAU/18),.019,honey,'lamp',5)
    }
  })
}
