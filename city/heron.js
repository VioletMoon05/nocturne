import * as THREE from 'three'
import { Draft, sin, cos, TAU, tint } from './draft.js'
import { paint, stroke } from './lapidary.js'
import { heronGlass, vault } from './heronGlass.js'
import { casements, service } from './heronRoom.js'
import { longPlay } from './heronPress.js'

const sides=[-1,1],night=0x0e172c,iron=0x121b29,blue=0x1a344a,enamel=0x235766
const gold=0xffc079,brass=0xd68754,bronze=0x834533,teal=0x46a5a0,red=0x9e312d
const glass=0xffe5a6,amber=0xff9042
const X=72,Z=-1

function gem(d,x,y,z,w,h,col){
  d.face([[x-w,y,z],[x,y-h,z],[x+w,y,z],[x,y+h,z]],col,'shade')
}

// Each quill has a pitched ridge and a folded bronze return. All the
// triangles on either side finish at the ridge, leaving no common face.
function quill(d,s,i){
  const n=5-i,x=3.034-.09*i,y=19.274+.132*n
  const u=5.06+.657*n,v=20.009+.584*n
  const mx=(x+u)*.5+.44,my=(y+v)*.5-.151,z=3.229+n*.031
  const root=[s*x,y,z],tip=[s*u,v,z+.005],spine=[s*(mx-.11),my,z+.024]
  const fore=[s*(mx-.214),my+.144,z+.003],aft=[s*mx,my-.211,z]
  const dark=i%2?0x90442d:0x783c30
  const goldLeaf=i%2?brass:gold
  const between=(a,b,t,dz=0)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])+dz]
  // Rails of gold wrap a long inlay of blue-green vitreous enamel.
  // The fine hairlines die out at both tips, even in the close lens.
  for(const end of [root,tip]){
    const darkEnd=end===root?bronze:gold
    paint(d,[spine,fore,end],[tint(goldLeaf,1.23),bronze,darkEnd])
    const inlay=between(spine,aft,.743)
    const edge=between(spine,aft,.184)
    const shade=i%2?enamel:teal
    paint(d,[spine,end,edge],[goldLeaf,brass,bronze])
    paint(d,[edge,end,inlay],[tint(shade,1.43),end===tip?bronze:enamel,tint(shade,.477)])
    paint(d,[inlay,end,aft],[bronze,bronze,dark])
    for(const side of [fore,aft]){
      const p=[side[0],side[1],side[2]-.024],q=[end[0],end[1],end[2]-.024]
      paint(d,[side,p,q,end],[side===fore?goldLeaf:bronze,night,night,bronze])
    }
    if(end===tip){
      for(const t of [.227,.489,.693]){
        const a=between(edge,end,t+.074,.002),b=between(inlay,end,t,.002)
        d.face([a,b,between(inlay,end,t+.031,.002),between(edge,end,t+.019,.002)],brass,'shade')
      }
    }
  }
  const jewel=between(spine,aft,.451,.007)
  gem(d,...jewel,.058,.027,glass)
}

function wings(d,s){
  function plate(p,c,z){
    const points=p.map(([x,y])=>[x*s,y,z])
    d.face(points,c,'shade')
  }
  for(let i=5;i>=0;i--)quill(d,s,i)
  // Shoulders, back, breast.
  plate([[2.184,19.122],[2.537,18.814],[3.758,19.241],[4.737,19.941],[3.014,19.778],[2.429,19.481]],bronze,3.406)
  plate([[2.222,19.227],[2.547,18.978],[3.605,19.361],[4.185,19.779],[3.084,19.634]],gold,3.416)
  plate([[2.345,19.345],[2.777,19.144],[3.422,19.421],[3.791,19.708],[2.893,19.565]],teal,3.431)
  const band=[[2.659,18.989,.232],[2.304,19.293,.206],[2.203,19.684,.176],[2.403,20.036,.171],
    [2.846,20.446,.143],[2.921,20.685,.134],[2.829,20.966,.129],[2.522,21.067,.154],[2.29,21.021,.126]]
  for(let i=1;i<band.length;i++){
    const [x,y,w]=band[i-1],[u,v,r]=band[i]
    stroke(d,x*s,y,u*s,v,3.434,w+r,bronze)
    stroke(d,x*s,y,u*s,v,3.442,w+r-.109,gold)
    gem(d,x*s,y,3.447,w*.782,w*.752,gold)
  }
  plate([[2.047,20.996],[2.334,20.909],[2.642,20.992],[2.297,21.239],[2.114,21.178]],gold,3.454)
  plate([[2.128,21.046],[.888,20.971],[2.183,21.174]],brass,3.459)
  plate([[2.165,21.093],[.888,20.971],[2.137,21.027]],glass,3.467)
  plate([[2.272,21.179],[3.171,21.426],[2.529,21.125]],gold,3.462)
  gem(d,s*2.262,21.102,3.477,.083,.078,night)
  gem(d,s*2.252,21.106,3.485,.027,.028,glass)
  stroke(d,2.82*s,19.067,4.58*s,19.454,3.462,.041,brass)
  stroke(d,2.793*s,19.022,4.259*s,19.263,3.471,.026,glass)
}

