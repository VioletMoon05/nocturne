import {TAU,cos,sin} from './draft.js'
import {paint} from './lapidary.js'
import {crop} from './argentPrint.js'

const mulberry=0x69162d, scarlet=0xb82429, umber=0x693027, navy=0x102037
const salt=0xffe1b3, ginger=0xfc984e, amber=0xb46536, metal=0x713825
const tea=0x236662, gold=0xf8bc70, charcoal=0x100d1b
const sides=[-1,1]

// Small working spaces along the edges of the pier. The rear glazing and
// the sill are at separate depths, so the rails slide across the contents.
function standard(d,s,u) {
  const x=s*1.939
  d.block(x,.125,0,.322,3.985,.385,navy,'marble',.067)
  for(const t of sides)d.block(x+t*.104,1.04,.21,.038,2.799,.049,amber,'brass',.019)
  for(const [h,w] of [[.198,.391],[.788,.356],[3.017,.369],[3.773,.388],[3.932,.446]]){
    d.block(x,h,.021,w,.061,w+.129,gold,'brass',.051)
    d.block(x,h+.064,.016,w-.04,.04,w+.067,metal,'brass',.062)
  }
  d.column(x,1.674,.247,.089,.95,u===0?ginger:salt,'shade',.079,8)
  for(const y of [1.533,2.599]){
    d.column(x,y,.242,.101,.165,metal,'brass',.12,8)
    d.column(x,y+.066,.242,.136,.029,gold,'inlay',.138,8)
  }
  d.rod([x,1.703,.341],[x,2.644,.337],.014,metal,'brass',5)
  d.rod([x,2.677,.241],[x-s*.455,2.996,.213],.023,amber,'brass',6)
}

function wrapper(d,x,y,z,id,w,h){
  d.panel(x,y,z,w,h,0xffebce,'empress',crop(id%2?899:5,id<2?5:899,120,120))
}

function jars(d,x,h,c,n,l) {
  // Stepped shoulders, domed brass stoppers and an ivory band.
  const a=.074+n*.011
  d.column(x,h,.19,a*.881,.036,metal,'brass',a,8)
  d.column(x,h+.031,.19,a,.185-.02*n,c,'shell',a,10)
  d.column(x,h+.065,.19,a*1.036,.093,metal,'brass',a*1.036,10)
  wrapper(d,x,h+.065,.192+a*1.036,l,.085,.096)
  d.column(x,h+.215-.02*n,.19,a,.048,c,'shell',a*.69,8)
  d.column(x,h+.268-.02*n,.19,a*.89,.023,gold,'brass',a*.759,8)
  d.ball(x,h+.302-.02*n,.19,.034,.025,.034,amber,'brass',6)
}

function kiosk(d,x,h,s){
  d.at(x,h,0,0,()=>{
    // A scalloped gramophone with a bent tone arm over the platter.
    d.block(0,0,.24,.473,.132,.369,umber,'walnut',.034)
    d.column(0,.128,.256,.144,.029,charcoal,'shell',.149,16)
    d.column(0,.156,.256,.053,.009,ginger,'canvas',.052,10)
    d.chain([[.174*s,.119,.132],[.174*s,.255,.115],[.081*s,.243,.322]],.023,gold,'brass',5)
    const end=[.164*s,.222,.081]
    d.rod(end,[.164*s,.442,.098],.042,metal,'brass',6,.067)
    const p=(i,u)=>{
      const a=TAU*i/16,r=(i%2?.919:1)*(.053+u*u*.247)
      return [.164*s-u*s*.356+cos(a)*r,.445+u*.231+sin(a)*r*.771,.098+.291*u-sin(a)*r*.472+cos(a)*r*.352*s]
    }
    for(let i=0;i<16;i++){
      for(const [a,b]of [[0,.53],[.53,1]])paint(d,[p(i,a),p(i,b),p(i+1,b),p(i+1,a)],
        i%2?[metal,gold,salt,amber]:[charcoal,metal,ginger,metal],'brass')
      d.rod(p(i,1),p(i+1,1),.012,gold,'inlay',5)
    }
  })
}

