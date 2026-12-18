import { cos, sin, tint, TAU } from './draft.js'
import { filament } from './quayCurrent.js'
import { lamp } from './ornament.js'
import { enamel } from './opalGlass.js'
import { brass, bronze, gold, curve, gem, jade, pallor, pearl, sides } from './quayCraft.js'

const violet=0x582a60,black=0x080e24,green=0x195f55,tide=0x58c5c1
const flame=0xe38038,blood=0x75222a

// Each lance is rolled across its spine. All the vitreous facets are
// opaque and have a corresponding copper rib on the reverse.
function feather(d,n,inner=false) {
  const a=n*(inner?.231:.171),s=sin(a),c=cos(a)
  const p=(u,v,z)=>[s*u+c*v,c*u-s*v,z]
  const extent=inner?3.416+.372*c:4.752+1.636*c-.212*(n%2===0?0:1)
  const near=inner?.473:.078
  const width=inner?.419:.552
  const shape=[[.104,.11],[.492,.577],[.724,.833],[.826,1],[.916,.647],[1,0]]
  const tint0=inner?blood:n%2?0x103b61:0x1c5b56
  const tint1=inner?flame:n%2?0x1f98a2:0x1d7c89
  const tint2=inner?pearl:n%2?0x8de4b5:0xf5c164
  const ridge=(u,v,relief=0)=>p(u*extent,v*width,near+.153*sin(u*2)+relief)
  for(const sign of sides){
    for(let i=1;i<shape.length;i++){
      const [u0,w0]=shape[i-1],[u1,w1]=shape[i]
      const A=ridge(u0,w0*sign),B=ridge(u1,w1*sign),C=ridge(u0,0,.164),D=ridge(u1,0,.164)
      enamel(d,[A,B,C],[tint0,i%2?green:violet,sign>0?tint1:tint2])
      if(w1||sign>0)enamel(d,[C,B,D],[tint1,tint0,sign>0?tint2:tint1])
      d.rod(A,B,inner?.016:.032,i===3?gold:brass,'metal',4)
      if(!inner&&i<=2){
        for(let j=0;j<4;j++){
          const t=(j+.49)/4
          const u=u0+(u1-u0)*t,w=w0+(w1-w0)*t
          const lo=ridge(u-.036,.053*sign,.186),edge=ridge(u,w*.983*sign,.027)
          d.face([lo,edge,ridge(u-.015,.058*sign,.186)],j===1?0xa5cfad:0x457d7b,'shade')
        }
      }
    }
  }
  d.chain([ridge(0,0,.152),ridge(.391,0,.167),ridge(.688,0,.166)],.019,inner?gold:pallor,'shade',4)
  // The eye is a millefiori of four subtly off-centre enamel drops.
  const q=(i,r,offset,z)=>{
    const b=i*TAU/14,t=cos(b)
    return p(extent*(inner?.805:.817)+offset+width*r*t*1.211,width*r*sin(b)*(.918-.124*t),near+z)
  }
  const rings=inner?[[.721,.063,.293,bronze],[.614,.038,.334,gold],[.466,-.01,.371,violet],[.267,-.034,.392,flame]]:
    [[.813,.042,.285,green],[.722,.028,.333,pearl],[.552,-.018,.376,jade],[.384,-.051,.414,0x192561],[.213,-.069,.446,0x0a1232]]
  for(let i=0;i<14;i++){
    for(let j=1;j<rings.length;j++){
      const [r0,u0,z0,c0]=rings[j-1],[r1,u1,z1,c1]=rings[j]
      enamel(d,[q(i,r0,u0,z0),q(i+1,r0,u0,z0),q(i+1,r1,u1,z1),q(i,r1,u1,z1)],
        [c0,tint(c0,.539+.422*sin(i*.45)),c1,c1])
    }
    const [r,u,z]=rings.at(-1)
    enamel(d,[q(i,r,u,z),q(i+1,r,u,z),q(0,0,u,z+.032)],[inner?flame:0x10243a,inner?blood:black,inner?gold:tide])
  }
  const sparkle=q(2,.19,-.01,inner?.443:.521)
  filament(d,'gallery',(n+9)*.108+(inner?1.087:0),()=>{
    gem(d,...sparkle,inner?.046:.073,inner?.054:.108,inner?pearl:pallor,bronze)
  })
}

