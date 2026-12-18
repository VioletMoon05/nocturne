import * as THREE from 'three'
import {Draft,TAU,HALF,cos,sin} from './draft.js'
import {pierSurfaces,glassPrint} from './riverMetal.js'
import {lyricType,lyricPrint} from './lyricPrint.js'
import {nightingale,wing} from './songbird.js'
import {buildFleurs} from './fleurs.js'
import {paint} from './lapidary.js'

const teal=0x154545,sea=0x0d7279,rose=0xc43649,ink=0x10172d,night=0x09152a
const purple=0x362046,brass=0xa8582d,honey=0xffaf5f,champagne=0xffd790
const opal=0xffeec2, red=0xff7153, pearl=0x87d9d9,verdigris=0x447571
const sides=[-1,1],uv=[[0,0],[1,0],[1,1],[0,1]]

function poster(d,u,id){
  d.block(u,.603,.338,1.443,2.709,.129,brass,'brass',.043)
  d.panel(u,.664,.421,1.313,2.593,0xffffff,'lyric',lyricType(id))
  for(const s of sides){
    d.rod([u+s*.683,.494,.405],[u+s*.683,3.383,.405],.023,honey,'inlay',6)
    for(const h of [.629,3.288])d.ball(u+s*.671,h,.424,.042,.044,.03,champagne,'brass',8)
  }
  d.block(u,3.332,.442,1.447,.111,.324,teal,'shell',.044)
  d.block(u,3.316,.525,1.241,.019,.093,champagne,'shade',.022)
}

// Shaped brass stays anchored to the existing stone piers. The windows
// behind retain their independent glass reflections and damage decals.
function bays(d) {
  for(let i=-4;i<=4;i++){
    const u=3*i
    d.block(u,.131,.279,.468,.827,.282,night,'marble',.042)
    d.block(u,.994,.267,.294,3.27,.266,teal,'brass',.071)
    for(const x of [-.093,0,.093])d.rod([x+u,.865,.37],[x+u,4.421,.37],.021,x===0?brass:honey,'brass',7)
    for(const h of [.263,.742,.957,3.668,3.851,4.362])
      d.block(u,h,.273,h<1?.508:.431,.067,.321,brass,'brass',.056)
    d.block(u,3.895,.384,.341,.662,.225,teal,'shell',.026)
    for(let k=-2;k<=2;k++){
      const h=Math.abs(k)*.08
      d.rod([u+.035*k,3.923+h,.509],[u+.113*k,4.521,.565],.026,champagne,'inlay',7,.038)
    }
    if(i%2===0)continue
    for(const s of sides){
      const a=u+s*1.503
      d.block(a,.129,.232,2.539,.361,.198,teal,'marble',.051)
      for(const y of [.209,.497])d.block(a,y,.288,2.529,.048,.204,brass,'brass',.018)
      for(let j=-3;j<=3;j++){
        const x=a+.321*j
        d.face([[x-.143,.355,.34],[x,.258,.34],[x+.143,.355,.34],[x,.435,.34]],j%2?brass:champagne,'inlay')
      }
      const edge=r=>Array.from({length:17},(_,i)=>{
        const v=i*Math.PI/16
        return [a+r*cos(v),3.067+sin(v)*r*.874,.345]
      })
      d.chain(edge(1.182),.079,brass,'brass',7)
      d.chain(edge(1.313),.022,honey,'inlay',6)
      for(const t of sides)d.rod([a+t*1.175,.531,.341],[a+t*1.175,3.087,.341],.029,brass,'brass',7)
    }
  }
  for(const s of sides){
    poster(d,s*10.481,s===1?3:5)
    if(s>0)poster(d,s*4.493,4)
    const u=8.994*s
    d.block(u,2.724,.419,.473,.918,.137,ink,'shell',.046)
    d.rod([u,3.142,.491],[u,3.142,.861],.048,brass,'brass')
    d.column(u,2.846,.783,.143,.675,opal,'shade',.213,8)
    for(let k=0;k<6;k++){
      const a=TAU*k/6
      d.rod([u+.156*sin(a),2.817,.783+.156*cos(a)],[u+.234*sin(a),3.5,.783+.234*cos(a)],.016,brass,'brass')
    }
    for(const h of [2.792,3.475,3.554])d.column(u,h,.783,h<3?.168:.257,.082,teal,'brass',h<3?.181:.223,8)
    d.panel(u,2.215,1.018,2.33,2.18,0x81310a,'bloom',uv)
  }
}