function pinwheel(d,x,y,s){
  const p=(i,r,z)=>[x+r*sin(i),y+r*cos(i),z]
  d.rod([x-s*.077,y-.708,.23],[x,y,.31],.013,salt,'walnut',5)
  for(let j=0;j<7;j++) {
    const a=TAU*j/7
    const color=j%3===0?tea:j%3===1?salt:scarlet
    paint(d,[p(a,.02,.34),p(a-.147,.293,.29),p(a+.32,.307,.328),p(a+.539,.139,.401)],[navy,color,salt,color],'canvas')
    d.rod(p(a+.539,.139,.401),p(a,.017,.34),.022,color,'canvas',5,.009)
  }
  d.ball(x,y,.368,.044,.044,.034,gold,'brass',7)
}

export function windowShop(d,j,s) {
  const a=j+(s===1?1:0),cool=a%2
  // Reveals behind the glass and a segmented sunburst in the transom.
  d.panel(0,1.017,-.098,3.871,2.987,0xe3b980,'ascent',crop((a%4)*512,1088,512,960))
  for(let k=-3;k<=3;k++){
    const x=k*.509
    if(k%2)d.block(x,1.019,.01,.051,2.958,.091,metal,'brass',.016)
    d.block(x,2.83,.151,.048,1.147,.141,metal,'brass')
  }
  for(const k of sides)standard(d,k,cool)
  d.block(0,2.851,.12,3.742,.155,.344,metal,'brass',.031)
  d.block(0,2.893,.304,3.803,.031,.063,gold,'inlay')
  d.block(0,2.942,.341,3.707,.019,.035,amber,'brass')
  for(let k=-5;k<5;k++){
    const q=(b,r)=>[r*1.739*sin(b*Math.PI/10),2.989+r*.935*cos(b*Math.PI/10),.232+.058*r]
    paint(d,[q(k,.19),q(k,1),q(k+1,1),q(k+1,.19)],
      [cool?tea:scarlet,k%2?gold:salt,cool?tea:scarlet,umber],'canvas')
    d.rod(q(k,.16),q(k,1),.026,amber,'brass',5,.011)
  }
  d.block(0,1.017,.073,3.643,.054,.682,metal,'walnut',.032)
  d.block(0,1.049,.416,3.604,.024,.044,gold,'brass',.007)
  // Rebated stone and bronze drawer faces beneath the sales window.
  for(let k=-2;k<=2;k++){
    const x=k*.746
    d.block(x,.203,.272,.714,.604,.041,metal,'brass',.02)
    d.block(x,.226,.299,.662,.551,.03,navy,'shell',.013)
    for(let j=-2;j<=2;j++) {
      const h=.155-Math.abs(j)*.027
      d.block(x+j*.114,.514-h,.318,.081,h*2,.029,j===0?tea:umber,'walnut',.014)
    }
    d.rod([x,.511,.321],[x,.511,.365],.071,amber,'brass',8,.046,true)
    d.rod([x,.511,.358],[x,.511,.39],.045,gold,'inlay',8,.027,true)
  }
  d.block(0,.138,.253,3.793,.036,.172,amber,'brass',.031)
  for(const x of [-1.251,1.251]){
    d.block(x,1.478,.176,.836,.037,.279,umber,'walnut')
    d.block(x,1.489,.318,.854,.018,.019,gold,'brass')
    for(let k=-1;k<=1;k++) {
      const u=x+k*.237
      jars(d,u,1.516,[scarlet,tea,amber,navy][(k+1+a)%4],(k+1)%3,(k+a+3)%4)
      d.block(u,1.072,.146,.178,.264+(k+1)*.043,.218,k%2===0?tea:mulberry,'shell',.036)
      wrapper(d,u,1.128,.258,(k+3+j+(x<0?1:0))%4,.128,.164)
      d.block(u,1.316+(k+1)*.043,.146,.184,.023,.226,amber,'brass',.027)
      d.block(u,1.085,.146,.184,.013,.224,amber,'brass',.022)
    }
    const b=x*.917
    d.rod([b,2.839,.034],[b,2.477,.034],.017,amber,'brass',5)
    d.column(b,2.335,.034,.165,.131,amber,'brass',.049,10)
    d.ball(b,2.332,.034,.119,.083,.119,cool?salt:ginger,'shade',8)
  }
  if(cool)kiosk(d,0,1.076,s)
  else {
    pinwheel(d,-.241,1.709,-1)
    pinwheel(d,.272,1.568,1)
    d.block(0,1.073,.213,.778,.221,.306,tea,'shell',.025)
    d.block(0,1.254,.213,.792,.021,.328,gold,'brass')
  }
}