function bird(d) {
  // Cross sections follow a swan-necked profile rather than a flat emblem.
  const profile=[[-.317,-.933,.129,.31],[-.14,-.77,.336,.45],[.002,-.296,.562,.512],
    [.028,.145,.603,.553],[.192,.629,.473,.442],[.466,.99,.281,.325],
    [.645,1.266,.183,.239],[.686,1.574,.145,.214],[.614,1.889,.151,.201],
    [.439,2.094,.168,.194],[.234,2.167,.248,.264],[.192,2.319,.323,.318],
    [.201,2.469,.258,.246],[.188,2.581,.082,.071]]
  const p=([x,y,r,z],i)=>[x+r*sin(i*TAU/16),y,1.196+z*cos(i*TAU/16)]
  for(let k=1;k<profile.length;k++)for(let i=0;i<16;i++){
    const a=i-.5
    const tintFace=i===15?0xbdeade:i<2?tide:i===2||i===13?jade:0x194261
    const light=i===0?0x69dbd6:i===14?0xe8b569:tintFace
    enamel(d,[p(profile[k-1],a),p(profile[k-1],a+1),p(profile[k],a+1),p(profile[k],a)],
      [tintFace,light,tint(tintFace,.67),light])
  }
  const head=profile.at(-1)
  d.face(curve(15,t=>p(head,t*15)),brass,'shade')
  d.chain(profile.slice(1,10).map(row=>p(row,-2.2)),.034,brass,'metal',5)
  d.chain(profile.slice(4,13).map(row=>p(row,2.1)),.024,gold,'shade',4)
  // A gilded upper mandible with a black lower edge.
  enamel(d,[[-.029,2.452,1.279],[-.427,2.158,1.251],[-.041,2.263,1.402]],[gold,bronze,pearl])
  enamel(d,[[-.029,2.218,1.319],[-.041,2.263,1.402],[-.427,2.158,1.251]],[blood,gold,black])
  d.ball(.109,2.395,1.497,.088,.079,.027,pearl,'shade',8)
  d.ball(.093,2.398,1.524,.047,.054,.014,black,'shade',7)
  d.ball(.074,2.422,1.538,.014,.015,.008,pallor,'shade',6)
  for(let j=0;j<5;j++){
    const a=.147+j*.271
    const q=[.213+.724*sin(a),2.431+.734*cos(a),1.219]
    d.rod([.213,2.498,1.216],q,.024,brass,'metal',4,.012)
    d.ball(...q,.068,.081,.076,j%2?pearl:tide,'shade',7)
  }
  for(let i=0;i<7;i++){
    const p=curve(12,t=>[-.366+.759*t-.44*sin(t*Math.PI*.906)-i*.077,
      -1.762+.184*i+2.338*t,1.117+.711*sin(t*2.146)])
    d.chain(p,.076,i%2?0x154556:0x083946,'metal',5)
    d.chain(p.map(([x,y,z])=>[x,y,z+.068]),.018,i%2?0x69b4a8:gold,'shade',4)
    gem(d,p[0][0],p[0][1],p[0][2]+.05,.071,.182,i%2?tide:pearl)
  }
}

export function peacock(ctx,d) {
  for(let i=-9;i<=9;i++)feather(d,i)
  for(let i=-6;i<=6;i++)feather(d,i,true)
  for(const s of sides)for(let j=0;j<2;j++){
    const r=3.158+j*2.213
    const arc=curve(17,t=>[s*r*sin(1.536*t),r*cos(1.536*t),-.086-.084*j])
    d.chain(arc,.056,bronze,'metal',5)
    d.rod(arc.at(-1),[s*r,.082,-.482],.068,brass,'metal',5)
    for(let i=1;i<17;i+=2)d.rod(arc[i],[arc[i][0],arc[i][1],.148],.048,bronze,'metal',4)
  }
  bird(d)
  lamp(ctx,...d.world(0,1.464,1.678),0x3acde5,3.739,.234)
  lamp(ctx,...d.world(.098,2.969,1.416),0xffbf6c,1.707,.156)
}
