import * as THREE from 'three'
import { Draft, HALF, TAU, sin, cos, tint } from './draft.js'
import { WALK } from './navigation.js'
import { lamp } from './ornament.js'
import { yardInks, print, steam } from './lanewaysInk.js'
import { laneWindow, laneDoor } from './lanewayLights.js'
import { washHouse } from './brindleWash.js'
import { gateLamps, gantryLights, vaultBounce } from './brindleLamps.js'
import { casement, lantern, scroll, obstacle, theRuby, galley, goods, boxes } from './lanewaysTrade.js'
import { rubyStage, rubyPassage, closedEntrance } from './lanewaysRuby.js'
import { lateShift } from './lanewaysShift.js'
import { fireEscape } from './lanewaysForging.js'
import { buildJadeArcade } from './jadeArcade.js'
import { buildMarlowe } from './marlowe.js'
import { buildMorrow } from './morrow.js'
import { buildPlaza } from './plaza.js'

const ink=0x080b18,iron=0x161d31,indigo=0x242a40,stone=0x313348,brass=0x8e6040,copper=0x704442
const gold=0xbe925e,rust=0x68474c,brick=0x493441,honey=0xffbb69
const pair=[-1,1]
const approaches=[
  {x:.5,side:1,r:2.657,shade:brick},
  {x:-3.35,side:-1,r:2.441,shade:0x344057}
]
const yardDepth=6.237,height=6.64
const grates=[[-1.547,2.351],[3.517,-3.419],[.411,10.233],[-3.488,-9.38]]
const clamp=x=>Math.max(0,Math.min(1,x))

function allows(x,z,r,y,doors){
  const depth=z+48
  // A low shoulder camera can look back *up* the steps from below the
  // mat. Test its smaller boom sphere against the three solid risers.
  if(r>0&&r<.21&&y<.686&&x< -5.171+r&&x> -7.5-r){
    for(let i=0;i<3;i++)if(y<WALK+.108*(i+1)+r+.018&&
      x< -5.171-.293*i+r&&Math.abs(depth+.6)<2.1665-.105*i+r)return false
  }
  if(x< -7.5+r && Math.abs(depth)<yardDepth)return rubyPassage(x,z,r,y,doors)
  if(x< -6.36 && Math.abs(depth+.6)<1.53)return rubyPassage(x,z,r,y,doors)
  if(Math.abs(depth)<yardDepth)return Math.abs(x)<7.5-r
  const gate=approaches[depth>0?0:1]
  return Math.abs(x-gate.x)<gate.r-r
}

// Three 108 mm nosings. Soften each contact over the ball of the foot so
// a camera crossing the steps diagonally follows the same rise as the shoes.
function rise(x,z){
  if(x< -7.5 && x> -12.2 && z> -54 && z< -42.5)return .324
  if(x> -5.081 || x< -7.5 || Math.abs(z+48.6)>2.26)return 0
  let lift=0
  for(let i=0;i<3;i++){
    const dx=-7.5+2.329-i*.293-x
    const dz=2.1665-i*.105-Math.abs(z+48.6)
    lift+=.108*clamp((Math.min(dx,dz)+.078)/.156)
  }
  return lift
}

function arch(d,r,y,h,z,rise,cap=true){
  // The underside of every voussoir is a real return, visible from the
  // steps, the gate and from the reflected street below the arch.
  const a=(t,u,v)=>[(r+u)*cos(t),y+(rise+u)*sin(t),z+v]
  const count=23
  for(let k=0;k<count;k++){
    const t=Math.PI*k/count,p=Math.PI*(k+1)/count,key=k===11
    const edge=.33+(key?.145:0),out=key?.21:.152
    const span=(u,v,m,n,col)=>{
      d.face([a(t,u,m),a(t,v,n),a(p,v,n),a(p,u,m)],col,'metal')
    }
    if(cap){
      const s=a(t,0,0),b=a(p,0,0)
      const wall=[s,[s[0],h,z],[b[0],h,z],b]
      d.face(wall,brick,'brick')
      d.face(wall.reverse(),brick,'brick')
    }
    span(0,edge,.021,.021,ink)
    span(.014,edge-.022,out,out,k%2?indigo:stone)
    span(-.021,.035,out+.037,out+.037,brass)
    span(.081,.107,out+.011,out+.011,copper)
    span(edge-.027,edge+.007,out+.023,out+.026,key?gold:brass)
    d.face([a(t,0,out),a(p,0,out),a(p,0,-.247),a(t,0,-.247)],indigo,'metal')
    d.face([a(t,edge,-.05),a(p,edge,-.05),a(p,edge,out),a(t,edge,out)],iron,'metal')
    if(k!==0)d.rod(a(t,.036,.165),a(t,.317,.165),.009,ink,'metal',4)
  }
}

