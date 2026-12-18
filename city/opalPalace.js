import { HALF, sin, tint } from './draft.js'
import { paint, wash } from './lapidary.js'
import { wheel, hoop } from './movement.js'
import { lamp } from './ornament.js'
import { print } from './quarterEngraving.js'
import { pair, coal, iron, brass, gold, bronze, ivory, warm, ruby, port, jade, star, roundel, relief, strut, marque } from './opalLine.js'

// The Palace at the end of the avenue has been dressed for the Ocean
// Revue. Riveted copper plates fan out from the stem to the old iron
// proscenium. The gold runners follow that compound curve right around
// to the sides, including the return seen from the northern promenade.
function shell(ctx,d){
  const p=(s,u,v,r=0)=>[s*u*(8.216+1.254*v+r),9.21+6.21*v+v*.827*(1-u)**3,
    (3.76+4.867*v)*(1-u**1.58)+.204+r]
  const bands=[
    [0,0,0x361732,0x1b1020],[.018,.065,brass,bronze],
    [.034,.018,0x912534,0x631524],[.164,0,0xc32932,0x58142b],
    [.181,.051,0xff9758,0xbc3f2a],[.191,.031,0x651631,port],
    [.21,.03,0x121830,coal],[.438,.013,0x203054,0x0f1426],
    [.452,.039,0x6f543b,0x433133],[.458,.02,0x14233c,0x162134],
    [.716,.014,0x1c3451,0x152239],[.73,.058,0x102033,0x131323],
    [.869,.04,0x193352,0x162437],[.884,.119,0xefbc74,0xc36630],
    [.921,.036,0xa7c4bc,0x9e9894],[.958,.047,ivory,0xe79154],
    [.99,.111,0x442936,0x141b31],[1,.17,gold,0xae5b43]
  ]
  const n=22
  for(const s of pair){
    for(let j=1;j<bands.length;j++){
      const [a,o]=bands[j-1],[b,r,c,e]=bands[j]
      for(let i=0;i<n;i++){
        const u=i/n,v=(i+1)/n
        const k=(s===1?.88:.56)*(1+.059*sin(i*27.27+j*9.954))
        paint(d,[p(s,u,a,o),p(s,v,a,o),p(s,v,b,r),p(s,u,b,r)],
          [tint(e,k),tint(e,k*.79),tint(c,k),tint(c,k*1.08)])
      }
    }
    for(let i=0;i<n;i++){
      const u=i/n,v=(i+1)/n
      const a=p(s,u,0),b=p(s,v,0),c=p(s,u,1,.17),e=p(s,v,1,.17)
      paint(d,[a,b,[b[0],8.929,.402],[a[0],8.929,.402]],[bronze,port,iron,coal])
      paint(d,[c,e,[e[0],15.416,-.657],[c[0],15.416,-.657]],[iron,coal,iron,coal])
      if(i%2===0)strut(d,p(s,v,.031,.094),p(s,v,.69,.056),.021,0x282846)
      const q=(u,h)=>{const [x,y,z]=p(s,u,1,.114);return [x,y+h,z]}
      for(const h of [.273,.747])strut(d,q(u,h),q(v,h),h>.7?.051:.024,h>.7?ivory:brass)
      if(i%2===1){
        strut(d,q(v,0),q(v,.759),.042,brass)
        d.ball(...q(v,.788),.065,.084,.065,tint(warm,1.36),'lamp',5)
      }
    }
    for(let j=0;j<11;j++){
      const u=(j+1)/12,v=.606
      const a=Math.atan(1.58*u**.58*(3.76+4.867*v)/(8.216+1.254*v))
      d.at(...p(s,u,v,.102),s*a,()=>roundel(d,0,0,0,.337,j%6===3?0x467b87:warm))
    }
    const [x,y,z]=p(s,.224,.811,.089)
    d.at(x,y,z,s*.557,()=>{
      wheel(d,0,0,.128,.414,.248,coal,'metal',18)
      hoop(d,0,0,.138,.416,.122,gold,'shade',18)
      for(let j=0;j<5;j++){
        const l=j%2
        d.ball(-s*.062*j,-.198-j*.182,.211,.114-l*.04,.154,.074,brass,'metal',6)
      }
      const branch=(r,u,v,w,t)=>strut(d,[r,u,.178],[v,w,.178],t,brass)
      branch(-s*.24,-.864,-s*.498,-1.882,.111)
      branch(-s*.693,-1.009,s*.146,-1.213,.083)
      for(const a of pair){
        branch(-s*.498,-1.882,-s*.498+a*.414,-1.689,.102)
        branch(-s*.498+a*.414,-1.689,-s*.498+a*.595,-1.34,.099)
      }
    })
    for(let i=1;i<=6;i++){
      const f=i*.117
      strut(d,p(s,f,.217,.087),p(s,f,.404,.066),.013,0x7f5b47)
    }
  }
  d.rod(p(1,0,0,.039),p(1,0,1,.219),.106,brass,'metal',8,.191,true)
  star(d,0,15.98,9.089,.78,false)
  ctx.glow(...d.world(0,16.091,9.236),jade,2.916,.27,'plate')
  relief(ctx,d,0,9.019,2.42,16.82,7.905,4.332)
  relief(ctx,d,0,11.196,6.32,8.476,5.775,3.639)
  relief(ctx,d,0,14.3,8.432,2.953,2.612,1.21)
}

