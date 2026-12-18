import { TAU, HALF, cos, sin, tint, rectangle } from './draft.js'
import { patch, spot, wash } from './pigment.js'
import { lamp } from './ornament.js'

const blue=0x101731, shadow=0x030913, iron=0x060913, copper=0x51252e

function lozenge(ctx,d) {
  d.at(5.243,3.952,-15.716,0,()=>{
    const pt=(i,r,y)=>[r*1.1*cos(i*TAU/6),1.16*y,r*1.1*sin(i*TAU/6)]
    d.block(0,-.197,-.231,.079,.393,.251,0x291721,'paint')
    d.column(0,-.401,0,.013,.441,0xffaf4b,'paint',.075,6)
    d.column(0,.036,0,.076,.259,0xffbe5d,'paint',.015,6)
    d.column(0,.03,0,.086,.063,shadow,'paint',.073,6)
    d.column(0,.281,0,.014,.051,shadow,'paint',.004,6)
    d.column(0,-.432,0,.01,.043,shadow,'paint',.018,6)
    for(let i=0;i<6;i++){
      d.rod(pt(i,.012,-.345),pt(i,.078,.035),.0069,shadow,'paint',5)
      d.rod(pt(i,.075,.069),pt(i,.014,.253),.0055,shadow,'paint',5)
      for(const s of [-1,1])d.rod(pt(i,.074,.066),pt(i+s,.037,.187),.0036,iron,'paint',5)
    }
    lamp(ctx,...d.world(0,0,0),0xffa047,.622,.173,1.071,.429)
  })
}

