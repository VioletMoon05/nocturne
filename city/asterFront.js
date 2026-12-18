import { TAU, BRASS, BLACK, CREAM, LIGHT, tint } from './draft.js'
import { lamp } from './ornament.js'
import { label } from './finishes.js'
import { affiche, smallprint, title } from './lithographs.js'
import { arcadeGlass } from './duskExchange.js'
import { windowBox } from './shopwalk.js'
import { plate } from './asterInk.js'
import { paint, stroke } from './lapidary.js'
import { marquee, transom, lintel, sconce, finial } from './asterLights.js'

const both=[-1,1],jade=0x163539,plum=0x482639,midnight=0x121b2d
const bronze=0x764136,honey=0xffb573,mint=0x8af7e8

// Directions are from the gate looking out. The larger wings keep the
// original tenants, their lettering and actual glazed shop windows.
const merchants=[
  {name:25,kind:6,stock:[2,1,3],wall:0x133149,shine:0xade5ff},
  {name:null,kind:3,stock:[4,2,0],wall:0x402639,shine:0xffe3bf},
  {name:26,kind:5,stock:[1,3,2],wall:0x1c303b,shine:honey},
  {name:21,kind:0,stock:[4,3,2],wall:0x412335,shine:LIGHT},
  {name:13,kind:2,stock:[3,1,0],wall:0x172639,shine:0xfba369}
]
function trim(d,x,y,z,w,h,t,c){
  d.block(x,y,z,w,h,t,c,'metal')
}
function fanlight(d,x,w,c){
  const r=w*.48
  d.panel(x,2.97,.077,w,.94,midnight,'metal')
  // Cut an amber or peacock-blue butterfly into the fan. Inner and outer
  // panes share the same lead came, set back from the existing brass ribs.
  const blue=c===0xade5ff
  const base=blue?0x17537a:0x872c22, glow=blue?0x87dcdc:0xffb65b
  const pt=(j,k,z)=>[x+Math.sin(j*.209)*r*k,2.96+Math.cos(j*.209)*.871*k,z]
  for(let j=-6;j<6;j++){
    const left=j%2?.59:.82,right=j%2?.82:.59
    const a=pt(j,left,.091),b=pt(j+1,right,.091)
    paint(d,[[x,2.96,.091],b,a],[glow,j%2?base:0x361a2b,j%2?0x361a2b:base])
    paint(d,[a,b,pt(j+1,.974,.091),pt(j,.974,.091)],[base,base,midnight,midnight])
    stroke(d,a[0],a[1],b[0],b[1],.104,.021,BRASS)
    if(j%2)stroke(d,x+(a[0]-x)*.09,2.96+(a[1]-2.96)*.09,a[0],a[1],.107,.019,BLACK)
    d.face([[a[0]-.031,a[1],.115],[a[0],a[1]-.058,.115],[a[0]+.031,a[1],.115],[a[0],a[1]+.058,.115]],glow,'shade')
  }
  for(let j=-3;j<=3;j++){
    const a=j*.418
    const p=x+Math.sin(a)*r,q=2.96+Math.cos(a)*.871
    d.rod([x,2.96,.128],[p,q,.128],.015,BRASS,'metal',4)
    if(j>-3)d.rod([p,q,.128],[x+Math.sin(a-.418)*r,2.96+Math.cos(a-.418)*.871,.128],.012,c,'lamp',4)
  }
  trim(d,x,2.965,.156,.191,.124,.123,BRASS)
}
function door(ctx,d,u,w,c,glass){
  const e=w*.5
  d.panel(u,.18,-.475,w,3,tint(midnight,1.4),'metal')
  plate(d,'shade',u,.24,-.429,w,2.77,0xc79888)
  glass(u,w)
  for(const s of both){
    const k=u+s*e*.5
    trim(d,k,.173,.128,e-.031,.517,.113,midnight)
    d.panel(k,.246,.192,e-.135,.369,bronze,'metal')
    d.panel(k,.267,.198,e-.182,.326,midnight,'metal')
    // Two levels of raised bronze moulding and a recessed lozenge.
    for(const y of [.304,.539])d.panel(k,y,.206,e-.269,.014,BRASS,'metal')
    for(const sign of both){
      const a=k+sign*(e*.5-.139)
      d.panel(a,.314,.206,.018,.231,BRASS,'metal')
      for(let j=0;j<3;j++)d.panel(k+sign*(.198+j*.054),.364+j*.017,.209,.019,.135-.034*j,bronze,'metal')
    }
    for(const [r,z,col] of [[.158,.208,BRASS],[.127,.212,BLACK],[.056,.216,c]]){
      d.face([[k-r,.427,z],[k,.427-r*.61,z],[k+r,.427,z],[k,.427+r*.61,z]],col,'metal')
    }
    for(const z of [u+s*.047,u+s*(e-.043)])trim(d,z,.179,.154,.077,2.847,.096,bronze)
    trim(d,k,2.398,.162,e,.061,.096,BRASS)
    trim(d,k,1.23,.15,e,.046,.082,bronze)
    trim(d,k,2.445,.151,.042,.519,.081,bronze)
    const p=u+s*.156
    trim(d,p,.828,.207,.118,.843,.028,bronze)
    d.panel(p,.852,.225,.086,.796,midnight,'metal')
    d.rod([p,.916,.304],[p,1.548,.304],.027,0xcb9463,'metal',8)
    for(const y of [.93,1.534]){
      trim(d,p,y,.25,.082,.049,.117,BRASS)
      d.column(p,y-.027,.304,.038,.082,bronze,'metal',.038,8)
      for(const h of [-.024,.044])d.column(p,y+h,.304,.04,.018,c,'metal',.04,8)
    }
    // Etched glass key border with a mitred return at each shoulder.
    for(const sign of both){
      const a=k+sign*(e*.5-.097)
      for(const corner of both){
        const base=corner===1?.747:2.352
        const path=[[a,base+corner*.461],[a,base+corner*.102],[a-sign*.096,base+corner*.102],
          [a-sign*.096,base],[k,base]]
        for(let i=1;i<path.length;i++)stroke(d,...path[i-1],...path[i],.183,.015,0x996443)
      }
    }
  }
  // A shallow projecting sill and tile apron. Only the display cases
  // have the continuous dark dado running straight across their feet.
  trim(d,u,.142,.206,w+.132,.071,.298,bronze)
  for(let j=-5;j<=5;j++)d.panel(u+j*w/11,.166,.358,w/11-.014,.025,BRASS,'metal')
  trim(d,u,3.03,.298,w+.174,.093,.793,BLACK)
  trim(d,u,3.07,.326,w+.197,.025,.81,BRASS)
  d.block(u,2.994,.433,w-.088,.041,.399,c,'lamp')
  for(let i=-5;i<=5;i++)trim(d,u+i*(w-.171)/10,2.982,.434,.024,.021,.407,bronze)
  for(const z of [.24,.628])trim(d,u,2.981,z,w-.047,.033,.036,BLACK)
  for(const y of [3.044,3.097])d.panel(u,y,.732,w+.143,.014,BRASS,'metal')
  lamp(ctx,...d.world(u,2.889,.447),c,1.47,.216,4.21,.547,'plate')
}
function blind(d,x,w){
  const n=Math.floor(w/.478)*2+1
  const t=w/n
  for(let j=0;j<n;j++){
    const a=x-w*.5+t*j,b=a+t,c=j%2?0x4d1027:0x873045
    const p=[[a,4.229,.214],[a,3.467,1.931],[b,3.467,1.931],[b,4.229,.214]]
    d.face(p,c,'metal')
    d.face(p.reverse(),tint(c,.493),'metal')
    d.panel((a+b)*.5,3.287,1.93,t,.18,c,'metal')
    d.face([[a,3.467,1.923],[b,3.467,1.923],[b,3.287,1.923],[a,3.287,1.923]],tint(c,.83),'metal')
  }
  for(const s of both){
    const a=x+s*(w*.5-.084)
    d.rod([a,3.046,.246],[a,3.467,1.941],.021,BRASS,'metal')
    d.rod([a,4.229,.214],[a,3.467,1.931],.025,bronze,'metal')
    d.rod([a,3.046,.246],[a,3.766,1.24],.015,BRASS,'metal')
  }
  for(let i=-1;i<=1;i++){
    const p=x+i*w*.249
    d.rod([p,4.193,.221],[p,3.401,1.935],.023,bronze,'metal',5)
    d.rod([p,3.059,.238],[p,3.401,1.935],.017,BRASS,'metal',5)
    d.rod([p,3.059,.238],[p,3.725,1.204],.013,BRASS,'metal',4)
  }
  for(const y of [3.298,3.448])trim(d,x,y,1.932,w+.064,.026,.04,BRASS)
  d.block(x,3.419,1.777,w-.098,.019,.046,honey,'lamp')
}
function display(ctx,d,id,begin,end,stop,glass){
  const {kind,stock,wall,shine,name}=merchants[id]
  const w=end-begin,x=(begin+end)*.5,big=w>7
  // The backboards are inside the building line. No furniture projects
  // through the adjacent public room on either side of the cutting.
  trim(d,x,.008,-.589,w+.007,6.794,.197,midnight)
  trim(d,x,3.99,-.093,w+.012,2.815,.631,wall)
  for(const [y,h,r,c]of [[2.908,.075,.273,bronze],[3.921,.154,.364,midnight],[4.087,.04,.332,BRASS],[4.342,.031,.292,bronze],[5.718,.036,.296,bronze],[6.374,.197,.405,midnight],[6.577,.058,.457,BRASS]]){
    trim(d,x,y,(r-.328)*.5,w,h,r+.328,c)
  }
  stop(x,.068,.162,w,6.73,.393)
  const n=Math.max(1,Math.floor((w-.123)/2.83)),l=(w-.155)/n
  const front=begin+.0775,doorIndex=Math.floor((n-1)/2)
  const picture=n===1?0:id===1?n-1:id===0||id===3?0:-1
  for(let i=0;i<=n;i++){
    const a=front+i*l,edge=i===0||i===n
    const p=edge?.247:.29
    trim(d,a,.073,-.119,p,3.906,.811,wall)
    for(const k of both)d.panel(a+k*.066,.727,.293,.015,2.978,BRASS,'metal')
    trim(d,a,3.741,.025,p+.159,.187,.633,bronze)
    trim(d,a,.134,.087,p+.114,.398,.456,midnight)
    trim(d,a,.563,.089,p+.097,.049,.437,BRASS)
    if(!edge){
      d.rod([a,1.646,.291],[a,2.461,.291],.023,bronze,'metal',4)
      const c=[a,2.107,.314]
      d.rod([a,1.881,.316],c,.009,shine,'lamp',5,.061)
      d.rod(c,[a,2.333,.316],.061,shine,'lamp',5,.009)
    }
    if(i===n)continue
    const u=a+l*.5,r=l-.279
    if(!big||i!==doorIndex){
      trim(d,u,.017,-.053,l-.064,.622,.517,midnight)
      trim(d,u,.217,.173,l-.061,.06,.293,bronze)
      trim(d,u,.604,.171,l-.061,.067,.396,BRASS)
      for(const h of [.316,.547])trim(d,u,h,.228,l-.319,.024,.073,bronze)
      for(const sign of both){
        const x=u+sign*(l*.5-.227)
        d.panel(x,.341,.252,.072,.214,BRASS,'metal')
        d.panel(x,.37,.257,.037,.147,midnight,'metal')
      }
      for(let j=-6;j<=6;j++)d.panel(u+j*(l-.325)/13,.289,.213,.024,.239,bronze,'metal')
    }
    if(i===picture){
      // Violetta's original red bouquet remains at the park-side corner.
      const v=Math.min(1.507,r-.124),h=v*1.375
      const y=1.836-h*.5
      trim(d,u,.365,-.042,r+.009,3.626,.36,wall)
      d.panel(u,y-.082,.151,v+.164,h+.164,BRASS,'metal')
      d.panel(u,y-.052,.159,v+.104,h+.104,BLACK,'metal')
      if(n===1&&id!==2){
        const t=Math.min(v,1.371)
        plate(d,id===3?'balloon':id===1?'garden':'swift',u,y+(h-t)*.5,.176,t,t)
        for(const s of both)d.panel(u,y+h*.5+s*(t*.5+.105),.183,t-.164,.023,BRASS,'metal')
      }else affiche(d,kind,u,y,.176,v,h)
      for(const a of both){
        trim(d,u+a*v*.452,y-.108,.186,.122,.15,.041,BRASS)
        trim(d,u+a*v*.452,y+h-.031,.186,.122,.15,.041,BRASS)
        if(r-v>.481)for(const s of both){
          const bottom=s===-1
          const yy=bottom?y-.059:y+h+.064
          const X=u+a*(v*.5+.107),Z=.186
          d.chain([[u+a*v*.443,yy-s*.011,Z],[X,yy,Z],[X,yy-s*.095,Z],
            [X+a*.103,yy-s*.095,Z],[X+a*.103,yy-s*.661,Z]],.013,BRASS,'metal',4)
        }
      }
      trim(d,u,3.281,.268,v+.247,.098,.398,bronze)
      d.block(u,3.246,.389,v-.109,.044,.112,shine,'lamp')
      lamp(ctx,...d.world(u,3.197,.422),shine,1.24,.167,3.9,.479,'plate')
      continue
    }
    fanlight(d,u,r,shine)
    if(big&&i===doorIndex){
      door(ctx,d,u,r,shine,glass)
    }else{
      const backdrop=kind===5?'alcove':id===0&&i===2?'promenade':'shade'
      plate(d,backdrop,u,.658,-.464,r+.031,2.327,id===0?0xaac2ce:i%2?0xc39489:0xeab68e,!!(i%2))
      glass(u,r,kind,stock[i%stock.length])
      for(const s of both){
        trim(d,u+s*(r*.5-.061),.68,.139,.038,2.266,.112,BRASS)
        trim(d,u+s*r*.267,2.659,.112,.023,.242,.058,bronze)
      }
      trim(d,u,2.695,.129,r,.033,.064,bronze)
      trim(d,u,2.39,.22,1.472,.359,.064,bronze)
      d.panel(u,2.418,.256,1.414,.299,midnight,'metal')
      smallprint(d,kind,i%3,u,2.417,.264,1.24,.277,shine)
      d.block(u,2.85,-.146,r-.171,.026,.33,shine,'lamp')
      if(kind===3&&r>=2){
        windowBox(d,u,9123+i)
        stop(u,.653,.241,2.188,.605,.337)
      }
    }
  }
  if(big&&id===1){blind(d,x,w-.367);stop(x,3.291,1.083,w-.367,1.04,1.728)}
  if(!big&&w>2.3)lintel(d,x,w,id<3)
  const mark=id===3?x-2.716:x
  if(big&&id!==0){
    const m=Math.min(w-.32,5.361)
    trim(d,mark,4.531,.236,m,.987,.143,bronze)
    trim(d,mark,4.574,.284,m-.081,.903,.107,midnight)
    if(name===null)title(d,kind,2,mark,4.645,.345,m-.682,.768,shine)
    else label(d,id===4&&x<0?'RECORDS':name,mark,4.648,.345,m-.582,.761,shine)
    for(const s of both){
      const k=mark+s*(m*.5-.069)
      trim(d,k,4.676,.332,.04,.688,.065,BRASS)
      if(w>9.3)for(let j=-1;j<=1;j++){
        const v=mark+s*(m*.5+.628)
        d.panel(v,5.049+j*.124,.29,.816-.186*Math.abs(j),.019,BRASS,'metal')
      }
    }
  }
  for(const s of both){
    const u=x+s*(w*.5-.348)
    trim(d,u,4.267,.268,.212,1.927,.125,midnight)
    d.panel(u,4.376,.337,.032,1.649,BRASS,'metal')
  }
  if(id===4)for(const y of [4.148,4.25])d.panel(x,y,.25,w,.021,tint(0xff7644,1.87),'lamp')
}

