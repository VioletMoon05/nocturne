import { cos, sin, tint } from './draft.js'
import { wheel, hoop } from './movement.js'
import { pair, lead, slate, coal, bronze, brass, oxidized, gilt, ivory, mint, lagoon, lapis } from './morrowMechanism.js'
import { regulator } from './morrowRegulators.js'

const amber=0xffab53
function print(d,id,x,y,z,w,h,tone=0xffffff){
  d.panel(x,y,z,w,h,tone,'regulator',d.materials.regulatorUV[id])
}

function ribbon(d,pts,r,c,kind='metal'){
  d.chain(pts,r,c,kind,5)
}

// A deep vaulted surround cut in three registers. The stepped returns
// break up the reflection along the underside, visible from the pavement.
function vault(d,x,y,z,rx,ry,cool){
  const count=24
  const at=(i,r,v)=>{
    const a=i*Math.PI/count
    return [x+(rx+r)*cos(a),y+(ry+r)*sin(a),z+v]
  }
  for(let i=0;i<count;i++){
    function band(r1,r2,z1,z2,tone,kind='metal'){
      d.face([at(i,r1,z1),at(i,r2,z2),at(i+1,r2,z2),at(i+1,r1,z1)],tone,kind)
    }
    band(0,0,-.328,.051,oxidized)
    band(0,.132,.051,.173,bronze)
    band(.132,.199,.173,.169,brass)
    band(.199,.273,.169,.037,i%3?lead:lapis)
    band(.273,.349,.037,.126,i%2?oxidized:slate)
    band(.349,.391,.126,.117,brass)
    band(.391,.391,.117,-.345,bronze)
    band(.204,.221,.176,.176,cool?mint:gilt,'lamp')
    if(i%3===0)d.rod(at(i,.038,.109),at(i,.369,.16),.029,brass,'metal',4,.014)
  }
}

function cabinet(ctx,d,parent,s){
  const moon=s<0,opal=moon?mint:ivory,pop=moon?lagoon:amber
  d.block(0,-3.981,-.928,3.57,5.711,1.749,lead,'ashlar',.11)
  d.block(0,-3.362,-.152,2.855,5.199,.214,lapis,'metal',.05)
  print(d,moon?'west':'east',0,-3.126,-.008,2.393,5.506,tint(0xffffff,1.31))
  d.block(0,-4.051,-.143,3.106,.944,.721,coal,'metal',.139)
  print(d,moon?'sidereal':'solar',0,-3.959,.231,2.975,.733,tint(0xffffff,1.372))
  for(const y of [-4.047,-3.18])d.block(0,y,-.123,3.429,.078,.833,brass,'metal',.051)
  for(const t of pair){
    d.block(t*1.473,-3.136,.014,.603,4.56,.657,oxidized,'metal',.107)
    d.column(t*1.465,-3.097,.27,.227,4.324,bronze,'metal',.161,10)
    const profile=[[-3.108,.241,.267,.208],[.898,.171,.147,.248],[1.052,.184,.247,.288]]
    for(const [y,h,r,taper] of profile)d.column(t*1.465,y,.27,r,h,brass,'metal',taper,10)
    d.rod([t*1.464,-2.946,.489],[t*1.464,.967,.443],.041,pop,'shade',5,.032)
    d.rod([t*1.791,-3.164,.204],[t*1.791,1.67,.174],.052,brass,'metal',5)
    for(let j=0;j<7;j++){
      const y=-2.752+j*.571
      d.rod([t*1.68,y-.085,.295],[t*1.68,y+.086,.295],.039,brass,'metal',5)
      d.ball(t*1.68,y,.326,.045,.061,.053,opal,'lamp',5)
    }
    // Guide wires descend beside the swing, one for each chased weight.
    const x=t*1.07,y=moon?-.67+t*.923:-.847-t*1.023
    for(const k of pair)d.rod([x+k*.06,.81,.067],[x+k*.06,y,.067],.012,gilt,'metal',4)
    d.column(x,y-.627,.072,.064,.625,brass,'metal',.086,8)
    for(const v of [-.61,-.07])d.column(x,y+v,.072,.107,.058,bronze,'metal',.098,8)
    d.rod([x,.643,-.072],[x,.643,.094],.117,bronze,'metal',9,.112,true)
  }
  wheel(d,0,1.184,-.081,1.468,1.616,lead,'metal',36)
  for(const [r,z,c]of [[1.067,.063,gilt],[1.025,.049,bronze],[.973,.039,pop]])
    hoop(d,0,1.23,z,r,.031,c,c===bronze?'metal':'shade',48)
  vault(d,0,1.186,.269,1.206,1.206,moon)
  // A tapering crest joins the vertical copper rails above the housing.
  for(let i=-2;i<=2;i++){
    const h=1.771-.36*Math.abs(i),x=.318*i
    d.block(x,2.17,-.417,.291,h,.739,lapis,'metal',.053)
    d.panel(x,2.721,-.038,.081,h-.55,i%2?brass:pop,'shade')
    d.block(x,2.164+h,-.38,.302,.086,.811,bronze,'metal',.042)
    d.ball(x,2.282+h,-.224,.066,.108,.066,opal,'lamp',6)
  }
  d.rod([0,2.502,.331],[0,2.988,.329],.218,brass,'metal',4,.051)
  d.ball(0,2.786,.479,.073,.095,.057,opal,'lamp',6)
  regulator(ctx,d,parent,s)
}