function pier(d,x,h=height,w=.473,z=.131){
  d.block(x,0,z,w,h,.268,indigo,'metal',.043)
  d.block(x,0,z,w+.153,.419,.48,iron,'metal',.062)
  d.block(x,.402,z,w+.224,.094,.507,brass,'metal',.064)
  d.block(x,h-.352,z,w+.187,.245,.408,stone,'metal',.071)
  for(const s of pair)d.block(x+w*.317*s,.494,z+.144,.061,h-.886,.072,iron,'metal')
  d.block(x,.64,z+.145,.034,h-1.237,.051,copper,'metal')
}

function door(d,x,w,id,red=false){
  d.block(x,.046,.057,w,.087,.49,stone,'metal',.037)
  d.block(x,.102,.093,w-.085,2.774,.158,ink,'metal')
  d.panel(x,.14,.184,w-.226,2.568,red?0x4a1423:0x1b2534,'metal')
  print(d,red?'velvet':'shutters',x,1.23,.195,w-.393,1.261,red?0xff985f:0xc67151)
  print(d,id,x,.437,.193,w-.398,.326,0xeab27d)
  d.block(x,.938,.199,w-.282,.105,.119,brass,'metal')
  d.block(x+(.572*w-.302),.791,.297,.058,.538,.069,gold,'metal')
  for(const s of pair)d.block(x+s*(.5*w-.069),.136,.176,.105,2.543,.128,copper,'metal')
}

function outside(ctx,d,gate) {
  const {x,side,r,shade}=gate,south=side>0
  const y=3.347,crest=south?1.328:1.047
  d.at(x,0,13*side,south?0:Math.PI,()=>{
    arch(d,r,y,height,0,crest)
    if(!south)washHouse(ctx,d,obstacle,r)
    for(const s of pair){
      const end=12.089-x*s*side,w=end-r,center=s*(end+r)*.5
      d.panel(center,0,0,w,height,shade,'brick')
      d.block(center,0,.061,w,.374,.174,iron,'metal')
      d.block(center,.354,.114,w,.063,.221,copper,'metal')
      d.block(center,3.772,.11,w,.324,.232,iron,'metal')
      d.block(center,3.831,.233,w,.079,.052,brass,'metal')
      d.block(center,6.184,.112,w,.218,.239,stone,'metal')
      d.block(center,6.107,.142,w,.045,.311,brass,'metal')
      const count=Math.max(2,Math.round(w/3.22))
      const bay=w/count
      for(let k=0;k<count;k++){
        const u=s*(r+(k+.5)*bay)
        const red=south&&s<0
        if(k===count-1){
          const width=Math.min(1.921,bay-.53)
          door(d,u,width,red?'entrance':south?'record':'wash',red)
          laneDoor(ctx,d,u,width)
        }else laneWindow(ctx,d,u,bay-.779,south,k)
        if(!south||s<0)casement(d,u,4.391,.048,bay-.641,1.246,k%2?0x89685e:0xd68b5d,k%2?'loft':'panes')
        if(k>0)pier(d,s*(r+k*bay),height,.367)
      }
      if((south&&s<0)||(!south&&s>0))fireEscape(ctx,d,s,r,w,obstacle)
      if(south&&s>0){
        // Room for the existing luminous Long Play sign and its hangers.
        d.block(center,4.261,.06,w-.431,2.004,.174,ink,'metal')
        for(let i=-7;i<=7;i++)d.block(center+.501*i,4.344,.172,.199,1.907,.038,stone,'metal')
      }
      pier(d,s*(r+.221),y+.231,.452)
      d.block(s*(r+.23),y-.239,.211,.727,.144,.433,copper,'metal',.034)
      d.block(s*(r+.23),y-.083,.193,.796,.151,.488,iron,'metal',.036)
      lantern(ctx,d,s*(r+.244),2.643,.672,0xffb34e,1.372)
      for(let k=0;k<3;k++){
        const b=s*(1.943+k*.174)
        d.block(b,4.919-.166*k,.139,.112,1.04+.214*k,.153,iron,'metal')
        d.panel(b,5.071-.166*k,.224,.057,.837+.147*k,k===1?0x9d4832:brass,'lamp')
      }
      obstacle(ctx,d,center,.184,w,.489,6.612)
      obstacle(ctx,d,s*(r+.221),.131,.694,.51,.516)
      obstacle(ctx,d,s*(r+.213),.224,.791,.472,.437,y-.249)
    }
    const width=south?4.01:4.328,h=south?1.061:.793,bottom=south?5.041:4.819
    d.block(0,bottom-.042,.237,width+.126,h+.09,.354,ink,'metal',.061)
    print(d,south?'lane':'freight',0,bottom,.417,width,h,0xffddbb)
    for(const a of pair)d.block(0,bottom+h*.5+a*(h*.5+.036),.246,width+.215,.043,.398,brass,'metal',.058)
    for(const s of pair)d.rod([s*1.429,6.37,.136],[s*1.429,bottom+h,.417],.031,brass,'metal',5)
    ctx.glow(...d.world(0,bottom+.382,.507),honey,3.591,.132,'plate')
    obstacle(ctx,d,0,-.08,r*2+.331,.626,3.416,y-.133)
  })
}

