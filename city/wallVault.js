import {HALF, tint, rectangle} from './draft.js'
import {arcadeGlass,crossStreet} from './duskExchange.js'

const slate=0x243048, coal=0x0b1221, jade=0x285457, wine=0x572938
const bronze=0x916346, amber=0xffbf74, buff=0xd3a16b, copper=0x583733
const ice=0xa9eddf, white=0xffffff, sides=[-1,1]

// North and east portals of the arcade below the Lark. The archivolt is
// sampled on precisely the same 32 radial cuts as the barrel vault.
export function wallVault(ctx,d,{plate,front,foot,cut}){
  crossStreet(ctx,d,{front,foot,cut})
  if(!ctx.openFronts?.has('-1,1,1')||!ctx.openFronts.has('-1,1,2'))return
  const solid=(x,y,z,w,h,l,c)=>d.block(x,y,z,w,h,l,c,'metal')
  const face=(points,c)=>d.face(points,c,'metal')
  const light=(x,y,z,c,s,a)=>ctx.glow?.(...d.world(x,y,z),c,s,a,'plate')
  const show=(n,x,y,z,w,h,p=1,c=white,inset=0)=>front(d,n,x,y,z,w,h,tint(c,p),false,inset)
  const r=5.31, spring=3.592, rise=2.38, top=6.8
  function mouth(north){
    const trim=north?wine:jade, pearl=north?amber:ice
    const glass=arcadeGlass(ctx,d,.814,.327,3.782)
    const center=north?-3.41:-.90
    function stop(l,h,y,v,depth){
      const [x,,z]=d.world((l+h)*.5,0,depth*.5)
      ctx.nav.wall(x,y,z,north?h-l:depth,v-y,north?depth:h-l)
    }
    function sweep(){
      const rim=(a,w,z)=>[(r+w)*Math.sin(a),spring+(rise+w)*Math.cos(a),z]
      let a=-HALF
      for(let i=0;i<32;i++){
        const b=HALF*((i+1)/16-1)
        const strip=(w,z,u,k)=>[rim(a,w,z),rim(b,w,z),rim(b,u,k),rim(a,u,k)]
        const L=rim(a,.636,.205),R=rim(b,.636,.205)
        const high=p=>[p[0],top,.205]
        // Dark spandrel with individually jointed champagne stone.
        face([L,R,high(R),high(L)],trim)
        face(strip(0,0,0,.832),slate)
        plate(d,29,strip(-.012,.022,-.012,.744),tint(white,.462))
        face(strip(0,.832,.086,.919),buff)
        face(strip(.086,.919,.159,.88),bronze)
        face(strip(.159,.88,.178,.605),coal)
        plate(d,38,strip(.178,.902,.244,.908),tint(pearl,2.24))
        face(strip(.244,.606,.572,.603),i%2?slate:trim)
        const span=(b-a)*.024
        plate(d,28,[rim(a+span,.261,.616),rim(b-span,.261,.616),rim(b-span,.558,.627),rim(a+span,.558,.627)],
          tint(white,.648+.273*Math.abs(Math.cos(i*47))))
        face(strip(.572,.605,.572,.748),copper)
        face(strip(.572,.748,.636,.773),buff)
        face(strip(.636,.773,.636,.204),bronze)
        if(i%2===1){
          const p=rim(a,.411,.658),q=rim(a,.411,.695)
          d.rod(p,q,.055,buff,'metal',6,.043,true)
        }
        // Keep walking and driving unrestricted across the whole opening.
        if(i%2===0){
          const from=rim(a,0,0),end=rim(b+HALF/16,0,0)
          stop(from[0],end[0],Math.min(from[1],end[1]),top,1.076)
        }
        a=b
      }
      // Radiating steel wings connecting the spring line to the storefronts.
      for(const s of sides){
        solid(s*(r+.778),spring,.0995,.291,top-spring,.199,trim)
        for(let j=0;j<5;j++){
          const y=4.494+j*.388
          const near=(r+.45)*Math.sqrt(1-((y-spring)/(rise+.45))**2)
          const far=6.693+.056*j,x=s*(near+far)*.5
          solid(x,y,.32,far-near,.121,.264,bronze)
          show(38,x,y+.031,.457,far-near-.023,.044,.957,pearl)
        }
        for(let j=0;j<3;j++){
          const x=s*(6.398+j*.187)
          solid(x,3.433,.221,.132,2.719-.409*j,.495,slate)
          solid(x,3.412,.467,.053,2.701-.401*j,.063,bronze)
        }
      }
      // The projecting keystone casts a real shadow across the arch.
      for(let j=-2;j<=2;j++){
        const h=.784-.157*Math.abs(j),z=1.123-.091*Math.abs(j)
        solid(j*.137,6.79-h,z*.5,.138,h,z,trim)
        solid(j*.137,6.78-h,z,.09,h,.102,j?bronze:buff)
      }
      show(38,0,6.158,1.186,.072,.537,2.4,pearl)
      stop(-.412,.412,5.987,top,1.207)
      light(0,6.311,1.242,pearl,3.323,.227)
    }
    function jamb(s){
      const x=(r+.461)*s
      solid(x,0,.3685,.922,spring,.737,slate)
      solid(x,.146,.427,.906,.266,.878,coal)
      solid(x,.409,.462,.846,.114,.927,bronze)
      for(const q of sides){
        solid(x+.358*q,.522,.812,.12,2.65,.221,copper)
        solid(x+.358*q,.544,.94,.055,2.589,.072,buff)
      }
      show(29,x,.53,.756,.682,2.612,.734)
      const flame=(y,h,w,m)=>show(38,x,y,.848,w,h,m,pearl)
      flame(1.093,1.686,.258,1.617)
      for(let j=-1;j<=1;j++)solid(x+j*.127,.961,.87,.031,2.005,.046,bronze)
      for(let j of [1.037,1.187,2.629,2.779])solid(x,j,.882,.421,.041,.119,buff)
      for(let j=0;j<4;j++){
        const w=.822+j*.077
        solid(x,3.139+j*.112,.395,w,.114,.832+j*.085,j%2?bronze:slate)
      }
      light(x,1.931,.983,pearl,2.529,.224)
      stop(s<0?-r-1.105:r,s<0?-r:r+1.105,0,top,1.014)
    }
    // Live shop names are retained on the broad return of each entrance.
    // Records and radios occupy separate planes behind the folded iron grille.
    function display(l,h,title){
      const span=h-l
      const u=(l+h)*.5
      const wide=span>3
      stop(l,h,0,top,.552)
      // Recess the backing into its jambs. Each return has a stepped
      // shoulder so the bright edge never shares the underlying face.
      d.solid(u,0,-.554,rectangle(span-.044,.194),top,coal,'metal',1,false)
      solid(u,.126,.017,span+.024,.486,1.013,trim)
      solid(u,.605,.051,span+.044,.088,1.076,bronze)
      solid(u,3.899,.026,span+.019,.286,.911,slate)
      // The podium already caps the inner part of this lintel at 6.8 m.
      // Only the projecting end needs an upper face.
      d.solid(u,4.137,-.05,rectangle(span,.856),2.663,trim,'metal',1,false)
      face([[l,top,.378],[h,top,.378],[h,top,0],[l,top,0]],trim)
      const bays=Math.max(1,Math.round(span/2.549))
      for(let j=0;j<bays;j++){
        const w=span/bays,x=l+(j+.5)*w
        const shop=north?(title?[6,34,4,35][j]:35):(title?[4,34,6][j]:[6,35][j])
        const stock=title&&j===0?[north?2:4,north?3:0]:title&&north&&j===2?[4,4]:[]
        show((j+(north?1:0))%2?33:32,x,.686,-.441,w,3.259,j%3===1?.685:.932,white,.0105/(w+.021))
        glass(x,w-.138,...stock)
        if(shop===4||shop===6)show(shop,x,.794,-.374,w-.171,2.169,.676)
        else show(shop,x,.679,.036,w-.602,1.248+(j%2)*.219,1.112)
        solid(x,.719,-.018,w-.081,.073,.779,bronze)
        show(39,x,2.431,.328,w,1.493,.912)
        for(const [y,rise] of [[2.174,.051],[2.601,.083],[3.772,.036]])
          solid(x,y,.333,w,rise,.085,bronze)
        for(const q of sides)solid(x+q*w*.341,.681,.345,.042,3.209,.043,slate)
        solid(x,5.746,.393,w-.024,1.053,.119,slate)
        show(north?30:31,x,5.787,.467,w-.038,.924,.823)
        const [a,b,c]=d.world(x,2.717,.786)
        ctx.lights.push({x:a,y:b,z:c,color:0xffb35f,radius:3.826,strength:.367})
      }
      for(let j=0;j<=bays;j++){
        const x=l+j*span/bays
        solid(x,.632,-.002,.136,3.571,.961,slate)
        solid(x,.723,.489,.077,3.411,.043,bronze)
      }
      for(let j=0;j<3;j++){
        const reach=wide?1.371:.945
        solid(u,4.137+j*.114,reach*.5,span+.032,.114,reach,j===0?slate:trim)
        show(-1,u,4.185+j*.114,reach+.01,span,.036,1.74,pearl)
        if(!j){
          for(let k=0;k<bays;k++)foot(d,38,l+(k+.5)*span/bays,4.121,.412,reach-.138,span/bays-.14,tint(white,.792))
        }
      }
      stop(l,h,4.105,4.489,wide?1.412:1.031)
      if(title){
        const w=Math.min(north?5.712:4.438,span-.356)
        show(north?36:37,u,4.641,.412,w,.966,2.006)
        light(u,4.961,.719,pearl,w*.948,.203)
      }else show(31,u,4.653,.401,span-.242,.91,.783)
      for(const y of [4.542,5.699,6.737])solid(u,y,.399,span+.053,.05,.163,bronze)
    }
    sweep()
    for(const s of sides){
      const l=s<0?-12.069-center:r+.921
      const h=s<0?-r-.921:12.069-center
      display(l,h,s>0)
      jamb(s)
    }
    cut()
  }
  d.at(-44.59,0,35,Math.PI,()=>mouth(true))
  d.at(-35,0,48.90,HALF,()=>mouth(false))
}
