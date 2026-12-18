import { TAU, HALF, sin, cos, tint } from './draft.js'
const navy=0x101426, brass=0xde8d48, auburn=0x703427, rose=0xff4550
const wine=0x470e26, pearl=0xffe5b2, ice=0x6cbbdb, plum=0x260f1e

// Side faces of the music hall. A shellac record seen edge-on from the
// crossing becomes a whole second sign from the barber or the record shop.
function shellac(d,face,names,s){
  const point=(i,r,z)=>[r*cos(i*TAU/48),r*sin(i*TAU/48),z]
  d.block(0,-1.734,-.032,3.454,3.437,.135,navy,'metal',.046)
  for(const t of [-1,1]){
    d.block(t*1.64,-1.732,.06,.061,3.395,.085,brass,'metal')
    d.block(t*1.487,-1.668,.061,.142,3.336,.066,auburn,'metal')
    d.block(0,1.617*t-.042,.061,3.23,.072,.076,brass,'metal')
    for(let k=0;k<3;k++){
      const y=-.997+k*.089
      d.block((1.492+.049*(k-1))*t,y,.117,.029,-y*2,.049,k===1?rose:brass,k===1?'lamp':'metal')
    }
    for(const f of [-1,1]){
      const x=1.427*t,y=1.528*f
      d.chain([[.867*t,y,.104],[x,.943*f,.104],[x,y,.104],[.867*t,y,.104]],.028,brass,'metal',5)
      d.rod([x-.118*t,y-.113*f,.091],[x-.118*t,y-.113*f,.15],.076,pearl,'lamp',8,.048,true)
    }
  }
  d.rod([0,0,.017],[0,0,.122],1.233,auburn,'metal',32,1.188,true)
  for(let i=0;i<48;i++){
    const glint=.65+.31*cos(i*.384)+.14*sin(i*.31)
    const band=(r,v,z,c)=>{
      const p=[point(i,r,z),point(i,v,z),point(i+1,v,z),point(i+1,r,z)]
      face(p,c)
    }
    band(1.122,1.194,.128,[auburn,brass,pearl,brass])
    band(1.012,1.121,.133,[wine,rose,tint(rose,1.414),plum])
    const tone=tint(0x30517c,.28+Math.pow(Math.max(0,cos(i*TAU/24+.714*s)),5)*1.92)
    band(.355,1.022,.154,[navy,tone,tone,navy])
    for(let j=0;j<3;j++){
      const a=.521+.143*j
      band(a,a+.012,.159,[navy,tint(ice,.483*glint),tint(ice,.491*glint),navy])
    }
    band(.033,.364,.161,[pearl,rose,wine,tint(rose,.798)])
    if(i%6===0){
      const h=point(i,.604,.181),a=point(i-3,.103,.195),b=point(i+3,.103,.195)
      face([a,h,b],[brass,pearl,tint(brass,.646)])
    }
  }
  d.rod([0,0,.139],[0,0,.213],.132,brass,'gilt',12,.076,true)
  names(d,'LIVE',1.258,.183,1.419,.297,.018,pearl)
  names(d,'NIGHTLY',-1.534,.183,1.697,.295,.015,pearl)
}

export function returns(d,face,names){
  for(const s of [-1,1]){
    d.at(2.749*s,7.695,-.063,s*HALF,()=>shellac(d,face,names,s))
    // Support the whole cantilever between the top of the curved canopy
    // and the bandstand. Stepped, curved tiles turn into the outer casing.
    for(let i=0;i<7;i++){
      const u=i*.509-1.487
      d.block(2.202*s,4.318,u,.381,1.485,.52,plum,'metal',.021)
      d.block(2.387*s,4.448,u,.078,1.251,.168,auburn,'metal',.028)
      d.block(2.438*s,4.539,u,.051,1.081,.079,brass,'metal')
      d.block(2.461*s,4.565,u,.027,.198+.604*(1-Math.abs(i-3)/3),.053,rose,'lamp')
    }
  }
}

// The shop's existing lettered fascia and displays are kept. A stave of
// polished brass joins its name to the two little enamel record labels.
function medallion(d,face,x){
  d.rod([x,5.27,.208],[x,5.27,.511],.591,auburn,'metal',24,.566,true)
  const p=(i,r,h=.531)=>[x+r*cos(i*TAU/32),5.27+r*sin(i*TAU/32),h]
  for(let i=0;i<32;i++){
    const band=(r,R,c)=>face([p(i,r),p(i,R),p(i+1,R),p(i+1,r)],c)
    band(.509,.566,[auburn,pearl,brass,auburn])
    band(.219,.509,[navy,tint(ice,.12+.336*Math.pow(Math.max(cos(i*.393+.616),0),7)),navy,navy])
    band(.141,.219,[rose,wine,rose,wine])
    band(.023,.141,[wine,brass,rose,auburn])
    if(i%8===0){
      face([p(i-4,.091,.547),p(i,.398,.547),p(i+4,.091,.547)],[brass,pearl,brass])
    }
  }
  d.rod([x,5.27,.538],[x,5.27,.599],.141,brass,'gilt',10,.057,true)
}
export function records(d,face,bulb){
  for(const y of [4.528,5.918]){
    d.block(0,y,.218,21.738,.058,.217,brass,'metal',.026)
    d.block(0,y+.091,.218,21.737,.048,.242,auburn,'metal',.022)
    d.block(0,y+.107,.35,13.609,.014,.038,rose,'lamp')
  }
  for(const s of [-1,1]){
    const x=s*3.669
    medallion(d,face,x)
    for(let i=-2;i<=2;i++){
      const run=2.177-Math.abs(i)*.326
      const a=s*(4.136+run*.5)
      d.block(a,5.226+i*.134,.314,run,.078,.131,auburn,'metal',.034)
      d.block(a,5.264+i*.134,.386,run-.059,.023,.019,i?brass:rose,i?'metal':'lamp')
      d.block(s*2.909,5.237+i*.133,.329,.574-.074*Math.abs(i),.053,.108,brass,'metal',.022)
    }
    for(let i=0;i<4;i++){
      const x=s*(8.889+.428*i)
      const v=5.276,r=.533-.061*i
      face([[x-.175,v,.282],[x,v-r,.321],[x+.176,v,.282],[x,v+r,.318]],
        [wine,brass,auburn,tint(pearl,.604)],i*s,3)
      d.rod([x,v,.229],[x,v,.364],.097,brass,'gilt',8,.054,true)
    }
    for(const x of [s*2.524,s*6.467,s*8.62]){
      d.block(x,4.703,.234,.073,1.118,.127,brass,'metal',.028)
      for(const y of [4.734,5.769])d.block(x,y,.294,.124,.097,.073,brass,'metal',.034)
    }
    // A tiered milk-glass fixture suspended over the original pair of doors.
    const u=1.627*s
    d.column(u,3.281,1.337,.121,.434,pearl,'lamp',.199,10)
    d.column(u,3.697,1.337,.227,.078,brass,'metal',.174,10)
    d.column(u,3.772,1.337,.078,.126,auburn,'metal',.125,8)
    d.column(u,3.216,1.337,.113,.101,auburn,'metal',.15,10)
    for(let i=0;i<6;i++){
      const c=cos(i*TAU/6),v=sin(i*TAU/6)
      d.rod([u+.123*c,3.288,1.337+.123*v],[u+.204*c,3.718,1.337+.204*v],.013,brass,'metal',5)
    }
    for(let i=0;i<9;i++)bulb(d,s*(.216+i*.403),3.899,1.919,.031,-1,.912,true)
  }
}
