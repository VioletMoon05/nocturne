import { TAU, cos, sin, tint } from './draft.js'
import { barberInk, card } from './royaleVincentInk.js'

const ink=0x0b1424,deep=0x122638,teal=0x17666b,cherry=0x912a32
const gold=0xf6b768,nickel=0xbecbbb,brass=0xa05b3c,pearl=tint(0xffdea4,1.592)
const sides=[-1,1]

// Cylindrical striped glass attached to the old shop brackets. Keep its
// radius inside the old pole's housing and the lean of its steel collar.
export function stripedPole(d,x,y,z){
  const r=.159
  const p=(i,h)=>[x+r*sin(i*TAU/22),y+h,z+r*cos(i*TAU/22)]
  for(let i=0;i<22;i++){
    const a=i/22,b=(i+1)/22
    d.face([p(i,0),p(i+1,0),p(i+1,1.433),p(i,1.433)],0xffffff,'barberInk',
      [[a,2],[b,2],[b,3],[a,3]])
  }
  for(const s of sides){
    const h=s<0?y-.081:y+1.394
    d.column(x,h+.081,z,.169,.021,nickel,'metal',.17,22)
    d.column(x,h+.038,z,.173,.029,gold,'metal',.173,22)
    for(let j=0;j<6;j++){
      const a=j*TAU/6
      d.rod([x+.16*sin(a),h+.053,z+.16*cos(a)],[x+.179*sin(a),h+.053,z+.179*cos(a)],.011,brass,'metal',5,.008,true)
    }
  }
  d.column(x,y-.206,z,.069,.119,brass,'metal',.152,14)
  d.column(x,y-.229,z,.052,.063,gold,'metal',.076,12)
}

function scissors(d,x){
  d.at(x,5.348,13.312,0,()=>{
    for(const s of sides){
      const p=j=>[s*(.393+.249*cos(j*TAU/18)),-.254+.211*sin(j*TAU/18),.059+s*.018]
      for(let j=0;j<18;j++)d.rod(p(j),p(j+1),.039,j%3?nickel:gold,'metal',6)
      const v=(u,h,z=.094)=>[u*s,h,z+s*.029]
      const f=(pts,c)=>d.face(s===1?pts.reverse():pts,c,'metal')
      const tip=v(-.714,.492),heel=v(.238,-.133),pin=v(.018,.092,.132)
      const edge=v(-.491,.262)
      d.rod(heel,pin,.046,nickel,'metal',6)
      d.rod(v(.592,-.339),v(.75,-.353),.036,brass,'metal',5,.026,true)
      f([pin,edge,tip],0xa1a798)
      d.face(s>0?[pin,v(-.149,.219),tip]:[tip,v(-.149,.219),pin],pearl,'lamp')
    }
    d.rod([0,.089,.017],[0,.089,.206],.076,brass,'metal',14,.069,true)
    d.panel(0,.084,.208,.114,.017,gold,'metal')
  })
}

export function bottle(d,x,z,h,c,i){
  const r=h*.239,y=1.385
  d.column(x,y,z,r,h*.631,c,'metal',r,8)
  d.column(x,y+.621*h,z,r,.16*h,c,'metal',r*.453,8)
  d.column(x,y+.778*h,z,r*.46,.124*h,brass,'metal',r*.504,8)
  d.column(x,y+.898*h,z,r*.574,.095*h,i%2?ink:gold,'metal',r*.57,8)
  d.column(x,y+.782*h,z,r*.476,h*.035,nickel,'metal',r*.503,8)
  d.column(x,y+.901*h,z,r*.59,h*.019,gold,'metal',r*.59,8)
  const u=(3+170*i)/1024,U=u+167/1024,t=189/1216,b=3/1216,m=(u+U)/2
  const p=(s,v)=>[x+r*.717*s,y+h*v,z+r*(s?.733:1.016)]
  d.face([p(-1,.094),p(0,.094),p(0,.546),p(-1,.546)],0xfff8ec,'barberInk',[[u,b],[m,b],[m,t],[u,t]])
  d.face([p(0,.094),p(1,.094),p(1,.546),p(0,.546)],0xfff8ec,'barberInk',[[m,b],[U,b],[U,t],[m,t]])
  d.rod([x-r*.704,y+.091*h,z+r*.719],[x-r*.704,y+.581*h,z+r*.719],.003,0xad8757,'lamp',4)
}