// Two raised cloisonné seals frame the pressed letters. The fins also
// run over the top, where the rider sees the reverse side of the hood.
export function frontispiece(d) {
  for(const s of sides){
    const cx=s*8.369,y=5.771
    const p=(a,r,z)=>[cx+cos(a)*r,y+sin(a)*r,z]
    for(let j=0;j<16;j++) {
      const a=TAU*j/16,r=j%2?.613:.844
      const tip=p(a,r,.601),peak=p(a,.46,.744)
      for(const t of sides)paint(d,[tip,p(a+t*.187,.308,.573),peak],
        [j%2?gold:ginger,t<0?metal:amber,t<0?amber:salt],'brass')
    }
    d.rod([cx,y,.518],[cx,y,.702],.361,umber,'brass',24,.312,true)
    d.bezel(cx,y,.724,.318,.028,gold,'inlay',24)
    d.ball(cx,y,.728,.263,.263,.144,tea,'inlay',12)
    for(const t of sides){
      for(let j=0;j<3;j++){
        const x=cx+s*(.72+j*.103)
        d.rod([x,y+.961*t,.541],[x,y+(.061+.101*j)*t,.542],.027,gold,'brass',6,.018)
        d.rod([x,y+(.961-j*.071)*t,.541],[cx,y+(.961-j*.071)*t,.541],.027,gold,'brass',6,.018)
      }
    }
  }
  for(const t of sides)d.block(0,7.513,-.094+t*.572,19.589,.081,.102,metal,'brass',.017)
  for(let i=-19;i<=19;i++){
    const x=i*.495
    d.block(x,7.509,-.129,.398,.029,1.381,i%2?navy:umber,'shell',.043)
    d.block(x+.226,7.487,-.081,.042,.061,1.291,amber,'brass')
  }
  // Rail shoes, two-stage turned newels, and a hand-worn cap.
  for(const s of sides){
    const knot=j=>[s*(1.244-.231*j/6),-.091-2.548*j/6]
    for(let i=0;i<=6;i++){
      const [x,z]=knot(i)
      d.column(x,.123,z,.083,.059,metal,'brass',.091,8)
      d.column(x,.181,z,.059,.129,amber,'brass',.044,8)
      for(const h of [.229,.736,.864])d.column(x,h,z,.046,.028,gold,'inlay',.052,8)
      if(i===0||i===6) {
        d.column(x,.768,z,.069,.201,umber,'walnut',.073,8)
        d.column(x,.957,z,.092,.062,amber,'brass',.085,8)
        d.ball(x,1.069,z,.068,.079,.068,gold,'inlay',8)
        continue
      }
      for(const t of sides)d.chain([[x,.81,z],[x+.018*s,.59,z+.178*t],[x,.351,z]],.012,amber,'brass',4)
    }
    d.rod([1.249*s,1,-.116],[1.014*s,1,-2.63],.043,umber,'walnut',10)
  }
}
