import { HALF, TAU, sin, cos, tint, random, rectangle } from './draft.js'
import { plaque } from './cellarPrint.js'

const sides=[-1,1]
const soot=0x171321,teal=0x155055,brass=0xda9754,copper=0x995e3a,rope=0xc49361
const warm=0xffca78,planks=0x6e4034,white=0xe4ce9e,crimson=0x9c392d

function helm(d) {
  // A brass telegraph and a real wheel, seen through the dark openings
  // between the front sashes. The lit chart lies behind both controls.
  const axis=[-.376,2.104,-.264],point=(i,r=.236)=>
    [axis[0]+r*cos(i*TAU/16),axis[1]+r*sin(i*TAU/16),axis[2]]
  d.block(-.367,1.794,-.437,.17,.347,.16,soot,'iron',.031)
  d.rod([-.376,2.021,-.488],axis,.049,copper,'brass',7)
  for(let i=0;i<16;i++){
    d.rod(point(i),point(i+1),.025,planks,'oak',6)
    if(!(i%2)){
      d.rod(axis,point(i),.018,brass,'brass',5)
      d.rod(point(i),point(i,.28),.021,soot,'oak',5)
    }
  }
  d.button(...axis,.068,brass,'brass',10)
  d.button(axis[0],axis[1],axis[2]+.049,.034,teal,'enamel',7)
  d.column(.731,1.837,-.218,.091,.292,copper,'brass',.053,7)
  d.rod([.731,2.105,-.304],[.731,2.105,-.164],.139,brass,'brass',10,.149,true)
  d.button(.731,2.105,-.157,.104,white,'milk')
  d.rod([.772,2.138,-.133],[.847,2.264,-.113],.016,soot,'iron',5)
  d.block(.839,2.241,-.117,.064,.05,.07,planks,'oak',.019)
  d.panel(.147,1.957,-.776,.746,.446,0xf9dca6,'cloth')
  d.panel(.147,1.979,-.765,.641,.343,0xafa996,'cloth')
  for(let i=-2;i<=2;i++)d.panel(.147+i*.114,1.978,-.758,.013,.347,copper,'brass')
  d.block(0,1.784,-.365,3.533,.078,.88,planks,'oak')
  d.column(-.917,2.424,-.436,.116,.172,warm,'light',.054,9)
  d.column(-.917,2.593,-.436,.032,.126,copper,'brass',.039,7)
}

function wheelhouse(d,cols,w,front){
  const W=w*cols
  d.block(0,1.668,.016,W+.122,.152,.176,teal,'enamel',.041)
  d.block(0,1.793,.054,W+.057,.072,.19,brass,'brass',.031)
  d.block(0,2.617,.039,W+.139,.082,.157,copper,'brass')
  for(let i=0;i<=cols;i++){
    const x=(i-.5*cols)*w
    d.block(x,1.834,.044,.083,.798,.108,planks,'oak')
    d.panel(x,1.891,.103,.026,.705,brass,'brass')
    if(i===cols)break
    const u=x+w*.5,dark=(i===0||i===cols-1)&&front
    const light=tint(warm,dark?.247:.534+.183*cos(i*4.36))
    const recess=front?.806:0
    d.panel(u,1.848,.018-recess,w-.037,.775,light,'pane')
    d.panel(u,1.873,.026-recess,w-.131,.479,tint(light,.743),'milk')
    d.panel(u,2.304,.067,w-.026,.045,planks,'oak')
    d.panel(u,2.512+.016*sin(i),.061,w-.091,.076,tint(warm,.83),'milk')
    if(front)d.panel(u,2.343,.018,w-.032,.265,tint(light,.626),'pane')
    if(!dark)d.panel(u,1.94,.045-recess,w-.117,.037,brass,'brass')
    if(dark||i===2){
      d.ridge([x+.06,1.877,.069],[x+w-.117,2.254,.071],.023,soot,'iron')
      d.ridge([u,1.874,.071],[u+.107,2.219,.079],.017,brass)
    }
  }
  for(const s of sides){
    d.block(s*(W*.5-.222),.69,.012,.104,.989,.128,copper,'oak')
    d.panel(s*(W*.5-.224),.739,.082,.05,.672,brass,'brass')
  }
  if(front){
    helm(d)
    d.block(0,.872,.036,1.833,.547,.186,soot,'iron',.056)
    plaque(d,6,0,.916,.138,1.738,.447)
    for(const s of sides){
      d.block(s*1.209,.833,.045,.357,.752,.107,teal,'enamel')
      for(let j=0;j<6;j++)d.panel(s*1.209,.942+j*.097,.11,.283,.056,copper,'brass')
    }
  }else{
    plaque(d,33,0,.949,.036,.457,.457)
    d.block(0,.729,.057,W-.376,.084,.14,soot,'iron')
  }
}

