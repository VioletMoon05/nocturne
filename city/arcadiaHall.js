import { HALF, TAU, sin, cos, tint, random } from './draft.js'
import { paint } from './lapidary.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { lectern, spandrels } from './arcadiaExhibits.js'
import { page, cartouche, sky, rug } from './arcadiaPrint.js'
import { iron, navy, brass, gilt, cedar, walnut, rosewood, claret, jade, bone, solid, casework, pile, edition, oculus } from './arcadiaJoinery.js'

const sides=[-1,1]
const copper=0x784435,rose=0xac573d,leaf=0xbd804d
const bays=[-2.823,-6.354,-11.813,-17.695,-21.343]
const squareUV=[[0,0],[1,0],[1,1],[0,1]]

function pool(d,x,y,z,w,l,c=0x040411,kind='contact'){
  d.face([[x-w,y,z+l],[x+w,y,z+l],[x+w,y,z-l],[x-w,y,z-l]],c,kind,squareUV)
}

function carpet(d){
  d.block(0,.012,-11.738,2.934,.009,22.371,0x6a1931,'velvet')
  for(let k=0;k<10;k++){
    const z=-.557-k*2.236
    d.face([[-1.451,.022,z],[1.451,.022,z],[1.451,.022,z-2.236],[-1.451,.022,z-2.236]],
      tint(0xffc7b6,.782+.051*cos(k*2.771)),'folio',rug)
  }
  for(const s of sides){
    for(const [x,w,c]of [[1.406,.024,leaf],[1.341,.039,brass],[1.108,.018,leaf],[1.051,.031,brass],[3.284,.027,brass],[5.769,.057,copper]])
      d.block(x*s,.021,-11.74,w,.007,22.365,c,'metal')
    for(let i=0;i<46;i++){
      const z=-.871-i*.478,x=s*1.219
      d.face([[x,.024,z+.189],[x+.093,.024,z],[x,.024,z-.189],[x-.093,.024,z]],brass,'metal')
    }
  }
  for(const z of [-4.96,-11.92,-20.09]){
    d.disc(0,.03,z,.838,.838,walnut,'marble',32)
    for(let i=0;i<16;i++){
      const a=TAU*i/16,r=i%2===0?.711:.522
      const p=(x,u)=>[x*cos(a)+u*sin(a),.032,z+u*cos(a)-x*sin(a)]
      const half=.14*Math.tan(Math.PI/16)
      d.face([p(-half,.14),p(0,r),p(0,.028)],rose,'metal')
      d.face([p(0,.028),p(0,r),p(half,.14)],brass,'metal')
    }
    d.ring(0,.031,z,.796,.012,brass,'metal',32)
  }
}

function chandelier(ctx,d,z){
  const y=3.864
  d.column(0,y,z,.022,2.486,brass,'metal',.022,8)
  for(const [a,r,h,c,t]of [[1.622,.167,.665,brass,.089],[1.611,.439,.077,walnut,.241],
    [1.481,.448,.123,0xffba69,.448],[1.384,.509,.1,brass,.509],[.583,.686,.769,0xf9944a,.432],
    [.516,.745,.078,brass,.697],[.397,.581,.118,bone,.641],[.317,.56,.077,copper,.603],
    [.217,.354,.101,bone,.43],[.105,.317,.109,brass,.354],[.011,.046,.094,bone,.233]]){
    d.column(0,y+a,z,r,h,c,c===bone||c===0xffba69||c===0xf9944a?'lamp':'metal',t,16)
  }
  for(let i=0;i<16;i++){
    const a=TAU*i/16
    d.at(0,y,z,a,()=>{
      d.rod([0,.572,.703],[0,1.472,.415],.027,walnut,'metal',5)
      d.face([[-.114,.598,.703],[0,.932,.629],[.114,.598,.703]],gilt,'shade')
      d.rod([0,.571,.724],[0,.317,.582],.019,copper,'metal',5)
      if(i%4===0)d.rod([0,.565,.724],[0,2.319,.275],.022,brass,'metal',5)
    })
  }
  solid(ctx,d,0,y,z,1.52,1.73,1.52,true)
  lamp(ctx,...d.world(0,y+.31,z),0xffb670,4.423,.27,6.17,1.62,'pendant')
  ctx.glow?.shaft?.(...d.world(0,y+.161,z),.42,.967,3.735,.104)
  d.face([[-2.526,.049,z+2.811],[2.526,.049,z+2.811],[2.526,.049,z-2.811],[-2.526,.049,z-2.811]],tint(0xf28543,.072),'bloom',squareUV)
}