function deck(d){
  for(const [y,w,h,c] of [
    [13.853,5.441,.224,iron],[14.064,5.909,.136,brass],[14.192,5.814,.172,night],
    [14.356,6.122,.462,blue],[14.816,6.289,.101,brass],[14.917,6.017,.215,night],
    [20.005,5.938,.23,blue],[20.23,6.368,.129,brass],[20.357,6.198,.332,enamel],[20.683,6.411,.116,night]
  ])d.block(0,y,0,22.392+(w-6)*.168,h,w,c,'metal')
  for(const s of sides)d.at(0,0,0,s===1?0:Math.PI,()=>{
    for(const [y,z,h,col] of [[14.111,2.967,.047,gold],[14.406,3.077,.043,gold],[14.734,3.071,.047,brass],
      [14.881,3.153,.026,glass],[20.102,2.983,.079,amber],[20.644,3.118,.031,brass]]){
      d.panel(0,y,z,21.743,h,col,'shade')
    }
    for(let i=-18;i<=18;i++){
      const x=.549*i
      gem(d,x,14.589,3.083,.191,.117,i%2?bronze:brass)
      gem(d,x,14.589,3.086,.088,.072,i%2?0x7ca99a:glass)
      if(i%2===0)d.panel(x,20.423,3.122,.249,.171,brass,'metal')
    }
    casements(d,s<0)
    for(const sign of sides)wings(d,sign)
  })
}

function roof(d){
  // A copper barrel roof segmented by luminous clerestory panels. Skylight
  // and ridge vents are visible from the higher observatory footbridge.
  const arch=(x,a,l=0)=>[x,20.734+(1.463+l)*sin(a),(2.972+l)*cos(a)]
  for(let n=0;n<12;n++){
    const a=n*Math.PI/12,b=a+Math.PI/12
    const strip=(x,u,l,c,mat)=>d.face([arch(x,a,l),arch(u,a,l),arch(u,b,l),arch(x,b,l)],c,mat)
    strip(-11.218,11.218,0,n%3===1?0x275460:enamel,'metal')
    if(n===2||n===9)strip(-10.241,10.241,.017,0x9b613c,'shade')
    for(let j=-6;j<=6;j++){
      const x=j*1.69
      strip(x-.067,x+.067,.042,j===0?gold:brass,'metal')
    }
  }
  d.block(0,22.128,0,22.394,.138,.449,brass,'metal')
  for(const s of sides){
    d.block(s*10.22,20.698,0,.688,.991,5.376,blue,'metal',.158)
    d.block(s*10.22,21.617,0,.806,.185,5.568,brass,'metal',.169)
    d.block(s*10.22,21.793,0,.768,.446,5.268,enamel,'metal',.166)
    d.block(s*10.22,22.234,0,.497,.323,4.818,brass,'metal',.126)
  }
  const crown=[[21.356,2.316,blue],[21.608,2.262,brass],[21.695,2.196,enamel],
    [22.154,2.091,enamel],[22.263,2.067,brass],[22.318,2.013,enamel],
    [22.886,1.756,0x317884],[23.358,1.202,enamel],[23.566,.641,blue],[23.754,.403,brass]]
  const n=24
  for(let i=1;i<crown.length;i++){
    const [y,r]=crown[i-1],[v,q,c]=crown[i]
    d.column(0,y,0,r,v-y,c,'metal',q,n,0,false)
    if(i>=6)for(let j=0;j<12;j++){
      const a=TAU*j/12
      d.rod([r*cos(a),y,r*sin(a)],[q*cos(a),v,q*sin(a)],.044,brass,'metal',4)
    }
  }
  d.column(0,23.741,0,.436,.151,brass,'metal',.269,12)
  d.column(0,23.872,0,.227,.441,glass,'shade',.181,10)
  d.column(0,24.302,0,.252,.631,brass,'metal',.017,10)
}

