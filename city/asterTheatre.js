import { HALF, TAU, sin, cos, BRASS, LIGHT, tint } from './draft.js'
import { paint, stroke } from './lapidary.js'
import { runner } from './livery.js'
import { coffer } from './asterLights.js'
import { stage, apron, landing, stairs, upper } from './asterPlan.js'

const sides=[-1,1]
const gilt=0xe8b074, bronze=0x7a412e, dark=0x121327, plum=0x552032
const opal=0xffc57f, carmine=0xda4f37, blue=0x285463
const bar=(d,x,y,z,w,h,t,c)=>d.block(x,y,z,w,h,t,c,'metal')

// The ceiling lanterns have an eight-leaf flame of coloured glass. The
// point is capped in brass, visible from below on the lower walk.
export function flame(d,x,y,z,r){
  const pt=(i,s,k)=>[x+r*s*cos(i*TAU/8),y-k,z+r*s*sin(i*TAU/8)]
  for(let i=0;i<8;i++){
    const foot=pt(i,.153,.217),rim=pt(i,.984,.042),petal=pt(i+.5,.677,.116)
    paint(d,[rim,foot,petal],[bronze,carmine,i%2?opal:0xff8f48])
    paint(d,[petal,foot,pt(i+1,.153,.217),pt(i+1,.984,.042)],[0xd75d30,bronze,0xe69b46,plum])
    paint(d,[rim,petal,pt(i+1,.984,.042)],[plum,opal,bronze])
    d.rod(foot,rim,.012,bronze,'metal',4)
  }
  d.column(x,y-.268,z,.036,.054,bronze,'metal',.08,8)
  d.column(x,y-.289,z,.016,.024,opal,'lamp',.035,7)
}

// A low relief of the stepped city in the shadow of each flight. The
// parapet follows the tread pitch and stays inside the rail's footprint.
export function stairCheek(d,x,side){
  const {nose,riser,tread,steps}=stairs
  const span=steps*tread
  d.at(x,apron,nose,side*HALF,()=>{
    const u=z=>-side*z, rise=z=>riser*z/tread
    const end=span-.122
    for(let j=0;j<2;j++){
      const i=.486+j*.358,y=.079+j*.208
      const color=j?bronze:gilt,z=.023+j*.005
      stroke(d,u(i),y,u(end),rise(end)-.178-j*.102,z,.033,color,'metal')
      stroke(d,u(i+.033),y-.012,u(end+.037),y-.012,z+.002,.022,color,'metal')
      stroke(d,u(end+.037),y+.012,u(end+.037),rise(end)-.169-j*.115,z,.026,color,'metal')
    }
    // Alternating stepped crowns and needle spires pick up the same
    // warm and cyan enamel used on the moving miniature beside them.
    for(let i=0;i<12;i++){
      const z=1.507+.286*i,b=.316
      const xx=u(z),h=rise(z)-.806-.061*(i%3)
      if(h<.06)continue
      const hue=i%3===2?blue:i%3===1?plum:0x4f3228
      paint(d,[[xx-.132,b,.013],[xx+.132,b,.013],[xx+.132,b+h,.013],[xx-.132,b+h,.013]],
        [dark,0x201a29,hue,0x8b5639])
      d.panel(xx,b+h-.022,.019,.278,.021,gilt,'metal')
      d.panel(xx,b+h,.014,.19,.048,bronze,'metal')
      if(i%2)d.panel(xx,b+h+.048,.021,.024,.066,opal,'shade')
      for(let k=0;k<3;k++) {
        const y=b+h-.138-k*.142
        if(y<b+.017)break
        for(const s of sides){
          d.panel(xx+s*.059,y,.018,.026,.069,i%4?0xdd8751:0x5faeae,'shade')
        }
      }
    }
  })
}

export function balconyRail(d,x,span,pitch){
  const z=landing+.066, y=upper+.974
  bar(d,x+span*.5,y,z,span-.026,.016,.104,plum)
  d.rod([x,y,z+.047],[x+span,y,z+.047],.009,bronze,'metal',4)
  for(let i=0;i<17;i++){
    const u=x+pitch*(i+.5)
    bar(d,u,y-.117,z,.054,.063,.047,bronze)
    bar(d,u,y-.092,z,.086,.031,.064,gilt)
  }
  for(const u of [x,x+span]){
    // Mortised return joining the round stair handrail to the square
    // gallery rail, with a dark lacquer grip on the inside.
    d.column(u,upper+.771,z-.03,.061,.255,bronze,'metal',.062,10)
    d.column(u,upper+.936,z-.037,.082,.053,plum,'metal',.083,10)
    d.column(u,upper+1.019,z-.03,.079,.026,gilt,'metal',.049,10)
    d.rod([u,upper+.941,landing-.071],[u,upper+.947,z],.052,bronze,'metal',8,.06)
  }
}