function poster(d,x,y,id,w=.841){
  const h=w*1.502
  d.block(x,y-.074,.066,w+.125,h+.142,.11,ink,'metal')
  print(d,id,x,y,.129,w,h,0xd4a786)
  for(const v of [y-.045,y+h+.01])d.block(x,v,.127,w+.097,.036,.038,brass,'metal')
}

function pipe(d,x,h=6.581,z=.246,r=.083){
  d.column(x,.037,z,r,h,0x363344,'metal',r,8)
  for(let y=.451;y<h;y+=1.216){
    d.column(x,y,z,r+.023,.116,brass,'metal',r+.023,8)
    d.block(x,y+.03,z*.5,.216,.041,z,iron,'metal')
  }
}

function fanlight(ctx,d,x,y,z,root){
  const r=.821
  d.rod([x,y,z],[x,y,z+.121],r+.112,iron,'metal',24,r+.112,true)
  d.rod([x,y,z+.122],[x,y,z+.136],r,0xb05139,'lamp',24,r,true)
  const f=new Draft(ctx.materials,'Brindle Lane • laundry extractor')
  for(let j=0;j<5;j++){
    const a=j*TAU/5
    const blade=(t,s)=>[s*cos(a+t),s*sin(a+t),0]
    f.face([blade(0,.074),blade(.021,.617),blade(.168,.762),blade(.514,.779),blade(.639,.599),blade(.241,.093)],iron,'metal')
  }
  const wheel=f.finish(root)
  wheel.position.set(...d.world(x,y,z+.144))
  wheel.rotation.y=Math.atan2(d.s,d.c)
  ctx.reflectionLimits.push({mesh:wheel})
  ctx.updates.push((dt,t)=>{
    const {x,y,z}=ctx.camera.position
    wheel.visible=y<8&&Math.abs(x)<10&&Math.abs(z+48)<25
    if(wheel.visible)wheel.rotation.z=t*2.123
  })
  for(let k=0;k<16;k++){
    const a=TAU*k/16
    d.rod([x,y,z+.176],[x+r*cos(a),y+r*sin(a),z+.176],.023,ink,'metal',5)
  }
  for(const b of [r*.517,r*1.022]){
    const line=[]
    for(let i=0;i<=26;i++)line.push([x+b*cos(TAU*i/26),y+b*sin(TAU*i/26),z+.179])
    d.chain(line,.024,brass,'metal',4)
  }
  d.rod([x,y,z+.152],[x,y,z+.219],.165,copper,'metal',10,.107,true)
}

