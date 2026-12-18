import { Form, clamp, cos, max, smooth, tint } from './form.js'
import { wardrobe } from './tailor.js'

// Across the avenue only the outer cut, hat band and a few blocks of colour
// remain legible. Keep the live joints, so a moving figure never breaks stride.
export function silhouette(style,rig) {
  const f=new Form(true),c=wardrobe(style)
  const {woman,walking,overcoat}=style
  const cloth=woman?c.dress:c.coat
  const skin=tint(c.shade,c.skin,.39)
  const hem=woman?(walking?.516:.034):overcoat?.476:.792
  const waist=(x,y)=>{
    if(y<.88 && hem<.78) {
      if(!walking && !overcoat)return [rig.hip,rig.skirt,1-smooth(y/.86)]
      return [rig.hip,rig.legs[x<0?-1:1].hip,.78*smooth((.88-y)/.42)]
    }
    return [rig.hip,rig.chest,smooth((y-.97)/.27)]
  }
  f.at(waist)
  const sections=woman?[
    [hem,.267,.25,-.061],[.706,.173,.148,-.035],[.881,.186,.138,-.014],
    [1.083,.125,.1],[1.268,.165,.159,.015],[1.353,.158,.127,.009]
  ]:[
    [hem,overcoat?.244:.199,overcoat?.195:.157,overcoat?-.035:-.021],
    [.925,.192,.141,-.01],[1.112,.166,.122,-.004],[1.328,.224,.152],
    [1.424,.25,.132],[1.466,.215,.105],[1.492,.102,.089]
  ]
  f.loft(sections,(a,j)=>tint(cloth,woman?0x21162a:c.trim,
    woman?.31+.28*cos(a+1.1):.16*max(0,cos(a-1.6))**4),10)
  f.at(rig.chest)
  if(woman)f.loft([[1.323,.151,.105],[1.429,.198,.101],[1.464,.157,.083],[1.509,.064,.067]],skin,8)
  else {
    f.loft([[1.437,.107,.108,.023],[1.505,.081,.084]],c.shirt,7)
    f.patch([[-.079,1.449,.129],[.079,1.449,.129],[0,1.239,.148]],tint(c.shirt,c.tie,.43))
  }
  f.loft([[1.449,.068,.069],[1.601,.067,.065,.017]],skin,6)
  f.at(rig.head)
  f.loft([[1.548,.049,.061,.049],[1.618,.097,.113,.023],[1.724,.101,.112,.015],
    [1.777,.075,.086,.005]],(a,j)=>j===3?c.hair:tint(c.shade,c.skin,.61*max(0,cos(a+.72))**2),8)
  if(style.hat) {
    f.loft([[1.702,.199,.19,.017],[1.714,.2,.19,.017],[1.717,.109,.123,.02],
      [1.745,.11,.119,.022],[1.811,.099,.108,.023],[1.831,.084,.092,.021]],
      (a,j)=>j===2?c.ribbon:c.hat,10,(p,a)=>{p[1]-=.019*cos(a)})
  } else {
    const rx=woman?.121:.107,rz=woman?.115:.111
    f.loft([[woman?1.548:1.61,rx*.95,rz*.76,-.036],[1.683,rx,rz,-.024],
      [1.752,rx,rz,.007],[1.804,.061,.06]],c.hair,8,
      (p,a,j)=>{if(j<2)p[1]+=.137*max(0,cos(a))**2/(1+j)})
  }
  for(const s of [-1,1]) {
    const leg=rig.legs[s],arm=rig.arms[s]
    const u=s*(woman?.08:.098),x=s*(woman?.194:.239)
    if(walking||!woman) {
      f.at((_,y)=>[leg.hip,leg.knee,clamp((.59-y)/.162)])
      const w=woman?.041:.079
      f.loft([[.076,w,w*1.17,.004,u],[.347,w,w*1.16,-.005,u],[.51,w,w*1.12,.009,u],
        [.623,w*1.09,w*1.27,.001,u],[.946,w*1.23,w*1.46,-.003,u]],woman?0x312033:tint(cloth,0x070a13,.48),6)
    }
    f.at(leg.foot)
    f.loft([[.008,.059,.154,.066,u],[.05,.063,.148,.064,u],[.119,.048,.085,.013,u]],c.shoe,6)
    f.at((_,y)=>[arm.upper,arm.lower,clamp((1.213-y)/.132)])
    const w=woman?.033:.052
    f.loft([[.842,w,w,0,x],[1.115,w*1.19,w*1.26,-.009,x],[1.164,w*1.22,w*1.29,-.009,x],
      [1.342,w*1.37,w*1.51,0,x],[1.419,w*1.54,w*1.8,0,x*.94],[1.463,w*.56,w*.66,0,x*.85]],
      woman?skin:cloth,6)
    f.at(arm.hand)
    f.loft([[.69,.021,.03,.005,x],[.784,.032,.044,0,x],[.86,.029,.032,0,x]],c.shade,5)
  }
  return f.surface()
}