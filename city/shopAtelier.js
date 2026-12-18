import { TAU, sin, cos, tint } from './draft.js'
import { plate } from './shopGlass.js'

const copper=0xc8875f,gold=0xffcd86,ivory=0xffe3ac,wine=0x97243b,navy=0x171a34
const pair=[-1,1]

// A tailored profile measured from the hem up. Adjacent rows share the
// same bias in the weave. The seam on the back takes up the surplus cloth.
function cut(d,sections,color,n=18,swatch='silk'){
  const surface=d.batch('stock')
  const [[left,low],[right],[,high]]=plate(swatch)
  const skirt=swatch!=='silk'&&swatch!=='brass'
  const from=surface.p.length/3
  d.broad=true
  for(let j=0;j<sections.length;j++){
    const [y,w,h,fold=0,x=0,dy=0,z=0]=sections[j]
    const prior=sections[Math.max(0,j-1)],next=sections[Math.min(sections.length-1,j+1)]
    const taper=(next[1]-prior[1])/(next[0]-prior[0])
    for(let i=0;i<=n;i++){
      const t=TAU*(i/n-.5)
      const axial=cos(t),side=sin(t),f=t*7.0-y*1.98
      const r=1.+fold*(.78*cos(f)+.22*cos(f*2.17))
      const toe=1.-.12*Math.max(0,-axial)
      const u=x+w*side*r,v=y+dy*axial,q=z+h*axial*r*toe
      const ridge=fold*4.25*sin(f)
      const nx=(side+axial*ridge)*h/w,ny=-taper*h/w,nz=axial-side*ridge
      const inv=1/Math.hypot(nx,ny,nz)
      const sheen=.854+.184*axial+.125*side+fold*2.047*cos(f)
      const along=(y-sections[0][0])/(sections.at(-1)[0]-sections[0][0])
      // The two skirt panels share one length of silk. Mirror the rear
      // panel at both side seams and leave the beaded hem unbroken.
      d.vertex(surface,u,v,q,nx*inv,ny*inv,nz*inv,tint(color,sheen),
        left+(right-left)*(skirt?along:i/n),low+(high-low)*(skirt?.5-.5*side:along))
      if(i&&j){
        const k=from+j*(n+1)+i
        surface.i.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
      }
    }
  }
  d.broad=false
}

function form(d,dress) {
  d.column(0,0,0,.154,.031,copper,'metal',.146,12)
  d.column(0,.031,0,.084,.052,gold,'metal',.038,10)
  d.column(0,.083,0,.019,dress?.195:.952,gold,'metal',.019,7)
  if(!dress)d.column(0,.796,0,.026,.129,copper,'metal',.083,8)
  cut(d,[[1.398,.163,.094],[1.571,.205,.111],[1.639,.08,.077],[1.716,.067,.056]],ivory,14)
  d.column(0,1.711,0,.073,.022,copper,'metal',.076,12)
  d.column(0,1.733,0,.074,.027,gold,'metal',.045,12)
  d.column(0,1.76,0,.023,.037,0x8a4933,'metal',.028,8)
  d.column(0,1.797,0,.038,.013,copper,'metal',.028,8)
}

export function eveningGown(d,index){
  form(d,true)
  const style=index%3
  const cloth=[0xc7374b,0x17797e,0x64335e][style]
  const trim=style===2?copper:gold
  cut(d,[
    [.081,.372,.19,.132,-.058,.016],[.161,.346,.18,.148,-.049,.012],
    [.432,.247,.155,.105,-.026],[.827,.189,.151,.051,.002],
    [.962,.178,.135,.021,.007],[1.131,.128,.109,.022,.006],
    [1.212,.131,.112,.036],[1.411,.193,.142,.031],
    [1.462,.185,.139,.024,-.004,-.017],[1.532,.174,.131,.009,0,-.094],
  ],tint(0xffffff,1.517),30,['garnet','peacock','orchid'][style])
  for(const side of pair) {
    const p=(x,y,z)=>[side*x,y,z]
    const steps=[
      [p(.13,1.451,.125),p(.168,1.476,.103)],
      [p(.14,1.592,.113),p(.174,1.589,.089)],
      [p(.138,1.641,-.014),p(.176,1.63,-.023)],
      [p(.142,1.531,-.083),p(.173,1.519,-.064)]]
    for(let i=1;i<steps.length;i++){
      const [a,b]=steps[i-1],[c,e]=steps[i]
      d.face([a,b,e,c],tint(cloth,i===2?1.3:.86))
    }
    for(let k=0;k<3;k++){
      const point=j=>{
        const q=j/11
        return p(.17*q,1.433-.029*k+.057*q*q,.149*Math.sqrt(1-q*q*.862))
      }
      for(let j=0;j<11;j++)d.face([point(j),point(j+1),point(j+1).map((a,i)=>i===1?a+.006:a),point(j).map((a,i)=>i===1?a+.006:a)],k?trim:ivory)
    }
    const link=i=>{
      const t=i*.14
      return p(.126*sin(t),1.608-.103*cos(t),.133*cos(t)+.021)
    }
    for(let j=0;j<10;j++){
      const [x,y,z]=link(j)
      d.rod([x,y,z],link(j+1),.0031,copper,'metal',3)
      if(j%2===0&&(j!==0||side>0))d.face([[x-.008,y,z+.003],[x,y-.011,z+.003],[x+.008,y,z+.003],[x,y+.011,z+.003]],navy)
    }
  }
  d.face([[-.023,1.49,.165],[0,1.453,.165],[.023,1.49,.165],[0,1.513,.165]],navy)
  d.face([[-.015,1.49,.168],[0,1.463,.168],[.015,1.49,.168],[0,1.505,.168]],tint(0x67edec,2.024))
  cut(d,[[1.127,.144,.124],[1.173,.143,.126],[1.19,.145,.129]],trim,16,'brass')
  d.panel(.057,1.128,.134,.071,.072,navy)
  d.face([[.021,1.163,.137],[.057,1.134,.137],[.089,1.163,.137],[.057,1.193,.137]],gold)
  for(let j=0;j<20;j++){
    const a=(j/20-.5)*Math.PI
    const x=-.056+.366*sin(a),z=.211*cos(a)
    d.face([[x-.009,.121,z],[x,.134,z],[x+.008,.121,z],[x,.111,z]],trim)
  }
}

