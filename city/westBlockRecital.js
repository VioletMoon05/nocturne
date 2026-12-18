import { TAU, cos, sin } from './draft.js'
import { patch } from './pigment.js'
import { antique, copper, gilt, ivory, jet, pine, chrome, sides, arc, oval,
  stamp, stud, star } from './westBlockMetal.js'

// An old concert cello hangs against the portière. Its outline follows the
// bouts up to the button. Camber on each strip preserves the centre seam.
function bouts(d){
  const profile=[
    [.121,.037],[.127,.093],[.146,.171],[.182,.234],[.221,.282],
    [.267,.307],[.314,.323],[.369,.329],[.413,.324],[.459,.307],
    [.497,.283],[.526,.253],[.547,.228],[.568,.239],[.573,.216],
    [.581,.175],[.596,.151],[.618,.137],[.647,.128],[.685,.126],
    [.722,.137],[.743,.153],[.756,.179],[.763,.205],[.772,.188],
    [.795,.206],[.823,.223],[.861,.235],[.899,.238],[.944,.229],
    [.984,.211],[1.023,.175],[1.052,.127],[1.068,.079],[1.076,.042]
  ]
  const edge=[0,.381,.759,.916,.968,1]
  const flame=[0xe6812e,0xfa9336,0xd15521,0x691d1a,0xffc165,0x9a3421]
  for(const s of sides){
    const u=([y,r],k=5)=>[r*edge[k]*s,y,.292+.047*(1-edge[k]**2)]
    for(let i=1;i<profile.length;i++){
      const p=profile[i-1],q=profile[i]
      const a=u(p),b=u(q)
      d.face([a,b,[b[0],b[1],.182],[a[0],a[1],.182]],0xab4c22,'walnut')
      for(let k=0;k<5;k++){
        const col=[flame[k],flame[k+1],flame[k+1],flame[k]]
        const pts=[u(p,k),u(p,k+1),u(q,k+1),u(q,k)]
        patch(d,s===1?pts:pts.reverse(),col,k<4?'inlay':'silkGlass')
      }
      d.rod(a,b,.0051,gilt,'inlay',4)
    }
    // The swept f-hole changes width through the two notches.
    const f=[[.174,.44,.014],[.149,.455,.019],[.126,.459,.015],[.114,.477,.01],
      [.102,.537,.006],[.092,.563,.009],[.094,.574,.013],[.084,.586,.009],
      [.081,.642,.005],[.084,.69,.006],[.078,.71,.011],[.065,.719,.009]]
    for(let i=1;i<f.length;i++){
      const a=f[i-1],b=f[i]
      const cut=([x,y,r],k)=>[s*(x+r*k),y,.348]
      d.face([cut(a,1),cut(b,1),cut(b,-1),cut(a,-1)],jet,'shell')
    }
    for(const [x,y,r] of [f[0],f[f.length-1]])d.ball(x*s,y,.348,r*1.84,r*1.83,.006,jet,'shell',7)
  }
}

function strings(d){
  const tail=[[-.022,.137,.341],[.022,.137,.341],[.072,.431,.374],[-.072,.431,.374]]
  const ebony=[[-.076,.773,.37],[.076,.773,.37],[.041,1.546,.311],[-.041,1.546,.311]]
  d.face(tail,jet,'shell')
  d.face(ebony,jet,'shell')
  d.block(0,1.015,.236,.084,.677,.101,copper,'brass',.008)
  for(const s of sides){
    d.rod(ebony[s<0?0:1],ebony[s<0?3:2],.007,antique,'inlay',5)
    d.block(s*.043,.541,.359,.024,.061,.041,0xf8c679,'inlay')
  }
  d.rod([-.073,.602,.369],[.073,.602,.369],.017,ivory,'shade',5)
  d.block(0,1.545,.271,.067,.168,.088,antique,'brass')
  for(let j=0;j<4;j++){
    const k=j-1.5
    const y=1.564+j*.04,s=j%2?1:-1
    const start=[k*.032,.411,.38],end=[k*.019,1.535,.322]
    d.chain([start,[k*.029,.609,.39],end,[s*.024,y,.338]],.002+.0005*j,
      j===0?ivory:chrome,'shade',4)
    stud(d,start[0],start[1],.385,.012,gilt)
    d.rod([0,y,.288],[s*.108,y,.288],.008,jet,'inlay',5)
    d.ball(s*.107,y,.288,.024,.031,.027,0x1f1721,'shell',7)
  }
  d.rod([-.071,1.747,.269],[.071,1.747,.269],.047,copper,'brass',10,.047,true)
  for(const s of sides) d.ball(.036*s,1.746,.297,.029,.052,.025,gilt,'inlay',8)
  d.rod([0,-.014,.244],[0,.164,.244],.012,chrome,'inlay',7)
  d.rod([0,.101,.244],[0,.152,.244],.023,jet,'shell',7,.029)
  d.chain([[.54,.122,.249],[.488,.618,.253],[.413,1.379,.251],[.338,1.624,.247],[.336,1.591,.262]],.009,gilt,'inlay',5)
  d.rod([.495,.262,.245],[.338,1.597,.245],.006,ivory,'shade',5)
  d.rod([.482,.243,.252],[.473,.351,.252],.018,jet,'brass',6)
  stud(d,.476,.319,.274,.009,ivory)
}

export function recital(d){
  d.at(-10.615,.933,0,0,()=>{
    const y=.617
    stamp(d,oval(0,y,.598,.598,40),.178,.037,pine)
    arc(d,0,y,.198,.59,.59,.031,0,TAU,copper,'inlay',44)
    arc(d,0,y,.204,.541,.541,.012,0,TAU,ivory,'shade',44)
    for(let i=0;i<40;i++){
      const a=TAU*i/40,b=a+TAU/40
      const p=(t,r)=>[r*cos(t),y+r*sin(t),.185]
      patch(d,[p(a,.197),p(b,.197),p(b,.514),p(a,.514)],
        [0xb07932,0x895334,0x154157,i%2?0x133444:0x51938f],'silkGlass')
    }
    for(const s of sides){
      d.rod([s*.509,1.777,.162],[s*.509,2.254,.162],.006,gilt,'inlay',5)
      star(d,s*.509,1.735,.174,.063,.157,ivory)
    }
    d.block(0,-.131,.217,1.177,.127,.166,0x9b3823,'walnut',.043)
    d.panel(0,-.104,.304,1.091,.023,gilt,'inlay')
    bouts(d)
    strings(d)
  })
}