function bay(d,i,x,w){
  d.at(x,0,0,0,()=>{
    const hue=i%2?teal:cherry
    // Stepped sill, enamel kickboard and leaded top light.
    d.block(0,.108,13.098,w-.041,.327,.095,ink,'metal',.022)
    for(const y of [.091,.424,.497,.567,1.314,2.749,3.684,4.149]){
      d.block(0,y,13.138,w,.033,.062,y===.497||y===4.149?gold:brass,'metal',.009)
    }
    const p=(u,v,z)=>[u*w,v,z]
    for(let j=-3;j<=3;j++){
      const t=j*.136
      // The coloured inset sits proud of the outer lozenge. The diagonals
      // are less than a metre across but read from the far crossing.
      const diamond=(a,b,c,z=13.157)=>[p(t-a,b,z),p(t,c,z),p(t+a,b,z),p(t,2*b-c,z)]
      const high=diamond(.068,3.938,3.793)
      d.face(high,j%2?0x734333:hue,'lamp')
      d.chain([...high,high[0]],.008,brass,'metal',4)
      d.face(diamond(.027,3.938,3.852,13.176),j%2?0xfdba62:pearl,'lamp')
      d.face(diamond(.052,.255,.145),j%2?0x394751:brass,'metal')
      d.face(diamond(.031,.255,.187,13.176),deep,'metal')
    }
    for(const s of sides){
      d.block(s*(w*.5-.025),.543,13.13,.029,3.644,.081,brass,'metal',.008)
      d.rod([s*.122*w,3.713,13.116],[s*.122*w,3.331,13.119],.008,gold,'metal',4)
    }
    d.block(0,3.008,13.124,1.547,.408,.067,brass,'metal',.024)
    card(d,2+i,0,3.027,13.176,1.493,.373,tint(0xffedad,1.37))
    // A double-sided trade card hung from the outer panes. Leave the
    // centre windows clear so a player can see their live reflection.
    if(i<2){
      d.block(0,1.319,13.111,1.169,1.442,.083,deep,'metal',.025)
      card(d,i,0,1.349,13.171,1.108,1.385)
      d.at(0,0,12.875,Math.PI,()=>card(d,i,0,1.349,.007,1.108,1.385,0xe1c7ae))
      for(const s of sides){
        d.block(s*.59,1.298,13.163,.036,1.474,.048,gold,'metal',.008)
        for(const h of [1.329,2.731])d.rod([s*.548,h,13.154],[s*.548,h,13.185],.024,brass,'metal',6,.017,true)
      }
    }else if(i<4){
      d.block(0,1.332,12.819,1.721,.053,.245,brass,'metal',.017)
      for(const s of sides){
        d.rod([s*.641,1.034,12.908],[s*.641,1.363,12.723],.022,brass,'metal',5)
        for(let j=0;j<3;j++)
          bottle(d,(.157+.293*j)*s,12.812,.436-.053*j,i===2?[teal,cherry,ink][j]:[brass,teal,0x5a1932][j],j+(s<0?0:3))
      }
    }
  })
}