export function dinnerJacket(d,index){
  form(d,false)
  const style=index%3
  const fabric=[0x223149,0x623248,0xd8c29e][style]
  const lapel=style===2?0x906751:0x151321
  cut(d,[
    [.861,.203,.129,.033],[.911,.213,.144,.028],[1.117,.179,.129,.027],
    [1.254,.192,.14,.022],[1.424,.229,.158,.014],[1.539,.244,.126],
    [1.584,.196,.109],[1.616,.082,.089]
  ],fabric)
  for(const s of pair){
    cut(d,[
      [.872,.062,.061,.011,.29*s,0,.061],[.912,.067,.071,.036,.291*s,0,.057],
      [1.157,.067,.083,.029,.273*s,.04,-.028],[1.208,.076,.084,.051,.269*s,.021,-.03],
      [1.387,.081,.09,.027,.248*s,0,.001],[1.516,.076,.082,.014,.224*s],
      [1.569,.041,.049,0,.211*s],[1.58,.016,.02,0,.195*s]
    ],fabric,10)
    d.column(.29*s,.845,.061,.056,.026,ivory,'stone',.056,8)
    const p=(x,y,z)=>[s*x,y,z]
    d.face([p(0,1.602,.136),p(.101,1.612,.112),p(.07,1.362,.177),p(0,1.223,.183)],ivory)
    d.face([p(.112,1.617,.134),p(.078,1.486,.185),p(.007,1.571,.161)],0xfff4d7)
    d.face([p(.116,1.608,.141),p(.196,1.49,.136),p(.155,1.472,.166),p(0,1.245,.195)],lapel)
    d.face([p(.184,1.483,.155),p(.189,1.424,.159),p(.003,1.203,.19),p(0,1.245,.196)],lapel)
    d.face([p(.188,1.425,.162),p(.184,1.416,.162),p(0,1.203,.193)],tint(fabric,2.3))
    d.panel(s*.132,1.021,.149,.11,.016,lapel)
    d.face([p(.017,1.562,.191),p(.071,1.579,.189),p(.066,1.509,.191),p(.014,1.538,.194)],navy)
    d.panel(s*.133,1.39,.15,.089,.015,tint(fabric,1.3))
  }
  for(const s of pair) {
    const p=(x,y,z=.176)=>[s*x,y,z]
    // A pressed crease down the front of each sleeve and dark silk
    // braid along the pocket. Three mother-of-pearl cuff buttons.
    d.face([p(.294,.934,.125),p(.31,.958,.124),p(.283,1.142,.057)],tint(fabric,1.585))
    d.face([p(.081,1.031,.151),p(.198,1.031,.151),p(.192,1.069,.145),p(.092,1.064,.145)],tint(fabric,.734))
    d.face([p(.111,1.607,.146),p(.121,1.601,.147),p(.005,1.244,.197),p(0,1.244,.197)],tint(fabric,1.111))
    for(let i=0;i<3;i++)d.panel(s*(.305-.004*i),.89+.024*i,.132-.011*i,.013,.014,gold)
    d.face([p(.013,1.54,.197),p(.055,1.557,.194),p(.071,1.54,.194)],0x334361)
  }
  for(const y of [1.331,1.398,1.463])d.panel(0,y,.189,.011,.011,navy)
  d.block(0,1.525,.194,.036,.043,.024,wine,'metal',.006)
  for(let j=0;j<3;j++)d.rod([.006,1.083+j*.068,.124],[.006,1.083+j*.068,.164],.011,gold,'metal',6,.009,true)
  d.face([[.101,1.396,.174],[.135,1.429,.174],[.161,1.411,.174],[.189,1.424,.174],[.179,1.396,.174]],tint(ivory,1.618))
  d.panel(.141,1.381,.177,.103,.016,lapel)
  // A folded camellia pinned above the breast pocket.
  d.face([[.117,1.481,.194],[.176,1.513,.194],[.156,1.482,.193],[.107,1.466,.194]],0x3e8060)
  d.rod([.118,1.464,.197],[.084,1.428,.195],.004,copper,'metal',4)
  for(let i=0;i<8;i++){
    const point=(j,r,z)=>[.119+r*cos(j*.786),1.478+r*sin(j*.786),z]
    d.face([point(i,.003,.215),point(i,.034,.197),point(i+.646,.042,.211),point(i+1,.028,.192)],i%2?0xec4953:0xac1739)
    d.face([point(i,.003,.222),point(i,.024,.213),point(i+1,.017,.207)],i%2?0xf78269:0xb0203b)
  }
  // A watch chain disappearing into the waistcoat pocket.
  const point=i=>[.004-i*.014,1.149-.081*sin(.313*i)-.063*i*.1,.165-.023*(i*.1)**2]
  for(let i=0;i<10;i++)d.rod(point(i),point(i+1),.004,i%2?gold:copper,'metal',3)
}