function glass(d) {
  // Parallel mullions against the red light from the room. The planes are
  // slightly oblique to the end wall, inside a deep splayed reveal.
  d.at(4.105,.324,-16.233,.185,()=>{
    const r=.664,y=2.792
    d.block(0,-.012,.009,1.892,5.43,.137,0x070813,'paint')
    const arc=(R,b,w,z,c,n=32)=>{
      const p=(i,q)=>[q*cos(Math.PI*i/n),b+q*sin(Math.PI*i/n),z]
      for(let i=0;i<n;i++){
        const tone=tint(c,.522+.452*cos(i*.151-.418)+.067*cos(i*1.42))
        d.face([p(i,R),p(i+1,R),p(i+1,R-w),p(i,R-w)],tone,'paint')
      }
      // The moulding continues into the arch. Leave the spring and sill
      // ends open so stacked reveals have no overlapping horizontal caps.
      const strip=rectangle(w,.024)
      for(const sign of [-1,1])d.solid(sign*(R-w*.5),0,z-.012,strip,b,c,'paint',1,false)
    }
    for(let i=-3;i<=3;i++){
      const x=i*.181,light=1-.027*i*i,glint=.3+.18*Math.cos(1.487*i)
      for(const [a,b] of [[.106,.381],[.425,1.163],[1.222,2.119],[2.168,2.635],[2.699,2.792],
        [3.959,4.144],[4.19,4.671],[4.723,5.304]]){
        const upper=a>3.9
        const red=tint(upper?0x9f2755:0x9e2146,light*(upper?.814:.84-.141*b))
        const wine=tint(upper?0x300e23:0x661839,light*(upper?.8:1.13-.21*b))
        patch(d,[[x-.064,a,.081],[x+.064,a,.081],[x+.064,b,.081],[x-.064,b,.081]],
          [wine,red,red,wine])
        // Fragments of the room can be glimpsed through individual panes.
        const f=Math.min(.14,.09*(b-a))
        patch(d,[[x-.064,a+f,.082],[x+.064,a+2*f,.082],[x+.064,a+3*f,.082],[x-.064,a+2*f,.082]],
          [tint(red,glint*.72),tint(red,glint),0x080408,0x020006],'gleam')
      }
      d.block(x+.091,.074,.128,.041,2.733,.072,iron,'paint')
      d.block(x+.091,3.809,.128,.053,1.515,.097,shadow,'paint')
      d.panel(x+.081,.293,.166,.004,2.14,0x261222,'paint')
    }
    for(let j=0;j<32;j++){
      const p=(i,R)=>[R*cos(i*Math.PI/32),y+R*sin(i*Math.PI/32),.084]
      const tone=.34+.43*Math.abs(cos((j-12)*.28))
      patch(d,[[0,y,.084],p(j,r),p(j+1,r)],[0x360817,tint(0x98143c,tone),tint(0x99173f,tone)])
    }
    for(let j=0;j<=12;j++){
      const a=Math.PI*j/12
      d.rod([0,y,.121],[r*cos(a),y+r*sin(a),.121],.021,iron,'paint',5)
    }
    arc(.468,y,.021,.149,iron)
    arc(.652,y,.034,.142,0x040713)
    arc(.79,y,.142,.183,0x54241c)
    arc(.736,y,.091,.186,0x371920)
    arc(.733,y,.016,.196,0x040a13)
    arc(.787,y,.016,.19,0x28161c)
    arc(.823,y,.05,.189,0x100b11)
    arc(.89,y,.07,.211,0x20121a)
    for(const [q,c] of [[.686,0x3e1f24],[.791,0x160c17],[.859,0x0e0f16]]){
      const ring=[]
      for(let i=0;i<=32;i++)ring.push([q*cos(i*Math.PI/32),y+q*sin(i*Math.PI/32),.201])
      d.chain(ring,.013,c,'paint',5)
    }
    for(const [h,k] of [[.094,.074],[.375,.064],[1.164,.059],[2.115,.061],[2.614,.085],[2.766,.071],[3.793,.139],[4.141,.058],[4.669,.068]]){
      d.block(0,h,.162,1.328,k,.049,0x050814,'paint')
    }
    d.block(.002,.267,.141,.027,2.536,.122,0x351223,'paint')
    d.block(0,0,.145,1.817,.096,.119,0x110c13,'paint')
    d.panel(.709,.112,.211,.018,2.783,0x422123,'paint')
    // Low portrait-angle light falls across a return between the two arches.
    for(const p of [-1,1]){
      d.block(p*.89,.039,.127,.09,5.37,.157,0x100b12,'paint')
      d.block(p*.832,.057,.222,.023,2.734,.06,0x1c0e16,'paint')
      d.block(p*.819,3.535,.194,.044,1.877,.049,0x201116,'paint')
      d.block(p*.75,3.813,.181,.066,1.562,.065,0x4b1d20,'paint')
    }
    d.block(0,3.587,.129,1.723,.028,.079,0x271521,'paint')
    d.block(0,3.731,.117,1.792,.051,.128,iron,'paint')
  })
}