// A short row of trade emblems between the shears. The scales and the
// blade of the razor are separate pieces, as are the facets of the comb.
function frieze(d,s,j){
  const p=(x,h,z=.018)=>[s*x,h,z]
  const face=(points,c,m='metal')=>d.face(s>0?points:points.reverse(),c,m)
  for(const t of sides){
    d.block(0,t*.423,0,3.385,.022,.042,gold,'metal',.009)
    for(let i=0;i<3;i++){
      const x=t*(1.404+.088*i)
      const h=.266-i*.048
      d.block(x,-h,0,.026,2*h,.064,brass,'metal',.009)
      d.panel(x,-h*.746,.034,.019,h*1.493,i?0xb9653a:0xffb363,'lamp')
    }
    face([p(1.121*t,0),p(1.227*t,.113*t),p(1.338*t,0),p(1.227*t,-.113*t)].reverse(),gold)
  }
  if(j){
    // Tortoiseshell comb, with the close-spaced teeth at one end.
    face([p(-.983,.122),p(.983,.122),p(.964,.219),p(.822,.297),p(-.845,.297),p(-.974,.236)],gold)
    d.rod(p(-.938,.173,.047),p(.912,.174,.047),.021,brass,'metal',5)
    for(let k=0;k<=20;k++){
      const u=k<10?-.946+k*.113:.184+(k-10)*.0771
      const v=k===0||k===20?-.272:-.224
      const a=k===0||k===20?.038:.021
      face([p(u-a,.122),p(u-a*.56,v),p(u+a*.56,v),p(u+a,.122)],k%4===0?nickel:gold)
    }
  }else{
    face([p(-1.031,.021),p(-.881,-.041),p(.064,.076),p(.103,.253),p(-.994,.118)],0x75382b)
    face([p(-1.031,.021,.023),p(.087,.147,.023),p(.103,.253,.023),p(-.994,.118,.023)],gold)
    face([p(.044,.015,.026),p(.991,-.317,.026),p(1.024,-.101,.026),p(.062,.164,.026)],nickel)
    face([p(.044,.015,.031),p(.991,-.317,.031),p(.985,-.272,.031),p(.084,.063,.031)],0xf3d19b,'lamp')
    d.rod(p(.023,.121),p(.023,.121,.079),.084,brass,'metal',10,.068,true)
    d.rod(p(.023,.121,.081),p(.023,.121,.092),.031,gold,'metal',7,.031,true)
  }
}

export function vincent(ctx,d){
  d.materials={...d.materials,barberInk:barberInk(ctx)}
  for(const s of sides){
    for(const [j,x,w] of [[0,10.222,2.743],[2,6.81,3.074],[4,3.241,2.992]])bay(d,j+(s>0?1:0),x*s,w)
    for(const [j,x] of [1.476,5.006,8.614,11.83].entries()){
      const u=x*s
      for(const t of [-1,0,1]){
        const v=u+.102*t
        d.block(v,.654,13.306,.022,3.494,.073,t?brass:gold,'metal',.009)
        const r=2.369+.246*Math.abs(t)
        d.block(v,r,13.357,.044,3.936-r,.021,t?brass:0xffbe7b,t?'metal':'lamp')
      }
      if(j===0)continue
      d.block(u,1.592,13.31,.243,.626,.091,ink,'metal',.031)
      d.panel(u,1.679,13.363,.08,.459,0xffc771,'lamp')
    }
    scissors(d,s*3.698)
    for(const y of [4.391,6.207]){
      d.block(s*6.024,y,13.227,11.926,.056,.111,brass,'metal')
      d.panel(s*6.024,y+.022,13.286,11.841,.023,0xc28042,'lamp')
    }
    for(const [j,x] of [5.611,9.525].entries()){
      const u=s*x
      d.block(u,4.788,13.234,3.427,.927,.073,deep,'metal',.025)
      d.at(u,5.251,13.294,0,()=>frieze(d,s,j))
    }
    for(let j=0;j<4;j++){
      const y=4.782+j*.317
      d.block(s*11.534,y,13.23,.171,.153,.102,gold,'metal',.024)
      d.panel(s*11.534,y+.029,13.284,.102,.094,0xffbb64,'lamp')
    }
    const [x,y,z]=d.world(9.599*s,2.627,13.347)
    ctx.lights.push({x,y,z,color:0xffa055,radius:3.771,strength:.407})
    ctx.glow?.(x,y,z,0xff9356,2.451,.118,'plate')
  }
}