// Pleats compress into a braided tie at the gallery rail. The ridges
// catch the warm picture lights, with deep velvet in the fold behind.
export function curtain(d,x,y,w,h){
  for(const s of sides){
    const edge=x+s*(w*.5+.021)
    const rows=[[0,.278,.03],[.153,.218,.062],[.393,.093,.037],[.447,.132,.055],
      [.617,.268,.066],[.873,.431,.082],[1,.493,.033]]
    const opening=Math.min(1,w*.48)
    const fold=(i,j)=>{
      const [v,width,r]=rows[j],f=i/10
      const u=edge-s*f*width*opening
      return [u,y+v*h+(.512+.488*cos(i*2.3))*(j===0?.031:0),
        .092+r*(i%2?1.07:.29)+.029*sin(f*2.9)]
    }
    for(let i=0;i<10;i++){
      for(let j=0;j<rows.length-1;j++){
        const p=[fold(i,j),fold(i+1,j),fold(i+1,j+1),fold(i,j+1)]
        if(s>0)p.reverse()
        const k=sin(i*2.3+j*.31)
        d.face(p,tint(i%2?0xcf4253:0x802539,1.03+.19*k),'velvet')
      }
      d.rod(fold(i,0),fold(i+1,0),.009,bronze,'metal',4)
    }
    d.chain(rows.map((_,j)=>fold(10,j)),.011,gilt,'metal',5)
    const a=edge-s*.093*opening,b=y+h*.393
    for(const k of [0,.031]){
      d.chain([[edge,b+k,.151],[a,b+k-.041,.173],[a-s*.087,b+k-.171,.145]],.012,gilt,'metal',5)
    }
    d.column(a-s*.087,b-.285,.145,.038,.117,gilt,'metal',.011,7)
    d.column(a-s*.087,b-.191,.145,.023,.037,bronze,'metal',.019,6)
  }
}

// Folded sunbursts over the adverts echo the stage dial. The darker
// side of every flute faces away from the stained glass centre.
export function proscenium(d,x,y,w,detail){
  const center=y+4.605,radius=Math.min(.933,w*.418)
  const p=(j,r,z)=>[x+cos(j*TAU/16)*radius*r,center+sin(j*TAU/16)*.679*r,z]
  for(let j=0;j<16;j++){
    const edge=p(j,1,.033),ridge=p(j+.5,j%2?.83:1.09,.088),next=p(j+1,1,.033)
    const shade=j%2===0?0x62302c:0x342032
    paint(d,[[x,center,.092],edge,ridge],[0xa95337,shade,0x292038])
    paint(d,[[x,center,.092],ridge,next],[0x783631,0x271831,dark])
    if(j%2===0)d.rod(p(j+.5,.367,.094),ridge,.011,gilt,'metal',4)
  }
  const side=detail?blue:plum
  const leaf=[[x,center-.302,.111],[x-.173,center,.104],[x,center+.302,.111],[x+.173,center,.104]]
  paint(d,leaf,[side,opal,side,opal])
  d.chain([...leaf,leaf[0]],.017,BRASS,'metal',4)
  d.rod([x,center-.146,.119],[x,center+.146,.119],.027,LIGHT,'lamp',6)
  for(const s of sides){
    const p=x+s*(w*.5-.077)
    bar(d,p,y+3.666,.064,.041,1.947,.097,bronze)
    bar(d,p,y+3.691,.122,.016,1.899,.029,gilt)
  }
}

