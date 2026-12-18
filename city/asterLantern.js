import { HALF, TAU, cos, sin, BRASS, BLACK, LIGHT, CREAM, random, tint } from './draft.js'
import { lamp } from './ornament.js'
import { plate } from './asterInk.js'
import { apron, stage, stairs, upper, landing, left, right } from './asterPlan.js'
import { parquet } from './asterStone.js'
import { finial, cage } from './asterLights.js'
import { curtain, mounting, proscenium, entry, starCeiling, undercroft,
  galleryWeave, stairRunner, stairCheek, balconyRail, flame } from './asterTheatre.js'

const both=[-1,1], plum=0x5b2134,rose=0xe4473a,ink=0x171b30,blue=0x16374c
const bronze=0x7c422f,honey=0xffbb67,ice=0x97dadb,opal=0xffdea7
function box(d,x,y,z,w,h,b,c){
  d.block(x,y,z,w,h,b,c,'metal')
}
function lozenge(d,x,y,z,s){
  const points=[[x-s,y,z],[x,y+s*1.438,z],[x+s,y,z],[x,y-s*1.438,z]]
  d.chain([...points,points[0]],.015,BRASS,'metal',4)
}

function lampion(ctx,d,x,y,z,s,h){
  d.column(x,y+h,z,.018,6.589-y-h,bronze,'metal',.018,5)
  d.column(x,y,z,s,h,tint(opal,1.34),'lamp',s*.937,8)
  for(const v of [y-.049,y+h-.017]){
    d.column(x,v,z,s*1.01,.071,bronze,'metal',s*1.035,8)
    d.column(x,v+.033,z,s*1.11,.024,BRASS,'metal',s*1.11,8)
  }
  flame(d,x,y,z,s)
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    const p=x+cos(a)*s,u=z+sin(a)*s
    d.rod([p,y,u],[p,y+h,u],.018,bronze,'metal',4)
  }
  lamp(ctx,x,y+.25*h,z,0xff964f,3.155,.337,6.156,.88,'plate')
}
function panels(ctx,d,length,count,level=0,bill=null){
  const gallery=level>0
  const y=gallery?upper:apron
  const h=gallery?3.677:level===-1?2.54:6.472
  const span=length/count
  // The side walls return behind the end panels. Step their metal
  // courses up slightly so the two perpendicular ends never share a cap.
  const lift=.005*Math.abs(d.s)
  box(d,0,y-.031,-.157,length+.031,h+.058,.274,ink)
  box(d,0,y+.014+lift,.006,length-.018,.519,.105,plum)
  box(d,0,y+.509,.029,length,.067,.131,BRASS)
  for(let j=0;j<count;j++){
    const x=(j+.5)*span-length*.5,w=span-.246
    d.panel(x,y+.591,-.013,w,h-.616,plum,'metal')
    const message=bill&&(j===Math.floor(count/2)||count===1)?bill:null
    const width=Math.min(w-.241,2.177)
    if(width<.39)continue
    const size=Math.min(gallery?2.065:level===-1?1.514:2.213,width)
    const titleHead=message?Math.max(0,width*.179-.186):0
    const base=y+(level===-1?.759:.982)-titleHead
    d.panel(x,base-.101,.023,width+.166,size+.184,bronze,'metal')
    d.panel(x,base-.058,.032,width+.095,size+.108,BLACK,'metal')
    const art=level===-1?['alcove','promenade','balloon','night','promenade','alcove'][j]:
      gallery?['balloon','shade','night','balloon','shade','night'][j]:
      count===1?(bill==='stage'?'balloon':'night'):['night','shade','balloon','alcove'][j]
    const colour=art==='shade'||art==='alcove'?0xce9989:level===-1?0xd8c0a5:0xfff5e6
    plate(d,art,x,base,.046,width,size,colour,(j%2===1)!==(d.ox<0))
    if(message)plate(d,message,x,base+size-.186,.062,width+.081,width*.179)
    box(d,x,base-.127,.071,width+.277,.087,.157,BRASS)
    mounting(d,x,base,width,size,level===-1,titleHead)
    if(gallery)curtain(d,x,base,width,size)
    // Pierced fillets, with velvet side drapes on the six rearmost
    // boxes. The cases beneath the balcony are deliberately low.
    for(const s of both){
      d.panel(x+s*(width*.5+.042),base-.013,.061,.014,size+.025,BRASS,'metal')
    }
    const p=x-span*.5
    box(d,p,y+.008,.004,.203,h-.008,.137,blue)
    d.panel(p,y+.018,.082,.032,h-.037,BRASS,'metal')
    if(level===-1)continue
    if(!gallery){
      box(d,x,y+3.317,.016,span,.132,.202,bronze)
      d.panel(x,y+3.794,.012,w-.114,1.611,ink,'metal')
      proscenium(d,x,y,w,j%2)
      for(const s of both)d.panel(x+s*w*.381,y+3.872,.017,.022,1.472,BRASS,'metal')
    }
    if(!j)continue
    const v=y+(gallery?1.634:1.923)
    d.column(p,v,.103,.108,.609,honey,'lamp',.134,6)
    for(const t of [v-.052,v+.604])box(d,p,t,.09,.264,.059,.296,BRASS)
    cage(d,p,v,.609,.237,false)
    lamp(ctx,...d.world(p,v+.274,.312),honey,1.488,.257,j%2?4.751:0,.54,'plate')
  }
  if(level===-1)return
  box(d,0,5.912+lift,-.08,length-.032,.293,.512,bronze)
  box(d,0,6.192,.042,length,.133,.578,plum)
  d.panel(0,6.027,.185,length,.031,honey,'lamp')
}
function shell(ctx,d){
  parquet(d)
  const mid=(left+right)*.5,w=right-left,a=landing,b=1.38
  box(d,mid,6.57,-4.382,w+.085,.186,11.554,ink)
  d.at(mid,0,b,Math.PI,()=>{
    panels(ctx,d,w,6,1)
    panels(ctx,d,w,6,-1)
  })
  d.at(right,0,(-10.1+b)*.5,-HALF,()=>panels(ctx,d,b+10.1,4,0,'balcony'))
  d.at(left,0,(-6.3+b)*.5,HALF,()=>panels(ctx,d,b+6.3,3,0,'balcony'))
  for(const [x,u] of [[left,-3.05],[1.05,right]]){
    d.at((x+u)*.5,0,-10.1,0,()=>panels(ctx,d,u-x,2,0,x<0?'stage':'bill'))
  }
  // Shallow lined vestibules project to the two streets. Their ceilings
  // hide the block's back shell when seen from across the road.
  for(const [x,z,angle,w,l] of [[(-13+left)*.5,-8.2,-HALF,3.8,13+left],[-1,-11.55,Math.PI,4.1,2.9]]){
    d.at(x,0,z,angle,()=>{
      box(d,0,4.317,0,w+.056,2.341,l+.02,plum)
      entry(d,w,l)
      for(const s of both){
        d.at(s*w*.5,0,0,-s*HALF,()=>panels(ctx,d,l,1,0,s===1?'bill':'stage'))
        box(d,s*(w*.5-.118),.122,-l*.5,.234,6.449,.191,bronze)
        d.column(s*(w*.5-.118),.435,-l*.5,.143,3.575,plum,'metal',.127,8)
      }
      box(d,0,4.077,-l*.5,w,.341,.258,bronze)
      d.block(0,4.05,-l*.5,w-.205,.041,.121,honey,'lamp')
      ctx.nav.wall(...d.world(0,4.067,0),angle===-HALF?l:w,2.55,angle===-HALF?w:l)
    })
    lamp(ctx,x,3.937,z,0xe78146,2.43,.197,5.136,.609,'plate')
  }
  for(const x of [left+2.984,right-2.984]){
    for(const z of [-7.681,-2.962])lampion(ctx,d,x,z<-6?4.327:4.691,z,.286,.834)
  }
  for(let j=0;j<7;j++){
    const x=left+w*(j+.5)/7
    box(d,x,6.411,-4.36,.13,.188,11.479,bronze)
  }
  starCeiling(d,mid,w)
  for(const z of [-9.022,-6.794,-2.231,.211])box(d,mid,6.317,z,w,.153,.132,bronze)
  // The shaft disappears into a scalloped star dial over the stage.
  d.at(stage.x,0,stage.z,0,()=>{
    d.column(0,6.239,0,1.687,.21,blue,'metal',1.771,28)
    d.ring(0,6.218,0,1.593,.036,BRASS,'metal',28)
    d.ring(0,6.203,0,.837,.019,honey,'lamp',28)
    for(let i=0;i<14;i++)d.at(0,0,0,i*TAU/14,()=>{
      const p=[0,6.196,.421],q=[0,6.211,1.511]
      d.face([p,[-.119,6.188,.963],q],i%2?bronze:BRASS,'shade')
      d.face([p,q,[.119,6.188,.963]],plum,'shade')
      d.column(0,6.134,1.326,.048,.077,honey,'lamp',.061,5)
    })
  })
  const v=(a+b)*.5
  box(d,mid,upper-.273,v,w,.273,b-a,blue)
  galleryWeave(d,mid,v,w)
  undercroft(d,mid,v)
  for(let j=-10;j<=10;j++){
    const x=mid+j*.797
    for(const s of both){
      box(d,x,upper-.001,v+s*1.019,.013,.006,.439,bronze)
      const z=v+s*.832
      d.face([[x,upper+.006,z-.129],[x-.099,upper+.006,z],[x,upper+.006,z+.129],[x+.099,upper+.006,z]],BRASS,'metal')
    }
  }
  for(const s of both){
    box(d,mid,upper,v+s*.832,w,.004,.031,BRASS)
    box(d,mid,upper,v+s*1.009,w,.004,.012,bronze)
  }
  box(d,mid,upper-.321,a,w,.163,.187,bronze)
  box(d,mid,upper-.067,a,w-.033,.071,.151,BRASS)
  d.at(mid,0,a-.098,Math.PI,()=>{
    plate(d,'balcony',0,upper-.389,.07,3.082,.478)
    for(const s of both){
      d.panel(s*4.963,upper-.219,.023,6.539,.042,honey,'lamp')
    }
  })
  for(const x of [mid-3.47,mid+3.47]){
    lamp(ctx,x,upper-.366,v,honey,1.796,.267,4.211,.793,'plate')
  }
}
function stairsAndRail(d){
  const {half,nose,tread,riser,steps}=stairs
  const depth=1.38-landing
  const post=(x,y,z)=>{
    d.column(x,y,z,.027,.923,BRASS,'metal',.021,6)
    box(d,x,y+.061,z,.087,.073,.079,bronze)
    box(d,x,y+.828,z,.084,.071,.079,bronze)
  }
  for(const side of both){
    const x=side===1?stairs.left:stairs.right
    const u=x+side*half
    box(d,x,apron,landing+depth*.5,half*2,upper-apron-.272,depth,plum)
    box(d,u,.164,landing+depth*.5,.122,upper-.385,depth+.016,bronze)
    for(let j=0;j<steps;j++){
      const z=nose+j*tread,y=apron+riser*(j+1)
      box(d,x,apron-.004,z+tread*.5,half*2+.004,y-apron+.004,tread,plum)
      box(d,x,y-.022,z+.016,half*2+.013,.024,.046,BRASS)
      stairRunner(d,x,z,y,j)
      for(const s of both){
        box(d,x+s*(half-.311),y,z+tread*.5,.038,.003,tread,BRASS)
        if(j%3===1)d.panel(x+s*(half-.111),y-.105,z-.014,.127,.036,opal,'lamp')
      }
      post(u,y,z)
      if(!(j%4))d.column(u,y-.018,z,.071,1.043,bronze,'metal',.049,6)
    }
    for(const dh of [.146,.941]){
      d.rod([u,apron+dh+riser,nose],[u,upper+dh,landing-.043],.039,BRASS,'metal',6)
    }
    finial(d,u,apron+1.078,nose)
    stairCheek(d,u,side)
  }
  const span=stairs.right-stairs.left-2*half,a=stairs.left+half,t=span/17
  balconyRail(d,a,span,t)
  for(const dy of [.113,.91])box(d,a+span*.5,upper+dy,landing+.066,span,.069,.098,BRASS)
  for(let j=0;j<=17;j++){
    post(a+j*t,upper,landing+.066)
    if(j!==17)lozenge(d,a+(j+.5)*t,upper+.521,landing+.063,.243)
  }
  for(const s of both){
    const x=(stairs.left+stairs.right)*.5+s*4.311
    d.at(x,0,landing-.011,Math.PI,()=>{
      const y=upper+.531
      for(let j=0;j<8;j++){
        const a=j*TAU/8
        d.rod([.097*cos(a),y+.097*sin(a),0],[.363*cos(a),y+.363*sin(a),0],.021,BRASS,'metal',4)
      }
      d.rod([0,y,-.038],[0,y,.038],.143,bronze,'metal',12,.149,true)
      d.rod([0,y,.038],[0,y,.046],.104,honey,'lamp',10,.104,true)
    })
  }
}

