import { HALF, tint, cos, sin } from './draft.js'
import { lancet, paint, stroke } from './lapidary.js'
import { lamp } from './ornament.js'
import { affiche } from './lithographs.js'
import { legend, wing, cartouche, jacket, transom } from './arcadiaPrint.js'
import { owl } from './arcadiaOwl.js'
import { bookModels } from './arcadiaExhibits.js'
import { iron, navy, brass, gilt, cedar, walnut, claret, jade, bone, solid, casework, pile, edition, oculus } from './arcadiaJoinery.js'

const sides=[-1,1]
const blue=0x23416a, amber=0xffad52

function column(d,x,bold){
  const w=bold?.584:.421
  d.block(x,.005,-.016,w,6.627,.726,navy,'marble',.078)
  for(const [y,h,m,z,c]of [[0,.193,1.25,.465,iron],[.193,.483,1.1,.387,navy],[.676,.048,1.27,.466,brass],
    [.724,.1,1.21,.44,iron],[.824,.086,1.06,.403,blue],[4.24,.079,1.14,.416,brass],
    [4.319,.241,1.19,.463,navy],[4.56,.092,1.32,.514,gilt],[4.652,.143,1.43,.561,iron]]){
    d.block(x,y,(z-.147)*.5,w*m,h,z+.147,c,'metal',.044)
  }
  for(let j=-2;j<=2;j++){
    const u=x+j*w*.157
    d.block(u,.909,.365,.057,3.348,.107,j%2?blue:jade,'metal',.017)
    d.panel(u,.922,.422,.012,3.313,j%2?brass:0x446675,'shade')
  }
  if(bold){
    for(let j=-1;j<=1;j++)d.block(x+j*w*.247,4.775,.311,.094,1.511-Math.abs(j)*.159,.156,j?blue:brass,'metal')
  }
}

function canopy(ctx,d,x,w,z,y){
  d.block(x,y,.5*z-.072,w,.193,z+.144,iron,'metal',.111)
  d.block(x,y+.175,.5*z-.072,w+.111,.073,z+.176,brass,'metal',.09)
  d.block(x,y-.04,.5*z-.072,w+.069,.073,z+.171,navy,'metal',.09)
  const n=Math.ceil(w/.86)
  for(let i=0;i<n;i++){
    const u=x-w*.5+(i+.5)*w/n
    d.block(u,y-.056,.49*z,w/n-.061,.018,z*.827,0xb46743,'shade')
    d.panel(u,y+.074,z+.009,w/n-.098,.021,gilt,'lamp')
    for(const v of [.21,.811])d.ball(u,y-.066,v*z,.042,.047,.042,bone,'lamp',6)
  }
  for(const s of sides){
    const u=x+s*(w*.5-.476)
    d.rod([u,y+.26,z*.87],[u,y+1.574,.123],.035,brass,'metal',6)
    d.rod([u,y+.26,.122],[u,y+1.574,.123],.041,iron,'metal',6)
    for(let j=0;j<4;j++){
      const b=.15+.18*j
      d.rod([u,y+.26,b*z],[u,y+1.574-1.36*b,b*z],.016,brass,'metal',5)
    }
  }
  solid(ctx,d,x,y-.105,.5*z,w+.1,.371,z+.154)
}

