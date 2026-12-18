import { TAU, HALF, sin, cos, tint } from './draft.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { hoop } from './movement.js'

const gilt=0xdda361, bronze=0x8f5133, ink=0x121223, cream=0xffedbf

// A row of hand-cut amber and peacock leaded lights. A slight bevel on
// every other pane catches the last of the light from the supper tables.
export function peacock(ctx,d) {
  const step=(53.798-37.436)/4
  for(let i=0;i<4;i++)d.at(37.436+(i+.5)*step,96,-36.658,0,()=>{
    const tip=[0,4.745,.33]
    const point=(s,r,t,z)=>[s*r*1.259*sin(t),4.745+r*1.099*cos(t),z]
    for(const s of [-1,1]) {
      for(let j=0;j<8;j++){
        const a=j*HALF/8,b=(j+1)*HALF/8,m=(a+b)*.5
        const p=point(s,1,a,.325),q=point(s,1,b,.325)
        const mid=point(s,.77,m,.392)
        const tone=j%2?0xffbb68:0x47aaa9
        d.face([tip,p,mid],tint(tone,.74),'shade')
        d.face([tip,mid,q],tint(tone,.33),'shade')
        d.face([p,q,mid],0x412238,'shade')
        d.face([point(s,.39,m,.395),point(s,.692,a+.017,.397),point(s,.875,m,.398),point(s,.692,b-.017,.397)],j%2?cream:0xff964a,'shade')
        d.rod(tip,q,.014,bronze,'metal',4)
        d.rod(p,q,.026,gilt,'metal',5)
      }
      d.rod([0,4.589,.351],[s*1.267,4.589,.351],.031,gilt,'metal')
      d.rod([0,4.741,.354],[s*1.266,4.741,.354],.018,gilt,'metal')
      for(let j=0;j<5;j++) {
        const x=s*(.195+j*.235), y=4.52-.15*(4-j)
        d.rod([x,4.59,.347],[x,y,.347],.009,bronze,'metal',4)
        d.face([[x,y+.05,.362],[x+.055,y,.362],[x,y-.144,.362],[x-.055,y,.362]],0xf5ad60,'shade')
      }
    }
    d.rod([0,4.745,.3],[0,4.745,.466],.192,bronze,'metal',12,.141,true)
    d.ball(0,4.745,.457,.125,.125,.067,cream,'lamp',8)
    lamp(ctx,...d.world(0,4.745,.51),0xffb955,1.32,.21)
  })
}

// Graduated strands follow a catenary profile from the plaster rose to
// the brass drum. The faceted crystal drops use both warm and cool faces.
export function cascade(d) {
  for(let i=0;i<24;i++)d.at(0,0,0,i*TAU/24,()=>{
    let previous=[0,8.235,.53]
    for(let j=1;j<=10;j++){
      const t=j*.1
      const p=[0,8.235-(2*t-t*t)*1.295,.53+1.52*t]
      d.rod(previous,p,.008,bronze,'metal',4)
      d.column(0,p[1]-.036,p[2],.002,.057,j%3?0xc79561:cream,'shade',.045,4)
      previous=p
    }
    for(let j=0;j<3;j++){
      const r=.38+j*.29
      const y=5.52+.12*j
      const h=.46-j*.048+.151*cos(i*TAU/6+j*.57)
      const top=[0,y+.142,r],tip=[0,y-h,r]
      const side=k=>[.058*sin(k*HALF),y-.147,r+.05*cos(k*HALF)]
      for(let k=0;k<4;k++){
        const a=side(k),b=side(k+1)
        d.face([a,b,top],k%2?cream:0xa08160,'shade')
        d.face([b,a,tip],tint([0xffbf77,0x725061,cream,0xe59959][k],.77+.52*sin(i*7+k*2+j)),'shade')
      }
    }
  })
}

function rack(d,x) {
  d.at(x,0,1.006,-x*.19,()=>{
    d.column(0,0,0,.156,.035,bronze,'metal',.061,14)
    d.column(0,.035,0,.017,.941,gilt,'metal',.012,7)
    d.block(0,.757,0,.564,.381,.044,ink,'metal',.019)
    for(const y of [.756,1.132])d.block(0,y,.026,.569,.012,.023,gilt,'metal')
    for(let j=-3;j<=3;j++){
      const h=.141-.026*Math.abs(j)
      d.block(.043*j,.941-h,.03,.019,2*h,.012,gilt,'shade')
    }
    for(const s of [-1,1]){
      d.panel(s*.125,.801,-.027,.243,.327,0xd1a678,'shade')
      for(let j=0;j<5;j++)d.panel(s*.125,.847+j*.051,-.03,.181,.009,0x453437,'shade')
    }
    d.block(0,1.129,0,.284,.03,.103,bronze,'metal',.013)
    d.block(0,1.127,-.049,.241,.011,.023,cream,'lamp')
  })
}

