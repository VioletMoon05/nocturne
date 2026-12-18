import { TAU, abs, clamp, cos, max, min, mix, sin, smooth, sqrt, tint } from './form.js'

const burgundy=0x360611,carmine=0x8c0a14,rose=0xed3e30
const gilt=0xdda053,malt=0x8b571c,glint=0xffefba
const sides=[-1,1]
const outline=[
  [.014,.239,.24,-.089],[.064,.229,.218,-.069],[.237,.186,.182,-.049],
  [.487,.153,.137,-.021],[.672,.157,.129,-.013],[.819,.183,.148,-.014],
  [.894,.184,.145,-.017],[.976,.164,.119,-.011],[1.031,.136,.105,-.002],
  [1.094,.124,.101,.002],[1.153,.13,.108,.004],[1.22,.142,.135,.015],
  [1.277,.156,.14,.016],[1.321,.154,.13,.013],[1.364,.159,.109,.002],
  [1.405,.179,.102,0],[1.435,.189,.094,0],[1.451,.176,.086,0],
  [1.464,.139,.076,0],[1.479,.095,.068,.002],[1.502,.056,.06,.003]
]
function cut(y,d) {
  let i=1
  while(i<outline.length-1 && outline[i][0]<y)i++
  const a=outline[max(0,i-2)],b=outline[i-1],c=outline[i],e=outline[min(i+1,outline.length-1)]
  const f=c[0]-b[0],k=clamp((y-b[0])/f)
  return mix(b[d],c[d],smooth(k))+k*(1-k)*f*
    ((1-k)*(c[d]-a[d])/(c[0]-a[0])-k*(e[d]-b[d])/(e[0]-b[0]))
}
const back=a=>max(0,-cos(a))
function bound(a) {
  const rear=back(a)
  return 1.348+.021*sin(a)**2-.241*rear**4.8-.063*max(0,cos(a))**3.1
}

// The back of the evening coat fills the foreground during the toast.
// Cut the centre vent and the pulling folds into a single surface so
// the seam can never hover over a shoulder when the body turns.
export function galaCoat(f,c,rows) {
  const cols=88,rings=57
  const angle=a=>Math.PI+(a-Math.PI)*(.228+.772*abs(a-Math.PI)/Math.PI)
  const width=(a,y)=>{
    const x=sin(a),rear=back(a)
    const fullness=smooth((y-.895)/.172)*smooth((1.444-y)/.235)
    const shift=.163*x-.114*x*x
    const fold=(y+shift-1.089)*51
    const pleat=cos(fold)*Math.exp(-.0123*fold*fold)
    const blade=smooth((y-1.156)/.221)*smooth((1.453-y)/.058)
    const shoulder=cos(22*x-12.9*y)*x*x
    const dart=(abs(x)-.602+.21*(y-1.19))*28
    const cut=Math.exp(-dart*dart)*smooth((1.392-y)/.204)
    return rear*(fullness*(.0117*pleat+.00472*sin(4*a+21*y))+.0099*blade*shoulder-.0029*cut)
  }
  f.grid(cols,rings,(radial,j,i)=>{
    const a=angle(radial),rear=back(a)
    const y=mix(rows[0][0],rows[rows.length-1][0],j/rings)
    let k=1
    while(k<rows.length-1 && rows[k][0]<y)k++
    const A=rows[k-1],B=rows[k],u=clamp((y-A[0])/(B[0]-A[0]))
    const rx=mix(A[1],B[1],u),rz=mix(A[2],B[2],u),z=mix(A[3],B[3],u)
    const edge=smooth((.84-y)/.06)
    const thread=i===cols/2?.00196:0
    return [rx*sin(a),y+.045*edge*max(0,cos(a-.14))**31+.021*rear**172*edge,
      z+rz*cos(a)-.027*rear**2*(1-clamp((y-.814)/.108))-width(a,y)+thread]
  },(radial,j,i,p)=>{
    const a=angle(radial),y=p[1]
    const line=.159*max(0,cos(a-2.29))**16
    const shoulders=.139*smooth((y-1.298)/.189)*(1+sin(a))
    const silk=width(a,y)
    const cloth=tint(c.coat,c.trim,.097+line+shoulders+17*silk)
    return i===cols/2?tint(cloth,0x030616,.94):cloth
  },true,true)
  f.loft([[1.46,.112,.108,.003],[1.474,.111,.104,.002],[1.495,.098,.095,0]],
    (a,j)=>tint(c.coat,c.trim,j===2?.67:.21),30,(p,a,j)=>{p[1]-=(.076+.016*j)*max(0,cos(a))**2},false)
}