function approachesInside(ctx,d,gate){
  const {x,r,side}=gate,south=side>0
  d.at(x,0,side*(13+yardDepth)*.5,south?0:Math.PI,()=>{
    const depth=13-yardDepth
    const profile=[[0,6.537],[.32,5.803],[.63,5.661],[.91,5.027],[1,4.378]]
    for(const s of pair){
      d.at(s*r,0,0,-s*HALF,()=>{
        d.panel(0,0,0,depth,height,s<0?rust:brick,'brick')
        d.block(0,0,.081,depth,.271,.19,iron,'metal')
        d.block(0,.271,.099,depth,.036,.225,brass,'metal')
        d.block(0,3.563,.089,depth,.207,.237,indigo,'metal')
        for(const k of pair)pier(d,k*2.904,4.319,.334,.122)
        if(s<0){
          const color=south?0xffa779:0xe4a17b
          casement(d,1.172,.79,.05,2.031,1.674,color,south?'velvet':'glass',true)
          poster(d,-1.842,.867,south?'singer':'keys',1.158)
          pipe(d,-.471,4.547)
          pipe(d,-.197,4.547,.282,.063)
        }else {
          door(d,-1.281,1.739,south?'yard':'dock')
          poster(d,.616,.932,south?'keys':'singer',1.109)
          print(d,south?'record':'caution',1.873,1.683,.035,1.116,.347,0xde9a7c)
          pipe(d,-2.421)
        }
        obstacle(ctx,d,0,.145,depth,.413,4.488)
      })
      const p=(j,z)=>[s*r*profile[j][0],profile[j][1],z]
      for(let i=0;i<profile.length-1;i++){
        const face=[p(i,-depth*.5),p(i+1,-depth*.5),p(i+1,depth*.5),p(i,depth*.5)]
        d.face(s>0?face:face.reverse(),indigo,'metal')
      }
      for(const u of [.968,.831,.717])
        d.rod([s*r*u,4.138,-depth*.5],[s*r*u,4.138,depth*.5],u<.8?.044:.091,u<.9?copper:iron,'metal',6)
      // Complete building mass behind the facing so a camera cannot
      // slip into the adjacent shop on a diagonal approach to the gate.
      const end=12.37-s*side*x
      obstacle(ctx,d,s*(r+end)*.5,0,end-r,depth)
    }
    for(const z of [-2.843,.127,2.842]){
      arch(d,r-.107,3.146,5.171,z,1.395,false)
      d.block(0,5.688,z,2.431,.271,.231,iron,'metal')
      for(const s of pair)d.rod([s*.961,5.789,z],[s*1.847,4.458,z],.114,iron,'metal',4)
    }
    d.column(0,3.916,.581,.031,2.352,iron,'metal',.031,6)
    gateLamps(ctx,d,gate)
    if(south){
      d.at(-1.708,0,-.988,HALF,()=>boxes(ctx,d,0,0,1))
    } else {
      d.at(1.512,0,-1.407,-HALF,()=>boxes(ctx,d,0,0,2))
    }
    obstacle(ctx,d,0,0,r*2,depth,2.84,3.634)
  })
}