export function mounting(d,x,base,w,h,low,titleHead){
  h+=titleHead
  const center=base+h
  const side=w*.5+.064
  for(const s of sides){
    const a=x+s*side
    bar(d,a,base-.057,.057,.041,h+.114,.094,bronze)
    for(const k of sides){
      const y=k>0?base-.054:center+.054
      const pt=(u,v)=>[a-s*u,y+k*v,.112]
      d.chain([pt(0,.259),pt(.062,.194),pt(.062,.078),pt(.194,.078),pt(.281,0)],.011,gilt,'metal',4)
    }
  }
  const span=Math.min(w*.63,1.32)
  bar(d,x,center+.059,.086,span,.062,.146,dark)
  d.block(x,center+.051,.144,span-.092,.015,.027,opal,'lamp')
  // Small enamel vents follow the picture line at ankle height.
  const y=low?apron+.088:base+titleHead-.799
  bar(d,x,y,.071,w+.063,.269,.038,bronze)
  d.panel(x,y+.026,.096,w,.217,dark,'metal')
  for(const s of sides)for(let j=0;j<3;j++){
    const size=w*(.29-.054*j)
    d.panel(x+s*(size*.5+.058),y+.072+j*.057,.102,size,.015,gilt,'metal')
  }
  d.rod([x,y+.139,.101],[x,y+.139,.123],.047,gilt,'metal',8,.041,true)
}

export function entry(d,w,b){
  const span=w-.278
  for(const side of sides){
    const x=side*(w*.5-.133)
    bar(d,x,4.184,0,.229,.139,b,bronze)
    d.block(x,4.163,0,.048,.034,b-.077,0xd48349,'lamp')
    const v=-b*.5+.138
    for(let i=0;i<3;i++){
      const offset=i*.056
      bar(d,x-side*(.053+offset),3.593+i*.136,v,.181+offset,.131,.234,bronze)
      d.panel(x-side*(.053+offset),3.631+i*.136,v+.121,.171+offset,.027,gilt,'metal')
    }
  }
  for(const k of [-1,0,1]){
    const x=k*span/3
    coffer(d,x,4.311,0,span/3-.105,b-1.119,false)
  }
  const n=13
  for(let i=0;i<n;i++){
    const x=(i-(n-1)*.5)*span/n
    bar(d,x,4.035,-b*.5,span/n*.14,.063,.173,bronze)
  }
}

function lens(d,x,y,z){
  d.column(x,y-.057,z,.317,.067,bronze,'metal',.404,8)
  d.column(x,y-.082,z,.306,.026,gilt,'metal',.324,8)
  d.column(x,y-.169,z,.128,.094,tint(opal,1.34),'lamp',.274,8)
  d.column(x,y-.196,z,.083,.035,bronze,'metal',.149,8)
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    d.rod([x+.302*cos(a),y-.075,z+.302*sin(a)],
      [x+.107*cos(a),y-.182,z+.107*sin(a)],.014,bronze,'metal',4)
  }
}

export function starCeiling(d,mid,w){
  const pitch=w/7
  for(let j=-3;j<=3;j++){
    const x=mid+j*pitch
    for(const z of [-8.441,-.547])lens(d,x,6.385,z)
    if(!j)continue
    // Long facets in the dark glass above the gallery. The middle bay
    // stays clear for the moon dial and the miniature airship's axle.
    const u=Math.abs(j)===1?.567:.887
    const a=[x,6.39,-6.64],b=[x,6.39,-2.408]
    for(const s of sides){
      const p=[x+s*u,6.437,-4.517]
      const q=[x+s*u*.151,6.36,-4.517]
      paint(d,[a,p,b,q],[dark,0x202442,0x512133,0x894533])
      d.chain([a,p,b],.026,BRASS,'metal',4)
      d.chain([a,q,b],.014,bronze,'metal',4)
    }
    d.rod([x,6.331,-5.11],[x,6.331,-3.915],.022,0xe48848,'lamp',4)
  }
  d.at(stage.x,0,stage.z,0,()=>{
    const p=(i,r,y)=>[cos(i*TAU/28)*r,y,sin(i*TAU/28)*r]
    for(let i=0;i<28;i++){
      const a=p(i,1.664,6.236),b=p(i+1,1.664,6.236),c=p(i+.5,i%2?1.884:2.156,6.41)
      paint(d,[a,b,c],[i%2?bronze:plum,0xb5674e,dark])
      d.chain([a,c,b],.019,gilt,'metal',4)
      d.rod(p(i,1.291,6.186),p(i,1.573,6.186),.012,BRASS,'metal',4)
    }
    d.ring(0,6.191,0,1.259,.014,carmine,'shade',28)
  })
}