function returnWall(ctx,d) {
  // The return is the west façade of this small pavilion, visible from the
  // music stand and from the avenue leading to the airship.
  d.at(3.247,0,-14.68,-HALF,()=>{
    d.block(0,.006,0,3.756,5.064,.149,0x0a1023,'paint')
    for(const s of [-1,1]){
      d.block(s*1.761,.018,.039,.201,4.991,.233,[.962,.943,1.241],'slate')
      d.block(s*1.737,.116,.161,.034,4.613,.056,0x1e2541,'paint')
    }
    for(let i=-1;i<=1;i++){
      d.at(i*1.094,0,.076,0,()=>{
        wash(d,0,.93,.002,.846,2.47,0x281425,0x5e2335)
        d.panel(0,2.084,.003,.702,1.164,0x411929,'paint')
        for(const x of [-.424,-.26,.26,.424])d.block(x,.911,.036,.036,2.553,.047,iron,'paint')
        for(const y of [.967,1.411,2.044,3.073,3.39])d.block(0,y,.043,.877,.054,.051,iron,'paint')
        for(const s of [-1,1]){
          d.rod([s*.424,2.867,.044],[s*.034,3.391,.044],.021,iron,'paint',4)
          d.rod([s*.377,1.599,.045],[s*.035,1.02,.045],.022,iron,'paint',4)
        }
        d.block(.488,.479,.035,.074,4.182,.085,[1.237,1.1,1.36],'slate')
        d.block(.519,.392,.082,.026,4.379,.039,0x263151,'paint')
        d.block(0,.371,.032,.796,.382,.041,0x1b2439,'paint')
        d.panel(0,.406,.058,.714,.306,0x0c1221,'paint')
        d.block(0,3.596,.011,.872,.877,.051,0x111a2e,'paint')
        for(let j=-3;j<=3;j++)d.block(j*.106,3.681,.038,.046,.631,.052,0x060c19,'paint')
      })
    }
    for(const [y,h,z,c] of [[.001,.156,.226,iron],[.152,.067,.213,blue],[.762,.091,.201,iron],
      [.853,.091,.238,blue],[3.433,.091,.225,blue],[3.524,.051,.168,iron],[4.571,.087,.146,0x213051],
      [4.693,.064,.151,0x5b2b29],[4.756,.193,.196,iron],[4.969,.081,.217,blue]]) {
      d.block(0,y,.059,3.722,h,z,c,'paint')
    }
  })
  d.at(3.341,0,-14.641,HALF,()=>{
    d.block(0,.011,-.023,3.618,.137,.094,0x0a0d1a,'paint')
    d.block(0,.221,-.028,3.618,.043,.091,[1.126,1.176,1.892],'slate')
    for(let i=-2;i<=2;i++){
      const x=i*.654
      d.block(x,.309,.014,.574,.847,.073,[.687,.698,1.159],'slate',.008)
      d.panel(x,.367,.052,.484,.739,0x090c16,'paint')
      d.panel(x,.406,.053,.417,.663,0x0d1527,'paint')
      d.block(x-.289,.096,.044,.034,4.638,.061,0x11192d,'paint')
      d.panel(x,1.226,.044,.519,3.439,0x080c18,'paint')
      for(let j=-2;j<=2;j++){
        const y=1.398+.112*Math.abs(j),v=x+j*.074
        d.block(v,y,.049,.027,4.616-y,.034,j===0?0x21355a:0x151f34,'paint')
        d.block(v,y-.019,.049,.043,.023,.041,0x5c3535,'paint')
      }
    }
    for(const [h,k,c] of [[.134,.044,0x151f36],[1.135,.033,0x51252e],[1.171,.033,0x060916],[1.208,.014,0x30395b]]){
      d.block(0,h,.052,3.436,k,.089,c,'paint')
    }
  })
  ctx.nav.wall(3.234,96,-14.68,.397,5.07,3.756)
}

