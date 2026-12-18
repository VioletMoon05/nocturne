import {HALF,tint} from './draft.js'
import {carltonCase} from './royaleCabinet.js'

const ink=0x111a2c, worn=0x313742, brass=0xb98962, moss=0x29504d
const steel=0x5d5a58, gold=0xffd596, mint=0x97e3cd
const pale=0xffffff, sides=[-1,1]

// Four rows of glass and the foreground exhibits join the retail batches,
// sharing their oblique reflections and distance selection.
export function arcadeGlass(ctx,d,y,z,top){
  const [x,,v]=d.world(0,0,0),panes=[]
  const cases=ctx.arcadeCases??=[]
  cases.push({x,z:v,a:Math.atan2(d.s,d.c),panes})
  return (u,w,kind,id)=>panes.push({u,w,y,z,h:top-y,kind,id})
}

// The southern end of the diagonal cut passes through the jeweller's wall.
// Keep both returns exactly on its 45 degree line, even in front of the wall.
export function crossStreet(ctx,d,{front,foot,cut}){
  if(!ctx.openFronts?.has('2,1,2')||!ctx.openFronts.has('2,1,3'))return
  const solid=(x,y,z,w,h,l,c)=>d.block(x,y,z,w,h,l,c,'metal')
  const show=(n,x,y,z,w,h,p=1,c=pale)=>front(d,n,x,y,z,w,h,tint(c,p))
  const glow=(x,y,z,c,r,a)=>ctx.glow?.(...d.world(x,y,z),c,r,a,'plate')
  const spring=5.42
  function crossing(north){
    const glass=arcadeGlass(ctx,d,.755,.289,3.799)
    const sign=north?-1:1, core=north?moss:ink,lit=north?mint:gold
    // Make the registration of the deep wall reveals explicit. Travel is
    // along (x+z)=134.4 at both mouths, with twelve metres in projection.
    function stop(x,y,z,w,h,b){
      const [u,,v]=d.world(x,y,z)
      ctx.nav.wall(u,y,v,north?w:b,h,north?b:w)
    }
    function lintel(){
      solid(0,spring,.41,13.68,1.38,.74,core)
      solid(0,spring+.141,.733,13.714,.179,.271,brass)
      stop(0,spring,1.059,14.167,1.38,2.132)
      for(let j=-4;j<=4;j++){
        const p=j*1.47
        show(31,p,5.736,.796,1.476,.866,.803)
        show(11,p,5.736,.836,1.476,.868,.672)
        for(const s of sides)solid(p+s*.657,5.597,.878,.066,.987,.161,steel)
        if(j%2===0){
          show(38,p,5.812,.897,.153,.589,2.612,lit)
          glow(p,6.131,.94,lit,1.478,.156)
        }
      }
      // The projecting copper eyebrow breaks in three descending steps.
      for(let i=0;i<3;i++){
        const j=i-1,x=j*4.472,w=4.553
        const depth=1.994-.451*Math.abs(j)
        const y=6.37+.115*Math.abs(j)
        solid(x,y,depth/2,w,.146,depth,ink)
        solid(x,y+.146,depth/2,w,.05,depth+.221,brass)
        solid(x,y+.196,depth/2,w,.161,depth+.081,core)
        for(let k=-1;k<=1;k++)
          foot(d,21,x+1.447*k,y-.015,.837,depth-.145,1.349,tint(pale,.804))
        show(-1,x,y+.037,depth+.015,w-.089,.044,1.459,lit)
      }
      solid(0,6.764,.236,13.46,.069,.674,steel)
    }
    function pier(s){
      const shear=(x,z)=>s*(6+x)+sign*z
      const piece=(x,y,w,h,z,b,c)=>{
        const shape=[[shear(x,z),z],[shear(x+w,z),z],[shear(x+w,b),b],[shear(x,b),b]]
        d.solid(0,y,0,s<0?shape.reverse():shape,h,c,'metal')
      }
      piece(-.023,.003,1.065,spring,-.073,.303,worn)
      piece(.027,.107,1.077,.526,-.068,.419,core)
      piece(.077,.627,1.026,.107,.291,.466,brass)
      for(let k=0;k<5;k++){
        const x=.095+.184*k
        piece(x,.718,.127,4.514,.302,.424,k===2?brass:steel)
      }
      for(let j=0;j<5;j++){
        const w=.984+.041*j
        piece(.019,4.801+j*.128,w,.124,.213,.483+.096*j,j%2?ink:brass)
      }
      for(let i=0;i<4;i++)stop(s*6.541+sign*(i+.5)*.107,0,(i+.5)*.107,1.161,spring,.111)
      stop(s*6.57+sign*.482,4.781,.451,1.963,.712,.952)
      const x=s*6.486+sign*.42
      solid(x,1.116,.487,.472,2.982,.196,ink)
      show(38,x,1.231,.591,.298,2.767,1.944,lit)
      for(let k=0;k<7;k++){
        const y=1.196+k*.448
        solid(x,y,.624,.469,.037,.12,brass)
      }
      for(let k of sides)solid(x+k*.156,1.12,.627,.049,2.912,.096,brass)
      glow(x,2.697,.741,lit,2.694,.239)
      stop(x,1.092,.461,.488,3.142,.501)
    }
    function casework(l,h,broad){
      const w=h-l,u=(l+h)*.5
      const bays=broad?3:1
      const span=w/bays
      solid(u,.03,-.56,w-.044,6.778,.243,core)
      stop(u,.01,.214,w,6.789,.439)
      solid(u,.12,-.057,w-.023,.483,.907,ink)
      solid(u,.603,-.053,w,.082,.939,brass)
      for(let j=0;j<bays;j++){
        const x=l+span*(j+.5)
        show(33,x,.683,-.412,span,3.172,j===2?.912:.744,north?pale:0xc9cbff)
        if(j===0){
          glass(x,span-.173)
          if(ctx.art&&broad)carltonCase(ctx,d,x,north)
          else show(north?42:43,x,.633,-.157,span*.811,1.524,north?.811:1.046)
        }else{
          const exhibit=north?(j===1?[3,4]:[3,1]):(j===1?[1,3]:[0,4])
          glass(x,span-.173,...exhibit)
          if(north||j===1)show(6,x,.697,-.344,span-.176,j===2?1.864:2.264,.782)
        }
        // The engraved arch has a second, shaded reveal behind the lip.
        show(25,x,.682,.298,span,3.071,.284)
        show(25,x,.689,.357,span,3.171,.962)
        const top=[x,3.789,.423],tip=[x,2.881,.374]
        d.face([top,[x-.127,3.789,.362],tip],steel,'metal')
        d.face([top,tip,[x+.127,3.789,.362]],brass,'metal')
        solid(x,.689,-.074,span,.043,.874,brass)
        for(const k of sides){
          solid(x+k*span*.492,.633,-.024,.134,3.267,.836,worn)
          solid(x+k*span*.472,.641,.389,.035,3.183,.065,brass)
        }
        solid(x,3.827,.049,span-.034,.156,.55,brass)
        show(30,x,5.756,.252,span,.942,.88)
        const [a,b,c]=d.world(x,2.173,.737)
        ctx.lights.push({x:a,y:b,z:c,color:0xffc57d,radius:3.614,strength:.422})
      }
      solid(u,3.842,-.121,w,2.936,.706,core)
      solid(u,4.012,.617,w-.052,.194,1.537,ink)
      solid(u,4.242,.644,w-.028,.131,1.557,brass)
      show(-1,u,4.099,1.403,w,.069,1.695,lit)
      foot(d,38,u,3.996,.46,1.241,w-.36,tint(pale,.755))
      stop(u,3.98,.667,w,.411,1.556)
      if(broad){
        show(north?40:41,u,4.571,.271,w*.765,1.012,1.822)
        glow(u,5.116,.512,lit,w*.689,.186)
      }else show(31,u,4.518,.275,w*.924,1.062,1.145)
      solid(u,5.661,.196,w-.032,.084,.164,brass)
    }
    lintel()
    for(const s of sides){
      pier(s)
      const l=s<0?-12.069-3.4*sign:6.974
      const h=s<0?-6.974:12.069-3.4*sign
      casework(l,h,s!==sign)
    }
    cut()
  }
  d.at(99.4,0,35,Math.PI,()=>crossing(true))
  d.at(83,0,51.4,-HALF,()=>crossing(false))
}
