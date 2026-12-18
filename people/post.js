import { cos, sin, max, tint } from './form.js'
import { disc, lettering, rim, stripe } from './coachTrim.js'

const red=0x741325, dark=0x371525, black=0x110e1e
const cream=0xffdb97, brass=0xb2713e, silver=0x747c90
const sides=[-1,1]

function insignia(f,place,y,k=1) {
  // A winged letter below a three-point crown.
  const point=(a,b)=>place(a*k,b*k+y)
  const paint=(p,c)=>f.patch(p.map(([a,b])=>point(a,b)),c)
  for(const s of sides) {
    for(let j=0;j<3;j++) {
      const x=s*(.33-j*.053),h=.035-j*.026
      paint([[.102*s,h],[x,h],[x-.034*s,h-.014],[.102*s,h-.014]],j===1?brass:cream)
    }
  }
  stripe(f,point,rim(0,0,.08,.041,.004),.009*k,cream)
  stripe(f,point,[[-.079,.038],[0,-.01],[.079,.038]],.009*k,cream)
  paint([[-.038,.054],[-.055,.097],[-.024,.08],[0,.114],[.024,.08],[.055,.097],[.038,.054]],cream)
}

function sign(f,s,detail) {
  const at=d=>(x,y)=>[s*(.813+d),y,-1.415-x*s]
  const frame=rim(0,1.452,.754,.353,.069)
  f.patch(frame.slice(0,-1).map(([x,y])=>at(.001)(x,y)),red)
  stripe(f,at(.004),frame,.013,brass)
  if(detail) {
    stripe(f,at(.004),rim(0,1.452,.727,.327,.066),.007,cream)
    insignia(f,at(.007),1.631,1.028)
    for(const sign of sides){
      for(const x of [.619,.662])disc(f,at(.008),x*sign,1.629,.01,.01,brass,6)
      stripe(f,at(.006),[[.085*sign,1.22],[.539*sign,1.22]],.009,brass)
    }
    f.patch([at(.007)(-.057,1.22),at(.007)(0,1.204),at(.007)(.057,1.22),at(.007)(0,1.236)],cream)
  }
  lettering(f,at(.008),'ROYAL POST',0,1.397,1.318,.173,.022,cream)
}

function doors(f,c,detail) {
  const at=d=>(x,y)=>[-x,y,-2.421-d]
  const surround=rim(0,1.201,.615,.607,.063)
  f.patch(surround.slice(0,-1).map(([x,y])=>at(.001)(x,y)),dark)
  stripe(f,at(.005),surround,.012,brass)
  for(const s of sides) {
    const x=.294*s
    const panel=rim(x,1.203,.284,.561,.046)
    f.patch(panel.slice(0,-1).map(([u,v])=>at(.004)(u,v)),c.body)
    const light=rim(x,1.52,.217,.16,.037)
    f.patch(light.slice(0,-1).map(([u,v])=>at(.012)(u,v)),0x172338)
    stripe(f,at(.015),light,.016,brass)
    if(!detail)continue
    stripe(f,at(.01),panel,.012,red)
    stripe(f,at(.016),rim(x,1.52,.188,.132,.022),.005,silver)
    for(const h of [.779,1.683]){
      f.stroke([at(.016)(.489*s,h),at(.018)(.637*s,h)],.014,black,5)
      f.stroke([at(.023)(.591*s,h-.041),at(.023)(.591*s,h+.041)],.017,brass,5)
    }
    stripe(f,at(.012),rim(x,1.002,.219,.248,.028),.01,brass)
    lettering(f,at(.015),s===1?'P':'R',x,1.035,.133,.167,.019,cream)
    for(const k of sides)stripe(f,at(.015),[[x+k*.104,1.039],[x+k*.161,1.039]],.011,cream)
  }
  if(detail) {
    f.stroke([at(.03)(0,.752),at(.03)(0,1.675)],.021,black,6)
    f.stroke([at(.024)(-.138,1.217),at(.072)(-.076,1.232),at(.072)(.07,1.232),at(.024)(.137,1.217)],.016,brass,6)
    f.oval(0,1.186,-2.469,.03,.041,.017,brass,8,4)
    f.oval(0,1.181,-2.484,.008,.014,.004,black,6,3)
  }
}

// A coachbuilt parcel body shares the running gear and lamp coordinates
// of the short saloons. Rounded corners roll into a stepped canvas roof.
export function mailVan(f,c,detail) {
  const sections=[
    [-2.413,.632,1.859],[-2.388,.723,1.92],[-2.325,.793,1.949],[-2.25,.813,1.956],
    [-.603,.813,1.956],[-.512,.787,1.932],[-.461,.721,1.88],[-.454,.66,1.797]
  ]
  const panel=[[-.88,.565],[.88,.565],[.98,.659],[1,.862],[1,1.838],[.985,1.898],
    [.877,1.939],[0,1.956],[-.877,1.939],[-.985,1.898],[-1,1.838],[-1,.862],[-.98,.659]]
  f.grid(panel.length,sections.length-1,(a,j,i)=>{
    const [z,w,h]=sections[j],[x,y]=panel[i]
    return [x*w,y+(h-1.956)*max(0,(y-.862)/1.094),z]
  },(a,j,i,p)=>tint(c.body,dark,p[1]<.88?.54:.05),true,true)
  const roof=[[-2.418,.641,1.853,1.9],[-2.372,.781,1.857,1.985],[-2.259,.836,1.87,2.035],
    [-.64,.836,1.87,2.035],[-.488,.794,1.854,1.998],[-.409,.703,1.796,1.928]]
  const barrel=(rows,n)=>f.grid(n,rows.length-1,(a,j)=>{
    const [z,w,low,high]=rows[j],t=sin(a),u=cos(a)
    return [-w*Math.sign(t)*Math.abs(t)**.55,low+(high-low)*(.5+.5*Math.sign(u)*Math.abs(u)**.63),z]
  },(a,j)=>tint(c.roof,cream,.28*max(0,cos(a-.51))**2),true,true)
  barrel(roof,detail?20:12)
  barrel([[-.484,.699,1.698,1.854],[-.331,.716,1.708,1.872],[.261,.677,1.718,1.842],
    [.463,.622,1.731,1.813],[.567,.612,1.729,1.759]],detail?16:10)
  for(const s of sides){
    const x=s*.818
    sign(f,s,detail)
    f.patch([[s*.728,1.02,-.432],[s*.629,1.729,-.466],
      [s*.782,1.854,-.524],[s*.81,1.017,-.558]],c.body,s<0)
    f.stroke([[x,1.01,-.559],[x,1.01,-2.269],[s*.743,1.008,-2.369]],.012,c.line,detail?6:4)
    f.stroke([[x,1.857,-.601],[x,1.857,-2.266],[s*.744,1.857,-2.375]],.021,dark,detail?6:4)
    if(!detail)continue
    f.stroke([[s*.789,.877,-.477],[s*.81,1.025,-.55],[s*.81,1.82,-.55]],.013,dark,6)
    f.stroke([[s*.629,1.725,-.464],[s*.623,1.737,.445],[s*.598,1.73,.555]],.014,c.line,6)
    f.stroke([[x,1.05,-.608],[x,1.05,-2.243]],.006,c.line,5)
    for(let i=1;i<=2;i++){
      const u=s*.275*i,h=2.042-.004*i*i
      f.stroke([[u,h-.083,-2.375],[u,h,-2.239],[u,h,-.643],[u,h-.064,-.488]],.012,brass,5)
    }
  }
  doors(f,c,detail)
}