function gallery(ctx,d,s){
  d.at(6.42*s,0,-12.265,-s*HALF,()=>{
    for(let i=-9;i<=9;i++){
      const x=i*1.226
      casework(d,x,.176,.355,1.219,2.606,6,i+16*s+59,.957+.193*cos(i*3.242))
      casework(d,x,3.271,.355,1.219,2.467,5,i+71,.636)
      if(i%2===0){
        d.block(x-.6,0,.423,.103,5.886,.161,brass,'metal')
        d.panel(x-.6,.152,.512,.032,5.476,walnut,'metal')
      }
    }
    solid(ctx,d,0,0,.221,23.76,6.31,.61)
    for(const [y,w,h,c]of [[.017,.51,.149,walnut],[.124,.53,.045,brass],[2.779,.481,.079,brass],
      [2.852,1.344,.25,walnut],[3.101,1.412,.095,brass],[5.753,.811,.106,cedar],[5.863,.874,.34,walnut],[6.213,1.25,.155,brass]]){
      d.block(0,y,w/2,24.292,h,w,c,'metal')
    }
    d.block(0,2.997,1.344,24.253,.031,.025,leaf,'metal')
    d.block(0,2.827,1.334,24.243,.028,.026,rose,'metal')
    d.block(0,4.031,1.322,23.84,.081,.131,brass,'metal')
    d.block(0,3.368,1.322,23.84,.033,.065,brass,'metal')
    for(let j=0;j<35;j++){
      const x=(j-17)*.671
      d.block(x,3.171,1.325,.047,.882,.055,iron,'metal')
      if(j===34)break
      for(const u of [-1,1]){
        const p=[x+.335,3.39,1.322],q=[x+.335+u*.221,3.722,1.322],r=[x+.335,4.047,1.322]
        d.chain([p,q,r],.017,copper,'metal',4)
      }
      if(j%4===0)d.ball(x,4.123,1.322,.065,.074,.065,leaf,'metal',6)
    }
    solid(ctx,d,0,2.827,.933,24.26,1.353,.994)
    const u=s<0?-8.124:-2.394
    for(const dir of sides){
      const x=u+dir*.339
      d.rod([x,.08,2.044],[x,4.054,1.433],.047,cedar,'metal',7)
      d.ball(x,.118,2.049,.084,.108,.104,iron,'metal',7)
      d.rod([x,3.977,1.433],[x,4.045,1.347],.042,brass,'metal',6)
    }
    for(let j=0;j<13;j++){
      const y=.221+.281*j
      d.block(u,y,2.044-.15*y,.688,.041,.113,j===0?brass:cedar,'metal')
    }
    solid(ctx,d,u,0,1.792,.831,4.063,.644)
  })
}

