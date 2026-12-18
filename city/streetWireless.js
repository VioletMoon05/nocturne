import {HALF,TAU,cos,sin} from './draft.js'

const black=0x0c1422,steel=0x273447,mahogany=0x692e31
const amber=0xffab56,brass=0xb1704a,edge=0xeebc79
const ivory=0xffedb2,red=0xff5c42,teal=0x345c65
const base=9.778

// The tuning dial above the west wall of the Royale. The ivory chapter
// ring sits behind its bezel. Fine scales and the needle stand clear of it.
function tuner({block,face,panel,line,show,glow}) {
  const n=32,y=11.817
  for(const s of [-1,1]){
    block(s*.704,base,1.059,.527,.359,1.928,steel)
    block(s*.704,base+.229,1.185,.271,.482,1.814,brass)
    show(29,s*.704,base+.061,2.038,.468,.163,.865)
  }
  const point=(i,r,z)=>[sin(TAU*i/n)*r,y+cos(TAU*i/n)*r,z]
  for(let i=0;i<n;i++){
    const band=(r,z,u,v=z)=>[point(i,r,z),point(i+1,r,z),point(i+1,u,v),point(i,u,v)]
    face(band(1.69,2.322,1.69,.082),steel)
    face(band(1.613,2.394,1.69,2.322),brass)
    face(band(1.504,2.412,1.613,2.394),mahogany)
    panel(-1,band(1.54,2.434,1.582),1.576,amber)
    face(band(1.338,2.284,1.504,2.412),edge)
    face(band(1.338,2.014,1.338,2.284),black)
    face([[0,y,2.012],point(i+1,1.339,2.012),point(i,1.339,2.012)],black)
    const arc=i<11||i>=21
    if(arc){
      panel(38,band(.623,2.024,1.303),i%2?.961:1.023,ivory)
      const k=i%2===0
      line(point(i,k?.862:1.084,2.046),point(i,1.294,2.046),k?.034:.017,black)
      panel(-1,band(.504,2.071,.564),1.126,red)
      face(band(.393,2.084,.456),brass)
    }else{
      panel(29,band(.613,2.026,1.274),1.014)
    }
  }
  const a=point(-4,.683,2.102),b=point(-4,1.204,2.102)
  line([0,y,2.102],b,.043,black)
  line([a[0],a[1],2.153],[b[0],b[1],2.153],.021,red)
  for(let i=0;i<8;i++){
    const at=(j,r,z)=>point(j*4,r,z)
    face([at(i,.272,2.183),at(i+1,.272,2.183),at(i+1,.357,2.071),at(i,.357,2.071)],brass)
    face([[0,y,2.237],at(i+1,.272,2.183),at(i,.272,2.183)],i%2===0?teal:steel)
  }
  glow(0,y+.211,2.337,amber,3.92,.211)
}

// The recording booth wraps into a radiused return. Each run of bright
// nickel follows the glazing rather than ending at the change of plane.
function booth({face,panel,line,show,block,glow}){
  const path=[[-.431,2.197],[1.429,2.197],[2.827,2.197]]
  for(let j=1;j<=5;j++){
    const a=HALF*j/5
    path.push([2.827+.991*sin(a),1.206+.991*cos(a)])
  }
  path.push([3.818,.068])
  const top=12.949
  block(-.518,base-.018,1.044,.237,top-base+.036,2.11,steel)
  show(29,-.527,base+.085,2.119,.137,top-base-.161,.924)
  const p=(i,y,k=0)=>{
    const [x,z]=path[i]
    const a=HALF*Math.max(0,Math.min(i-2,5))/5
    return [x+k*sin(a),y,z+k*cos(a)]
  }
  const back=(i,y)=>[path[i][0],y,.058]
  for(let i=0;i<path.length-1;i++){
    const a=(y,k)=>p(i,y,k),b=(y,k)=>p(i+1,y,k)
    const strip=(y,z,h,u=z)=>[a(y,z),b(y,z),b(h,u),a(h,u)]
    const lip=(y,z,c)=>line(a(y,z),b(y,z),.052,c)
    if(i<7){
      face([back(i,base),back(i+1,base),b(base,.149),a(base,.149)],black)
      face([a(top,.142),b(top,.142),back(i+1,top),back(i,top)],teal)
    }
    face(strip(base,.149,base+.268,.067),steel)
    lip(base+.066,.157,edge)
    face(strip(base+.268,.067,base+.317,-.648),brass)
    if(i<2)panel(i?0:2,strip(base+.293,-.637,top-.076),i?.846:1.409)
    else panel(38,strip(base+.254,-.112,top-.241),.723,i===7?teal:amber)
    line(a(base+.214),a(top-.147),.055,steel)
    // A series of projecting horizontal sun-breaks, deeper at the crown.
    for(let j=0;j<5;j++){
      const y=base+.348+j*.507,reach=j*.037+.118
      face(strip(y,-.043,y,reach),black)
      face(strip(y,reach,y+.084,reach-.016),brass)
      face(strip(y+.084,reach-.016,y+.096,-.042),teal)
      if(j===0||j===4)panel(-1,strip(y+.021,reach+.006,y+.057),1.896,ivory)
    }
    face(strip(top-.313,-.641,top-.239,.197),black)
    face(strip(top-.239,.197,top,.142),steel)
    panel(-1,strip(top-.167,.193,top-.133),1.437,amber)
    lip(top-.026,.162,edge)
  }
  show(5,.57,base+.051,1.789,1.823,2.438,.804)
  show(6,2.211,base+.111,1.761,1.104,2.329,.613)
  glow(.585,top-.458,2.185,amber,2.571,.165)
}

export function streetWireless(d,t){
  const close=t.bounds()
  d.at(35,0,49.414,-HALF,()=>{
    booth(t)
    d.at(-2.196,0,0,0,()=>tuner(t))
    const {block,line,show}=t
    block(-.692,9.647,.977,8.113,.168,2.141,steel)
    show(-1,-.692,9.702,2.061,7.903,.037,1.059,amber)
    block(-.692,6.093,.886,8.211,.177,1.871,steel)
    show(-1,-.692,6.137,1.832,8.042,.037,1.289,red)
    for(const s of [-1,1]){
      const x=s*4.069-.692
      for(let j=0;j<2;j++){
        const y=j?8.83:6.276
        block(x,y,1.126,.179,.842,1.421,mahogany)
        show(29,x,y+.016,1.846,.141,.815,.924)
      }
      for(let j=0;j<3;j++){
        const a=x-s*.131,b=x+s*(.527-j*.146)
        const y=6.199+j*.19
        line([a,y,1.865],[b,y+.079,1.864],.049,brass)
      }
    }
  })
  close()
}