function bridge(ctx,d){
  // Retreating promenade decks, with swept wings and a working signal mast.
  for(let i=0;i<3;i++){
    const y=15.485+i*1.506,r=7.23-i*1.311,z=4.697-i*1.273
    d.block(0,y,z-3.92,2*r,1.495,7.828,0xbbb4a5,'marble',.918)
    d.block(0,y+.029,z-3.92,2*r+.232,.197,8.074,bronze,'metal',1.034)
    d.block(0,y+.246,z-3.92,2*r+.123,.074,7.959,gold,'shade',.963)
    const edge=r-1.002,n=i===0?13:11
    d.panel(0,y+.453,z+.017,edge*2,.841,coal,'shade')
    for(let j=0;j<n;j++){
      const w=edge*2/n,x=-edge+(j+.5)*w
      wash(d,x,y+.497,z+.052,w-.127,.713,(j+3*i)%7?0xed9245:0x4e6574,(j+3*i)%7?ivory:0xa9cfcb)
      d.panel(x-.031,y+.49,z+.061,.036,.716,bronze,'shade')
    }
    for(const s of pair){
      d.at(s*(r-.468),y,z-.468,s*HALF*.5,()=>{
        d.panel(0,.462,.042,1.232,.83,coal,'shade')
        for(const m of pair)wash(d,m*.293,.497,.086,.487,.701,warm,ivory)
      })
      d.at(s*r,y,z-1.629,s*HALF,()=>{
        for(let j=0;j<5;j++)roundel(d,j*s*1.179,.842,.046,.332,j===4?0x467b87:gold)
      })
    }
    if(i===2){
      d.block(0,y+1.447,z-3.92,2*r+.303,.153,8.15,iron,'metal',1.065)
      d.block(0,y+1.609,z-3.92,2*r+.281,.061,8.125,ivory,'shade',1.061)
    }
  }
  relief(ctx,d,0,15.486,.579,14.474,4.747,8.201)
  for(const s of pair){
    const x=s*2.458
    d.at(x,20.126,-1.362,0,()=>{
      // Socket each successive funnel ring into the previous collar.
      // Coincident cap disks otherwise shimmer on the airship approach.
      for(const [y,h,r,c,k] of [[0,.302,1.564,iron,'metal'],[.303,.298,1.326,bronze,'metal'],[.601,2.301,1.261,ruby,'shade'],[2.902,.109,1.306,ivory,'shade'],[3.011,.981,1.28,coal,'shade'],[3.994,.136,1.344,brass,'metal']]){
        const overlap=y===0?0:.009
        d.column(0,y-overlap,0,r,h+overlap,c,k,r,18)
      }
      star(d,0,1.732,1.336,.84,true,6)
      for(let j=0;j<3;j++){
        const xx=(j-1)*.31
        d.column(xx,.262,1.276,.08,2.607,0x553d38,'metal',.08,7)
      }
    })
    relief(ctx,d,x,20.126,-1.362,2.824,4.162,2.828)
    const a=[0,24.33,3.284],b=[s*10.212,11.697,.647]
    strut(d,a,b,.036,iron)
    for(let i=0;i<21;i++){
      const v=(i+.74)/22,[x,y,z]=a.map((u,k)=>u+v*(b[k]-u))
      d.ball(x,y,z,.076,.082,.074,tint(i%5?warm:jade,1.36),'lamp',6)
      if(i<3||i>14||i%3)continue
      paint(d,[[x,y,z],[x+s*.46,y-.579,z-.121],[x+s*.677,y-1.413,z+.368]],[ivory,ruby,i%2?port:jade])
    }
  }
  d.column(0,18.861,3.276,.127,6.844,brass,'metal',.072,8)
  strut(d,[-1.66,23.931,3.275],[1.66,23.931,3.275],.078)
  star(d,0,25.813,3.41,.806,true)
  ctx.glow(...d.world(0,25.813,3.765),warm,3.89,.29,'plate')
  for(const s of pair)strut(d,[s*1.649,23.931,3.281],[0,25.41,3.291],.029,brass)
}

