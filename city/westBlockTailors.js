import { tint } from './draft.js'
import { smallprint } from './lithographs.js'
import { cartouche } from './westBlockReturns.js'
import { ivory, copper, gilt, antique, chrome, jet, pine, sides,
  cut, oval, stamp, piping, plane, fin, stud, cabochon, star } from './westBlockMetal.js'

// The high sign is shaped like an old cutting-room pattern shield.
// Bent measuring tape sits in the rebate of the brass border.
function shears(d) {
  const crest=[[-.621,-2.605],[.621,-2.605],[1.63,-1.698],[1.63,1.583],[1.17,2.407],
    [0,2.991],[-1.17,2.407],[-1.63,1.583],[-1.63,-1.698]]
  stamp(d,crest,.131,.598,0x532e20,'walnut')
  const inset=scale=>crest.map(([a,b])=>[a*scale,b*scale])
  stamp(d,inset(.913),.147,.07,0x162936)
  piping(d,crest,.149,.068,gilt,'brass')
  piping(d,inset(.936),.167,.021,ivory,'silkGlass')
  for(let i=-8;i<=8;i++){
    const x=i*.143,h=2.693-.549*Math.abs(x)
    d.panel(x,-1.824,.184,.021,h+1.824,i%3?0x315269:0x61878a,'inlay')
  }
  for(const s of sides){
    const x=s*1.424
    for(let i=0;i<=32;i++){
      const w=i%8===0?.208:i%4?.076:.137
      d.panel(x-w*s/2,-1.487+.095*i,.189,w,i%8?.018:.038,i%4?copper:gilt,'inlay')
    }
    const j=s<0?.268:.429
    const p=[-.111*s,-.288,j],q=[.096*s,.049,j],tip=[1.058*s,2.049,j]
    const cutting=[.921*s,1.81,j+.108],base=[.027*s,-.393,j+.106]
    d.face([p,tip,cutting,base],tint(chrome,.537),'silkGlass')
    d.face([base,cutting,tip,q],0xffdfaa,'silkGlass')
    d.face([p,[.95*s,2.183,j],tip],ivory,'inlay')
    d.rod([.957*s,2.159,j],[.016*s,-.161,j],.031,ivory,'inlay',4)
    const x0=-.674*s,y0=-1.348,r=s<0?.423:.359
    d.chain([[.137*s,-.021,j],[-.219*s,-.467,j],[x0,-.77,j]],.098,gilt,'inlay',8)
    const loop=oval(x0,y0,r,.553,23)
    piping(d,loop,j,.098,gilt,'inlay')
    piping(d,loop,j+.081,.028,ivory,'silkGlass')
    if(s>0)d.chain([[-.945,-1.798,j],[-1.189,-1.854,j],[-1.319,-1.714,j]],.049,gilt,'inlay',6)
  }
  stamp(d,oval(0,-.249,.268,.268,16),.614,.29,antique,'brass')
  cabochon(d,0,-.249,.633,.217,gilt)
  d.rod([-.061,-.352,.774],[.061,-.136,.774],.021,jet,'shell',4)
  star(d,0,2.37,.399,.206,.297,ivory,8)
  const type=cut(0,-2.817,2.833,.762,.163)
  stamp(d,type,.436,.584,jet)
  piping(d,type,.458,.032,gilt,'inlay')
  smallprint(d,1,1,0,-2.813,.494,2.357,.757,ivory)
}

function cuttingRoom(d){
  // Original chalk pattern. Silk roll, wooden spools, paper labels
  // and pins are fitted inside the blind's original frame.
  const edge=cut(0,0,1.884,1.866,.101)
  stamp(d,edge,.036,.128,0x193237,'brocade')
  piping(d,edge,.041,.033,copper,'brass')
  piping(d,cut(0,.058,1.771,1.751,.071),.064,.013,gilt,'inlay')
  const chalk=(p,w=.009,c=0xc5c7ac)=>d.chain(plane(p,.082),w,c,'silkGlass',4)
  for(const y of [.486,.891,1.218,1.454])d.panel(0,y,.067,1.578,.005,0x678f91,'inlay')
  for(const x of [-.667,-.33,.071,.459,.704])d.panel(x,.193,.067,.005,1.486,0x678f91,'inlay')
  chalk([[-.638,.494],[-.541,.812],[-.606,1.228],[-.524,1.502],[-.261,1.647],[-.159,1.593],
    [-.027,.891],[-.026,.588],[-.133,.459],[-.638,.494]])
  chalk([[-.221,1.643],[-.442,1.485],[-.326,1.381],[-.463,1.338],[-.076,.942],[-.221,1.643]])
  chalk([[-.524,1.502],[-.416,1.285],[-.473,1.198],[-.589,1.185]])
  chalk([[-.394,1.067],[-.317,.762],[-.369,.516]])
  chalk([[-.516,.824],[-.282,.811],[-.273,.763],[-.523,.778],[-.516,.824]])
  chalk([[.142,.513],[.193,.978],[.271,1.293],[.318,1.501],[.37,1.565],[.472,1.583],[.543,1.501],
    [.581,1.309],[.424,.91],[.363,.485],[.142,.513]])
  for(const y of [.682,.839,.984])stud(d,-.115,y,.091,.016,ivory)
  for(const x of [-.768,.763])for(const y of [.198,1.706])cabochon(d,x,y,.09,.031,ivory)
  for(let i=0;i<4;i++){
    const x=.193+i*.164,y=.124
    d.column(x,y+.013,.132,.068,.163,i%2?0x783337:0x4b7c87,'brocade',.068,8)
    for(const v of [y,y+.166])d.column(x,v,.132,.074,.021,0xaa6940,'walnut',.074,8)
  }
  d.block(-.412,.124,.127,.617,.183,.153,antique,'walnut',.025)
  d.panel(-.412,.162,.208,.536,.087,gilt,'inlay')
}