function portico(ctx,d) {
  returnWall(ctx,d)
  glass(d)
  lozenge(ctx,d)
  d.block(4.341,.005,-16.452,2.322,5.722,.289,iron,'paint')
  ctx.nav.wall(4.344,96,-16.384,2.369,5.763,.423)
  d.block(5.263,0,-16.239,.298,5.799,.217,0x060b15,'paint')
  d.block(5.184,.083,-16.142,.027,5.582,.059,0x40232a,'paint')
  // The alternating return and lip should be readable even across the
  // terrace. The sky-facing bevels catch the last cold light from the east.
  for(let i=0;i<3;i++){
    const x=5.196+.17*i,z=-16.074-.126*i
    d.at(x,0,z,0,()=>{
      d.block(0,.008,-.104,.201,5.768,.217,iron,'paint')
      d.block(.003,.063,.002,.155,1.465,.081,[.714,.958,1.48],'slate',.006)
      d.panel(.012,.223,.044,.103,1.091,0x050910,'paint')
      d.panel(.003,.262,.045,.078,1.015,[.341,.419,.775],'slate')
      d.block(.082,.171,.016,.018,1.194,.047,[1.021,1.46,1.931],'slate')
      const cross=[[.008,-.081,-.042,.011],[.058,-.051,-.025,.034],[.891,-.026,.029,.038],
        [.423,.029,.052,.053],[1.423,.052,.076,.082],[.061,.076,.096,.037]]
      for(const [value,x0,x1,z1] of cross) {
        const y0=1.69+.28*Math.abs(x0-.02),y1=3.823+.221*i
        const tone=p=>[value*.69*p,value*p,1.83*value*p]
        patch(d,[[x0,y0,z1-.028],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1-.028]],
          [tone(1.29),tone(1.812),tone(.452),tone(.31)],'slate')
        if(value>.6){
          d.block(x1,y0,z1,.004,y1-y0,.012,0x2d4472,'paint')
          d.block(x1-.005,y0-.052,z1-.014,.024,.052,.026,[1.043,1.227,1.859],'slate')
        }
      }
      d.block(-.059,1.703,.027,.063,3.193,.078,0x050914,'paint')
      d.block(.001,1.701,-.053,.163,3.754,.092,0x050a15,'paint')
      // Sills laid from inset to projecting fascia.
      for(const [h,k,w,l] of [[.074,.055,.207,.78],[.129,.025,.19,.86],[.198,.027,.192,.47],
        [1.336,.037,.189,.46],[1.373,.05,.198,.802],[1.448,.021,.209,.66],
        [1.52,.028,.216,1.058],[1.633,.078,.227,.36],[1.728,.054,.235,.813],[1.796,.04,.238,1.079]]){
        d.block(.001,h,.008,w,k,.227,[.41*l,l,l*1.637],'slate',.006)
        d.panel(.001,h+k-.009,.122,w-.017,.009,[.864*l,1.39*l,2.724*l],'slate')
      }
      d.block(.001,1.338,-.007,.194,.475,.175,0x050914,'paint')
      d.block(.034,3.716,-.029,.143,1.976,.134,0x040a12,'paint')
    })
    ctx.nav.wall(x,96,z,.207,5.32,.214)
  }
  // A separate row of iron panels wraps back to the window. The fluted
  // stone nose and stepped belt catch the light below the level of the lamp.
  for(let i=0;i<3;i++) {
    const z=-16.012-.126*i,x=5.197+.169*i
    for(let j=0;j<3;j++){
      const v=x+.026*j-.026
      d.panel(v,.256,z+.052,.014,1.034,j===0?0x0c1525:0x131931,'paint')
      d.panel(v+.006,.308,z+.053,.006,.94,0x23304f,'paint')
    }
    for(const y of [.124,.221,1.419,1.681,1.739,1.826]){
      d.panel(x,y,z+.091,.213,.012,0x233754,'paint')
      d.panel(x,y-.019,z+.092,.213,.011,0x080b1a,'paint')
    }
    // Cool grazing light on the eastern arris fades into the canopy.
    const side=x+.053, rz=z+.041
    patch(d,[[side,1.848,rz],[side+.021,1.848,rz],[side+.038,3.663,rz],[side,3.963,rz]],
      [0x19254c,0x364971,0x0c1223,0x070912])
  }
  // A short tiered bracket holds the faceted lamp. Its shadow continues
  // towards the ceiling. Keep the dark return in a single silhouette.
  d.block(5.24,3.789,-16.022,.203,1.987,.193,shadow,'paint')
  for(const [u,h,s,k]of [[5.28,3.781,.289,.142],[5.351,3.928,.404,.177],[5.413,4.106,.517,1.729]]){
    d.block(u,h,-16.135,s+.019,k,.334,0x040a11,'paint',.029)
  }
  d.block(5.144,1.287,-15.989,.032,3.841,.031,0x201116,'paint')
  d.block(5.064,.112,-16.036,.06,5.64,.108,0x0a0e18,'paint')
  patch(d,[[4.95,.276,-16.009],[5.087,.276,-16.009],[5.087,3.707,-16.009],[4.95,3.707,-16.009]],
    [0x391a16,0x261015,0x190c15,0x351e16])
  d.block(4.975,.172,-15.988,.014,3.306,.024,0x351c19,'paint')
  // A velour canopy, offset from the tower centreline.
  d.column(4.57,5.314,-15.704,1.966,.591,0x29111a,'paint',1.909,58)
  for(const [r,c] of [[1.916,0x0c0b16],[1.844,0x210f19],[1.781,0x0e0d17],[1.697,0x130e19]])d.ring(4.57,5.308,-15.704,r,.017,c,'paint',58)
  ctx.nav.wall(4.57,101.283,-15.704,3.935,.614,3.935,true)
}

