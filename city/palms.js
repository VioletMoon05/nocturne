import { HALF, TAU, BLACK, sin, cos, tint, random } from './draft.js'
import { blade, underplant, palmShade } from './gardenFoliage.js'

// Fan palms at the feet of the great window. The leaves are individually
// notched and folded, with deeper pigments on their turned-away faces.
export function palms(ctx,d) {
  const r=random(278634)
  for(const s of [-1,1])d.at(38.977,96,-48-7.873*s,HALF,()=>fanPalm(ctx,d,s,r))
}

export function fanPalm(ctx,d,s,r,green=false) {
    for(const [h,rad,H,t,c] of [
      [.011,.411,.056,.401,0x784939],[.067,.383,.144,.339,0x131523],
      [.211,.347,.072,.413,0x523234],[.283,.403,.367,.476,0x282138],
      [.65,.478,.046,.492,0x96633a],[.696,.497,.061,.491,0x171422]
    ])d.column(0,h,0,rad,H,c,'metal',t,42)
    for(let i=0;i<14;i++){
      const a=i*TAU/14
      d.rod([.401*sin(a),.293,.401*cos(a)],[.477*sin(a),.653,.477*cos(a)],.019,0x674035,'metal',4)
    }
    d.disc(0,.758,0,.474,.474,BLACK,'dark',42)
    if(d.materials.paint){
      d.column(0,.757,0,.491,.013,0x835335,'metal',.471,42,0,false)
      d.column(0,.632,0,.484,.009,0xa6693e,'metal',.487,42,0,false)
      for(let i=0;i<14;i++){
        d.at(0,0,0,TAU*(i+.5)/14,()=>{
          d.face([[0,.31,.42],[.069,.551,.469],[0,.623,.481],[-.069,.551,.469]],0x674338,'metal')
          d.face([[0,.368,.437],[.043,.549,.472],[0,.599,.482],[-.043,.549,.472]],0x121925,'metal')
          d.ball(0,.533,.472,.016,.041,.014,0x9a693c,'metal',6)
        })
      }
      underplant(d,.766,s*12324)
    }
    const shade=palmShade(d)
    // New leaves rise close around the centre. The old stems bow outward,
    // carrying longer and heavier pinnae that roll under their own weight.
    const detail=random(s*49532+(green?291:4007))
    for(let n=0;n<14;n++) {
      const age=(n+.5)/14
      const a=n*2.39996+s*.611+(detail()-.5)*.31
      const h=2.39-.81*age+.22*r(), reach=.424+.86*age+.231*r()
      const hue=green?[0x21515a,0x245348,0x244345,0x174147][n%4]:
        [0x162b34,0x17303e,0x132532,0x153533][n%4]
      const drift=(detail()-.5)*.46,roll=(detail()-.5)*1.27
      const point=(t,w=0,dip=0)=> {
        const u=.036+reach*t*(.36+.64*t)
        const side=w+drift*t*t
        return [u*cos(a)-side*sin(a),.746+h*sin(1.689*t)-(.136+.43*age)*t*t*t-dip,u*sin(a)+side*cos(a)]
      }
      shade?.track(point,.019)
      const width=t=>.0022+.017*(1-t)**1.4+.016*Math.max(0,1-5*t)
      for(let i=0;i<15;i++){
        const t=i/15,end=(i+1)/15
        const stem=tint(i<3?0x634738:0x485137,.41+.22*cos(a)+detail()*.1)
        d.rod(point(t),point(end),width(t),stem,'stone',6,width(end))
      }
      const count=19+Math.floor(5*age)
      for(let j=0;j<count;j++)for(const k of [-1,1]){
        const p=(j+.44+detail()*.25+k*.16)/count
        const root=.32+.65*p
        const span=sin(Math.PI*p)**.71
        const len=k*(.046+(.221+.144*age)*span)*(.91+.18*detail())
        const twist=.34*sin(a+2.6*j)+roll*k
        const w=(.006+.013*span)*(.87+.26*detail())
        const sag=Math.abs(len)*(.46+age*.21+detail()*.22)
        const curve=(u,v,bend)=>point(root+.084*u*(.64+.36*u)+v*w,len*u*(1.153-.153*u),
          sag*u*(u-.36)+k*len*twist*u*.27-.043*bend)
        const light=(.64+.21*k*cos(a)+.13*detail())*(1.17-.45*age)
        blade(d,curve,hue,green?0x477364:0x324e51,light,twist,'shade')
        shade?.track(curve,.018+.014*span)
      }
    }
    shade?.finish()
    ctx.nav.wall(...d.world(0,0,0),1.523,2.58,1.523,true)
    ctx.nav.wall(...d.world(0,1.941,0),2.889,1.31,2.889,true)
    d.column(0,.009,-.548,.081,.054,0x342338,'metal',.086,8)
    d.disc(0,.064,-.548,.071,.071,0xee8a41,'lamp',8)
    const [x,y,z]=d.world(0,.199,-.549)
    ctx.lights.push({x,y,z,color:0xff7c36,radius:2.561,strength:.539})
}