// A clockwork city in a theatre drum. The skyline is fixed. The trolley,
// airship and tiny balloon share a single revolving axle.
function skyline(ctx,d){
  const {x,z,r}=stage
  const rng=random(2427)
  d.at(x,0,z,0,()=>{
    d.column(0,.073,0,r,.246,ink,'metal',r,36)
    d.ring(0,.16,0,r-.021,.037,bronze,'metal',36)
    d.column(0,.315,0,r-.074,.592,blue,'metal',r-.126,36)
    for(const [y,t,c]of [[.314,.036,BRASS],[.442,.023,bronze],[.842,.027,honey],[.938,.051,BRASS]]){
      d.ring(0,y,0,r-(y-.231)*.122,t,c,c===honey?'lamp':'metal',36)
    }
    for(let j=0;j<12;j++){
      d.at(0,0,0,j*TAU/12,()=>{
        d.panel(0,.449,r-.094,.967,.381,ink,'metal')
        if(!(j%3))plate(d,'bill',0,.512,r-.079,.967,.232)
        else {
          lozenge(d,0,.643,r-.071,.126)
          for(const s of both){
            d.panel(s*.278,.64,r-.059,.181,.023,BRASS,'metal')
            d.panel(s*.358,.609,r-.052,.023,.076,bronze,'metal')
          }
        }
        for(const s of both)d.panel(s*.457,.498,r-.056,.017,.285,bronze,'metal')
      })
    }
    for(const t of [1.538,1.722])d.ring(0,.981,0,t,.021,BRASS,'metal',48)
    for(let j=0;j<36;j++){
      d.at(0,0,0,j*TAU/36,()=>box(d,0,.918,1.623,.076,.043,.372,bronze))
    }
    d.column(0,.903,0,1.297,.136,ink,'metal',1.251,24)
    d.ring(0,1.042,0,1.198,.026,ice,'lamp',24)
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const r=Math.hypot(i,j)
      if(r>2.35)continue
      const x=i*.427,z=j*.427,w=.236+rng()*.126,b=.212+rng()*.136
      const h=r>.1?.476+(2.393-r)*.827+.322*rng():2.076
      const out=(Math.abs(i)+Math.abs(j))%3
      const c=[blue,plum,ink][out],shine=[opal,honey,ice][(i+j+6)%3]
      const y=1.014
      box(d,x,y,z,w,h,b,c)
      box(d,x,y+h,z,w+.046,.035,b+.046,BRASS)
      box(d,x,y+h+.036,z,w*.717,h*.13,b*.689,c)
      for(const s of both){
        box(d,x+s*w*.473,y+.017,z,w*.055,h-.043,b+.012,bronze)
        if(!out)box(d,x+s*w*.347,y+h+.041,z,.019,.113,b*.706,BRASS)
      }
      if(r<1.491){
        box(d,x,y+h*1.13+.037,z,w*.49,.128,b*.482,bronze)
        d.column(x,y+h*1.13+.142,z,.047,.265,BRASS,'metal',.008,6)
        d.ball(x,y+h*1.13+.401,z,.031,.031,.031,rose,'lamp',6)
      }
      for(let k=0;k<4;k++){
        if((i*cos(k*HALF)+j*sin(k*HALF))<-.081)continue
        d.at(x,y,z,k*HALF,()=>{
          const w0=k%2?b:w,d0=.5*(k%2?w:b)+.003
          for(let v=.067;v<h-.076;v+=.121){
            for(let l=-1;l<=1;l++){
              if(rng()<.195)continue
              d.panel(l*w0*.272,v,d0,.044,.066,tint(shine,.43+rng()*.998),'lamp')
            }
          }
        })
      }
    }
    // The double span arcs across the miniatures and changes silhouette
    // as the eye moves from the lower gallery to the upper one.
    for(let j=0;j<4;j++)d.at(0,0,0,j*HALF,()=>{
      const a=.724
      box(d,0,1.143,1.066,1.454,.041,.103,bronze)
      for(const s of both){
        box(d,s*.439,1.031,1.062,.06,.495,.073,BRASS)
        d.rod([s*.439,1.516,1.062],[s*a,1.192,1.062],.012,BRASS,'metal',4)
        d.ball(s*.439,1.552,1.062,.031,.032,.031,opal,'lamp',6)
        for(let i=0;i<4;i++){
          const f=i*.25,h=.281*f*f+1.23
          d.rod([s*.439*f,h,1.064],[s*.439*(f+.25),1.23+.281*(f+.25)**2,1.064],.012,BRASS,'metal',4)
          d.panel(s*.439*f,1.184,1.072,.011,h-1.184,BRASS,'metal')
        }
      }
      for(let k=-4;k<=4;k++)d.panel(k*.16,1.153,1.122,.065,.019,honey,'lamp')
    })
    // Segmented crescent with a gilded tongue on both faces.
    const cy=4.314
    d.column(0,3.294,0,.019,.698,BRASS,'metal',.018,6)
    const arc=t=>[.413*cos(t),cy+.413*sin(t),0]
    const start=1.041
    for(let j=0;j<17;j++){
      const t=j/17,a=start+t*(TAU-start*2),b=a+(TAU-start*2)/17
      const inside=(a,t)=>{const p=arc(a);p[0]+=.207*sin(t*Math.PI);return p}
      d.face([arc(a),arc(b),inside(b,t+1/17),inside(a,t)],tint(opal,1.811),'shade')
      d.rod(arc(a),arc(b),.018,BRASS,'metal',4)
    }
    d.column(0,4.755,0,.027,1.708,bronze,'metal',.027,6)
    d.column(0,4.759,0,.371,.081,bronze,'metal',.497,16)
    d.column(0,4.842,0,.587,.083,plum,'metal',.64,16)
    d.ring(0,4.845,0,.531,.028,honey,'lamp',24)
    for(const v of [-1.02,1.02])lamp(ctx,x+v,2.756,z,honey,2.33,.223,4.614,.93,'plate')
    lamp(ctx,x,4.337,z,opal,2.641,.302,4.281,.704,'plate')
  })
}