function coping(ctx,d) {
  // Splay the coping from the original hinge, leaving a full stride
  // between the portico and the corner newel at the jump.
  const run=6.042,slope=.385,f=Math.hypot(1,slope),angle=HALF-Math.atan(slope)
  const x=4.921,z=-10.432,len=run*f
  d.at(x,0,z,angle,()=>{
    d.block(len/2,.012,0,len,.163,.233,iron,'paint')
    d.block(len/2,.178,0,len,.044,.206,0x27304c,'paint')
    for(let j=0;j<17;j++){
      const u=len*(j+.5)/17
      for(const [h,k,r,t] of [[.218,.117,.068,.047],[.335,.141,.047,.029],[.476,.144,.029,.067],[.62,.126,.067,.034],[.746,.117,.034,.057],[.853,.096,.061,.082]]){
        d.column(u,h,0,r,k,0x040913,'paint',t,10)
      }
      d.column(u,.656,0,.067,.027,0x10132a,'paint',.054,10)
    }
    d.block(len/2,.921,0,len,.066,.211,iron,'paint')
    d.block(len/2,.987,0,len,.061,.293,0x0b1021,'paint')
    d.block(len/2,1.048,-.011,len,.043,.346,0x15192f,'paint')
    d.block(len/2,1.087,-.014,len-.013,.031,.343,[1.173,1.464,2.27],'slate')
    d.block(len/2,1.115,.159,len,.011,.012,0x11162d,'paint')
    d.block(len/2,1.108,-.183,len,.011,.019,iron,'paint')
    // The parapet consists of long individual pieces of polished stone.
    for(let j=0;j<4;j++){
      const origin=1.513+j*1.094
      d.block(origin,1.117,0,.019,.003,.342,0x0b1327,'paint')
      d.block(origin+.016,1.117,-.024,.006,.004,.264,0x283458,'paint')
      for(let k=0;k<3;k++){
        const u=origin+.053+.267*k,z=.127
        d.face([[u,1.1189,z],[u+.143,1.1189,z],[u+.197,1.119,z+.013],[u-.005,1.119,z+.009]],0x1d3255,'shadow')
      }
    }
    for(const [w,h,c] of [[.116,.006,0x040914],[.077,.014,0x13182e],[.034,.024,0x090d19]]) {
      d.block(1.324,1.117,0,w,h,.362,c,'paint',.004)
    }
    for(const [u,w] of [[.828,.364],[len-.129,.249]]) {
      d.block(u,.05,0,w,.961,.338,0x080d18,'paint',.021)
      d.block(u,1.016,0,w+.057,.062,.353,iron,'paint',.017)
      d.block(u,1.078,0,w+.028,.059,.378,[.745,.717,1.287],'slate',.014)
      d.block(u,1.137,0,w+.014,.007,.373,iron,'paint',.012)
      d.block(u,1.144,0,w,.012,.303,[1.159,1.094,1.546],'slate',.012)
      d.block(u,1.157,0,w-.062,.004,.238,iron,'paint')
      d.block(u,1.162,0,w-.085,.004,.214,[1.084,1.092,1.954],'slate')
      d.block(u,1.167,0,w-.116,.004,.167,[.615,.715,1.453],'slate')
    }
  })
  for(let i=0;i<20;i++){
    const k=run*(i+.5)/20
    ctx.nav.wall(x+slope*k,96,z-k,.279,1.157,run/20+.016)
  }
  const span=x+slope*run-6.921
  d.at(6.071+span,0,-16.466,0,()=>{
    d.block(.064-span/2,0,0,1.526+span,.159,.196,iron,'paint')
    d.block(.079-span/2,.936,0,1.689+span,.104,.218,iron,'paint')
    d.block(.083-span/2,1.034,0,1.579+span,.057,.233,0x0a1121,'paint')
    d.block(.081-span/2,1.089,0,1.698+span,.028,.278,[.897,1.213,2.24],'slate')
    d.block(.067-span/2,1.117,.127,1.521+span,.006,.012,0x0b1023,'paint')
    d.block(.789,.028,0,.224,1.062,.271,0x040918,'paint',.028)
    d.block(.789,.089,0,.263,.175,.298,0x0a0e21,'paint',.028)
    d.block(.796,.853,0,.252,.089,.288,0x10172d,'paint',.016)
    d.block(.807,1.066,0,.307,.065,.313,[.824,1.025,1.454],'slate',.006)
    d.block(.82,1.131,0,.321,.007,.304,0x0d1221,'paint',.017)
    for(let i=0;i<6;i++){
      const u=.497-(5-i)*(.809+span)/5
      d.column(u,.148,0,.063,.279,iron,'paint',.041,10)
      d.column(u,.426,0,.041,.169,iron,'paint',.071,10)
      d.column(u,.595,0,.069,.242,iron,'paint',.039,10)
      d.column(u,.837,0,.039,.117,iron,'paint',.065,10)
    }
  })
  ctx.nav.wall(6.135+span/2,96,-16.466,1.776+span,1.143,.223)
}

