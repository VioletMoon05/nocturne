import { TAU, cos, sin, tint } from './draft.js'
import { patch } from './pigment.js'
import { title, smallprint } from './lithographs.js'
import { ivory, copper, gilt, antique, chrome, jet, pine, sides, arc, cut,
  oval, piping, stamp, stud, star, fold } from './westBlockMetal.js'

const teal=0x357584,amber=0xffb568,shell=0xf6e0ad

// A copper sun behind the forecastle. The deep curved returns pass in
// front of the existing pilasters and disappear into the horizon below.
function horizon(d){
  const x=1.132,y=10.967,r=4.051,z=1.58
  const enamel=a=>[.5+.479*cos(a+.241),.5+.479*sin(a+.241)]
  const round=(a,k=1,dz=0)=>[x+r*k*cos(a),y+r*k*sin(a),z+dz]
  stamp(d,oval(x,y,r,r,48),z-.112,1.412,0x482237)
  for(let j=0;j<48;j++){
    const a=TAU*j/48,b=a+TAU/48
    const v=sin(a*.5)
    const c=j%2?0xcf5635:0xb0382a
    patch(d,[[x,y,z],round(a,.965),round(b,.965)],
      [0xffc78d,tint(c,.736+.216*v),tint(c,.884+.532*v)],'silkGlass',[[.5,.5],enamel(a),enamel(b)])
    d.face([round(a,.931,.021),round(a+.026,.964,.021),round(a-.026,.964,.021)],gilt,'inlay')
  }
  arc(d,x,y,z+.021,r,r,.093,0,TAU,gilt,'inlay',48)
  arc(d,x,y,z+.04,r-.104,r-.104,.038,0,TAU,ivory,'shade',48)
  arc(d,x,y,z+.024,r*.776,r*.776,.043,0,TAU,amber,'silkGlass',48)
  for(let i=0;i<4;i++){
    const h=.035+.021*i
    d.block(x,-i*.495+9.424,1.589,8.843+i*.744,h,.127,i%2?amber:ivory,'silkGlass')
    d.block(x,-i*.495+9.457+h,1.53,8.713+i*.744,.089,.187,antique,'brass')
  }
}

function surf(d){
  const z=x=>.634+3.417*Math.exp(-1*((x+4.726)/4.143)**2)
  const anchor=x=>[x,5.917,z(x)]
  const crest=(x,k)=>{
    const a=Math.exp(-1*((x+4.69)/3.283)**2),v=Math.exp(-1*((x-5.046)/1.39)**2)
    return 6.126+k*.258+.393*a+1.114*v+.159*sin(1.043*x+k*.333)+.082*sin(2.321*x+.238*k)
  }
  const tones=[0x123449,0x1d5666,0x378896,0x5ebfb8]
  for(let i=0;i<58;i++){
    const a=-10.494+18.632*i/58,b=a+18.632/58
    d.face([anchor(a),anchor(b),[b,5.91,.071],[a,5.91,.071]],0x141d28,'shell')
    for(let k=0;k<4;k++){
      const point=(x,h)=>[x,h,z(x)-k*.093]
      const p=x=>point(x,k?crest(x,k-1)-.073:5.911)
      const q=x=>point(x,crest(x,k))
      const ridge=x=>[x,crest(x,k)-.047,z(x)-k*.093+.061]
      fold(d,[p(a),p(b)],[q(a),q(b)],[ridge(a),ridge(b)],
        [tones[k],k<2?teal:ivory,tint(tones[k],1.724),0x1c4553],'silkGlass')
      d.rod(q(a),q(b),.024,k%2?ivory:chrome,'inlay',4)
      if(k===3){
        d.face([q(a),q(b),[b,q(b)[1],.051],[a,q(a)[1],.051]],pine,'shell')
        if(i%2===0)d.ball(...q(a),.067,.059,.064,ivory,'shade',6)
      }
    }
    d.rod(anchor(a),anchor(b),.056,gilt,'inlay',5)
  }
}

function brassRail(d){
  const board=cut(0,4.24,6.106,1.169,.153)
  stamp(d,board,.736,.644,jet)
  piping(d,board,.743,.051,gilt,'inlay')
  piping(d,cut(0,4.33,5.946,.988,.092),.776,.012,ivory,'shade')
  title(d,6,3,0,4.334,.764,5.581,1.02,shell)
  for(const s of sides){
    const middle=s*7.538
    smallprint(d,6,s<0?1:0,middle,4.715,.536,2.097,.808,ivory)
    const under=cut(middle,4.692,2.371,.841,.223)
    stamp(d,under,.496,.38,pine)
    piping(d,under,.521,.022,chrome,'inlay')
    for(let j=0;j<3;j++){
      const x=s*(3.015+3.017*j)
      d.block(x,.591,.226,.179,2.894,.195,pine,'shell',.047)
      for(const h of sides)d.panel(x+h*.069,.753,.343,.034,2.432,copper,'inlay')
      for(let i=0;i<8;i++)stud(d,x,.896+i*.301,.365,.024,gilt)
      for(const y of [.661,3.117])d.panel(x,y,.384,.273,.046,ivory,'inlay')
    }
    for(const x of [4.518*s,10.549*s]){
      const y=5.137
      stamp(d,oval(x,y,.652,.652,18),.425,.229,0x173647)
      arc(d,x,y,.449,.647,.647,.086,0,TAU,gilt,'inlay',24)
      arc(d,x,y,.463,.469,.469,.033,0,TAU,copper,'inlay',24)
      star(d,x,y,.497,.444,.44,ivory,8)
      for(let j=0;j<8;j++)stud(d,x+.603*cos(j*TAU/8),y+.603*sin(j*TAU/8),.482,.029,ivory)
    }
  }
}

export function crossing(d){
  horizon(d)
  surf(d)
  brassRail(d)
}