function courtyardWall(ctx,d,gate,root) {
  const {x,r,side}=gate,north=side<0
  d.at(x,0,side*yardDepth,north?0:Math.PI,()=>{
    arch(d,r,3.214,height,0,1.142)
    obstacle(ctx,d,0,0,r*2+.244,.526,3.601,3.121)
    for(const s of pair){
      const end=7.519+x*side*s,width=end-r,center=s*(r+end)*.5
      d.panel(center,0,0,width,height,north?rust:brick,'brick')
      d.block(center,0,.102,width,.294,.277,iron,'metal')
      d.block(center,.29,.106,width,.037,.304,copper,'metal')
      pier(d,s*(r+.209),3.383,.369)
      obstacle(ctx,d,center,.13,width,.592,6.58)
      obstacle(ctx,d,s*(r+.209),.131,.615,.512,.516)
      if(width<2.01){
        pipe(d,center,6.569,.243,.119)
        pipe(d,center+.394*s,6.567,.203,.096)
        continue
      }
      if(width>6){
        const c=s*(r+2.589)
        d.at(c,0,0,0,()=>{
          d.block(0,.035,.056,3.978,3.032,.234,ink,'metal')
          for(let j=0;j<18;j++){
            const y=.163+.131*j
            d.block(0,y,.179,3.655,.117,.077,j%2?indigo:0x222139,'metal')
          }
          for(const t of pair){
            d.block(1.867*t,0,.197,.133,2.792,.137,brass,'metal')
            d.block(.417*t,1.105,.243,.073,.396,.093,copper,'metal')
          }
          d.block(0,2.394,.197,3.94,.609,.166,ink,'metal')
          print(d,north?'ice':'yard',0,2.45,.291,2.636,.461,0xe2b793)
          d.block(0,2.894,.547,4.362,.137,1.198,iron,'metal',.143)
          d.block(0,2.862,.879,2.841,.046,.132,0xe89245,'lamp')
          lamp(ctx,...d.world(0,2.617,.953),0xff9e4b,2.447,.189,4.956,1.477)
          for(const sign of pair)d.rod([sign*1.733,2.983,1.011],[sign*1.733,3.799,.099],.034,copper,'metal',4)
          obstacle(ctx,d,0,.619,4.347,1.106,.213,2.828)
          for(const sign of pair)obstacle(ctx,d,sign*1.733,.546,.102,1.021,.892,2.973)
        })
        pipe(d,s*(r+4.947))
        if(width>7.35){
          door(d,s*(r+6.258),1.726,north?'yard':'wash',!north)
          lantern(ctx,d,s*(r+5.463),2.591,.601)
        }
        const n=Math.ceil(width/3)
        for(let i=0;i<n;i++){
          const u=s*(r+(.5+i)*width/n)
          casement(d,u,4.155,.078,width/n-.651,1.515,i%2?0xffc18f:0xac7557,'loft')
        }
      }else{
        const c=center+.201*s
        if(s>0)fanlight(ctx,d,c,1.871,.06,root)
        else {
          casement(d,c,.844,.069,2.651,1.961,0xe6a856,'shutters')
          for(const t of pair)pipe(d,c+1.644*t,6.58,.234,.079)
        }
        print(d,north?'yard':'wash',c,3.185,.061,Math.min(2.627,width-.512),.473,0xcd9768)
        casement(d,c,4.339,.036,width-.981,1.474,0xd9997b)
      }
    }
    d.block(0,4.821,.087,2*r,.132,.326,iron,'metal')
    d.block(0,5.143,.119,3.976,.813,.177,ink,'metal')
    print(d,north?'freight':'lane',0,5.198,.215,3.757,.688,0xffc491)
    for(const s of pair)lantern(ctx,d,s*(r+.216),2.79,.515,0xffac64,1.219)
  })
}

function highWalk(d,x,z,w){
  d.at(x,3.361,z,0,()=>{
    d.block(0,0,0,w,.128,1.071,iron,'metal')
    for(const v of [.04,.311,1.064])d.block(0,v,.493,w+.061,.062,.096,v>1?brass:ink,'metal')
    const count=Math.ceil(w/.231)
    for(let i=0;i<=count;i++){
      const u=w*(i/count-.5)
      d.block(u,.082,.493,i%6?.028:.064,1.012,.042,iron,'metal')
      if(i%6===0&&i<count-4){
        for(const s of pair)scroll(d,u+.619+.231*s,.647,.513,.208,s)
        d.rod([u,.034,.511],[u,-.573,-.447],.047,copper,'metal',5)
      }
    }
    for(const s of pair){
      d.rod([s*(w*.5-.041),1.073,.47],[s*(w*.5-.041),1.073,-.466],.036,brass,'metal',4)
      d.rod([s*w*.434,.075,.403],[s*w*.434,2.432,-.557],.041,iron,'metal',5)
    }
  })
}