function porter(ctx,d,x,c,high){
  const y=high?2.23:1.883,h=high?1.087:.877
  trim(d,x,y-.189,.448,.267,h+.39,.22,midnight)
  d.column(x,y,.625,.132,h,tint(c,1.45),'lamp',.132,8)
  for(const s of both)trim(d,x+s*.102,y,.726,.021,h,.025,bronze)
  for(const v of [y-.096,y+h]){
    d.column(x,v,.625,.19,.096,bronze,'metal',.18,8)
    d.column(x,v+.04,.625,.192,.017,BRASS,'metal',.192,8)
  }
  sconce(d,x,y,h)
  lamp(ctx,...d.world(x,y+h*.47,.793),c,2.46,.37,5.237,.701,'plate')
}

function lanternBadge(d,w){
  const y=5.674,z=.568
  trim(d,0,4.728,.514,2*w+.305,1.881,.097,midnight)
  const rim=(a,r)=>[Math.cos(a)*r,y+Math.sin(a)*r,z+.054]
  for(let j=0;j<24;j++){
    const a=TAU*j/24
    d.rod(rim(a,.708),rim(a+TAU/24,.708),.018,BRASS,'metal',4)
    const p=rim(a,.629),q=rim(a,.676)
    d.rod(p,q,.015,j%3?bronze:honey,j%3?'metal':'lamp',4)
  }
  for(const s of both){
    for(let j=-3;j<=3;j++){
      const b=Math.abs(j),m=w-.711-b*.158
      d.panel(s*(.752+m*.5),y+j*.136,z+.021,m,.036,b===1?0xf49b58:BRASS,b===1?'lamp':'metal')
    }
    d.rod([0,y+.351*s,z+.031],[0,y,z+.031],.108,bronze,'metal',8,.236)
  }
  d.rod([0,y+.303,z+.034],[0,y-.251,z+.034],.197,tint(CREAM,1.217),'lamp',8,.146)
  for(const s of both)d.rod([s*.139,y+.318,z+.189],[s*.101,y-.264,z+.189],.015,bronze,'metal',4)
  trim(d,0,y-.302,z+.034,.322,.067,.379,BRASS)
  trim(d,0,y+.299,z+.034,.449,.067,.425,BRASS)
  d.rod([0,y-.29,z+.072],[0,y-.525,z+.072],.086,honey,'lamp',6,.013)
}

