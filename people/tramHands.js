import {cos, max, sin, tint} from './form.js'

// Local rest pose coordinates, metres. The newspaper and the tram strap
// each have a known bearing surface. Wrap the pads around those surfaces
// instead of orienting a generic fist at the end of every sleeve.
export function hand(f,point,back,s,id,lady,skin) {
  const [x,y,z]=point
  const glove=lady?(id===6?0x9990a2:id===2?0xd9b994:0xad8462):skin
  const dark=tint(glove,0x231425,.57)
  const tone=(a,j)=>tint(dark,glove,j===0?.12:.53+.46*max(0,cos(a-.47)))
  const palm=(rows,axis)=>{
    const a=lady?.026:.03,b=lady?.019:.022
    f.sweep([[...back,a*1.06,b*1.19],[x,y,z,a,b],...rows],a,tone,18,true,axis)
  }
  function digit(path,r) {
    const last=path.length-1
    const bulb=[1.17,1.1,1.04,.96,1,.89,.86,.78,.33]
    f.sweep(path.map((p,i)=>[...p,r*bulb[Math.round(8*i/last)]]),r,
      (a,j)=>tint(dark,glove,(j===0?.31:j===2?.51:.64)+.32*cos(a)),9)
  }
  f.finish(lady?'glove':'skin')
  if(id===1||id===6&&s>0){
    const ticket=id===6,edge=ticket?.181:.212
    // Match the camber and rake of the page in tramEdition.
    const page=(u,h)=>{
      if(ticket)return .334
      const d=u/.947,v=d/.222
      return .462-.32*d+.373*(h-.038-.004*s*v*v)+.011*sin(Math.PI*v)
    }
    palm([[x+s*.007,y-.001,z+.015,.033,.022],
      [s*(edge+.009),y,page(edge,0)-.023,.037,.019],
      [s*(edge+.014),y,page(edge,0)-.008,.037,.016],
      [s*(edge+.012),y,page(edge,0)+.003,.033,.013],
      [s*(edge+.006),y,page(edge,0)+.007,.029,.007]],[0,1,0])
    for(let j=0;j<4;j++) {
      const h=(j-1.5)*(ticket?.015:.017)
      const reach=[.026,.044,.051,.048][j]*(ticket?.79:1)*(s<0?.92:1)
      const rise=[-.008,-.005,-.003,.003][j]+.003*s
      const r=(ticket?.0083:.0095)*[.88,.97,1,.98][j]
      const anchor=(u,v,offset)=>[s*u,y+h+rise*v,page(u,h+rise*v)+offset]
      const pad=(v,lift)=>anchor(edge-reach*v,v,r+lift)
      digit([[s*(edge+.009),y+h,page(edge,0)-.014],
        anchor(edge+.016,0,-.004),anchor(edge+.012,0,.006),
        anchor(edge+.003,.025,.012),pad(.32,.003),pad(.63,.0007),
        pad(.85,-.0007),pad(.96,-.002),pad(1,-.0025)],r)
      if(!ticket){
        f.oval(...pad(.82,.0073),.0058,r*.58,.0018,tint(skin,0xffccb7,.15),10,5,
          (p,a)=>{p[2]-=.0026*s*sin(a);p[1]-=.0009*s*sin(a)})
      }
    }
    digit([[x,y+.002,z+.005],[x-s*.014,y+.016,z+.008],
      [s*(edge-.03),y+.024,page(edge-.03,.024)-.023],
      [s*(edge-.047),y+.031,page(edge-.047,.031)-.017],
      [s*(edge-.057),y+.033,page(edge-.057,.033)-.018],
      [s*(edge-.061),y+.031,page(edge-.061,.031)-.017]],.012)
  }else if(id===3&&s<0){
    // Handrail centre (-.543, 2.478, -1.532) in tram coordinates.
    const u=-.137,h=2.478,w=.044
    palm([[u-.022,h-.028,w,.032,.018],[u-.025,h-.009,w,.036,.016],
      [u-.026,h+.007,w,.034,.012]],[0,0,1])
    for(let j=0;j<4;j++){
      const v=w+(j-1.5)*.017
      digit(Array.from({length:9},(_,i)=>{
        const a=-.16+i*(j===0?.412:.475)
        return [u-.026*cos(a),h+.026*sin(a),v+.003*sin(a)]
      }),j?.0087:.0078)
    }
    digit([[u-.02,h-.03,w+.018],[u-.006,h-.026,w+.028],[u+.013,h-.023,w+.034],
      [u+.023,h-.009,w+.037],[u+.023,h+.004,w+.039],[u+.019,h+.008,w+.038]],.011)
  }else if(id===0){
    palm([[x,1.84,.462,.038,.018],[x,1.852,.486,.04,.014],[x,1.85,.511,.037,.013]],[1,0,0])
    for(let j=0;j<4;j++){
      const u=x+s*(j-1.5)*.019,w=.538-.003*(j-1.5)**2
      digit([[x+.82*(u-x),1.846,.496],[u,1.844,.519],[u,1.831,w-.004],[u,1.815,w],
        [u,1.801,w],[u,1.789,w-.006],[u-s*.003,1.787,w-.011]],.0097)
    }
    digit([[x-s*.021,1.834,.459],[x-s*.038,1.82,.465],[x-s*.042,1.804,.477],
      [x-s*.041,1.798,.487],[x-s*.038,1.798,.491]],.012)
  }else{
    const bag=id===2,standing=id===3
    // The heel and arched knuckle row are one surface. Its width tapers
    // toward the little finger as the other fingers close over the clasp.
    const at=(u,v,w)=>standing?[x+w*.23,y-w,z+u*s-v*.38]:[x+s*(u-w*(bag?.46:.16)),y+v,z+w]
    const arch=(v,w,a,b)=>[...at(0,v,w),a,b]
    palm([arch(-.004,.015,.032,.019),arch(-.009,.034,.036,.017),
      arch(-.012,.049,.036,.014),arch(-.016,.057,.033,.011),
      arch(-.018,.061,.028,.007)],standing?[0,0,1]:[1,0,0])
    for(let j=0;j<4;j++){
      const u=(j-1.5)*.0164
      const len=[.053,.062,.056,.041][j]
      const r=(lady?.0083:.0096)*[1,1,.975,.86][j]
      const bend=bag?.043+.007*s:standing?.033:.012
      const path=Array.from({length:9},(_,i)=>{
        const t=i/8,k=t*1.28
        const v=-.012-.009*t-bend*(1-cos(k))-.0014*j-.003*t**6
        const w=.045+len*sin(k)*(bag?.89:1)-.002*j-.002*t**6
        return at(u*(.81+.19*sin(2*t))+.002*(j-1)*t-.008*t*t,v,w)
      })
      digit(path,r)
    }
    digit([at(-.015,-.006,.006),at(-.026,-.012,.018),at(-.036,-.018,.032),
      at(-.039,-.027,.043),at(-.037,-.031,.052),at(-.034,-.031,.056)],.0113)
    if(lady&&!standing){
      for(const k of [-1,0,1]){
        const line=[.006,.019,.031,.044].map(w=>at(.011*k,.0205-.35*w-.001*k*k,w))
        f.stroke(line,.0012,tint(glove,0xffe9bf,.31),5)
      }
    }
  }
}