// Inclined steel stays carry the apron. The fascia follows a shallow bow,
// with dark breaks between lights, a brass handrail and turned sockets.
function gallery(d,x,y,z,w,rise,night,bays){
  const globe=night?mint:ivory,grille=night?oxidized:bronze
  const rows=bays*2,half=w*.5
  const front=u=>z+.517*(1-u*u)
  const at=(i,k,v=0)=>{
    const u=i*2/rows-1
    return [x+u*half,y+k,front(u)+v]
  }
  for(let j=0;j<rows;j++){
    const wall=(k,l,c,z1=0,z2=z1,surface='metal')=>
      d.face([at(j,k,z1),at(j+1,k,z1),at(j+1,l,z2),at(j,l,z2)],c,surface)
    const a=at(j,-.097),b=at(j+1,-.097)
    d.face([b,a,[a[0],y-.097,z-1.407],[b[0],y-.097,z-1.407]],grille,'metal')
    // From the pavement the soffit subtends more than the grille. Face
    // its pressed chevrons down and key a small lens into each second bay.
    const bay=(u,v,t)=>[a[0]+(b[0]-a[0])*u,y-.097-t,
      z-1.407+(a[2]+(b[2]-a[2])*u-z+1.407)*v]
    d.rod(bay(.006,.017,.008),bay(.006,.985,.008),.034,bronze,'metal',5)
    d.rod(bay(.006,.026,.038),bay(.006,.966,.038),.009,brass,'shade',4)
    for(const k of pair){
      const u=.5+.417*k
      d.rod(bay(u,.091,.011),bay(.5,.529,.011),.023,brass,'metal',4)
      d.rod(bay(u,.896,.011),bay(.5,.529,.011),.023,brass,'metal',4)
    }
    if(j%2){
      d.ball(...bay(.5,.529,.026),.134,.047,.157,bronze,'metal',6)
      d.ball(...bay(.5,.529,.057),.096,.049,.116,globe,'shade',7)
    }
    wall(-.097,.209,coal)
    d.face([[a[0],y+.261,a[2]],[b[0],y+.261,b[2]],[b[0],y+.261,z-1.407],[a[0],y+.261,z-1.407]],lead,'metal')
    wall(-.097,-.035,brass,.023,.051)
    wall(-.032,.011,grille,.047,0)
    wall(.176,.199,night?lagoon:gilt,.017,.017,'shade')
    wall(.209,.31,brass,0,.05)
    for(const t of [.337,.418,rise]){
      d.rod(at(j,t),at(j+1,t),t===rise?.055:.027,t===rise?brass:grille,'metal',5)
    }
    const a0=at(j,.308),a1=at(j,rise),a2=at(j+.5,(rise+.341)*.5)
    const mid=[at(j+.5,rise-.056),at(j+.913,(rise+.357)*.5),at(j+.5,.435),at(j+.087,(rise+.357)*.5)]
    d.rod(a0,a1,.039,grille,'metal',5)
    ribbon(d,[...mid,mid[0]],.023,brass)
    d.rod(mid[0],mid[2],.014,grille,'metal',5)
    d.ball(...a2,.044,.082,.058,night?gilt:lagoon,'shade',5)
    if(j%2===0){
      const p=at(j+.5,.069,.027)
      d.ball(...p,.047,.048,.044,globe,'lamp',5)
    }
  }
  for(const k of pair){
    const u=x+k*half
    d.block(u,y-.09,z-.671,.122,.41,1.452,grille,'metal')
    for(const v of [.392,rise])d.rod([u,y+v,z],[u,y+v,z-1.399],.04,brass,'metal',5)
    for(const s of [0,-.651]){
      const p=z+s
      d.column(u,y+.23,p,.076,rise-.187,bronze,'metal',.086,7)
      d.ball(u,y+rise+.092,p,.088,.136,.088,globe,'shade',6)
    }
    const q=u-k*.216
    d.rod([q,y-.076,z+.018],[q,y-.791,z-1.716],.107,oxidized,'metal',6,.137)
    d.rod([q,y-.114,z-.576],[q,y-.656,z-1.616],.045,brass,'metal',5)
  }
}

