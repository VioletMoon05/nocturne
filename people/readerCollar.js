import { Form, clamp, cos, mix, sin, smooth, tint } from './form.js'
import { wardrobe } from './tailor.js'

// Match the hands wrapped around the paper to the portrait. Leave the
// newsprint and the old suit intact except for its stand collar and knot.
export function readerSuit(style,pos,normal,color,start,far){
  const c=wardrobe(style),replaced=new Uint8Array(start)
  const channel=value=>Math.fround(tint(value,value,0)[0])
  const skin=channel(c.skin),shade=channel(c.shade),shirt=channel(c.shirt),tie=channel(c.tie)
  for(let i=0;i<start;i++){
    const j=3*i,x=Math.abs(pos[j]),y=pos[j+1],z=pos[j+2],red=color[j]
    if(x<.11&&y>1.4&&z<.17&&(red===shirt||red===tie))replaced[i]=1
    if(z<.34||x<.19||y<1.21||y>1.33||(red!==skin&&red!==shade))continue
    if(!far){replaced[i]=1;continue}
    const hand=.53+.13*normal[j+1]+.09*normal[j+2]+.13*(red===skin)
    color.set(tint(0x985548,0xe4a37e,hand),j)
  }
  return replaced
}

// The reader keeps the bespoke seated suit and the evening paper. The
// travelling coat on his portrait has a scarf well above the shirt line,
// rising from below the point of the beard to just under the hair.
export function tuckNape(pos,normal,start,count,client=false) {
  const hidden=new Uint8Array(count)
  for(let i=0;i<count;i++) {
    const j=3*(i+start),y=pos[j+1]
    if(y<1.46||y>1.62)continue
    const x=pos[j],z=pos[j+2]
    // The seated client has an open chin and a shorter coat collar.
    // Follow the gentler rise under his jaw into the reclining throat.
    const edge=client?y+clamp(.35*z,-.011,.029)-1.574:y+clamp(.63*z,-.022,.052)-1.576
    if(edge>.019)continue
    // Keep the last row inside the neck throughout a turn. Vertices
    // shared by different patches of the atlas must meet in the same place.
    const inset=1-smooth(edge/.014)
    const radius=Math.max(.001,Math.hypot(x,z))
    const tuck=inset*Math.max(0,1-.036/radius)
    pos[j]=x*(1-tuck)
    pos[j+2]=z*(1-tuck)
    // Let the jaw turn into the neck, rather than lighting the edge as
    // a separate plane. Preserve the underside of the projecting chin.
    if(z<.039){
      const t=.84*(1-smooth((edge-.007)/.012))
      const nx=mix(normal[j],x/radius,t),ny=mix(normal[j+1],0,t),nz=mix(normal[j+2],z/radius,t)
      const s=1/Math.hypot(nx,ny,nz)
      normal[j]=nx*s;normal[j+1]=ny*s;normal[j+2]=nz*s
    }
    hidden[i]=edge<=0
  }
  return hidden
}

// The leaf inclines away from the lap and folds at the centre. Wrap the
// fingers around its free edge. The thumb stays behind the printed side.
function readerHands(f){
  const page=(x,y)=>.492-.24*x+.27*(y-1.334)
  const digits=[
    [1.242,.218,-.004,.0074],[1.258,.203,-.003,.0084],
    [1.276,.197,-.001,.009],[1.295,.203,.005,.0085]
  ]
  const skin=t=>tint(0x914433,0xe5a980,t)
  for(const s of [-1,1]){
    const hand=(x,y,z,r,w)=>[s*x,y,z,r,w]
    const grip=(x,y,d,r)=>hand(x,y,page(x,y)+d,r)
    f.sweep([hand(.239,1.25,.337,.022,.028),hand(.239,1.26,.356,.024,.032),
      hand(.245,1.266,.376,.022,.039),hand(.253,1.269,.392,.018,.041),
      hand(.257,1.271,.402,.011,.035)],.022,
      (a,j)=>skin(.31+.076*j+.104*s*sin(a)),9)
    f.sweep([hand(.239,1.28,.371,.014),hand(.226,1.294,.393,.014),
      grip(.213,1.301,-.016,.012),grip(.199,1.307,-.009,.009),
      grip(.192,1.311,-.008,.005)],.014,(a,j)=>skin(.42+.056*j),6)
    for(const [i,[y,end,dy,r]] of digits.entries()){
      f.sweep([hand(.255,y,.38+i*.004,r),grip(.259,y+.001,-.001,1.12*r),
        grip(.248,y+.004,.013,1.04*r),grip(mix(.246,end,.58),y+.003+dy*.52,.0105,r),
        grip(end+.004,y+dy,.86*r-(i===0?.00055:.0002),.88*r),grip(end,y+dy,.0052,.49*r)],r,
        (a,j)=>{
          const dorsal=s*cos(a)
          const flesh=skin([.42,.59,.72,.57,.67,.49][j]+.097*dorsal)
          return j===4&&dorsal>.83?tint(flesh,0xeac5ac,.39):flesh
        },6,true,[0,1,0])
    }
  }
}