// A bias-cut gown. The top edge falls into a cowl at the back. The
// smaller swags echo the same arc, gathering into the straps at each side.
export function galaDress(f,rig,c) {
  const waist=(x,y)=>[rig.hip,rig.chest,smooth((y-.981)/.254)]
  f.at(waist)
  const skin=[]
  for(let j=0;j<=42;j++) {
    const y=mix(1.063,1.503,j/42)
    skin.push([y,cut(y,1)-.002,cut(y,2)-.002,cut(y,3)])
  }
  f.loft(skin,(a,j)=>{
    const spill=max(0,cos(a+.847))**2
    const spine=max(0,-cos(a))**89
    return tint(c.shade,c.skin,.518+.44*spill+.106*sin(j*.245)-.09*spine)
  },42,(p,a)=>{
    const shoulder=smooth((p[1]-1.222)/.146)*smooth((1.48-p[1])/.105)
    p[2]-=shoulder*back(a)*(.0067*sin(3.78*a+.685)**2-.003*back(a)**94)
  })
  const rings=69,cols=74
  const flare=(a,y)=>{
    const rear=back(a),gather=smooth((.84-y)/.83)
    const bias=9*a+.93*y+.19*sin(2*a)
    const hips=smooth((y-.786)/.18)*smooth((1.188-y)/.106)
    const fold=sin(64*y+3.7*rear**2-1.42*sin(a)+.237*sin(a*4))
    const fall=bound(a)-y
    const drape=smooth((.197-fall)/.153)*rear
    const pleat=cos(fall*91+.277*sin(4*a))
    return .0046+gather*(.009*cos(bias)+.013*max(0,cos(1.78*bias))**3)+
      .0073*hips*fold+.007*hips+(.015+.009*pleat)*drape+
      .0044*smooth((.013-fall)/.012)
  }
  function seam(a,y,extra=0){
    const delta=flare(a,y)+extra
    return [(cut(y,1)+delta)*sin(a),y,cut(y,3)+(cut(y,2)+delta)*cos(a)]
  }
  const row=(a,j)=>{
    if(j<30)return mix(.024,.972,j/30)
    return mix(.972,bound(a),(j-30)/(rings-30))
  }
  f.at((x,y)=>y<.855?[rig.hip,rig.skirt,1-smooth(y/.855)]:waist(x,y))
  f.grid(cols,rings,(a,j)=>{
    const y=row(a,j),p=seam(a,y)
    p[1]+=.011*sin(7*a)*smooth((.286-y)/.255)
    return p
  },(a,j)=>{
    const y=row(a,j),fall=bound(a)-y
    const flank=max(0,cos(a-2.413))**8+.66*max(0,cos(a+.631))**6
    const shadow=clamp((flare(a,y)+.011)*23)
    const fabric=tint(burgundy,carmine,.274+.64*shadow+.18*flank)
    const piping=back(a)*smooth((.039-fall)/.023)
    const highlight=.219*flank+.088*shadow*shadow+.22*piping
    return tint(fabric,rose,highlight+.06*cos(81*fall)*back(a))
  },true)
  f.at(rig.chest)
  for(const side of sides) {
    const strap=[
      [1.316,.097,.125],[1.341,.104,.114],[1.366,.112,.092],
      [1.403,.12,.083],[1.433,.127,.075],[1.448,.129,.071],
      [1.464,.13,.047],[1.469,.13,.027],[1.47,.131,.002],
      [1.469,.131,-.025],[1.464,.13,-.047],[1.453,.129,-.068],
      [1.424,.122,-.08],[1.392,.119,-.085],[1.361,.116,-.093],
      [1.337,.114,-.101],[1.309,.108,-.11],[1.281,.106,-.115]
    ]
    f.grid(6,strap.length-1,(a,j,i)=>{
      const [y,x,z]=strap[j],t=(i/6-.5)*side
      return [side*(x+.0185*t),y+.0016*cos(Math.PI*t),z*(1-.181*t)]
    },(a,j,i)=>tint(carmine,rose,i===0?.57:.153+.106*sin(j*.4)),false)
  }
}