function windows(d,x,y,z,width,n,night){
  const split=width/n
  const w=split*.914,h=w*1.914
  d.block(x,y-.114,z-.31,width+.137,h+.226,.516,lead,'ashlar',.087)
  for(let j=0;j<n;j++){
    const u=x+split*(j+.5-n*.5),seed=1.141*u+23*y
    const v=1.108+.311*sin(seed)+.281*cos(seed*4)
    print(d,'lancet',u,y,z,w,h,tint(night&&j%3===1?0xb6e0ff:0xffebcc,v))
    for(const k of pair){
      if(k===1||j===0){
        d.block(u+k*split*.5,y-.069,z+.071,.134,h+.136,.321,oxidized,'metal',.041)
        d.panel(u+k*split*.5,y+.196,z+.246,.041,h-.39,brass,'metal')
      }
      const p=[u+k*w*.392,y+.61*h,z+.117]
      d.rod(p,[u,y+.936*h,z+.112],.042,brass,'metal',5,.029)
    }
  }
  for(const a of [-.123,h]){
    d.block(x,y+a,z+.056,width+.299,.116,.441,bronze,'metal',.039)
    d.panel(x,y+a+.065,z+.293,width+.217,.028,brass,'metal')
  }
}

// The southern gallery is recessed behind the hands and finials of the
// large planisphere. The rim of the eastern gallery clears the shoulders
// of the owl and passes above the lantern wire on the next block.
export function watchGalleries(ctx,d,parent,main,volume){
  function lookout(x,y,z,w,blue){
    windows(d,x,y,z,w,4,blue)
    const height=w*.25*.914*1.914
    d.block(x,y-.228,z-1.82,w+.108,height+.447,3.023,lead,'ashlar')
    gallery(d,x,y-.293,z+.704,w+.277,1.193,blue,5)
    for(const k of pair){
      const u=x+k*(w*.5+.138)
      d.column(u,y-.254,z+.163,.153,height+.572,oxidized,'metal',.11,8)
      for(const v of [y-.016,y+height-.22]){
        d.column(u,v,z+.161,.166,.113,brass,'metal',.174,8)
      }
      d.rod([u,y+height+.31,z+.157],[u,y+height+.99,z+.157],.116,brass,'metal',5,.014)
      d.ball(u,y+height+.521,z+.157,.112,.104,.113,blue?mint:gilt,'lamp',7)
    }
    volume(x,y-1.231,(z+1.337)*.5,w+.621,height+2.268,z+1.337,true)
  }
  if(main){
    for(const s of pair){
      const x=s*9.614,z=1.763,blue=s<0
      d.at(x,15.112,z,0,()=>cabinet(ctx,d,parent,s))
      d.block(x,10.923,.736,3.849,.193,2.558,bronze,'metal',.221)
      d.block(x,10.973,.816,3.946,.067,2.586,brass,'metal',.231)
      for(let j=-5;j<=5;j++){
        const u=x+j*.307
        d.ball(u,10.893,1.842,.054,.049,.056,blue?mint:ivory,'lamp',6)
      }
      // The west projecting blade sits in front of these windows. Across
      // the doorway the same space belongs to the corner conservatory.
      if(blue){
        windows(d,x,7.52,1.416,3.437,2,true)
        for(const t of pair){
          const p=x+t*1.774
          d.rod([p,10.911,1.939],[p,9.514,.379],.112,brass,'metal',6,.079)
          d.block(p,7.278,.573,.194,3.626,1.233,lead,'ashlar',.062)
        }
        volume(x,7.247,.871,3.761,3.695,1.769,true)
      }
      volume(x,10.794,1.214,3.979,8.629,2.519,true)
      lookout(s*5.501,19.252,1.299,6.422,blue)
    }
  }else{
    for(const s of pair){
      lookout(s*7.461,15.472,1.629,6.126,s>0)
      const p=s*4.484
      d.rod([p,18.497,1.733],[p+s*4.483,14.434,1.71],.187,bronze,'metal',5)
      d.rod([p,18.517,1.923],[p+s*4.483,14.445,1.919],.033,gilt,'shade',4)
    }
    d.block(0,18.211,-.19,10.322,1.976,3.929,lead,'ashlar',.261)
    d.block(0,18.346,1.62,10.051,1.653,.819,coal,'metal',.14)
    print(d,'owl',0,18.475,2.051,9.873,1.422,tint(0xffffff,1.31))
    for(const y of [18.274,19.952]){
      d.block(0,y,1.919,10.376,.193,.629,bronze,'metal',.091)
      d.panel(0,y+.087,2.244,10.223,.041,gilt,'shade')
    }
    for(const s of pair)for(let i=0;i<4;i++){
      const u=s*(5.122+.286*i),h=1.99-.356*i
      d.block(u,18.287,1.661,.248,h,1.343,oxidized,'metal',.053)
      d.panel(u,18.373,2.348,.061,h-.194,brass,'shade')
    }
    volume(0,18.195,1.198,12.316,2.172,2.522,true)
  }
}