function piers(d){
  for(const s of sides){
    const x=s*10.469
    for(const [y,w,h,depth,col] of [
      [8.601,1.36,.358,5.934,night],[8.927,1.771,.242,6.259,brass],
      [9.168,1.696,4.424,5.838,blue],[13.528,1.924,.351,6.201,brass],
      [13.876,1.557,6.814,5.731,enamel],[20.591,1.693,.37,6.196,bronze]
    ])d.block(x,y,0,w,h,depth,col,'metal',.173)
    // The ribbed corbel below the landing turns in over the pavement.
    d.at(s*9.587,0,0,-s*Math.PI*.5,()=>{
      for(let i=-4;i<=4;i++){
        d.block(i*.553,8.702,.067,.228,1.962,.157,bronze,'metal',.034)
        d.panel(i*.553,8.782,.148,.057,1.782,brass,'shade')
        d.block(i*.553,8.607,.128,.29,.162,.237,brass,'metal',.033)
      }
      d.block(0,9.673,.108,5.737,.222,.131,iron,'metal')
      d.panel(0,9.755,.192,5.602,.043,brass,'shade')
      for(const t of sides)for(let i=0;i<3;i++){
        const w=.509-i*.095,y=9.404-i*.136
        d.block(t*2.389,y,.146,w,.115,.333-i*.062,brass,'metal',.06)
      }
    })
    for(const k of sides)d.at(x,0,k*2.97,k===1?0:Math.PI,()=>{
      d.block(0,9.141,0,1.258,4.392,.425,iron,'metal',.083)
      d.block(0,14.861,0,1.179,5.232,.456,iron,'metal',.078)
      for(const a of sides)for(const u of [.413,.536]){
        d.block(a*u,9.442,.218,.071,3.772,.064,brass,'metal')
        d.block(a*u,15.13,.241,.071,4.614,.062,brass,'metal')
      }
      for(const [y,scale] of [[11.347,.837],[17.592,1.066]]){
        gem(d,0,y,.291,.386,1.944*scale,brass)
        gem(d,0,y,.298,.302,1.626*scale,red)
        gem(d,0,y,.302,.258,1.378*scale,0xeb7645)
        gem(d,0,y,.309,.159,.963*scale,glass)
        for(const a of sides){
          stroke(d,.297*a,y,.297*a,y+.586*scale,.323,.023,night)
          stroke(d,.297*a,y,.297*a,y-.586*scale,.323,.023,night)
          for(const v of sides)stroke(d,.297*a,y+.591*v*scale,0,y+.955*v*scale,.327,.017,night)
          gem(d,.383*a,y,.332,.044,.108,glass)
          gem(d,0,y+a*1.368*scale,.332,.044,.108,glass)
        }
        for(const s of sides)d.block(0,y+s*1.963*scale-.052,.206,.974,.113,.232,brass,'metal')
      }
    })
  }
}