// A fan of leaded glass closes the arch over the bookseller. The open
// doors fold inward so their brass pulls cannot snag a passing pedestrian.
function vestibule(ctx,d,root){
  const p=(i,r,z)=>[r*sin((i/24-.5)*Math.PI),3.184+r*cos((i/24-.5)*Math.PI),z]
  d.block(0,3.076,-.014,4.448,3.567,.46,navy,'marble')
  for(let j=0;j<24;j++){
    const a=p(j,1.78,.239),b=p(j+1,1.78,.239)
    paint(d,[[0,3.181,.239],a,b],[bone,j%3?0xbb612f:0xee9748,0x902f30])
    if(j%2===0)d.rod([0,3.162,.279],a,.028,iron,'metal',5)
    for(const [r,z,h,v,c]of [[1.771,.244,1.827,.382,iron],[1.827,.382,1.874,.414,gilt],
      [1.874,.414,1.993,.367,jade],[1.993,.367,2.072,.433,brass],[2.072,.433,2.198,.268,iron]]){
      d.face([p(j,r,z),p(j+1,r,z),p(j+1,h,v),p(j,h,v)],c,'metal')
    }
  }
  d.block(0,3.033,.034,4.221,.167,.698,iron,'metal')
  d.panel(0,3.077,.385,4.094,.029,gilt,'lamp')
  solid(ctx,d,0,3.014,0,4.374,3.617,.802)
  for(const s of sides){
    d.block(s*1.926,0,.014,.361,3.228,.612,iron,'metal')
    d.column(s*1.832,.071,.297,.096,2.963,brass,'metal',.093,12)
    for(const y of [.144,.257,.441,2.8,2.939])d.column(s*1.831,y,.295,.131,.047,gilt,'metal',.131,12)
    d.at(s*1.677,0,-.791,-s*HALF,()=>{
      d.panel(0,.031,.021,1.519,2.93,0xa36d51,'glass')
      d.block(0,.042,0,1.566,.558,.101,cedar,'metal')
      for(const k of sides){
        d.block(k*.751,.038,0,.094,2.951,.127,walnut,'metal')
        d.block(k*.748,.076,0,.017,2.874,.137,brass,'metal')
      }
      for(const y of [.057,.58,2.479,2.918]){
        d.block(0,y,0,1.408,.078,.127,walnut,'metal')
        d.block(0,y+.053,0,1.554,.017,.136,brass,'metal')
      }
      for(const u of [-.479,0,.479])d.block(u,.652,0,.033,2.273,.066,brass,'metal')
      d.column(-s*.572,.966,.147,.026,.501,gilt,'metal',.026,7)
      for(const h of [1.006,1.431])d.block(-s*.572,h,.096,.052,.051,.101,brass,'metal')
    })
    solid(ctx,d,1.737*s,0,-.771,.377,3.117,1.749)
    lancet(ctx,d,s*2.249,2.496,.682,1.326)
    solid(ctx,d,s*2.249,1.807,.578,.38,1.422,.56)
  }
  d.at(0,4.714,1.177,0,()=>owl(ctx,d,root))
  for(const s of sides)d.rod([.313*s,4.743,1.179],[.313*s,4.058,.102],.077,iron,'metal',5)
  d.block(0,3.228,.552,2.496,.511,.391,iron,'metal',.093)
  d.panel(0,3.236,.753,2.327,.493,0xffe8bd,'folio',cartouche(0))
  d.block(0,.004,.284,3.502,.019,1.927,claret,'marble')
  for(const x of [-1.481,1.481])d.block(x,.023,.282,.025,.005,1.925,brass,'metal')
  lamp(ctx,...d.world(0,2.877,.417),0xffc174,2.483,.147,4.122,1.063,'pendant')
}