function canopy(d){
  // The deep soffit and hand-laid saucers give the light somewhere
  // to pool in the low camera as it turns back from the glasshouse.
  d.block(0,4.481,1.079,24.416,.572,2.131,teal,'shell',.663)
  d.block(0,4.382,1.103,24.184,.116,2.002,ink,'walnut',.587)
  for(const h of [4.499,4.653,5.044])
    d.block(0,h,1.121,24.481,.057,2.168,h===4.653?red:brass,h===4.653?'shade':'brass',.667)
  for(let j=-7;j<=7;j++){
    const x=j*1.489
    d.column(x,4.338,1.231,.609,.066,brass,'brass',.611,24)
    d.column(x,4.293,1.231,.546,.056,opalescent(j),'shade',.579,24)
    d.column(x,4.254,1.231,.309,.057,teal,'shell',.384,19)
    d.column(x,4.143,1.231,.138,.128,opal,'shade',.226,13)
    for(let k=0;k<8;k++){
      const a=k*TAU/8
      d.rod([x+.227*cos(a),4.251,1.231+.227*sin(a)],[x+.569*cos(a),4.291,1.231+.569*sin(a)],.021,brass,'metal')
    }
    for(const q of sides){
      const a=x+q*.681
      d.rod([a,4.378,.31],[a,4.378,2.048],.042,brass,'brass')
      d.chain([[x,4.768,2.179],[x+q*.324,4.979,2.184],[x+q*.746,4.764,2.179]],.022,honey,'inlay')
      d.ball(x+q*.415,4.846,2.183,.054,.057,.048,champagne,'shade',6)
    }
  }
  for(const id of [0,1,2]){
    const x=(id-1)*8.086
    d.block(x,5.084,.281,8.013,1.557,.464,ink,'shell',.128)
    d.panel(x,5.254,.532,id===1?7.82:7.129,1.203,0xffffff,'lyric',lyricType(id===1?0:id===0?6:7))
  }
  for(const s of sides)for(let j=0;j<=2;j+=2){
    const a=(4.021+j*4.029)*s
    const h=.053
    d.rod([a,5.068,.618],[a,6.714,.618],h,brass,'brass',8,.088)
  }
  for(const h of [5.113,6.612])d.block(0,h,.552,24.227,.098,.234,brass,'brass',.068)
}
function opalescent(k){return k%3?0xfeb06f:0xffd59c}

function blade(d){
  // A side-readable red theatre blade, including a porcelain chase around
  // both edges and the back of the projecting support irons.
  for(const y of [5.596,9.849,13.697]) {
    d.rod([0,y-1.196,.534],[0,y,1.979],.082,brass,'brass',8)
    d.block(0,y,.994,.322,.253,2.141,teal,'shell',.041)
    d.block(0,y-.51,.333,.534,1.447,.541,ink,'marble',.077)
  }
  d.block(0,5.018,2.581,.717,9.833,2.533,teal,'shell',.141)
  for(const h of [5.053,14.789])d.block(0,h,2.581,.815,.117,2.641,brass,'brass',.158)
  for(const s of sides){
    d.at(s*.378,0,2.581,s*HALF,()=>{
      d.panel(0,5.26,.027,2.219,9.335,0xffffff,'lyric',lyricType(1))
      for(const a of sides){
        d.rod([1.147*a,5.137,.049],[1.147*a,14.732,.049],.042,brass,'brass',7)
        d.rod([1.231*a,5.259,-.07],[1.231*a,14.622,-.07],.024,red,'shade',7)
        d.chain([[0,14.892,0],[.714*a,14.892,.02],[.007,15.631,.02]],.051,brass,'brass')
      }
      d.panel(0,5.331,.092,3.132,9.197,0x551017,'bloom',uv)
    })
    d.rod([.233*s,5.172,3.878],[.233*s,14.761,3.878],.046,copper,'brass')
  }
  for(let h=0;h<26;h++){
    const y=5.408+h*.357
    d.ball(0,y,3.863,.064,.071,.065,h%2?red:champagne,'shade',6)
  }
  d.column(0,14.966,2.581,.127,1.396,brass,'brass',.043,7)
  d.ball(0,15.757,2.581,.203,.267,.203,opal,'shade',8)
}
const copper=0x955539