// Inlaid sunbursts laid on the same ellipse as the soffit. The local
// brass appears warmer near a pendant than near the wall.
function soffit(d){
  const under=(x,z,t=0)=>[x,9.067+4.327*Math.sqrt(1-(x/10.304)**2)-.056-t,z]
  const tile=(x,z,r,w,c,t)=>d.face([under(x-r,z,t),under(x,z-w,t),under(x+r,z,t),under(x,z+w,t)],c,'shade')
  for(const s of sides){
    const point=(a,r,t=0)=>under(s*6.872+cos(a)*r,sin(a)*r,t)
    for(let j=0;j<24;j++){
      const a=j*TAU/24,b=a+TAU/24,m=(a+b)*.5
      for(const [u,v,c] of [[.37,.515,brass],[.515,.664,0x5c2b25],[.664,1.121,0x234056],[1.121,1.191,brass],[1.191,1.218,glass]]){
        d.face([point(a,u),point(a,v),point(b,v),point(b,u)],c,'shade')
      }
      d.face([point(a,.596,.012),point(m,.815,.012),point(m,j%2?1.164:1.364,.012),point(b,.776,.012)],j%2?teal:gold,'shade')
      d.face([point(a,.686,.018),point(m,.844,.018),point(m,j%2?1.126:1.321,.018)],j%2?enamel:bronze,'shade')
    }
    for(const x of [3.902,8.856]){
      const r=x>5?.691:1.601
      // Join the courses at their edges. Stacking filled diamonds here
      // would cause their long chords to intersect on the curved ceiling.
      let prev
      for(const [u,v,t,c] of [[1,1.383,.017,brass],[.935,1.296,.024,brass],[.771,1.062,.021,night],
        [.743,1.025,.033,teal],[.616,.88,.028,enamel],[.524,.392,.032,bronze],[.167,.232,.047,red],
        [.134,.191,.06,brass]]){
        const lo=s*x-u*r,hi=s*x+u*r
        const next=[under(lo,0,t),under(s*x,-v,t),under(hi,0,t),under(s*x,v,t)]
        if(prev)for(let k=0;k<4;k++){
          const l=(k+1)%4
          d.face([prev[k],prev[l],next[l],next[k]],c,'shade')
        }
        prev=next
      }
      d.face(prev,gold,'shade')
    }
    for(const dir of sides)for(let j=0;j<15;j++){
      const x=s*(2.415+j*.482)
      tile(x,2.141*dir,.234,.163,0x8a4832,0)
      tile(x,2.141*dir,.132,.087,j%3?0xd78247:glass,.011)
    }
  }
}

// Underside of an elliptical arch. Its ribs continue right over the street,
// while the iron spandrels alternate solid castings and open lattice.
function bridge(d){
  const A=(a,z,r=0)=>[10.304*cos(a),9.067+4.327*sin(a)+r,z]
  const n=36
  for(let j=0;j<n;j++){
    const a=j*Math.PI/n,b=(j+1)*Math.PI/n
    for(const s of sides){
      const skin=(z,h,k,c,mat='shade')=>d.face([A(a,z*s,h),A(b,z*s,h),A(b,z*s,k),A(a,z*s,k)],c,mat)
      skin(2.816,0,.573,night)
      skin(2.833,.073,.161,gold)
      skin(2.835,.183,.336,enamel)
      skin(2.838,.386,.438,brass)
      skin(2.831,.471,.587,j%2?bronze:brass)
      const x=A(a,0)[0],u=A(b,0)[0]
      if(j<12||j>=24){
        const v=13.871,r=A(a,0,.557)[1],t=A(b,0,.557)[1]
        paint(d,[[x,v,2.463*s],[u,v,2.463*s],[u,t,2.463*s],[x,r,2.463*s]],[0x081323,0x081323,0x22505a,0x22505a])
        stroke(d,x,r,u,v,s*2.697,.121,bronze)
        stroke(d,x,r,u,v,s*2.707,.047,brass)
        stroke(d,u,t,x,v,s*2.708,.048,teal)
        stroke(d,x,r,x,v,s*2.711,.079,brass)
        if(r<v-.32)gem(d,x,r+.084,s*2.747,.062,.066,glass)
      }
    }
    for(const s of sides)for(const [z,v] of [[0,1.172],[1.172,2.812]]){
      const bounce=(a,z)=>{
        const x=Math.abs(10.304*cos(a))
        const power=Math.exp(-.455*(Math.min(x*x,(x-6.872)**2)+z*z))
        return [.009+.203*power,.014+.061*power,.029+.019*power]
      }
      paint(d,[A(a,z*s),A(b,z*s),A(b,v*s),A(a,v*s)],[bounce(a,z),bounce(b,z),bounce(b,v),bounce(a,v)])
    }
    for(const [z,w,r,col] of [[-2.468,.212,-.018,brass],[2.468,.212,-.018,brass],
      [-1.831,.076,-.018,brass],[1.831,.076,-.018,brass]]){
      const l=z-w*.5,u=z+w*.5
      d.face([A(a,u,r),A(b,u,r),A(b,l,r),A(a,l,r)],col,'metal')
    }
    if(j%2===0){
      const x=A(a,0)[0],y=A(a,0)[1]
      d.block(x,y-.055,0,.081,.246,5.426,bronze,'metal')
      for(const s of sides){
        const point=A(a,2.85*s,.274)
        gem(d,point[0],point[1],point[2],.073,.104,glass)
      }
    }
  }
  // A radial compass under the crossing, inset between the two long ribs.
  d.block(0,13.117,0,4.566,.413,3.616,night,'metal',.337)
  d.face([[-2.152,13.107,-1.657],[2.152,13.107,-1.657],[2.152,13.107,1.657],[-2.152,13.107,1.657]],
    0xffffff,'enamelHeron',vault)
  for(const s of sides){
    d.block(0,13.083,s*1.691,4.211,.112,.112,brass,'metal')
    d.block(s*2.163,13.082,0,.102,.113,3.276,brass,'metal')
  }
  soffit(d)
  lantern(d,0,13.103,1.083)
  for(const s of sides)lantern(d,s*6.872,12.278,.729)
}