export function frontage(ctx,d,gate,id){
  const {x,z,a,half:w,offset,street}=gate,high=id<3
  const wall=high?jade:plum,shine=high?mint:honey
  d.at(x,0,z,a,()=>{
    const stop=(x,y,z,w,h,t)=>{
      const [u,v,k]=d.world(x,y,z),side=Math.abs(d.s)>.5
      ctx.nav.wall(u,v,k,side?t:w,h,side?w:t)
    }
    const glass=arcadeGlass(ctx,d,.672,.181,2.917)
    display(ctx,d,id,-12.07-offset,-w-.358,stop,glass)
    display(ctx,d,id,w+.358,12.07-offset,stop,glass)
    const head=high?5.015:3.814,rise=high?.279:.208
    const tread=high?.48:.317
    const shade=high?1.373:.838
    trim(d,0,head+.012,.022,2*w+1.06,6.791-head,1.034,wall)
    stop(0,head,.328,2*w+.836,6.803-head,2.033)
    for(const s of both){
      const u=s*(w+.206)
      trim(d,u,0,.003,.553,6.79,.909,midnight)
      stop(u,.083,.224,.582,6.575,.713)
      trim(d,u,.129,.184,.574,.48,.667,bronze)
      trim(d,u,.61,.184,.582,.066,.714,BRASS)
      for(const h of [-1,0,1]){
        const k=u+h*.144
        d.panel(k,.686,.461,.076,head-.696,bronze,'metal')
        d.panel(k,.695,.47,.022,head-.717,BRASS,'metal')
      }
      porter(ctx,d,u,high?honey:0xff9563,high)
      stop(u,high?2.131:1.783,.637,.377,high?1.286:1.08,.369)
      trim(d,u,head-1.032,.112,.717,.241,.96,bronze)
      for(let j=0;j<3;j++){
        const width=tread*(3-j),k=s*(w+.385-width*.5)
        const y=head-(j+1)*rise
        // The cast shoe owns the soffit. A shared underside with the
        // darker step above it flickers when crossing under the canopy.
        trim(d,k,y+.014,.035,width,rise-.022,1.041,wall)
        d.panel(k,y+.056,.572,width,.041,shine,'lamp')
        trim(d,k,y-.009,.054,width+.068,.048,1.066,BRASS)
        stop(k,y,.032,width,rise,1.05)
      }
      if(!high){
        const b=s*.917
        d.column(b,.122,.166,.111,.123,bronze,'metal',.097,10)
        d.column(b,.243,.166,.098,.031,BRASS,'metal',.085,10)
        d.column(b,.272,.166,.079,.715,midnight,'metal',.063,10)
        for(let i=0;i<10;i+=2){
          const a=i*TAU/10
          d.rod([b+.078*Math.cos(a),.287,.166+.078*Math.sin(a)],
            [b+.063*Math.cos(a),.959,.166+.063*Math.sin(a)],.007,bronze,'metal',4)
        }
        d.column(b,.941,.166,.069,.042,BRASS,'metal',.074,10)
        finial(d,b,.976,.166)
        ctx.nav.wall(...d.world(b,.12,.166),.222,1.086,.222,true)
      }
    }
    const width=2*w+(high?.828:1.002)
    trim(d,0,head,.51,width,.26,shade*1.47,midnight)
    trim(d,0,head+.044,.518,width+.136,.052,shade*1.532,BRASS)
    trim(d,0,head+.171,.518,width+.086,.024,shade*1.518,BRASS)
    marquee(d,w,head,width,shade,high)
    stop(0,head,.51,width,.26,shade*1.5)
    const sign=high?6.472:4.351,h=sign*.12
    const centre=head+.254+h*.5
    trim(d,0,head+.198,.68,sign+.104,h+.117,.632,bronze)
    plate(d,high?'aster':'lantern',0,head+.254,1.002,sign,h)
    for(const s of both){
      for(let j=0;j<3;j++){
        const r=(width-sign)*.5+.198-.138*j
        trim(d,(sign+r)*s*.5,centre+.168*(1-j),.589,r,.061,.178,BRASS)
        d.panel((sign+r)*s*.5,centre+.168*(1-j)+.017,.682,r-.051,.026,shine,'lamp')
      }
      const brace=s*(high?w*.855:w*.93)
      d.rod([brace,head+.218,high?1.062:.934],[brace,6.708,.351],.034,bronze,'metal')
    }
    if(!high)lanternBadge(d,w)
    lamp(ctx,...d.world(0,head-.099,1.007),shine,4.755,.209,6.945,.874,'plate')
    // Direction on the inside of each lintel, visible at the far end
    // of a crossing, including from a driver's seat.
    d.at(0,0,-.505,Math.PI,()=>{
      const length=street.length*.302+.766
      const y=head+(high?.142:.048),h=high?.574:.371
      trim(d,0,y,0,length,h,.085,BLACK)
      label(d,street,0,y+.016,.052,length-.248,h-.033,LIGHT)
      for(const v of [y-.028,y+h+.012])d.panel(0,v,.057,length+.047,.027,BRASS,'metal')
      transom(d,w,y,h,length,high)
    })
  })
}