// A shallow, lit copper ceiling for the walk under the gallery. Panel
// depth stays inside the original lamp profile and clear of the camera.
export function undercroft(d,mid,z){
  const y=upper-.28,b=1.38-landing,w=stairs.right-stairs.left-2*stairs.half
  const pitch=(w-.114)/7
  for(let k=-3;k<=3;k++){
    const x=mid+pitch*k
    const point=(s,t,h)=>[x+pitch*s,y-h,z+b*t]
    const p=point(0,0,.023)
    for(const s of sides){
      const a=point(.479*s,-.429,.014),c=point(.479*s,.429,.014)
      paint(d,[a,c,p],[plum,dark,0x874138])
      paint(d,[point(-.479,.429*s,.014),point(.479,.429*s,.014),p],[dark,plum,0x874138])
      d.rod(a,c,.021,BRASS,'metal',4)
      d.rod(point(0,.391*s,.034),point(-.399,.017*s,.029),.011,gilt,'metal',4)
      d.rod(point(0,.391*s,.034),point(.399,.017*s,.029),.011,gilt,'metal',4)
    }
    bar(d,x,y-.057,z,.739,.041,.274,bronze)
    d.block(x,y-.064,z,.661,.012,.218,k%2?0xc4763e:opal,'lamp',.039)
    for(const m of [-.241,0,.241])bar(d,x+m,y-.068,z,.031,.019,.234,bronze)
  }
  for(const s of sides){
    const x=mid+s*(w*.5-.067)
    d.at(x,0,z,-s*HALF,()=>{
      d.panel(0,.511,.001,2.33,1.812,dark,'metal')
      for(const sign of sides){
        for(let i=0;i<6;i++){
          const tip=sign*(.19+.149*i)
          const u=tip*.244,y=2.11-.046*i
          const p=(v,h,z)=>[sign*v,h,z]
          paint(d,[[u,.771,.014],[tip,y,.014],p(.269+.149*i,y-.034,.014)],
            [i%2?carmine:bronze,blue,dark])
          stroke(d,u,.771,tip,y,.019,.019,i%2?gilt:bronze,'metal')
        }
        d.panel(sign*1.056,.597,.018,.024,1.643,gilt,'metal')
        d.panel(sign*1.018,.779,.021,.027,1.289,0xa35a38,'lamp')
      }
      d.panel(0,.721,.027,1.822,.041,gilt,'metal')
      d.rod([0,.811,.021],[0,.811,.032],.247,bronze,'metal',16,.209,true)
      d.rod([0,.811,.031],[0,.811,.038],.167,dark,'metal',16,.142,true)
      d.rod([0,.811,.037],[0,.811,.045],.097,opal,'lamp',8,.066,true)
    })
  }
}

export function galleryWeave(d,mid,z,w){
  runner(d,mid,upper+.002,z,1.519,w-.049,22,HALF)
  for(const s of sides){
    const t=z+s*.999
    for(let k=-9;k<=9;k++){
      const x=mid+k*.797
      d.rod([x-.31,upper+.011,t],[x+.31,upper+.011,t],.008,gilt,'metal',4)
    }
  }
}

export function stairRunner(d,x,z,y,i){
  const b=stairs.tread,w=1.443,r=stairs.riser
  const v=i*(b+r)/.732
  const p=(s,t,k)=>[x+s*w*.5,y+k,z+t]
  const tread=[p(-1,.034,.0016),p(-1,b-.007,.0016),p(1,b-.007,.0016),p(1,.034,.0016)]
  d.face(tread,0xffffff,'runner',[[0,v],[0,v+b/.732],[1,v+b/.732],[1,v]])
  const riser=[p(-1,-.0015,-r+.033),p(-1,-.0015,-.024),p(1,-.0015,-.024),p(1,-.0015,-r+.033)]
  d.face(riser,0xffffff,'runner',[[0,v-(r-.033)/.732],[0,v],[1,v],[1,v-(r-.033)/.732]])
  // The brass strip is mortised flush with the riser where a boot might
  // catch it. Only the two outer fastenings stand proud of the carpet.
  const lip=(s,t)=>p(s,-.0015,-r+t)
  paint(d,[lip(-1,.007),lip(-1,.033),lip(1,.033),lip(1,.007)],[dark,bronze,bronze,dark])
  for(const s of sides){
    d.rod(p(s*.888,-.009,-r+.021),p(s,-.009,-r+.021),.011,bronze,'metal',6)
    d.column(x+s*w*.5,y-r+.007,z-.014,.022,.032,gilt,'metal',.019,6)
  }
}
