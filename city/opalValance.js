import { cos, sin, tint, HALF } from './draft.js'
import { enamel, glassDrop, cabochon } from './opalGlass.js'
import { lamp } from './ornament.js'
import { WALK } from './navigation.js'

const sides=[-1,1]
const bronze=0x914c35,gold=0xd48b51,amber=0xffb471,pearl=0xffde9b,red=0xe63345
const ink=0x18223b,onyx=0x130f27,opal=0xb9fbef,teal=0x215b64

// The front edge of the sign is a shallow box of folded, ribbed copper.
// Every light sits in a bored socket. The row nearest the glass doors
// is mounted upside down, visible to someone looking up from the kerb.
function valance(d,x,y,z,length) {
  d.at(x,y,z,0,()=>{
    const half=length*.5
    d.block(0,-.133,-.132,length,.162,.236,onyx,'metal',.039)
    d.block(0,-.157,-.132,length-.109,.032,.246,bronze,'metal',.034)
    const count=Math.ceil(length/.235)
    const gap=(length-.17)/count
    for(let i=0;i<count;i++) {
      const u=(i-(count-1)*.5)*gap
      d.column(u,-.181,-.138,.041,.026,bronze,'metal',.067,6)
      d.ball(u,-.187,-.138,.041,.048,.041,tint(pearl,i%4?1.55:2.335),'lamp',5)
      const a=[u,-.111,.017],b=[u+gap*.425,-.05,.017],c=[u,.014,.017]
      const v=[u-gap*.425,-.05,.017],tip=[u,-.05,.054]
      enamel(d,[v,a,tip],[bronze,onyx,i%2?gold:opal])
      enamel(d,[a,b,tip],[onyx,bronze,gold])
      enamel(d,[v,tip,c],[ink,bronze,amber])
      enamel(d,[tip,b,c],[i%2?pearl:teal,onyx,i%2?bronze:teal])
    }
    for(const h of [.012,-.12])d.rod([-.99*half,h,.016],[.99*half,h,.016],.017,bronze,'metal',5)
    for(const s of sides){
      d.block(s*(half-.052),-.163,-.089,.129,.21,.264,ink,'metal',.02)
      d.rod([s*(half-.052),-.045,.043],[s*(half-.271),-.181,.046],.033,gold,'metal',5)
    }
  })
}

function marquee(d) {
  // Set just outside the existing perforated neon plate in footlights.
  d.at(-6.87,7.261,15.594,0,()=>{
    valance(d,0,-.115,.129,7.944)
    for(const s of sides){
      const x=s*3.879
      d.block(x,-.063,.016,.161,3.218,.266,ink,'metal',.042)
      d.block(x,.064,.136,.094,2.893,.076,bronze,'metal',.014)
      d.block(x,.211,.175,.022,2.511,.021,amber,'shade')
      for(const j of sides){
        const h=j>0?3.166:-.064
        d.block(x,h-.065,.061,.193,.129,.217,bronze,'metal',.023)
        d.rod([x,h,.138],[x-.236*s,h-.203*j,.106],.027,gold,'metal',5)
        d.rod([x,h-.412*j,.185],[x-.187*s,h-.188*j,.141],.019,pearl,'shade',4)
        cabochon(d,x,h,.169,.078,.108,gold,opal,teal,10)
        for(let n=0;n<3;n++){
          const l=1.617-1.017*n*.5,w=.102*n*s
          const v=h-j*(.607+.207*n)
          d.rod([x+w,v,.043],[x-s*.051,v-j*.292,.104],.031,bronze,'metal',5)
          d.rod([x+w,v,.043],[x-s*.212,h-j*.041,.012],.021,bronze,'metal',5)
          if(j>0){
            const y=h+.131+n*.092
            d.rod([x-s*.073,y,.042],[x-s*l,y,.042],.047,bronze,'metal',4,.018)
            if(n===2)d.rod([x-s*.073,y,.018],[x-s*.073,h,.018],.019,gold,'metal',4)
          }
        }
      }
      for(let i=-2;i<=2;i++){
        const y=1.57+i*.167
        d.block(x+.042*s,y-.066,.132,.093,.109,.079,ink,'metal',.015)
        glassDrop(d,x+.043*s,y,.179,.075,.109,i%2?red:gold)
      }
    }
    d.block(0,3.172,-.084,7.884,.073,.322,bronze,'metal',.04)
    d.block(0,3.238,-.063,7.43,.041,.317,ink,'metal',.039)
    for(const y of [3.188,3.254])d.panel(0,y,.113,7.291,.016,amber,'shade')
  })
}

// The canopy and guide details are mounted on the outer posts. The car,
// the folding leaves, the call buttons and the full path remain clear.
function porte(ctx,d){
  valance(d,0,4.654,18.517,5.212)
  for(const s of sides){
    d.at(2.27*s,0,17.496,0,()=>{
      for(let i=-1;i<=1;i++){
        const w=i*.071
        d.block(w,3.486,.043,.058,1.053,.121,ink,'metal',.015)
        d.rod([w,3.612,.109],[w,4.357,.109],.008,gold,'shade',4)
      }
      cabochon(d,0,4.011,.146,.165,.251,gold,opal,teal)
      lamp(ctx,...d.world(0,4.016,.226),0xffa659,1.074,.126)
      // Projecting cornice returns match the angled corner of the hood.
      for(let i=0;i<3;i++){
        const v=.417-i*.119,h=4.329-i*.073
        const p=k=>[s*(.081+v*k),h+.192*k,.063+.748*k]
        d.rod(p(0),p(1),.046,bronze,'metal',6,.073)
        d.rod(p(.72),[s*(.081+v*.72),4.531,.602],.024,amber,'shade',5)
      }
    })
    for(let j=0;j<3;j++) {
      // The pair of exterior ribs throw a broken reflection up the shaft.
      const y=5.14+3.663*j,x=2.341*s,h=3.343
      d.block(x,y,17.174,.107,h,.121,ink,'metal',.02)
      const p=(u,v,z)=>[x+s*u,y+v,z]
      const a=p(.022,.092,17.25),b=p(.043,2.53,17.273)
      const m=p(.203,2.024,17.391),q=p(.127,2.736,17.318)
      const top=p(.024,h-.076,17.26)
      enamel(d,[a,b,m],[0x321836,teal,opal])
      enamel(d,[b,q,m],[teal,pearl,bronze])
      enamel(d,[q,b,top],[gold,onyx,opal])
      d.chain([a,m,q,top],.023,gold,'metal',5)
      d.rod([x,7.118+3.663*j,17.208],[x-.274*s,7.118+3.663*j,17.241],.059,bronze,'metal',6)
      glassDrop(d,...p(.158,2.132,17.398),.147,.389,j===1?amber:opal,teal)
    }
    d.at(s*1.943,4.869,18.187,0,()=>{
      for(let k=0;k<8;k++){
        const a=HALF*k/7,h=.283+.161*cos(a)
        const x=s*(.688-.611*cos(a)),p=[x,h*sin(a),-.191*sin(a)]
        d.rod([x,-.117,0],p,.027,bronze,'metal',5,.017)
        d.rod(p,[x,h*sin(a),-.986],.018,bronze,'metal',4)
        d.ball(...p,.032,.04,.038,k%2?gold:pearl,'shade',5)
      }
    })
  }
}

// The sign fitter and the canopy use absolute heights. The hotel proper
// uses floor-relative dimensions.
export function opalValance(ctx,d) {
  d.at(0,-WALK,0,0,()=>{
    marquee(d)
    porte(ctx,d)
  })
}