function landings(d) {
  // The risers run obliquely across the landing, parallel to the balustrade.
  // The inner corner of the last step meets the sill. Each stone has a
  // separate top, shadowed edge and narrow polished lip.
  const plan=(b,i,offset=0)=>[4.349+.481*b-.221*i+offset,-13.45-b]
  const top=(b,i,y,offset=0)=>{
    const [x,z]=plan(b,i,offset)
    return [x,y,z]
  }
  const n=3,rise=.108
  for(let i=0;i<n;i++){
    const y=(i+1)*rise
    const a=top(0,i,y),b=top(2.653,i,y),p=top(0,i+1,y),q=top(2.653,i+1,y)
    d.face([a,b,[b[0],i*rise,b[2]],[a[0],i*rise,a[2]]],0x040712,'paint')
    d.face([a,p,[p[0],i*rise,p[2]],[a[0],i*rise,a[2]]],0x0c101f,'paint')
    for(const [j,k,shadow] of [[0,.377,.62],[.377,1.712,1],[1.712,2.4,.87],[2.4,2.653,.42]]){
      const shade=s=>[s*.99*shadow,s*1.19*shadow,s*1.87*shadow]
      patch(d,[top(j,i,y),top(k,i,y),top(k,i+1,y),top(j,i+1,y)],
        [shade(1.69),shade(1.96-i*.17),shade(.89),shade(.88)],'slate')
      patch(d,[top(j,i,y+.002,-.003),top(k,i,y+.002,-.003),top(k,i,y+.001,-.018),top(j,i,y+.001,-.018)],
        [0x2c4264,0x384968,0x15223b,0x2a3654])
      d.face([top(j,i,y-.034,.001),top(k,i,y-.034,.001),top(k,i,y-.039,.001),top(j,i,y-.039,.001)],0x161529,'paint')
    }
    // Narrow shadows from the lamp bracket and the return pier.
    for(const b of [.16,.224,1.997]){
      const h=b+.118
      d.face([top(b,i,y+.003),top(b+.043,i,y+.003),top(h+.045,i+1,y+.003),top(h,i+1,y+.003)],0x0a101d,'shadow')
    }
  }
  // The wall of the little vestibule hides the north and west edges.
  const h=n*rise
  d.solid(0,.011,0,[[3.247,-16.219],[4.999,-16.219],plan(2.653,3),plan(0,3),[3.247,-13.45]],h-.011,0x0b111e,'paint')
  for(const [a,b,shift] of [[0,1.869,.018],[1.87,2.385,.011],[2.39,2.652,.008]]){
    patch(d,[top(a,3,h+.004),top(b,3,h+.004),[3.422,h+.004,-13.45-b],[3.422,h+.004,-13.45-a]],
      [0x111d30,0x0b111e,0x030812,0x03070f])
    const width=shift*.3
    d.face([top(a,3,h+.005,-.107),top(b,3,h+.005,-.107),top(b,3,h+.005,-.107-width),top(a,3,h+.005,-.107-width)],0x38292e,'paint')
  }
  // Bars of rose glass reflected across the stone, cropped at its edges.
  for(let i=0;i<6;i++){
    const x=3.723+.198*i, a=Math.max(.23,i*.18)
    patch(d,[[x,h+.007,-16.01],[x+.069,h+.007,-16.01],[x-.19+.006*i,h+.007,-15.71+a*.28],[x-.288,h+.007,-15.68+a*.28]],
      [0x461125,0x591527,0x09060e,0x050509],'gleam')
  }
}
function rug(d) {
  // Wool runner and two pale woven stripes; a sharp diagonal cast shadow
  // obscures the far end. No repeated pattern in the darks.
  const pt=(s,b,y=.026)=>{
    // The end is turned to follow the direction of the tread.
    const turn=(.483-.596*s)*Math.max(0,1-.384*b)
    return [4.529+.395*b+.885*s+.342*turn,y,-13.215-b-turn]
  }
  const strip=(s1,s2,y,c,a=0,b=2.776)=>d.face([pt(s1,a,y),pt(s2,a,y),pt(s2,b,y),pt(s1,b,y)],c,'paint')
  patch(d,[pt(0,0),pt(.705,0),pt(.705,2.776),pt(0,2.776)],[0x331524,0x4f2030,0x311321,0x221018])
  for(const s of [0,.671]){
    strip(s,s+.033,.027,0x140c18)
    strip(s+.012,s+.018,.028,0x643539)
  }
  for(const [b,k,c] of [[.339,.081,0x333456],[.467,.031,0x383864],[.51,.024,0x351625],[.696,.069,0x3b406e],[2.435,.032,0x381628]])strip(.036,.675,.028,c,b,b+k)
  for(const [a,b] of [[.002,.024],[1.076,1.191],[1.47,1.561],[2.17,2.326]]){
    d.face([pt(-.054,a,.029),pt(.796,a+.295,.029),pt(.796,b+.33,.029),pt(-.054,b,.029)],0x060710,'paint')
  }
  d.face([pt(-.05,.861,.031),pt(.804,1.036,.031),pt(.68,2.921,.031),pt(-.035,2.846,.031)],0x090715,'shadow')
  for(let i=0;i<84;i++){
    const u=.017+i*.008
    const q=.002+.007*Math.sin(i*1.44)
    d.face([pt(u,.09,.029),pt(u+q,.09,.029),pt(u+.008,.69,.029),pt(u+.003,.69,.029)],0x3d2b42,'shadow')
  }
  landings(d)
}

export function portraitLoggia(ctx,d) {
  const plan=[[3.209,-12.778],[5.944,-12.778],[7.361,-16.619],[3.209,-16.619]]
  // The lower courses step away from the coping. A narrow lead drip
  // covers the cold joint without leaving flush, competing fascias.
  const drip=[[3.183,-12.777],[5.968,-12.777],[7.395,-16.645],[3.183,-16.645]]
  d.solid(0,-.834,0,plan,.242,0x0e1731,'paint')
  d.solid(0,-.606,0,drip,.146,0x283558,'paint')
  d.solid(0,-.471,0,plan,.475,iron,'paint')
  for(const x of [3.547,5.692]){
    d.block(x,-4.098,-12.711,.347,3.289,.673,0x172542,'paint')
    d.chain([[x,-4.007,-12.891],[x,-2.542,-13.39],[x,-1.283,-15.484],[x,-.831,-16.263]],.119,0x111c39,'paint',7)
  }
  portico(ctx,d)
  coping(ctx,d)
  rug(d)
  ctx.nav.air(5.297,91.902,-14.694,4.205,4.124,3.83)
}