function pilot(d){
  d.block(0,.593,0,2.511,1.199,3.984,teal,'enamel',.226)
  d.block(.421,1.778,0,1.668,.993,3.971,planks,'oak',.2)
  for(const s of sides){
    d.block(-.759,1.746,1.853*s,1.007,1.023,.221,teal,'enamel',.09)
    d.block(-1.157,1.71,1.771*s,.243,1.062,.242,planks,'oak',.047)
  }
  d.block(0,.715,0,2.572,.088,4.031,white,'enamel',.251)
  d.block(0,1.659,0,2.57,.117,4.033,copper,'oak',.245)
  d.block(0,2.692,0,2.792,.186,4.221,soot,'iron',.286)
  d.block(0,2.871,0,2.857,.092,4.283,brass,'brass',.273)
  d.block(0,2.943,0,2.778,.072,4.146,teal,'enamel',.293)
  d.at(0,0,0,-HALF,()=>d.at(0,0,1.256,0,()=>wheelhouse(d,6,.572,true)))
  for(const s of sides)d.at(0,0,1.992*s,s<0?Math.PI:0,()=>wheelhouse(d,3,.641,false))
  d.at(1.258,0,0,HALF,()=>wheelhouse(d,5,.678,false))
  // Chime whistle, exhaust cowl and a short supporting stay on each side.
  d.column(.587,3.002,.957,.184,.907,soot,'iron',.143,10)
  d.column(.587,3.896,.957,.192,.076,brass,'brass',.212,10)
  d.column(.587,3.966,.957,.097,.098,soot,'iron',.238,10)
  for(const s of sides){
    const x=.294+.167*s
    d.column(x,2.993,-1.133,.101,.153,copper,'brass',.078,6)
    d.column(x,3.129,-1.133,.062,.304,brass,'brass',.067,6)
    d.rod([x+.138,3.331,-1.133],[x-.242,3.336,-1.133],.053,brass,'brass',9,.112,true)
    d.rod([x-.238,3.336,-1.133],[x-.249,3.336,-1.133],.079,soot,'iron',9,.082,true)
    d.rod([-.358,4.461,0],[-.577,3.006,1.647*s],.016,copper,'brass',4)
  }
  d.column(-.359,3.003,0,.173,.169,brass,'brass',.139,8)
  d.column(-.359,4.524,0,.177,.068,brass,'brass',.157,8)
  d.column(-.359,2.941,0,.071,1.81,soot,'iron',.061,7)
  d.column(-.359,4.574,0,.126,.237,0xff3326,'light',.129,9)
  d.column(-.359,4.807,0,.167,.056,soot,'iron',.077,8)
}

function freight(d){
  const r=random(9178)
  const pile=new Map()
  const key=(i,j)=>i*7+j
  for(let i=-2;i<=3;i++)for(let j=-1;j<=1;j++){
    const layers=1+Math.floor(2.741*r())
    const tones=Array.from({length:layers},()=>[0x8f623e,0xb37446,0x526361][Math.floor(r()*3)])
    pile.set(key(i,j),tones)
  }
  for(let i=-2;i<=3;i++)for(let j=-1;j<=1;j++){
    const u=i*1.946,v=j*1.327,tones=pile.get(key(i,j)),layers=tones.length
    for(let k=0;k<layers;k++){
      const col=tones[k]
      const id=i+6*j+18*k+15
      const face=(w,z)=>{
        for(let m=0;m<5;m++)d.panel(0,.11+.214*m,z,w-.093,.209,tint(col,.693+.27*cos(m+id)),'oak')
        for(const h of [.042,1.121])d.block(0,h,z+.028,w-.062,.112,.081,copper,'oak')
        for(const s of sides){
          d.block(s*w*.33,.022,z+.048,.076,1.22,.093,soot,'iron')
          d.panel(s*w*.33,1.026,z+.101,.099,.128,brass,'brass')
          d.panel(s*w*.33,.116,z+.101,.089,.042,copper,'brass')
        }
        if(id%3===2){
          d.block(.016,.607,z+.044,.418,.318,.06,0xb8966e,'cloth',.021)
          plaque(d,16+id,.016,.623,z+.081,.285,.275)
        }else{
          const s=id%2?1:-1
          d.ridge([s*(w*.302),.16,z+.061],[-s*(w*.302),1.129,z+.061],.07,planks,'oak')
          if(id%4===1)plaque(d,8,-.14,.271,z+.081,.51,.145)
        }
      }
      d.at(u,.617+1.296*k,v,0,()=>{
        d.block(0,0,0,1.89,1.253,1.286,col,'oak',.061)
        for(const s of sides){
          if(!pile.get(key(i,j+s))?.[k])d.at(0,0,0,s>0?0:Math.PI,()=>face(1.88,.659))
          if(!pile.get(key(i+s,j))?.[k])d.at(0,0,0,s*HALF,()=>face(1.263,.953))
        }
        if(k===layers-1)for(const s of sides)
          d.block(s*.62,1.244,0,.074,.039,1.267,soot,'iron')
      })
    }
  }
}