// Five transverse brass ribs spring from the same capital as the
// side gallery. The stars between them follow the curve of the vault.
function vault(ctx,d){
  const p=(t,rx,ry,z)=>[rx*sin(t*HALF),3.461+ry*cos(t*HALF),z]
  const rand=random(1126)
  const [[left,low],,[right,high]]=sky
  const panels=[.022,...bays,-24.591]
  const stamp=t=>left+(right-left)*(.5+.5*t)
  for(let j=-12;j<12;j++){
    const a=j/12,b=(j+1)/12,r=3.687,h=2.908

    for(let k=1;k<panels.length;k++){
      const near=panels[k-1],far=panels[k],length=near-far
      const spans=length>4.9?2:1
      for(let i=0;i<spans;i++){
        const z=near-length*i/spans,v=z-length/spans
        const q=(i+k)%2
        const u=q?high:low,w=q?low:high
        const coords=[[stamp(a),u],[stamp(a),w],[stamp(b),w],[stamp(b),u]]
        const bright=(.572+.059*cos(k*2.31+i))*(1-.25*a*a)
        d.face([p(a,r,h,z),p(a,r,h,v),p(b,r,h,v),p(b,r,h,z)],
          tint(i===0?0xf2edff:0xffdeb4,bright),'folio',coords)
      }
    }
    if(j%3===0)d.rod(p(a,r-.04,h-.057,-.079),p(a,r-.04,h-.057,-24.469),.024,copper,'metal',5)
    for(let k=0;k<7;k++){
      const t=a+(b-a)*rand(),z=-.743-23.2*rand(),q=.005+.011*rand()**3
      const v=(u,w)=>p(t+u,r-.033,h-.035,z+w)
      for(const s of sides){
        d.face([v(s*q,0),v(0,7.9*q),v(0,-7.9*q)],s<0?gilt:k%2?0xe6e1a6:0x8aa6bb,'shade')
      }
    }
  }
  for(const z of bays){
    for(let j=-12;j<12;j++){
      const a=j/12,b=(j+1)/12
      const rib=(t,r,h,v)=>p(t,r,h,z+v)
      for(const [r,h,f,w,c]of [[3.687,2.908,.161,.122,walnut],[3.545,2.752,.123,.092,brass],[3.48,2.687,.094,.073,cedar]]){
        const pt=(t,i,u)=>rib(t,r-i,h-i,u)
        d.face([pt(a,w,-f),pt(a,w,f),pt(b,w,f),pt(b,w,-f)],c,'shade')
        for(const s of sides)d.face([pt(a,0,s*f),pt(a,w,s*f),pt(b,w,s*f),pt(b,0,s*f)],c,'shade')
      }
    }
    for(const s of sides){
      const x=s*3.567
      pool(d,x,.036,z,1.22,1.05)
      pool(d,x,.038,z,.745,.758)
      pool(d,x-s*.652,.034,z,1.056,1.752,tint(0xf48542,.034),'bloom')
      d.column(x,.038,z,.206,3.481,walnut,'metal',.17,10)
      for(const [y,b,r,h,c]of [[.011,.361,.36,.13,navy],[.144,.349,.294,.104,brass],
        [.245,.297,.282,.43,cedar],[.682,.307,.305,.069,brass],[.75,.269,.197,.173,cedar],
        [2.886,.221,.216,.067,brass],[2.952,.196,.341,.298,cedar],[3.254,.377,.377,.074,brass]]){
        d.column(x,y,z,b,h,c,'metal',r,8)
      }
      for(let j=0;j<8;j++){
        const a=TAU*j/8
        d.rod([x+.206*sin(a),.861,z+.206*cos(a)],[x+.181*sin(a),2.933,z+.181*cos(a)],.021,j%2?brass:cedar,'metal',4)
      }
      d.block(x,3.331,z,.789,.167,.787,walnut,'metal',.077)
      d.block(x+s*.816,3.318,z,1.531,.225,.257,cedar,'metal')
      solid(ctx,d,x,0,z,.69,3.49,.69,true)
      d.at(x,0,z,-s*HALF,()=>{
        d.rod([0,2.208,.171],[0,2.438,.443],.041,brass,'metal',5)
        d.column(0,2.363,.443,.119,.396,0xffbf78,'lamp',.149,7)
        for(const y of [2.327,2.718])d.column(0,y,.443,.159,.055,brass,'metal',.155,8)
        for(let k=0;k<6;k++){
          const a=TAU*k/6
          d.rod([.121*sin(a),2.376,.443+.121*cos(a)],[.151*sin(a),2.734,.443+.151*cos(a)],.014,walnut,'metal',4)
        }
        lamp(ctx,...d.world(0,2.54,.578),0xff9e51,1.646,.322,3.681,1.14)
        solid(ctx,d,0,2.249,.377,.338,.558,.501)
      })
    }
  }
  for(const z of [-4.984,-12.041,-19.178])chandelier(ctx,d,z)
}

function lampstand(ctx,d,x,y,z){
  d.at(x,y,z,0,()=>{
    pool(d,0,.007,.134,.443,.31,tint(0xfcae52,.109),'bloom')
    d.column(0,.003,0,.142,.042,brass,'metal',.127,12)
    d.column(0,.045,0,.118,.046,leaf,'metal',.054,12)
    d.column(0,.091,0,.022,.322,brass,'metal',.019,7)
    d.rod([-.262,.31,0],[.262,.31,0],.018,brass,'metal',5)
    for(const s of sides)d.rod([s*.257,.307,0],[s*.257,.413,0],.016,brass,'metal',6)
    const p=(i,s,r)=>[s*.245,.417+r*cos((i/8-.5)*Math.PI),r*sin((i/8-.5)*Math.PI)]
    for(let i=0;i<8;i++){
      const points=[p(i,-1,.147),p(i+1,-1,.147),p(i+1,1,.147),p(i,1,.147)]
      paint(d,points,i<3?[jade,jade,jade,jade]:i<6?[0x33ac8e,0x279277,0x279277,0x33ac8e]:[jade,0x0c363b,0x0c363b,jade])
      for(const s of sides){
        d.rod(p(i,s,.144),p(i+1,s,.144),.012,brass,'metal',4)
        d.face([[s*.245,.382,0],p(i,s,.146),p(i+1,s,.146)],jade,'shade')
      }
    }
    d.block(0,.394,0,.487,.027,.293,brass,'metal')
    d.block(0,.389,0,.455,.016,.261,bone,'lamp')
    d.ball(0,.371,0,.196,.042,.103,bone,'lamp',10)
    solid(ctx,d,0,0,0,.507,.563,.284)
    lamp(ctx,...d.world(0,.349,.009),0xffb161,.928,.393,1.471,1.039,'pendant')
  })
}