function lantern(d,x,y,size){
  const courses=[[0,.575,brass],[.117,.551,enamel],[.247,.313,brass],[.348,.461,bronze],
    [.427,.52,glass],[.745,.376,glass],[.941,.168,amber],[1.002,.179,brass],[1.252,.028,brass]]
  d.at(x,y,0,0,()=>{
    for(let i=1;i<courses.length;i++){
      const [u,w]=courses[i-1],[v,q,c]=courses[i]
      d.column(0,-size*v,0,q*size,(v-u)*size,c,c===amber||c===glass?'shade':'metal',w*size,12,0,false)
    }
    for(let j=0;j<6;j++){
      const a=TAU*j/6
      d.chain([[.52,.404],[.384,.751],[.17,.931]].map(([r,u])=>[size*r*cos(a),-size*u,size*r*sin(a)]),.026*size,brass,'metal',4)
    }
  })
}

function clearance(nav){
  // Each half occupies the same navigation cell as its host tower.
  // The stepped lower volumes follow the arch, keeping the road clear.
  for(const side of sides){
    function solid(x,y,w,h,d){
      const u=X+side*x
      nav.tower(u,y,Z,w,h,d,0)
      nav.air(u,y,Z,w,h,d)
    }
    solid(5.591,13.071,11.194,7.763,6.996)
    solid(5.61,20.81,11.232,2.152,6.761)
    solid(1.168,22.423,2.342,2.533,4.395)
    solid(.316,11.725,.651,1.424,1.297)
    solid(6.872,11.326,1.121,1.899,.981)
    for(const [x,y,w] of [[10.334,8.58,2.248],[8.741,10.426,1.402],[7.21,11.619,1.681],[5.343,12.351,2.124],[3.518,12.886,1.571]]){
      solid(x,y,w,13.217-y,6.587)
    }
  }
}

export function buildHeron(ctx){
  const root=new THREE.Group()
  root.name='The Heron • supper on Mercer'
  root.position.set(X,0,Z)
  ctx.scene.add(root)
  const mats={...ctx.materials,enamelHeron:heronGlass(ctx.ink)}
  const d=new Draft(mats,'The Heron • gallery')
  bridge(d)
  piers(d)
  deck(d)
  roof(d)
  const shell=d.finish(root)
  const update=service(ctx,root,mats)
  const play=longPlay(ctx,root)
  for(const m of shell.children)ctx.reflectionLimits.push({mesh:m,x:X,z:Z,range:46})
  for(const x of [-6.872,0,6.872])ctx.glow(X+x,x===0?12.316:11.877,Z,amber,3.616,.319,'pendant')
  clearance(ctx.nav)
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position,dx=p.x-X,dz=p.z-Z,dy=p.y-16
    const distance=dx*dx+dy*dy+dz*dz
    // A view along the two solid end walls cannot see into the crossing.
    const behind=p.y<62 && Math.abs(p.z)<12 && Math.abs(dx)>38
    root.visible=!behind && distance<38416
    update(t,!behind && distance<9216)
    play(p,t)
  })
}
