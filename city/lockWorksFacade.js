import { HALF,TAU,sin,cos } from './draft.js'
import { ink,blue,steel,pine,brass,bronze,amber,bone,sides } from './lockWorksSkin.js'

// All trim is carried by the same axis and bedplate as the four movements.
// The lamps sit on the corner chamfers where their light grazes two faces.
function escapement(d){
  for(let j=0;j<4;j++)d.at(0,0,0,j*HALF,()=>{
    d.rim(0,0,2.422,1.907,.073,.157,bronze,'copper',48)
    d.rim(0,0,2.433,1.853,.028,.089,brass,'brass',48)
    for(let k=0;k<48;k++){
      const a=k*TAU/48
      const p=(r,z)=>[r*cos(a),r*sin(a),z]
      if(k%4===0)d.pin(...p(1.875,2.421),.039,amber,'opal',.028,7)
      else d.rod(p(1.847,2.417),p(1.904,2.417),.017,brass,'brass',5)
    }
    for(const s of sides){
      for(const v of sides){
        // Flanking castings overlap the corners of the clock surround only.
        d.mould(s*1.554,1.642*v,2.419,.242,.592,.196,blue,'enamel',.072)
        d.mould(s*1.557,1.697*v,2.44,.149,.351,.099,bronze,'copper',.064)
        d.pin(s*1.559,1.736*v,2.435,.059,brass,'brass')
        for(let k=0;k<4;k++){
          const x=1.2-.172*k
          d.mould(s*x,v*(1.691+.053*k),2.356,.125,.467-.11*k,.141,k%2?bronze:brass,'copper',.051)
        }
      }
      d.rod([s*1.781,-2.06,2.479],[s*1.781,1.908,2.479],.042,brass,'brass',7)
      for(const t of [-1.87,-1.59,-1.248,1.172,1.564,1.822]){
        d.mould(s*1.78,t,2.511,.31,.132,.182,pine,'enamel',.063)
        d.pin(s*1.778,t,2.511,.038,brass,'brass')
      }
    }
    // A raised brow shades the glass while leaving enough clearance for
    // the second hand. Tiny folded drainage seams pick up the roofline.
    d.mould(0,2.072,2.567,3.692,.179,.411,ink,'iron',.043)
    d.mould(0,2.092,2.588,3.676,.057,.262,brass,'brass',.027)
    for(let k=-6;k<=6;k++)d.mould(k*.265,1.993,2.503,.163,.163,.226,k%2?steel:bronze,k%2?'iron':'copper',.057)
  })
  for(let i=0;i<4;i++)d.at(0,0,0,(i+.5)*HALF,()=>{
    d.mould(0,-.046,3.033,.531,4.172,.347,steel,'iron',.103)
    for(const h of [-1.977,-1.76,-1.495,1.391,1.699,1.86]){
      d.mould(0,h,3.119,.69,.14,.386,bronze,'copper',.04)
      for(const s of sides)d.pin(s*.221,h,3.118,.039,brass,'brass')
    }
    d.column(0,-1.391,3.033,.148,2.707,amber,'opal',.149,10)
    for(const s of sides)d.column(s*.152,-1.44,3.082,.023,2.817,ink,'iron',.026,7)
    for(const h of [-1.37,-.66,-.54,.502,.633,1.247])
      d.column(0,h,3.033,.197,.056,brass,'brass',.199,10)
    d.mould(0,2.092,3.342,.83,.243,.704,pine,'verdigris',.091)
    d.mould(0,2.283,3.349,.677,.136,.701,brass,'brass',.049)
    d.column(0,2.337,3.08,.242,.233,bronze,'copper',.184,10)
    d.column(0,2.556,3.08,.144,.536,amber,'pane',.049,10)
    d.column(0,3.078,3.08,.056,.376,brass,'brass',.013,8)
  })
}

function ledges(d){
  for(let i=0;i<4;i++){
    const a=i*HALF,w=i%2?8.461:9.865,u=i%2?4.94:4.256
    d.at(u*sin(a),0,u*cos(a),a,()=>{
      for(let j=-2;j<=2;j++){
        const x=(w-1.196)*j/5,span=(w-1.96)/5
        d.mould(x,6.735,.298,span+.141,.129,.266,pine,'verdigris',.034)
        d.mould(x,6.79,.301,span+.083,.036,.14,brass,'brass',.017)
        for(const s of sides){
          const q=x+s*(span*.5+.039)
          d.mould(q,7.261,.142,.103,1.01,.139,steel,'iron',.036)
          for(const y of [6.859,7.699])d.mould(q,y,.174,.166,.089,.135,bronze,'copper',.028)
        }
        const inner=k=>[x-(span*.5+.021)*cos(k*Math.PI/12),7.765+.52*sin(k*Math.PI/12),.139]
        for(let k=0;k<12;k++)d.rod(inner(k),inner(k+1),.027,bronze,'copper',6)
        d.mould(x,8.277,.197,.173,.182,.164,brass,'brass',.063)
        d.pin(x,8.278,.188,.052,j%2?pine:bone,j%2?'verdigris':'ivory',.048)
      }
      for(const s of sides){
        const x=w*.464*s
        d.mould(x,8.264,.358,.627,.326,.253,pine,'enamel',.067)
        for(const u of [-.168,0,.168])d.pin(x+u,8.262,.344,.041,brass,'brass',.056)
        d.mould(x,6.867,.369,.218,1.984,.157,ink,'iron',.087)
        d.mould(x,6.893,.398,.088,1.784,.067,amber,'pane',.036)
        for(const h of [6.313,6.891,7.313])d.mould(x,h,.426,.264,.071,.244,bronze,'copper',.029)
      }
      d.bar(0,8.518,.219,w+.309,.064,.142,brass,'brass',.044)
      d.bar(0,8.611,.242,w+.318,.057,.138,ink,'iron',.027)
    })
  }
}

export function hydraulicFacade(d){
  d.at(216.77,11.188,-97.473,0,()=>escapement(d))
  d.at(216.77,0,-97.473,0,()=>ledges(d))
}