function desk(ctx,d,x,z,w,depth,h){
  for(const s of sides)pool(d,x+s*w*.281,.034,z,.633*w,.968*depth)
  d.block(x,.015,z,w-.122,.115,depth-.123,iron,'metal',.062)
  d.block(x,.128,z,w-.199,h-.274,depth-.193,walnut,'metal',.077)
  d.block(x,.156,z,w-.159,.039,depth-.161,brass,'metal',.049)
  for(const s of sides){
    for(let j=0;j<Math.floor(w/.168);j++){
      const u=x+w*.5-.187-j*.162
      d.block(u,.211,z+s*(depth*.5-.093),.043,h-.382,.044,cedar,'metal')
    }
    d.block(x+s*(w*.5-.11),.183,z,.057,h-.34,depth-.263,cedar,'metal')
  }
  d.block(x,h-.156,z,w-.077,.092,depth-.077,brass,'metal',.099)
  d.block(x,h-.076,z,w,.076,depth,cedar,'marble',.114)
  d.block(x,h,z,w-.064,.004,depth-.069,rosewood,'metal',.092)
  // Fine brass stringing on the bevel of the desk.
  for(const s of sides){
    d.block(x,h+.0044,z+s*(depth*.5-.079),w-.339,.0016,.006,gilt,'metal')
    d.block(x+s*(w*.5-.079),h+.0044,z,.006,.0016,depth-.339,gilt,'metal')
    for(const a of sides){
      const u=x+s*(w*.5-.079),v=z+a*(depth*.5-.079)
      d.rod([u,h+.005,v-a*.092],[u-s*.092,h+.005,v],.003,gilt,'metal',4)
    }
  }
  solid(ctx,d,x,0,z,w,h,depth)
}

function cathedralRadio(ctx,d){
  d.block(0,.005,0,.678,.068,.339,walnut,'metal',.047)
  d.block(0,.073,0,.607,.519,.282,cedar,'metal',.063)
  d.ball(0,.563,0,.293,.281,.126,cedar,'metal',16)
  const arc=(i,r,z)=>[r*cos(i*Math.PI/18),.544+r*sin(i*Math.PI/18),z]
  for(let i=0;i<18;i++){
    d.face([[0,.538,.145],arc(i,.246,.145),arc(i+1,.246,.145)],iron,'metal')
    d.rod(arc(i,.268,.15),arc(i+1,.268,.15),.016,brass,'metal',5)
  }
  d.panel(0,.268,.146,.498,.28,iron,'metal')
  for(let j=-5;j<=5;j++){
    const h=.293+.223*Math.sqrt(1-(j/5.188)**2)
    d.block(j*.041,.256,.153,.019,h,.023,j%2?brass:copper,'metal')
  }
  d.block(0,.096,.159,.212,.146,.038,brass,'metal')
  d.panel(0,.113,.182,.181,.112,0xffb76b,'lamp')
  for(let j=-4;j<=4;j++)d.panel(j*.018,.172,.184,.006,.042,walnut,'metal')
  for(const s of sides)d.ball(s*.186,.159,.176,.046,.044,.031,iron,'metal',9)
  ctx.glow(...d.world(0,.156,.192),0xff7b3e,.417,.238,'sconce')
}