// Finger waves fan radially from a side part. The lower curls gather just
// below the earlobes and leave the nape clear above the low cowl.
export function wavedHair(f,c) {
  const hair=0x190e16,warm=0x583228,edge=0x955833
  const sheen=(a,j)=>tint(hair,warm,.073+.621*max(0,cos(a-.697-.139*j))**7)
  f.oval(0,1.699,-.022,.108,.126,.129,sheen,30,16,(p,a,j)=>{
    if(j>1&&j<11)p[2]-=.042*max(0,cos(a))**2
  })
  f.oval(0,1.755,-.014,.105,.076,.133,sheen,32,14,(p,a,j)=>{
    p[0]+=.011*sin(a*3+.251*j)
    p[1]+=.006*cos(a*4+.778*j)
  })
  for(const side of sides) {
    for(let k=0;k<6;k++){
      const wave=[]
      for(let j=0;j<=17;j++){
        const t=j/17,a=t*2.371
        const curve=.0096*sin(TAU*t+.622*k)
        const x=.023*(1-t)+side*((.095-.002*k)*sin(a)+curve)
        const y=1.738+.061*cos(a)+.018*sin(.713*k+.797)+
          .014*sin(9*t+.721*k)-.022*t
        const z=.091-.033*k-.024*t-.016*sin(3*t+.67*k)
        wave.push([x,y,z,.014+.0153*sin(Math.PI*t)**.673])
      }
      f.sweep(wave,.027,sheen,11,true,[0,1,0])
      for(const w of [-.008,.006]) {
        const shine=wave.slice(1,14).map(([x,y,z,r],j)=>[
          x+side*(r-.003)*sin(j*.14),y+(r-.002)*cos(j*.14),z+w,.00088+.00033*sin(j*.27)])
        f.sweep(shine,.0012,k%3===0?edge:warm,4)
      }
    }
  }
  // Pair of broad, asymmetric S waves from the part through the
  // temples. Their narrow copper comb lines break up the outer rim.
  for(const side of sides) {
    const outer=[]
    for(let j=0;j<=31;j++){
      const t=j/31,a=t*1.738
      const x=(1-t)*.021+side*(.102*sin(a)+.009*sin(7.23*t))
      const y=1.783+.031*sin(4.71*t)-.111*t*t+.008*side
      const z=.087+.017*cos(4.33*t)+.021*sin(6.691*t)-.053*t*t
      outer.push([x,y,z,.004+.027*sin(t*Math.PI)**.671])
    }
    f.sweep(outer,.023,sheen,14,true,[0,1,0])
    for(const w of [-1,0,1]) {
      const gleam=outer.slice(2,28).map(([x,y,z,r],i)=>{
        const a=i*.057
        return [x+side*r*.937*sin(a),y+.006*w,z+r*.957*cos(a),.00034+.00094*sin(i*.128)]
      })
      f.sweep(gleam,.001,w===0?edge:warm,5)
    }
  }
  for(let k=0;k<10;k++) {
    const a=(k/9-.5)*3.85
    const xc=.101*sin(a),zc=-.024-.084*cos(a)
    const h=1.624-.017*cos(a)+.006*sin(k*1.6),r=.027+.003*cos(k)
    const coil=[]
    for(let j=0;j<=22;j++){
      const t=j/22,angle=t*7.32-.785
      const xc0=.023*sin(angle)*(1-.74*t),dy=.039*cos(angle)*(1-.74*t)
      coil.push([xc+xc0*cos(a)+.013*sin(a)*t,h+dy,zc+xc0*sin(a)-.02*cos(a)*t,r*(1.061-.672*t)])
    }
    f.sweep(coil,.017,sheen,11,true,[0,0,1])
  }
}

// Thin amber glass, a shallow bowl and a circular foot. Glints on opposite
// sides remain legible against either dark hair or a burst of light.
export function coupe(f,x,side) {
  const axis=x-.035*side
  const rim=(a,j)=>tint(malt,glint,.521+.458*max(0,cos(a-.61))**4+.444*max(0,-cos(a-.78))**7)
  const section=(rows,color= rim,n=26,caps=false)=>{
    f.sweep(rows.map(([z,r])=>[axis,.765,z,r]),.001,color,n,caps)
  }
  section([[-.063,.024],[-.062,.033],[-.059,.034],[-.057,.012],[-.054,.005],
    [-.05,.0033],[.04,.0032],[.049,.005],[.053,.009]],rim,19,true)
  section([[.051,.006],[.056,.014],[.061,.028],[.068,.041],[.078,.05],
    [.09,.057],[.104,.061],[.115,.063]],(a,j)=>{
    const base=j<5?tint(0x903815,0xffc54e,.18+.156*j):tint(0x593748,0x88796e,.164)
    return tint(base,glint,.593*max(0,cos(a-.48))**14+.751*max(0,-cos(a-.558))**26)
  })
  section([[.088,.0556],[.0888,.0555]],a=>tint(gilt,glint,.847+.143*cos(a)),26,true)
  section([[.1121,.0629],[.115,.06356],[.116,.0618],[.111,.0612]],a=>tint(gilt,glint,.712+.266*cos(2*a)),30)
  for(let j=0;j<15;j++) {
    const a=j*2.39996, z=.066+.017*(.5+.5*sin(2.971*j)), r=.036+.014*(z-.066)/.017
    f.oval(axis+sin(a)*r,.765+cos(a)*r,z,.00159,.00159,.00195,glint,5,3)
  }
  section([[.088,.0548],[.101,.0595],[.112,.0617]],(a,j)=>tint(0x695154,0xc39168,.271*cos(a)+.413),26)
}