function bow(d){
  const lip=rectangle(19.88,5.813,1.569)
  lip.forEach(([x,z],i)=>{
    const [u,v]=lip[(i+1)%lip.length]
    d.rod([x,.56,z],[u,.56,v],.052,copper,'brass',5)
    d.rod([x,.422,z],[u,.422,v],.022,brass,'brass',5)
  })
  for(const s of sides){
    d.at(-9.298,.181,1.93*s,-HALF+.797*s,()=>{
      d.rod([0,0,-.17],[0,0,.109],.191,brass,'brass',12,.184,true)
      d.button(0,0,.119,.138,soot,'iron',11)
      d.button(0,0,.213,.081,teal,'enamel',10)
    })
    const arc=(k,j)=>[-8.679+(.179+.024*k)*cos(TAU*j/12),.809+.046*k,-1.224+.035+.187*sin(TAU*j/12)]
    if(s<0)for(let k=0;k<3;k++)for(let j=0;j<12;j++)
      d.rod(arc(k,j),arc(k,j+1),.029,rope,'cloth',4)
    d.rod([-9.169,1.061,s*1.459],[-9.251,1.23,.341*s],.024,brass,'brass',5)
    d.rod([-9.252,.588,.34*s],[-9.252,1.292,.34*s],.047,teal,'enamel',5)
    d.column(-9.252,1.288,.34*s,.061,.061,brass,'brass',.033,7)
  }
  d.at(-9.943,.007,0,-HALF,()=>{
    d.panel(0,.013,.022,2.208,.054,copper,'brass')
    d.panel(0,.301,.021,2.213,.049,brass,'brass')
    for(let k=-5;k<=5;k++)d.button(.21*k,.189,.023,.022,copper)
  })
  d.block(-9.046,.603,0,.961,.152,.517,copper,'brass',.099)
  d.column(-9.103,.737,0,.151,.254,teal,'enamel',.187,9)
  d.column(-9.103,.982,0,.202,.086,copper,'brass',.183,9)
  d.column(-9.103,1.052,0,.152,.063,brass,'brass',.098,10)
}

// Docked at berth 18. Preserve the existing waterline and lanterns.
export function lighter(d){
  d.at(314,0,104,0,()=>{
    d.solid(0,-1.389,0,rectangle(18.65,5.389,1.337),1.358,0x743043,'enamel',1.062)
    d.block(0,-.062,0,19.847,.541,5.751,0x192130,'iron',1.544)
    d.block(0,.407,0,19.946,.198,5.819,planks,'oak',1.573)
    d.at(-6.399,0,0,0,()=>pilot(d))
    bow(d)
    freight(d)
    for(const s of sides){
      d.block(0,.552,s*2.712,16.916,.262,.241,soot,'iron')
      d.rod([8.41,.514,s*1.578],[9.96,.832,s*1.842],.046,rope,'cloth',5)
      d.at(-7.846,.617,s*1.957,0,()=>{
        d.column(0,0,0,.129,.223,soot,'iron',.088,7)
        d.column(0,.218,0,.059,1.354,copper,'brass',.042,7)
        d.column(0,1.546,0,.106,.079,brass,'brass',.119,8)
        d.column(0,1.616,0,.098,.193,tint(s>0?0xff3326:0x70fdea,1.53),'light',.11,9)
        d.column(0,1.805,0,.142,.073,soot,'iron',.029,7)
      })
      d.block(0,.279,2.883*s,16.606,.093,.09,white,'enamel')
      d.block(0,.632,2.842*s,16.241,.07,.085,brass,'brass')
      for(let j=-4;j<=4;j++){
        const x=1.943*j
        d.rod([x,.092,s*2.715],[x,.092,s*2.934],.364,soot,'iron',12,.373,true)
        d.rod([x,.092,s*2.932],[x,.092,s*2.947],.171,copper,'brass',9,.171,true)
        d.at(x,0,0,s<0?Math.PI:0,()=>{
          for(const a of sides)d.rod([a*.169,.414,2.932],[a*.257,.804,2.72],.049,rope,'cloth',5)
          for(let k=0;k<12;k++){
            const rim=i=>[.361*cos(i*TAU/12),.092+.361*sin(i*TAU/12),2.939]
            d.rod(rim(k),rim(k+1),.043,soot,'iron',4)
          }
          d.button(0,.092,2.931,.097,soot,'iron',8)
        })
      }
      for(const x of [-8.679,8.68]){
        d.column(x,.581,s*1.224,.179,.426,soot,'iron',.141,7)
        d.column(x,1.001,s*1.224,.236,.094,brass,'brass',.213,8)
      }
      d.rod([-8.271,.975,1.461*s],[-9.185,1.204,1.464*s],.042,copper,'brass',5)
      d.rod([-9.184,.564,1.464*s],[-9.184,1.269,1.464*s],.063,teal,'iron',7)
      d.rod([-8.67,1.034,1.223*s],[-7.643,2.716,1.641*s],.027,rope,'cloth',4)
      d.at(-6.371,1.124,2.186*s,s<0?Math.PI:0,()=>{
        const pt=i=>[.311*cos(i*TAU/20),.311*sin(i*TAU/20),0]
        for(let i=0;i<20;i++)d.rod(pt(i),pt(i+1),.074,i%5<2?white:crimson,'cloth',6)
        for(const a of sides)d.rod([a*.153,.287,0],[a*.143,.441,-.173],.018,rope,'cloth',4)
      })
    }
  })
}