// Convex glass is cut in separate lights. The continuous sill and
// transom follow the bend, each with a narrow gilt return at the joint.
function bow(ctx,d,x,w,id,deep){
  const side=w*.5
  const curve=t=>[side*t,.13+.539*(1-t*t)]
  const points=Array.from({length:7},(_,i)=>curve(i/3-1))
  // A continuous bend through the six bays. Intersect the two offset
  // edges at every joint so the boards meet along a mitre even at the
  // back of the sill, where separate rectangular shelves would overlap.
  const normals=points.slice(1).map(([u,v],i)=>{
    const [p,q]=points[i],l=Math.hypot(u-p,v-q)
    return [(q-v)/l,(u-p)/l]
  })
  const section=points.map(([u,v],i)=>{
    const [a,b]=normals[Math.max(0,i-1)]
    const [c,e]=normals[Math.min(i,normals.length-1)]
    const k=1/(1+a*c+b*e)
    return (y,z)=>[u+z*(a+c)*k,y,v+z*(b+e)*k]
  })
  function board(y,z,h,depth,color,material='metal'){
    const back=z-depth/2,front=z+depth/2
    let prev
    for(const point of section){
      const edge=[point(y,front),point(y+h,front),point(y+h,back),point(y,back)]
      if(!prev)d.face(edge,color,material)
      else for(let i=0;i<4;i++){
        const k=(i+1)%4
        d.face([prev[i],edge[i],edge[k],prev[k]],color,material)
      }
      prev=edge
    }
    d.face(prev.reverse(),color,material)
  }
  const depth=deep?.897:.441
  d.at(x,0,0,0,()=>{
    d.block(0,0,-depth/2+.104,w,.644,depth+.241,walnut,'marble')
    d.block(0,4.151,.029,w,2.496,.504,navy,'marble')
    d.block(0,.612,-depth/2,w,.064,depth,brass,'metal')
    for(const s of sides)d.block(s*(w*.5-.03),0,-depth*.5,.111,4.234,depth+.177,iron,'metal')
    if(!deep)d.block(0,0,-.502,w,4.56,.136,walnut,'marble')
    board(.011,-.237,.619,.514,navy,'marble')
    for(const h of [.104,.551,.624,2.712,2.844,4.16])board(h,0,.039,.114,brass)
    board(.63,-.315,.063,.692,cedar)
    board(2.732,0,.103,.164,iron)
    board(4.184,-.218,.21,.544,navy)
    for(let j=0;j<6;j++){
      const [a,b]=points[j],[c,f]=points[j+1]
      const span=Math.hypot(a-c,b-f)
      d.at((a+c)/2,0,(b+f)/2,Math.atan2(b-f,c-a),()=>{
        const m=span+.025
        d.panel(0,.114,.022,m,.429,0x172539,'metal')
        d.panel(0,.671,.014,m,2.05,0xb97951,'glass')
        const t=Math.abs((j-2.5)/3)
        d.panel(0,2.867,-.031,m,1.353,tint(0xffdec6,1.22-.41*t),'folio',transom)
        for(const s of sides){
          const p=s*m*.425
          stroke(d,0,3.163,p,3.533,.024,.021,brass)
          stroke(d,p,3.533,0,3.986,.024,.021,brass)
          stroke(d,s*m*.206,2.86,s*m*.318,3.365,.013,.02,iron)
          stroke(d,s*m*.318,3.769,s*m*.282,4.163,.013,.021,iron)
          stroke(d,0,.159,s*m*.397,.329,.034,.013,brass)
          stroke(d,s*m*.397,.329,0,.501,.034,.013,brass)
        }
        d.panel(0,.288,.038,.039,.081,gilt,'metal')
        d.panel(0,3.449,.006,.027,.061,bone,'lamp')
      })
    }
    for(const [j,[u,z]]of points.entries()){
      d.column(u,.061,z+.029,j%2?.021:.042,4.277,j%2?brass:iron,'metal',j%2?.021:.042,7)
      d.column(u,2.669,z+.024,.063,.249,gilt,'metal',.049,7)
    }
    // Two translucent upright bays open into the hall. The two shallow
    // cases beside Vincent have fitted backs and full-height book stock.
    const back=deep?-.633:-.043
    if(deep){
      casework(d,0,.679,back,w-.082,.883,2,id+11,1.29)
      bookModels(d,id)
    }
    else casework(d,0,.679,back,w-.08,2.039,5,id+7,1.861)
    for(let i=0;i<6;i++){
      const u=w*(i-2.5)*.134,v=.187+.105*(1-Math.abs(i-2.5)/3)
      if((i+id)%3===1)pile(d,u,.692,v,4+(i%2),13+i+id,1.147)
      else edition(d,u,.693,v+.097,(i+id)%4,.524+(i%3)*.07,(i%3-1)*.142)
    }
    if(!deep){
      const u=(id%2?1:-1)*w*.182
      d.block(u,1.531,.109,.813,1.101,.147,iron,'metal',.041)
      if(id===3&&ctx.art)affiche(d,5,u,1.556,.191,.754,1.043)
      else d.panel(u,1.556,.191,.754,1.043,bone,'folio',jacket((id+2)%4))
    }
    if(deep)d.block(0,2.794,-depth*.5,w,.094,depth+.382,iron,'metal')
    for(const s of sides){
      const u=s*w*.301
      d.column(u,2.245,.071,.011,.524,iron,'metal',.011,6)
      d.column(u,2.205,.071,.132,.137,iron,'metal',.038,9)
      d.ball(u,2.192,.071,.094,.087,.094,bone,'lamp',8)
      ctx.glow(...d.world(u,2.177,.151),amber,1.081,.237,'pendant')
    }
    lamp(ctx,...d.world(.01,2.154,.215),0xffab55,2.404,.194,3.571,1.246,'plate')
    solid(ctx,d,0,0,(.723-depth)/2,w,4.388,.723+depth)
  })
}