function folio(d,x,y,z,size,spread,a=0,turning=false){
  const w=size,h=w*1.167
  d.at(x,y,z,a,()=>{
    d.block(0,0,0,2.079*w,.081*w,1.066*h,claret,'metal',.043*w)
    for(const s of sides){
      d.block(s*.497*w,.081*w,0,w,.078*w,h,0xb48b65,'metal')
      for(const edge of sides){
        const q=edge*h*.498
        d.face([[0,.155*w,q],[s*w,.155*w,q],[s*w,.242*w,q],[0,.168*w,q]],0xe3b27c,'shade')
      }
      d.block(s*.494*w,.108*w,h*.502,.988*w,.011*w,.009*w,0x907152,'shade')
      const uv=page(spread+(s>0?(turning?3:1):0))
      const p=(u,v)=>[w*u,w*(.168+.075*Math.abs(u)),h*v]
      const l=s<0?-1:0,r=l+1
      d.face([p(l,.5),p(r,.5),p(r,-.5),p(l,-.5)],0xffd8a3,'folio',uv)
    }
  })
}

function chair(ctx,d,x,z,a,width=.726){
  d.at(x,0,z,a,()=>{
    for(const s of sides)for(const t of sides){
      d.block(.373*width*s,.015,.276*t,.056,.339,.062,walnut,'metal')
      d.block(.373*width*s,.022,.276*t,.059,.063,.067,brass,'metal')
    }
    pool(d,0,.039,0,width*1.091,.856)
    for(const k of sides)pool(d,k*width*.37,.042,-.235,.322,.376)
    d.block(0,.293,0,width,.157,.768,0x69182d,'velvet',.106)
    d.block(0,.437,.037,width-.124,.084,.573,0x972940,'velvet',.08)
    d.block(0,.446,-.319,width-.027,.667,.173,claret,'velvet',.072)
    d.block(0,1.109,-.319,width-.014,.039,.191,copper,'metal',.063)
    for(const s of sides)d.block(s*(width*.5-.054),.42,-.047,.117,.259,.635,claret,'velvet',.053)
    const n=Math.round(width*5)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*(width-.194)/n
      d.block(u,.53,-.226,(width-.217)/n,.527,.073,0x832435,'velvet',.031)
      d.ball(u,.811,-.191,.021,.023,.013,brass,'metal',6)
    }
  })
  solid(ctx,d,x,0,z,.836,1.142,width+.055)
}

function furniture(ctx,d){
  // Inward-facing sales counter. Its valve set is also the source
  // point for the music heard in the first gallery.
  d.at(-3.984,0,-8.811,HALF,()=>{
    desk(ctx,d,0,0,2.851,1.092,.983)
    pool(d,-.811,.988,-.022,.514,.297)
    pool(d,-.31,.988,.177,.244,.264)
    pool(d,.657,.988,.228,.269,.269)
    d.at(-.811,.989,-.022,0,()=>cathedralRadio(ctx,d))
    solid(ctx,d,-.811,.982,-.022,.716,.859,.346)
    d.block(0,.357,.471,1.167,.402,.064,brass,'metal',.03)
    d.panel(0,.369,.506,1.127,.381,0xffd299,'folio',cartouche(3))
    lampstand(ctx,d,.899,.989,-.153)
    folio(d,.212,.987,-.322,.247,2,Math.PI-.18)
    pile(d,.657,.993,.228,3,13)
    pile(d,-.31,.994,.177,6,3,.874)
  })
  d.at(3.823,0,-4.661,-HALF,()=>{
    desk(ctx,d,0,0,2.159,1.211,.763)
    for(let j=0;j<4;j++){
      edition(d,(j-1.5)*.446,.771,-.194,j,.533+.06*cos(2*j),.086*j-.17)
      pile(d,(j-1.5)*.454,.769,.201,2+j%3,5+j,1.13)
    }
    solid(ctx,d,0,.754,-.062,1.881,.62,.613)
    d.block(0,.245,.532,1.211,.354,.046,brass,'metal',.017)
    d.panel(0,.253,.557,1.184,.336,0xffdeaa,'folio',cartouche(1))
  })
  for(const s of sides){
    d.at(s*2.866,0,-15.128,-s*HALF,()=>{
      desk(ctx,d,0,0,3.542,1.133,.824)
      d.block(0,.831,0,3.061,.003,.893,0x133737,'marble',.061)
      for(const k of sides){
        lampstand(ctx,d,k*1.001,.836,-.239)
        folio(d,k*.824,.837,.157,.242,k<0?0:2,.088*k)
        pile(d,k*1.359,.839,.108,2+Number(k===s),s+4*k+21,.867)
      }
      pile(d,.024,.842,-.136,6,32,1.156)
      solid(ctx,d,0,.829,-.138,.412,.476,.536)
    })
    for(const k of sides)chair(ctx,d,s*(1.733+.08*k),-15.112+.816*k,s*HALF)
    chair(ctx,d,s*3.613,-19.486,-s*HALF,1.928)
    d.block(s*4.594,.091,-24.477,3.739,6.208,.171,cedar,'marble')
    for(const p of sides){
      casework(d,s*4.534+p*.752,.213,-24.142,1.505,2.729,6,p+s*2+21)
      casework(d,s*4.534+p*.752,3.012,-24.141,1.505,2.666,6,p+s*2+26,.882)
    }
    solid(ctx,d,s*4.554,0,-24.251,3.381,6.331,.562)
    d.block(s*4.59,2.926,-24.154,3.399,.112,.457,brass,'metal')
    d.block(s*4.57,5.692,-24.117,3.375,.149,.511,brass,'metal')
    d.block(s*2.795,.194,-24.155,.166,5.629,.528,cedar,'metal')
    d.column(s*2.774,.124,-23.881,.074,5.762,brass,'metal',.068,9)
  }
  desk(ctx,d,0,-22.52,1.558,1.287,1.073)
  lectern(d)
  folio(d,0,1.079,-22.52,.553,0,0,true)
  solid(ctx,d,0,1.06,-22.52,1.23,.21,.761)
  lamp(ctx,...d.world(0,2.895,-23.67),0x9485f4,5.71,.262,5.79,1.83,'plate')
  for(const s of sides){
    pool(d,1.547*s,.034,-23.26,1.857,1.337,tint(s<0?0x6d9dff:0xd74e9f,.192),'bloom')
    pool(d,1.172*s,.037,-21.477,1.094,2.027,tint(0x797aff,.082),'bloom')
  }
}