function drums(d) {
  const shell=0x752537
  d.rod([0,.328,-.23],[0,.328,.123],.308,shell,'marble',24)
  for(const z of [-.23,.122])d.rod([0,.328,z],[0,.328,z+.021],.316,gilt,'metal',24,.316,true)
  d.rod([0,.328,.142],[0,.328,.155],.296,0xdec2a4,'stone',36,.296,true)
  // A woven head under the brass rim, with the same lyre that stands
  // behind the band. The vellum catches the stage lights from the sides.
  for(const [r,w,c] of [[.302,.008,ink],[.282,.006,bronze],[.265,.004,ink]]){
    hoop(d,0,.328,.158,r,w,c,'metal',40)
  }
  d.block(0,.381,.157,.339,.079,.009,ink,'metal',.004)
  label(d,'JAZZ',0,.382,.163,.284,.079,0xffd587)
  for(let i=-3;i<=3;i++){
    const x=i*.016,y=.216+.004*i*i
    d.block(x,y,.157,.006,.315-y,.006,ink,'metal')
  }
  for(const s of [-1,1]){
    d.chain([[0,.202,.161],[s*.05,.211,.161],[s*.082,.253,.161],[s*.089,.303,.161],
      [s*.115,.336,.161],[s*.129,.325,.161]],.009,ink,'metal',5)
    d.rod([0,.317,.164],[s*.098,.317,.164],.004,bronze,'metal',4)
    d.rod([s*.253,.146,-.029],[s*.321,.019,.087],.012,bronze,'metal',6)
    d.column(s*.321,0,.087,.024,.024,ink,'metal',.018,8)
  }
  d.rod([-.055,.189,.162],[.055,.189,.162],.007,ink,'metal',5)
  for(let i=0;i<12;i++){
    const x=.307*sin(i*TAU/12),y=.328+.307*cos(i*TAU/12)
    d.rod([x,y,-.228],[x,y,.144],.009,gilt,'metal',4)
    d.rod([x,y,.116],[x,y,.169],.014,bronze,'metal',6,.012,true)
    d.ball(x,y,.174,.008,.008,.007,gilt,'metal',6)
  }
  for(const s of [-1,1]){
    const x=.422*s,h=s<0?.76:.95
    d.column(x,0,-.022,.012,h,gilt,'metal',.009,6)
    for(let j=0;j<3;j++)d.rod([x,.23,-.022],[x+.111*cos(j*TAU/3),0,-.022+.114*sin(j*TAU/3)],.008,bronze,'metal',4)
    d.column(x,h,-.022,.205,.023,gilt,'metal',.045,18)
    d.column(x,h+.023,-.022,.047,.028,bronze,'metal',.014,12)
    for(const r of [.101,.137,.188]){
      d.ring(x,h+(.205-r)*.144,-.022,r,.002,bronze,'metal',20)
    }
    d.column(s*.14,.613,0,.137,.152,shell,'marble',.137,14)
    for(const y of [.609,.765])d.column(s*.14,y,0,.139,.013,gilt,'metal',.139,14)
    d.column(s*.14,.778,0,.129,.003,0xc3a28d,'stone',.129,14)
    for(let k=0;k<7;k++){
      const u=s*.14+.136*cos(TAU*k/7),v=.136*sin(TAU*k/7)
      d.column(u,.62,v,.006,.149,bronze,'metal',.006,5)
    }
  }
}

export function bandstand(ctx,d) {
  d.at(58.464,96.473,-48,-HALF,()=>{
    d.at(1.535,0,.86,-.244,()=>drums(d))
    rack(d,-1.03)
    rack(d,-1.788)
    // Ribbon microphone on a weighted, telescoping floor stand.
    d.at(.465,0,1.117,-.61,()=>{
      d.column(0,0,0,.134,.036,bronze,'metal',.077,16)
      d.column(0,.036,0,.017,1.218,gilt,'metal',.01,7)
      d.block(0,1.243,0,.113,.198,.086,ink,'metal',.027)
      for(let j=0;j<9;j++)d.block(0,1.251+j*.021,0,.12,.009,.093,gilt,'metal',.024)
      d.block(0,1.245,.048,.017,.192,.007,bronze,'metal')
    })
    lamp(ctx,...d.world(0,2.21,1.72),0xffbb71,1.441,.072,3.62,1.19)
  })
}