export function mechanism(d){
  // Two carriages follow the curvature of the outer ring.
  for(let j=0;j<2;j++)d.at(0,0,0,j*.372,()=>{
    box(d,0,1.047,1.629,.546,.213,.237,plum)
    box(d,0,1.106,1.629,.557,.028,.242,BRASS)
    box(d,0,1.267,1.629,.594,.047,.27,ink)
    box(d,0,1.307,1.629,.373,.034,.156,BRASS)
    box(d,0,1.335,1.629,.342,.016,.136,bronze)
    box(d,0,1.051,1.629,.588,.018,.257,ink)
    for(const s of both){
      d.at(0,0,1.629,s<0?Math.PI:0,()=>{
        for(let i=-2;i<=2;i++){
          d.panel(i*.097,1.163,.124,.076,.082,honey,'lamp')
          d.panel(i*.097,1.224,.125,.076,.006,bronze,'metal')
        }
        for(const a of both){
          d.panel(a*.142,1.054,.125,.007,.206,BRASS,'metal')
          d.panel(a*.216,1.077,.125,.093,.008,BRASS,'metal')
        }
      })
      d.at(0,0,1.629,s*HALF,()=>{
        for(const a of both)d.panel(a*.047,1.179,.276,.077,.064,honey,'lamp')
      })
      for(const a of both){
        d.rod([s*.163,1.032,1.629+.119*a],[s*.163,1.032,1.629+.081*a],.054,ink,'metal',10,.054,true)
        d.rod([s*.163,1.032,1.629+.119*a],[s*.163,1.032,1.629+.127*a],.028,BRASS,'metal',8,.028,true)
      }
    }
    d.chain([[-.066,1.346,1.628],[.011,1.426,1.628],[.137,1.444,1.628]],.005,BRASS,'metal',4)
    d.rod([.137,1.444,1.57],[.137,1.444,1.688],.007,BRASS,'metal',4)
    d.ball(j?.276:-.276,1.179,1.629,.026,.039,.039,j?opal:rose,'lamp',6)
  })
  d.rod([0,4.808,-1.544],[0,4.808,1.625],.022,BRASS,'metal')
  d.rod([0,4.808,1.476],[0,3.567,1.476],.009,BRASS,'metal',4)
  d.rod([0,4.808,-1.469],[0,3.327,-1.469],.009,BRASS,'metal',4)
  d.at(0,3.337,-1.469,0,()=>{
    d.ball(0,0,0,.572,.155,.147,0xb2d2c2,'metal',16)
    for(let j=0;j<10;j++){
      const a=j*TAU/10
      const profile=[]
      for(let i=0;i<=7;i++){
        const b=Math.PI*i/7
        profile.push([cos(b)*.572,.159*sin(b)*cos(a),.151*sin(b)*sin(a)])
      }
      d.chain(profile,.005,bronze,'metal',4)
    }
    box(d,.071,-.211,0,.327,.095,.096,bronze)
    for(const s of both){
      d.face([[.259,0,0],[.568,.236*s,0],[.542,0,0]],rose,'shade')
      d.face([[.356,0,0],[.605,0,s*.194],[.528,0,0]],BRASS,'shade')
      for(let j=-2;j<=2;j++)d.panel(.071+j*.053,-.19,s*.052,.038,.055,honey,'shade')
    }
  })
  d.at(0,3.537,1.476,0,()=>{
    for(let j=0;j<12;j++)d.at(0,0,0,j*TAU/12,()=>{
      const rim=[[0,.298,.057],[0,.172,.195],[0,0,.234],[0,-.156,.177],[0,-.281,.07]]
      const edge=rim.map(([,y,z])=>[z*.5,y,z*.866])
      for(let i=0;i<rim.length-1;i++)d.face([rim[i],rim[i+1],edge[i+1],edge[i]],j%2?0xc44437:honey,'shade')
      d.chain(rim,.006,bronze,'metal',4)
      if(!(j%2))d.rod(rim[4],[0,-.402,.069],.005,bronze,'metal',4)
    })
    d.column(0,.292,0,.067,.025,BRASS,'metal',.067,8)
    d.column(0,-.493,0,.067,.112,bronze,'metal',.087,8)
    d.column(0,-.365,0,.039,.077,honey,'lamp',.052,8)
  })
  return [stage.x,0,stage.z]
}

export function lantern(ctx,d){
  shell(ctx,d)
  stairsAndRail(d)
  skyline(ctx,d)
}