// Two curved letter boards hang above the books. Each segment carries
// the matching section of print and a raised, rolled brass edge.
function sign(d,s){
  d.at(4.379*s,0,0,0,()=>{
    const [[a,b],,[c,h]]=legend(s<0?0:1)
    const p=(u,y,z)=>[3.784*(u-.5),5.035+y,1.492+z-.177*(2*u-1)**2]
    for(let i=0;i<8;i++){
      const u=i/8,v=(i+1)/8,x=a+(c-a)*u,w=a+(c-a)*v
      d.face([p(u,0,0),p(v,0,0),p(v,1.092,0),p(u,1.092,0)],tint(0xfff3c9,1.33),
        'folio',[[x,b],[w,b],[w,h],[x,h]])
      for(const edge of [0,1]){
        const y=edge*1.092,k=edge?1:-1
        d.face([p(u,y,0),p(v,y,0),p(v,y+.063*k,-.14),p(u,y+.063*k,-.14)],iron,'shade')
        d.rod(p(u,y,.013),p(v,y,.013),.024,brass,'metal',5)
        d.rod(p(u,y+.067*k,-.059),p(v,y+.067*k,-.059),.014,gilt,'metal',4)
      }
    }
    for(const u of [0,1]){
      d.rod(p(u,-.086,-.011),p(u,1.168,-.011),.05,brass,'metal',7)
      d.face([p(u,0,0),p(u,1.091,0),p(u,1.152,-.141),p(u,-.068,-.141)],iron,'shade')
    }
    d.block(0,4.516,1.528,1.947,.49,.122,iron,'metal',.056)
    d.panel(0,4.528,1.594,1.895,.464,bone,'folio',cartouche(s<0?1:2))
    for(const t of sides)for(let i=0;i<3;i++){
      const y=4.637+.101*i,w=.744-.097*Math.abs(i-1)
      d.block(t*1.417,y,1.55,w,.026,.048,i===1?gilt:brass,'metal')
    }
  })
}

export function arcade(ctx,d,root){
  // The narrow returns meet the diagonal granite corners of the block.
  for(const x of [-6.671,17.279])d.block(x,0,-.011,.251,6.681,.381,navy,'marble')
  const posts=[-6.512,-2.249,2.249,6.484,10.023,13.608,17.102]
  for(const x of posts)column(d,x,Math.abs(x)<2.5)
  for(const s of sides){
    bow(ctx,d,4.37*s,3.888,s>0?1:0,true)
    canopy(ctx,d,s*4.391,4.143,1.532,4.635)
  }
  bow(ctx,d,8.259,3.24,2,false)
  bow(ctx,d,15.369,3.194,3,false)
  d.block(11.811,.006,-.093,3.49,6.624,.669,navy,'marble')
  oculus(d,11.811,2.492,.242,1.318,1.19)
  d.block(11.811,.254,.252,2.554,.533,.243,iron,'metal')
  d.panel(11.811,.274,.381,2.436,.488,0xffeac8,'folio',cartouche(2))
  ctx.glow(...d.world(11.811,2.48,.393),0x83b9ff,3.814,.194,'plate')
  canopy(ctx,d,11.789,10.767,2.077,4.507)
  d.block(11.773,4.704,1.977,7.414,1.101,.257,iron,'metal',.087)
  d.panel(11.773,4.748,2.111,7.267,1.011,0xfed89e,'folio',wing)
  for(const s of sides){
    sign(d,s)
    d.block(11.773+s*3.734,4.68,1.981,.14,1.17,.212,brass,'metal')
    for(let j=0;j<3;j++){
      d.block(11.773+s*(4.247-.067*j),4.917+.137*j,2.025,.857-.134*j,.057,.148,j===1?gilt:brass,'metal')
    }
  }
  for(const [y,h,z,c]of [[6.395,.079,.487,brass],[6.474,.133,.563,navy],[6.607,.094,.619,iron]]){
    d.block(5.313,y,(z-.271)*.5,24.193,h,z+.271,c,'metal',.081)
  }
  vestibule(ctx,d,root)
  for(const [u,v]of [[-6.785,-1.737],[1.737,17.404]]){
    solid(ctx,d,(u+v)/2,0,.107,v-u,6.687,.793)
  }
}
