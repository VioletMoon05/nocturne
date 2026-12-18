import { TAU,cos,sin,tint,random } from './draft.js'
import { glint } from './tidework.js'
import { side,curve,coal,bronze,oldBrass,pine } from './lockIron.js'
import { print } from './lockPaper.js'

function tideStaff(ctx,d,n){
  const x=229.418,z=-100.302
  // The staff reads from either side of the outer post. Its lowest few
  // divisions run below the normal waterline.
  n.block(x,-.946,z-.116,.254,3.157,.12,bronze,'metal')
  n.at(x,-.891,z-.183,Math.PI,()=>print(n,'feet',0,0,0,.221,3.048))
  print(n,'feet',x,-.891,z+.114,.221,3.048,0xedcb9b)
  for(let j=0;j<3;j++)n.block(x,.622+.82*j,z,.285,.051,.29,bronze,'metal')
  // A small red riding light, low enough to travel across the reflected
  // portholes as the listener walks past the bow of the Finch.
  n.rod([x,1.042,z],[x,1.188,z-.656],.033,bronze,'metal',5)
  n.rod([x,1.424,z],[x,1.188,z-.555],.015,coal,'metal',5)
  n.column(x,.498,z-.562,.067,.694,coal,'metal',.021,5)
  d.column(x,.614,z-.562,.097,.227,tint(0xff4623,2.74),'lamp',.108,8)
  for(const h of [.56,.842])d.column(x,h,z-.562,.117,.058,bronze,'metal',.112,8)
  glint(ctx,d,x,.713,z-.562,0xff321d,.928,1.771,.452)

  // A canvas cork ring and the handline, above the salt line on the rail.
  const loop=t=>[226.027+.366*cos(t*TAU),.551+.366*sin(t*TAU),-100.262]
  for(let i=0;i<24;i++)n.rod(loop(i/24),loop((i+1)/24),.081,i%6<2?0xd1b78b:0xb8371b,'metal',6)
  n.chain(curve(25,t=>[226.027+.477*cos(t*TAU),.537+.455*sin(t*TAU),-100.289]),.018,0xbd9864,'metal',4)
  for(const s of side)n.rod([226.027+.34*s,.621,-100.254],[226.027+.449*s,.794,-100.168],.025,bronze,'metal',4)
  for(let i=0;i<4;i++){
    const x0=222.1+i*1.827
    n.chain(curve(9,t=>[x0+t*1.827,.019-.766*t*(1-t),-100.423]),.019,0x77543b,'metal',4)
    n.rod([x0,.132,-100.192],[x0,.019,-100.423],.066,pine,'metal',6)
  }
}
function warehouse(d,n){
  // Rain and a shuttered wicket in the bay alongside the office.
  d.block(222.397,.326,-92.236,1.458,2.58,.284,0x85583b,'lockStone')
  n.panel(222.432,1.44,-92.407,1.087,.876,0x175045,'shade')
  for(let j=0;j<=6;j++)n.block(221.972+j*.148,1.416,-92.436,.037,.922,.051,coal,'metal')
  for(let h of [.61,1.41,2.266])n.block(222.422,h,-92.459,1.191,.078,.103,bronze,'metal')
  for(const x of [222.154,222.796])print(n,'salt',x,.58,-92.555,.613,1.726)
  // Water damage lies beneath the lower grilles, in front of old opal glass.
  for(let i=0;i<3;i++){
    const x=229.102+1.873*i,h=.797+1.022*i
    n.at(x,.098,-96.194,Math.PI,()=>{
      print(n,'shelves',0,0,0,1.511,h,[0x937656,0xad9676,0x83787d][i],[.5,-.49,.435][i])
      print(n,'salt',-.416,.096,.006,.581,h-.114,0xd4b688)
      print(n,'salt',.483,.209,.007,.549,h-.204,0xd99f88)
      for(const s of side)n.block(.771*s,-.084,.062,.049,h+.193,.075,oldBrass,'metal')
      n.block(0,-.119,.033,1.623,.087,.198,pine,'metal')
      for(let k=0;k<6;k++){
        const y=h-.048-k*.081
        n.block(0,y,.076,1.558,.042,.063,k%2?bronze:pine,'metal')
      }
    })
    print(n,'salt',x-.894,-.131,-96.268,.149,h+.373)
  }
  n.at(235.501,.162,-96.322,Math.PI,()=>{
    print(n,'salt',-.876,.316,0,.62,2.127)
    print(n,'salt',.942,.116,0,.551,2.416)
    print(n,'tag',.054,1.127,.064,.428,.453)
    for(const s of side){
      n.block(1.114*s,0,.027,.071,2.868,.088,pine,'metal')
      for(const y of [.347,2.293])n.block(1.119*s,y,.026,.313,.093,.098,bronze,'metal')
    }
    n.chain(curve(14,t=>[(t-.5)*2.29,1.191-1.923*t*(1-t),.069]),.021,0xb78855,'metal',5)
  })
}

// Wind has driven a few loose tally slips, flakes of copper and leaves
// into the channels against the edge. No loose prop projects into a tread.
function sweep(n){
  const r=random(102416)
  for(const [x,z,w,h] of [[223.6,-99.876,1.881,.428],[227.214,-96.487,2.392,.497],
    [232.872,-96.672,1.856,.373],[235.7,-99.61,1.568,.598],[224.12,-93.364,1.084,.319]]){
    for(let i=0;i<24;i++){
      const y=-.15+r()*.004,a=x+w*(r()-.5),b=z-h*r()
      n.at(a,y,b,r()*TAU,()=>{
        if(i<2){
          n.face([[-.067,0,.052],[.076,0,.052],[.076,.009,-.063],[-.067,.017,-.063]],0x88704b)
          for(let k=0;k<4;k++)n.face([[-.044,.009,k*.01],[.054,.007,k*.01],[.054,.007,k*.01-.004],[-.044,.009,k*.01-.004]],0x362529)
        }else{
          const l=.014+r()*.066
          n.face([[-l,.001,0],[-.014,.011,.022],[l,.001,0],[.008,.004,-.021]],r()<.538?0x814328:0x5c6040)
        }
      })
    }
  }
}
export function slip(ctx,d,n){
  tideStaff(ctx,d,n)
  warehouse(d,n)
  sweep(n)
}