function roof(ctx,d){
  // A factory lantern of blue wired glass. Open flanges, hangers and
  // folded gussets let the eye follow each truss through to its springing.
  d.block(0,height-.083,0,25.87,.104,25.87,ink,'metal')
  d.block(0,6.494,0,11.098,.042,9.413,0x304e7a,'lamp')
  for(let i=-9;i<=9;i++)d.block(i*.586,6.421,0,.046,.121,9.56,iron,'metal')
  for(let i=-6;i<=6;i++)d.block(0,6.442,i*.768,11.108,.074,.042,iron,'metal')
  for(const s of pair)d.at(s*7.5,0,0,s*-HALF,()=>{
    if(s>0){
      d.panel(0,0,0,2*yardDepth,height,rust,'brick')
      obstacle(ctx,d,0,-2.309,yardDepth*2,5.006)
      d.block(0,0,.05,2*yardDepth,.194,.131,iron,'metal')
    }else{
      for(const side of pair){
        const a=.6+1.132*side,b=side*yardDepth,u=(a+b)*.5,w=Math.abs(a-b)
        d.panel(u,0,0,w,height,brick,'brick')
        d.block(u,0,.05,w,.194,.131,iron,'metal')
        obstacle(ctx,d,u,.031,w,.334)
      }
      d.panel(.6,2.61,0,2.264,height-2.61,brick,'brick')
      obstacle(ctx,d,.6,.07,2.298,.692,4.019,2.602)
    }
    for(const k of pair){
      const u=k*4.673
      pipe(d,u,6.536,.263,.089)
      obstacle(ctx,d,u,.156,.263,.378)
      casement(d,k*4.012,4.088,.052,2.586,1.711,0xecab75,'loft',true)
    }
    if(s>0) {
      casement(d,0,4.13,.039,3.309,1.816,0xe98952,'panes')
      highWalk(d,0,.457,10.916)
      obstacle(ctx,d,0,.501,10.914,1.089,1.179,3.355)
    }
  })
  for(const z of [-4.669,-1.547,1.563,4.684]){
    d.block(0,6.191,z,15.1,.274,.153,iron,'metal')
    d.block(0,5.381,z,14.851,.137,.149,iron,'metal')
    d.block(0,5.429,z,14.819,.041,.179,copper,'metal')
    for(let j=0;j<14;j++){
      const x=(j-7)*1.043
      d.rod([x,j%2?5.452:6.218,z],[x+1.043,j%2?6.218:5.452,z],.051,brass,'metal',4)
    }
    for(const s of pair){
      const a=[]
      for(let j=0;j<=8;j++){
        const t=HALF*j/8
        a.push([s*(4.618+2.843*sin(t)),3.713+1.662*cos(t),z])
      }
      d.chain(a,.108,iron,'metal',5)
      d.rod([s*6.55,5.381,z],[s*6.55,4.826,z],.079,copper,'metal',4)
      d.rod([s*6.097,5.381,z],[s*6.097,5.119,z],.063,copper,'metal',4)
    }
  }
  for(const s of pair){
    for(const x of [4.824,5.159,5.456])d.rod([x*s,5.829,-6.32],[x*s,5.829,6.32],x>5?.117:.089,iron,'metal',7)
    const points=[]
    for(let j=0;j<=14;j++){
      const t=j/14
      points.push([7.521*(t*2-1),4.957-1.426*sin(t*Math.PI),s*(4.814-1.102*t)])
    }
    d.chain(points,.019,ink,'metal',4)
    obstacle(ctx,d,0,s*4.239,12.811,1.201,.467,3.282)
    for(let j=2;j<13;j++){
      const [x,y,z]=points[j]
      d.column(x,y-.116,z,.043,.116,ink,'metal',.047,5)
      d.ball(x,y-.16,z,.059,.081,.057,j%4===0?0xd55337:0xffbe79,'lamp',5)
      if(j%3===0)ctx.glow(...d.world(x,y-.16,z),0xff8842,1.174,.196,'sconce')
    }
  }
}

function paving(d){
  for(const [x,z,width,depth] of [[0,0,15,2*yardDepth],...approaches.map(a=>[a.x,a.side*(13+yardDepth)*.5,2*a.r,13-yardDepth])]){
    const a=x-width*.5,b=x+width*.5,l=z-depth*.5,t=z+depth*.5
    d.face([[a,.008,t],[b,.008,t],[b,.008,l],[a,.008,l]],0xffffff,'flag')
  }
  for(const [x,z] of grates){
    d.block(x,.014,z,1.429,.019,.657,iron,'metal',.057)
    d.block(x,.037,z,1.347,.006,.591,ink,'metal')
    for(let j=-8;j<=8;j++)d.block(x+j*.078,.044,z,.037,.011,.597,stone,'metal')
    for(const s of pair)d.block(x,.054,z+s*.111,1.357,.008,.032,brass,'metal')
  }
}