function haberdashery(d,s){
  const x=7.542*s
  const plaque=cut(x,4.496,2.331,.899,.167)
  stamp(d,plaque,.397,.282,pine)
  piping(d,plaque,.409,.027,gilt,'inlay')
  smallprint(d,1,s<0?0:2,x,4.61,.431,1.97,.71,0x8fdad5)
  // Folded silk bow, satin edge and a pin, set on a pinstriped walnut mount.
  const center=10.473*s
  const stock=cut(center,4.444,2.153,1.22,.192)
  stamp(d,stock,.374,.228,antique,'walnut')
  piping(d,stock,.387,.032,copper,'brass')
  for(let j=-8;j<=8;j++)d.panel(center+j*.114,4.548,.396,.018,1.028,j%2?copper:gilt,'inlay')
  for(const side of sides){
    const knot=[center+.061*side,5.024,.547],fold=[center+.728*side,5.029,.704]
    for(const t of sides){
      const end=[center+.861*side,5.025+t*.36,.544]
      const corner=[center+.453*side,5.019+t*.236,.529]
      d.face([knot,corner,end,fold],t<0?0x68526e:0x8f6b7c,'silkGlass')
      d.chain([corner,end,fold],.026,ivory,'inlay',5)
      d.rod(knot,[fold[0],fold[1]+t*.124,fold[2]-.084],.018,gilt,'inlay',5)
      d.face([knot,corner,[corner[0],corner[1],.337], [knot[0],knot[1],.337]],pine,'shell')
    }
    d.rod([center+.78*side,5.016,.346],fold,.093,antique,'brass',6)
  }
  cabochon(d,center,5.026,.673,.174,0x87aaa3)
  const lamp=s*4.441
  d.block(lamp,4.294,.227,1.262,1.292,.412,pine,'shell',.096)
  for(let j=-2;j<=2;j++){
    const u=lamp+j*.196,h=1.032-.184*Math.abs(j)
    d.block(u,4.902-h*.5,.459,.141,h,.244,copper,'brass',.057)
    d.panel(u,4.936-h*.5,.598,.089,h-.061,j?0x99b8b7:ivory,'silkGlass')
  }
  for(const t of sides){
    d.panel(lamp,4.944+t*.595,.494,1.424,.047,gilt,'inlay')
    d.panel(x,4.974+t*.612,.418,2.07,.028,gilt,'inlay')
  }
}

export function fenwick(d){
  cartouche(d,1,2,0,3.981,5.38,1.036,0x18303a,0xabddda)
  d.at(7.536,.786,.193,0,()=>cuttingRoom(d))
  for(const s of sides){
    haberdashery(d,s)
    d.rod([-7.756+s*1.342,8.434,.183],[-7.753+.615*s,8.657,1.414],.123,copper,'brass',7)
    d.rod([-7.756+s*1.111,11.653,.183],[-7.753+.607*s,11.366,1.337],.102,copper,'brass',7)
    for(let j=0;j<3;j++){
      const x=(3.019+j*3.016)*s
      d.block(x,.483,.236,.208,2.743,.231,pine,'shell',.04)
      for(const h of sides)d.panel(x+h*.073,.513,.36,.02,2.64,gilt,'inlay')
      for(let i=0;i<23;i++)d.panel(x-.027,.637+i*.11,.369,i%4?.063:.105,.019,i%4?copper:ivory,'inlay')
      fin(d,x,.532,.388,.127,.37,gilt)
      fin(d,x,2.871,.388,.127,.37,gilt)
    }
    for(const y of [1.081,2.788])d.panel(s*2.349,y,.345,.484,.038,gilt,'inlay')
  }
  d.at(-7.756,9.999,1.774,-.528,()=>shears(d))
}