function canopy(ctx,d){
  d.block(0,3.689,1.661,12.37,.355,3.296,iron,'marble',.445)
  d.block(0,4.043,1.688,11.792,1.551,3.101,port,'metal',.473)
  d.block(0,5.593,1.65,12.043,.231,3.313,iron,'marble',.515)
  print(d,'revue',0,4.097,3.292,10.066,1.402)
  for(const [y,w,z,c,n] of [[3.72,11.232,3.364,gold,31],[3.917,11.174,3.339,ivory,27],[5.628,10.911,3.352,warm,29]]){
    marque(d,0,y,z,w,c,.078,n)
    for(const s of pair){
      d.at(s*w*.519,y,z-.19,s*HALF*.5,()=>marque(d,0,0,0,.624,c,.067,3))
      d.at(s*(w*.5+.444),y,z-1.738,s*HALF,()=>marque(d,0,0,0,2.576,c,.067,9))
    }
  }
  for(let j=-4;j<=4;j++){
    d.block(j*1.232,3.64,1.838,.853,.051,2.342,0xffc985,'shade')
    d.block(j*1.232,3.615,1.838,.771,.028,2.231,0xf7ad5f,'shade')
  }
  relief(ctx,d,0,3.613,1.719,12.315,2.204,3.366)
  for(const s of pair){
    star(d,s*5.191,4.821,3.346,.437)
    for(let j=0;j<3;j++){
      const x=s*(4.517-j*1.704)
      strut(d,[x,5.766,3.186],[x,6.742,.296],.059)
      strut(d,[x,5.766,3.186],[x,6.036,.296],.031)
    }
    lamp(ctx,...d.world(s*3.077,3.592,3.138),0xff9951,5.992,.17,9.416,2.72,'plate')
    const x=s*8.066
    d.block(x,.021,.465,3.272,6.477,.713,iron,'marble',.122)
    d.block(x,.704,.845,2.521,4.477,.33,brass,'metal',.081)
    print(d,s<0?'voyage':'silks',x,.874,1.047,2.281,4.133)
    relief(ctx,d,x,.009,.544,3.308,6.481,1.031)
    for(const e of pair){
      d.block(x+e*1.402,.377,.861,.173,5.093,.187,brass,'metal')
      d.block(x+e*1.402,.563,.971,.065,4.797,.041,warm,'shade')
    }
    for(let j=0;j<3;j++)marque(d,x,5.311+j*.185,1.023,2.983-j*.656,j===1?ruby:gold,.066,9-j*2)
    star(d,x,6.027,1.031,.503,false)
    const u=s*10.317
    d.block(u,.003,.37,1.027,12.666,1.032,port,'marble',.122)
    relief(ctx,d,u,.006,.603,1.074,12.69,1.177)
    for(let j=0;j<5;j++){
      const v=u+(j-2)*.173,top=14.662-Math.abs(j-2)*1.122
      d.block(v,.267,.982,.143,top-.277,.314,brass,'metal')
      d.block(v,1.227,1.164,.094,top-1.424,.084,j%2===0?warm:ruby,'shade')
    }
    star(d,u,8.023,1.31,.962)
    for(let j=0;j<3;j++)d.block(u,7.421-j*.288,1.244,1.52-j*.244,.112,.112,gold,'shade')
    ctx.glow(...d.world(u,8.032,1.554),ruby,5.428,.16,'plate')
  }
}