function organ(d){
  for(const s of sides){
    const n=s*8.54
    for(let i=-6;i<=6;i++){
      const a=n+.423*i*s,h=4.1-.271*Math.abs(i)
      d.block(a,6.734,.654,.358,h+.361,.875,i%2?ink:teal,'shell',.084)
      d.column(a,6.811,1.179,.168,h,i%2?brass:verdigris,'brass',.174,9)
      d.column(a,6.926+h,1.179,.202,.098,brass,'brass',.191,9)
      d.block(a,7.153,1.369,.064,h-.426,.029,i%2?honey:pearl,'shade')
    }
    d.block(n,6.687,.721,5.971,.134,1.566,brass,'brass',.233)
  }
}

function dial(d){
  d.rod([0,11.379,.523],[0,11.379,1.236],5.229,teal,'shell',64,5.24,true)
  for(const r of [3.388,4.003,4.354,4.986,5.252])d.bezel(0,11.379,1.306,r,.054,r<4.98?brass:honey,r<4.98?'brass':'inlay',64)
  for(let j=0;j<72;j++){
    const a=TAU*j/72,t=(r,w=0,h=1.279)=>[r*cos(a+w),11.379+r*sin(a+w),h]
    const x=t(4.773),w=t(4.383,-.038),v=t(4.383,.038)
    const tone=j%3===0?champagne:j%2?honey:verdigris
    paint(d,[w,t(4.901,0,1.441),v],[tone,opalescent(j),brass],'inlay')
    d.rod(t(4.033),t(j%3===0?4.326:4.186),.026,tone,'shade')
    if(j%3===0)d.ball(x[0],x[1],1.473,.061,.061,.077,champagne,'shade',6)
    if(j%2===0){
      paint(d,[t(5.188,-.076),t(5.713,0,1.124),t(5.286,0,1.521)],[teal,rose,brass],'inlay')
      paint(d,[t(5.286,0,1.521),t(5.713,0,1.124),t(5.188,.076)],[sea,rose,brass],'inlay')
    }
    if(j<36&&j>8){
      const b=t(3.813,.013,1.358)
      d.rod(b,t(3.533,.013,1.368),.022,honey,'inlay')
    }
  }
  d.block(0,6.814,1.371,6.487,.971,.418,purple,'marble',.096)
  d.panel(0,6.899,1.603,6.216,.812,0xffecbb,'lyric',lyricType(2))
  for(const s of sides){
    const a=s*3.611
    for(const t of sides)d.rod([a,7.536,1.369],[a+t*1.943,6.823,-.019],.146,brass,'brass',8,.237)
    d.rod([a,7.592,1.432],[a,6.487,1.424],.138,teal,'brass',7,.207)
    d.column(a,6.38,1.416,.258,.147,brass,'brass',.227,8)
  }
  for(const h of [6.804,7.782])d.block(0,h,1.381,6.541,.062,.506,brass,'brass',.079)
}

export function buildLyric(ctx){
  ctx.lyricPlate=lyricPrint()
  const m={...pierSurfaces(ctx),lyric:glassPrint(ctx,ctx.lyricPlate)}
  const root=new THREE.Group()
  root.name='Wavelength • Lyric series'
  root.position.set(-96,0,-109);root.rotation.y=Math.PI
  ctx.scene.add(root)
  const draft=name=>new Draft(m,'Lyric • '+name)
  const d=draft('shop and sound box')
  canopy(d);organ(d)
  d.at(0,.972,1.046,0,()=>dial(d))
  d.at(-11.193,1.752,.281,0,()=>blade(d))
  d.at(.081,12.11,3.789,0,()=>nightingale(d))
  d.finish(root)
  const under=draft('retail fittings')
  bays(under)
  const shop=under.finish(root)
  const flights=sides.map(s=>{
    const f=draft(s===1?'upper flight':'far flight')
    wing(f,s===-1)
    const panel=f.finish(root)
    panel.position.set(s===1?-.187:.271,12.084,s===1?3.864:2.576)
    return panel
  })
  ctx.reflectionLimits.push({mesh:root,x:-96,z:-109,range:77})
  ctx.updates.push((dt,t)=>{
    const p=ctx.camera.position,rr=(p.x+96)**2+(p.z+109)**2
    root.visible=rr<142**2&&p.y<73&&(p.z<-102.4||Math.abs(p.x+96)>13.)
    if(!root.visible)return
    shop.visible=rr<43**2&&p.y<19
    const v=.5+.5*sin(1.92*t+.538*sin(.96*t))
    flights[0].rotation.z=.042-.112*v
    flights[1].rotation.z=-.071+.181*v
  })
  buildFleurs(ctx)
}