export function* buildLaneways(ctx) {
  buildJadeArcade(ctx)
  yield .36
  buildMarlowe(ctx)
  buildMorrow(ctx)
  yield .59
  buildPlaza(ctx)
  const faces=ctx.openFronts??=new Set()
  faces.add('0,-1,0')
  faces.add('0,-1,2')
  const root=new THREE.Group()
  root.name='The Ruby • Brindle Lane'
  ctx.scene.add(root)
  const mats=yardInks(ctx)
  const batch=(name,build)=>{
    const d=new Draft(mats,'Brindle Lane • '+name)
    d.at(0,WALK,-48,0,()=>build(d))
    return d.finish(root)
  }
  const streets=approaches.map(gate=>batch(gate.side>0?'Crown':'Orchard',d=>outside(ctx,d,gate)))
  const tunnel=batch('Archways and iron lanterns',d=>{
    for(const gate of approaches){
      approachesInside(ctx,d,gate)
      courtyardWall(ctx,d,gate,root)
    }
    roof(ctx,d)
    vaultBounce(d)
  })
  let closed
  yield .81
  const trade=batch('Stage door and night kitchen',d=>{
    theRuby(ctx,d)
    galley(ctx,d)
    goods(ctx,d)
    gantryLights(ctx,d)
    vaultBounce(d)
    closed=closedEntrance(d)
  })
  const doors=rubyStage(ctx,root,mats,trade,closed)
  ctx.nav.passage(0,-48,rise,(x,z,r,y)=>allows(x,z,r,y,doors))
  const floor=batch('Split paving',paving)
  floor.children[0].renderOrder=-1
  steam(ctx,root,grates)
  lateShift(ctx,root,mats,approaches)
  // Close the ground storey even from an airship after the small fittings
  // fall below a pixel. This layer also avoids a distant see-through pier.
  const simple=new Draft(mats,'Brindle Lane • aerial facades')
  for(const gate of approaches)simple.at(0,0,-48+13*gate.side,gate.side>0?0:Math.PI,()=>{
    simple.panel(0,0,0,24.143,6.81,iron,'dark')
    for(let j=0;j<8;j++){
      const u=3.014*(j-3.5)
      simple.panel(u,.57,.018,2.33,2.86,Math.abs(u-gate.side*gate.x)<2.32?ink:j%2?0x84462c:0xa45930,'dark')
      simple.panel(u,4.321,.018,2.25,1.568,0x83402f,'dark')
    }
  })
  const distant=simple.finish(ctx.scene)
  ctx.reflectionLimits.push({mesh:distant})
  ctx.reflectionLimits.push({mesh:floor})
  for(const group of [trade,tunnel,...streets])for(const mesh of group.children){
    if(mesh.name.endsWith(' • shadow'))ctx.reflectionLimits.push({mesh})
    if(mesh.name.endsWith(' • metal'))ctx.reflectionLimits.push({mesh,x:0,z:-48,range:25})
  }
  ctx.updates.push(()=>{
    const {x,y,z}=ctx.camera.position
    const span=z+48
    root.visible=y<65&&Math.abs(x)<122&&Math.abs(span)<134
    distant.visible=!root.visible
    if(!root.visible)return
    const gate=approaches[span>0?0:1],dist=Math.abs(span)
    const inside=dist<13&&x> -12.35&&x<8&&y<7
    streets[0].visible=inside||span>12.46
    streets[1].visible=inside||span< -12.46
    tunnel.visible=inside||dist>=12&&dist<76&&y<21&&Math.abs(x)<49
    // Sight into the court narrows to a cone through each barrel vault.
    trade.visible=floor.visible=tunnel.visible&&dist<51&&Math.abs(x-gate.x)<Math.max(13,.93*dist-5)
    if(inside)trade.visible=floor.visible=true
  })
}