// A grille open at counter height, a speaking port, torn numbered
// admissions slips, a brass bell and the ledger under the canopy.
function wicket(ctx,d,s){
  d.at(s*4.113,.009,.086,0,()=>{
    d.block(0,0,.679,3.051,.894,1.436,port,'marble',.263)
    d.block(0,.026,.716,3.122,.157,1.537,coal,'marble',.301)
    d.block(0,.197,.708,3.086,.052,1.483,brass,'metal',.271)
    print(d,'stream',0,.337,1.413,2.419,.383)
    d.block(0,.842,.773,3.201,.163,1.598,brass,'metal',.229)
    d.block(0,.946,.788,3.321,.108,1.666,0x59393d,'marble',.251)
    d.block(0,1.084,.17,2.974,2.357,.174,coal,'marble',.052)
    for(let j=0;j<28;j++){
      const y=1.103+j*.071
      d.block(0,y,.305,2.94,.054,.117,j%3?0x47202f:bronze,'metal')
    }
    for(const e of pair) {
      d.column(e*1.267,1.049,1.158,.151,2.398,brass,'metal',.147,10)
      d.column(e*1.267,1.049,1.158,.186,.23,bronze,'metal',.171,10)
      for(let j=1;j<=9;j++) {
        const x=e*.124*j
        const off=j<5?Math.sqrt(.295-x*x):0
        const upper=j<3?1.84+off*.43:1.293
        const lower=j<3?1.84-off*.43:1.293
        if(j<3)strut(d,[x,1.293,1.21],[x,lower,1.21],.013)
        strut(d,[x,upper,1.21],[x,2.758,1.21],.016)
      }
      d.block(e*.927,2.179,1.226,.053,.587,.048,bronze,'metal')
      for(let j=0;j<3;j++){
        strut(d,[e*(.712+j*.169),2.737,1.258],[e*(.311+j*.169),2.317,1.258],.016,gold)
      }
    }
    d.block(0,1.267,1.214,2.639,.045,.035,brass,'metal')
    wheel(d,0,1.84,1.237,.291,.047,coal,'metal',20)
    hoop(d,0,1.84,1.257,.286,.066,brass,'metal',20)
    hoop(d,0,1.84,1.252,.191,.014,bronze,'metal',20)
    for(let j=-2;j<=2;j++){
      const h=.163-.017*j*j
      d.panel(j*.063,1.84-h,1.259,.016,h*2,gold,'metal')
    }
    d.block(0,2.714,.673,3.177,.876,1.473,iron,'marble',.25)
    print(d,'price',0,2.723,1.434,2.144,.834)
    for(const e of pair)star(d,e*1.244,3.153,1.444,.195)
    d.block(0,2.677,.747,2.397,.044,1.031,warm,'shade')
    lamp(ctx,...d.world(0,2.644,1.413),gold,2.024,.15,3.141,1.08,'plate')
    d.at(s*.648,1.057,.986,.185*s,()=>{
      d.block(0,0,0,.462,.068,.467,port,'velvet',.023)
      for(let i=0;i<4;i++)d.block(0,.019+i*.008,.233,.435,.004,.004,0xdaa164,'shade')
      for(let j=0;j<2;j++)d.block(0,.073,(j-.5)*.312,.42,.004,.012,gold,'metal')
    })
    for(let j=0;j<3;j++)d.at(s*(.263+.037*j),1.059+j*.004,1.433,-.43*j,()=>{
      d.block(0,0,0,.186,.003,.089,j%2?warm:ivory,'shade')
      for(let k=0;k<7;k++)d.block(k*.016-.071,.0032,0,.004,.0004,.043,coal,'shade')
    })
    d.column(-s*.787,1.052,1.372,.119,.025,coal,'metal',.117,12)
    d.ball(-s*.787,1.088,1.372,.102,.069,.102,gold,'metal',10)
    d.column(-s*.787,1.153,1.372,.014,.045,bronze,'metal',.028,8)
    relief(ctx,d,0,.01,.816,3.24,3.546,1.616)
  })
}

export function palace(ctx,d){
  shell(ctx,d)
  bridge(ctx,d)
  canopy(ctx,d)
  for(const s of pair)wicket(ctx,d,s)
}
