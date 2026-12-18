import {HALF} from './draft.js'
import {WALK} from './navigation.js'

const velvet=0x231222, wine=0x632235, cobalt=0x242942, oxide=0x254e55
const ink=0x080b12, port=0x170f1a, umber=0x58322a, shadow=0x131321
const patina=0x76433b, gold=0xcd9156, brass=0xae6c44, pearl=0xffdda2
const sides=[-1,1]

// The salon walls sit behind clear glass. Set the chase work into the
// existing stone between skirting and chair rail, inside the solid jamb.
export function salonWalls(d,{face,show,cut}){
  function patch(p,c){
    // Both wings use the same chisel profile, wound towards the room.
    const a=p[0],b=p[1],e=p[p.length-1]
    const positive=(b[0]-a[0])*(e[1]-a[1])>(b[1]-a[1])*(e[0]-a[0])
    face(positive?p:p.reverse(),c)
  }
  const strip=(x,y,z,w,h,c)=>patch([[x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y+h,z],[x-w*.5,y+h,z]],c)
  function flute(x,y,z,w,h,l,r){
    const a=x-w*.5,b=x+w*.5
    patch([[a,y,z],[x,y,z+.018],[x,y+h,z+.018],[a,y+h,z]],l)
    patch([[x,y,z+.018],[b,y,z],[b,y+h,z],[x,y+h,z+.018]],r)
  }
  function lodge(x,y,z,w,h,c){
    strip(x,y,z,w,h,c)
    for(const s of sides){
      flute(x+s*(w*.5-.04),y,z+.005,.072,h,umber,ink)
      strip(x+s*(w*.5-.107),y+.09,z+.011,.017,h-.18,gold)
      strip(x,y+h*(1+s)*.5-.031*s-.024,z+.008,w-.096,.048,s<0?umber:ink)
      strip(x,y+h*(1+s)*.5-.087*s-.008,z+.014,w-.184,.016,s<0?gold:brass)
    }
  }

  // Two fluted bronze wings embrace a sun rising above a row of towers.
  // A raised ridge splits each vane to catch light on just one side.
  function daybreak(){
    const center=1.978
    lodge(0,.429,.019,2.809,3.41,velvet)
    const point=(a,u,v,z)=>[u*Math.sin(a),center+v*Math.cos(a),z]
    const n=17
    for(let j=0;j<n;j++){
      const a=Math.PI*(j/n-.5),b=a+Math.PI/n,m=(a+b)*.5
      const w=j%2?1:1.115
      const root=point(m,.22,.22,.031),edge=point(m,w,w*1.369,.057)
      patch([root,point(a,1.142,1.532,.025),edge],j%2?wine:umber)
      patch([root,edge,point(b,1.142,1.532,.025)],j%2?port:patina)
      patch([point(m,.218,.218,.039),point(m-.017,w,w*1.37,.065),point(m+.017,w,w*1.37,.065)],j%2?gold:brass)
      patch([point(a,1.145,1.539,.04),point(b,1.145,1.539,.04),
        point(b,1.168,1.561,.04),point(a,1.168,1.561,.04)],brass)
    }
    for(const s of sides){
      for(let k=0;k<4;k++){
        const y=center-.126-k*.094,a=1.134-k*.173,b=a-.157
        patch([[s*.201,y,.043],[s*b,y,.043],[s*a,y+.079,.067],[s*.201,y+.079,.067]],k%2?patina:brass)
      }
      for(let k=0;k<3;k++){
        const x=s*(.671+k*.171)
        const y=.855+k*.096,w=.119,h=.721-.122*k
        flute(x,y,.027,w,h,umber,ink)
        strip(x,y+h+.057,.027,w,.024,gold)
      }
    }
    for(let k=-3;k<=3;k++){
      const x=k*.146,y=.677+.126*Math.abs(k),h=1.996-y
      strip(x,y-.031,.066,.139,h+.059,shadow)
      flute(x,y,.069,.124,h,k?patina:gold,k?velvet:brass)
      strip(x,y+.071,.094,.022,h-.161,k?brass:pearl)
    }
    const gem=(i,r,z)=>point(i*Math.PI/8,r,r,z)
    for(let j=0;j<16;j++){
      for(const [r,u,z,t,c] of [[.254,.311,.092,.089,j%2?brass:gold],[.31,.354,.087,.036,umber]]){
        patch([gem(j,r,z),gem(j+1,r,z),gem(j+1,u,t),gem(j,u,t)],c)
      }
      patch([[0,center,.092],gem(j,.254,.09),gem(j+1,.254,.09)],j%2?cobalt:oxide)
    }
    for(let j=0;j<8;j++){
      const r=j%2?.125:.221
      const p=[gem(j*2,r,.101),gem(j*2+1,.05,.101),gem(j*2-1,.05,.101)]
      patch(p,j%2?brass:pearl)
    }
    show(21,0,3.524,.042,.236,.19,.827)
  }

  function wainscot(side,style){
    // Alternate bevels and tiny brass seams break up the long raking light.
    for(let k=0;k<9;k++){
      const x=side*((k+.5)*1.041-4.687)
      strip(x,.428,.008,1.029,3.452,k%2?port:velvet)
      strip(x+.51,.428,.013,.015,3.443,umber)
      strip(x,.737,.012,1.022,.017,ink)
    }
    const mould=style===1?oxide:style===2?cobalt:wine
    for(const x of [-4.593,-1.66,1.499,4.601]){
      flute(x*side,.423,.014,.154,3.457,patina,shadow)
      for(const t of sides)strip(x*side+t*.077,.438,.036,.015,3.409,brass)
    }
    for(const s of sides)strip(0,s<0?.372:3.862,.025,9.386,.059,s<0?umber:ink)
    for(let j=-2;j<=2;j++){
      // Leave the two through-bolts of the western signboard clear.
      if(side<0&&!style&&Math.abs(j)===1)continue
      const x=j*1.868
      lodge(x,4.139,.013,1.854,1.321,shadow)
      show(style===1?27:style===2?22:31,x,4.33,.039,1.496,.944,.424)
    }
    for(let i=0;i<3;i++){
      const x=side*(i===2?3.071:i===1?-.066:-3.111)
      if(i===2&&!style){
        d.at(x,0,0,0,daybreak)
        continue
      }
      lodge(x,.477,.019,2.452,3.326,i===1?mould:port)
      if(style===1){
        show(21,x,1.396,.036,1.761,1.221,.649)
        for(const s of sides)for(let j=0;j<5;j++){
          const y=1.986+s*(.677+j*.121)
          strip(x,y,.045,1.783-.224*j,.039,j?umber:brass)
        }
        continue
      }
      const band=style===2?30:31
      show(band,x,2.858,.039,2.115,.717,.528)
      strip(x,2.786,.039,2.153,.024,brass)
      for(let j=-3;j<=3;j++){
        const y=.886+.109*Math.abs(j),h=2.517-y
        flute(x+j*.208,y,.032,.137,h,style?cobalt:patina,shadow)
      }
    }
  }
  function pair(x,z,style){
    d.at(x,WALK,z,0,()=>{
      for(const side of sides)d.at(side*11.8035,0,7.761,-side*HALF,()=>wainscot(side,style))
      cut()
    })
  }
  pair(0,0,0)
  pair(-48,0,1)
  pair(48,0,2)
}