// Inner fanlight. The overhead panel and paired low shelves frame the
// view of the hotel across Park, under the arms of the open doors.
function lobby(d){
  d.at(0,0,0,Math.PI,()=>{
    for(const s of sides){
      casework(d,s*4.334,.132,1.112,3.671,1.422,3,23+s,.609)
      d.block(s*4.338,1.543,1.047,3.806,.066,.341,brass,'metal')
      d.block(s*4.333,2.704,1.048,3.873,.116,.335,walnut,'metal')
      for(const k of [-1,0,1]){
        const x=s*(4.338+1.731*k)
        d.block(x,1.576,1.041,.079,1.159,.091,brass,'metal')
        if(k!==0)d.block(x,2.852,.547,.163,.812,.832,cedar,'metal')
      }
      d.block(s*2.138,.07,.342,.257,3.563,.439,walnut,'metal',.056)
      d.column(s*2.126,.11,.593,.079,3.511,brass,'metal',.063,10)
    }
    d.block(0,3.04,.379,4.266,.113,.419,walnut,'metal')
    d.block(0,3.153,.399,4.364,.055,.453,brass,'metal')
    const p=(i,r,z)=>[r*sin((i/18-.5)*Math.PI),3.21+r*cos((i/18-.5)*Math.PI),z]
    for(let i=0;i<18;i++){
      const a=p(i,1.792,.319),b=p(i+1,1.792,.319)
      paint(d,[[0,3.217,.321],a,b],[0x874436,0x2d1d33,0x1a1a33])
      d.rod(a,b,.043,brass,'metal',5)
      if(i%2===0)d.rod([0,3.222,.394],a,.022,brass,'metal',5)
    }
    d.block(0,3.372,.493,3.052,.608,.241,navy,'metal',.042)
    label(d,24,0,3.403,.615,2.81,.55,bone)
  })
}

export function readingRoom(ctx,d){
  d.block(0,-.017,-12.283,13.098,.032,24.611,0x27192b,'marble')
  d.block(0,6.389,-12.31,13.174,.26,24.688,navy,'marble')
  for(const s of [-1,1])d.block(s*6.513,0,-12.316,.167,6.532,24.693,walnut,'marble')
  d.block(0,0,-24.612,13.11,6.476,.167,navy,'marble')
  spandrels(d)
  oculus(d,0,3.213,-24.521,2.231,1.22)
  carpet(d)
  vault(ctx,d)
  for(const s of sides)gallery(ctx,d,s)
  furniture(ctx,d)
  lobby(d)
  for(const s of sides)solid(ctx,d,s*4.344,0,-1.049,3.825,1.61,.354)
}