export function readerCollar({rig:{chest,head},style},far) {
  const f=new Form(true),c=wardrobe(style)
  const n=far?7:20
  // Follow the existing head and chest weights up to the jaw. The
  // collar stands away from the moving throat and rolls into the lapels.
  f.at(chest)
  if(far){
    f.loft([[1.486,.068,.065],[1.54,.058,.056,0,0,[chest,head,.44]],
      [1.577,.055,.054,0,0,head],[1.634,.049,.05,0,0,head]],
      0xbd8063,n,null,false)
    f.loft([[1.418,.084,.136],[1.49,.09,.101],[1.533,.072,.072],[1.532,.052,.052]],
      0xa4a0a6,n,null,false)
    f.patch([[-.016,1.424,.146],[.016,1.424,.146],[.017,1.503,.097],
      [-.017,1.503,.097]],c.tie)
    return f.surface()
  }
  const throat=[[1.487,.066,.064],[1.521,.061,.058,0,0,[chest,head,.08]],
    [1.538,.059,.055,-.002,0,[chest,head,.36]],
    [1.551,.057,.054,-.003,0,[chest,head,.61]],
    [1.565,.055,.053,-.004,0,[chest,head,.82]],
    [1.577,.054,.052,-.004,0,head],[1.599,.053,.05,-.003,0,head],
    [1.611,.052,.05,-.004,0,head],[1.634,.049,.055,.003,0,head]]
  f.loft(throat,(a,j)=>{
    const h=(throat[j][0]-1.49)*9
    const tendon=cos(2*a+1.12*h)
    const jaw=.19*smooth((h-.51)/.47)*sin(a)**2
    return tint(0x975441,0xe8af8b,.19+.39*h+.115*cos(a+1.21)+.043*tendon+jaw)
  },n,null,false)
  f.loft([[1.417,.095,.109,.029],[1.462,.079,.099,.012],[1.493,.072,.089,.004],
    [1.517,.07,.078,.002],[1.536,.07,.069],[1.54,.068,.068],[1.539,.05,.049]],
    (a,j)=>tint(c.shirt,0xdfd6cb,[0,.12,.13,.22,.34,.56,.26][j]),n,
    (p,a)=>{p[1]-=.013*Math.max(0,cos(a))**4},false)
  f.loft([[1.463,.118,.105,-.002],[1.493,.104,.096,-.004],
    [1.519,.09,.087,-.005],[1.525,.086,.083,-.006],[1.522,.064,.061,-.005]],
    (a,j)=>tint(c.coat,c.edge,[.05,.12,.31,.67,.04][j]),n,
    (p,a)=>{p[1]-=.119*Math.max(0,cos(a))**1.81},false)
  // Fold both points of the linen over the knot. Their lower ends
  // follow the lapel opening of the seated coat, above the newspaper.
  const fold=[
    [[.018,1.479,.116],[.029,1.45,.13],[.046,1.425,.137],[.067,1.466,.106],[.088,1.481,.049]],
    [[.017,1.492,.109],[.025,1.48,.114],[.045,1.465,.115],[.071,1.483,.093],[.082,1.493,.042]],
    [[.014,1.505,.097],[.026,1.498,.098],[.046,1.495,.09],[.069,1.501,.065],[.078,1.51,.018]],
    [[.004,1.525,.074],[.022,1.527,.072],[.046,1.533,.059],[.065,1.536,.036],[.071,1.538,.002]]
  ]
  for(const side of [-1,1])f.grid(4,3,(a,j,i)=>{
    const [x,y,z]=fold[j][side<0?4-i:i]
    return [side*x,y,z]
  },(a,j)=>tint(c.shirt,0xe3dfd8,.39-.18*(j===0)+.119*cos(a)),false)
  f.loft([[1.39,.017,.004,.149],[1.427,.019,.006,.137],[1.458,.016,.006,.122],
    [1.477,.011,.008,.113],[1.479,.013,.012,.114],[1.486,.016,.015,.11],
    [1.501,.021,.012,.102],[1.509,.019,.009,.092],[1.515,.011,.006,.083]],
    (a,j)=>tint(c.tie,0x5e2840,j===0?0:.07+.4*Math.max(0,cos(a-.52))**4+.08*(j>4)),10,null,false)
  readerHands(f)
  return f.surface()
}
