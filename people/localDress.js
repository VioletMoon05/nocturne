import {sin,cos,smooth,tint,TAU} from './form.js'

// A travelling coat cut in the seated pose. The lower hem falls from the
// knees instead of following the standing skirt bone through the bench.
// Coordinates use the regular hip and blouse bind heights, .941 and 1.14.
export function travellingSuit(f,rig) {
  const plum=0x632336,shade=0x280f22,silk=0x932e40
  const suede=0x291620,leather=0x181023,gold=0xd49c64,pearl=0xe6ceaa
  const pair=[-1,1]
  f.at(rig.hip)
  for(const s of pair){
    const x=s*.068
    f.loft([[.427,.028,.045,.381,x],[.487,.031,.042,.378,x],[.543,.028,.034,.379,x],
      [.613,.041,.045,.378,x],[.758,.049,.062,.376,x]],0x584050,12)
    const shoe=[[.393,.044,.092,.469,x],[.405,.046,.099,.468,x],
      [.429,.044,.104,.459,x],[.456,.04,.091,.434,x],[.485,.037,.059,.396,x]]
    f.loft(shoe,(a,j)=>tint(leather,0x643041,.12+.34*Math.max(0,cos(a-.51))**7),16)
    f.loft([[.391,.019,.018,.365,x],[.429,.032,.033,.371,x]],leather,10)
    f.stroke([[x-.033,.458,.444],[x,.478,.458],[x+.033,.458,.444]],.003,gold,5)
    f.oval(x+.027*s,.472,.451,.006,.009,.005,gold,7,4)
  }
  const lower=[
    [.642,.162,.133,.385],[.656,.166,.135,.386],[.777,.152,.127,.38],
    [.847,.161,.242,.269],[.863,.182,.308,.199],[.933,.18,.326,.18],
    [.957,.175,.307,.166],[.979,.169,.273,.136],[.998,.153,.199,.071],
    [1.036,.142,.117,-.002],[1.096,.134,.102,-.003]
  ]
  const tweed=(a,j)=>tint(shade,plum,.45+.29*cos(a-.37)+.155*sin(13*a+j*.33))
  f.loft(lower,tweed,40,(p,a,j)=>{
    const ripple=.011*sin(11*a-.13*j)*(1-smooth(j/9))
    p[0]+=ripple*sin(a)
    p[2]+=ripple*cos(a)
    if(j<3)p[1]+=.013*sin(3*a+.41)
    if(j>5&&j<9)p[1]+=.009*cos(2*a)
  })
  const bodice=(x,y,z)=>[rig.hip,rig.chest,smooth((y-1.016)/.235)]
  f.at(bodice)
  f.loft([[1.016,.158,.143,.009],[1.042,.149,.119,.001],[1.099,.134,.106,0],
    [1.171,.143,.125,.006],[1.237,.156,.149,.012],[1.301,.165,.156,.016],
    [1.352,.163,.142,.014],[1.42,.185,.107,0],[1.449,.182,.101,-.004],
    [1.47,.103,.082,0],[1.494,.07,.07,.001]],tweed,34)
  f.loft([[1.062,.148,.119,0],[1.086,.142,.116,0]],suede,24,null,false)
  f.stroke([[-.035,1.062,.118],[-.035,1.087,.118],[.035,1.087,.118],
    [.035,1.062,.118],[-.035,1.062,.118]],.0032,gold,6)
  for(const s of pair){
    f.at(bodice)
    const path=[[.031,1.207,.163],[.086,1.302,.169],[.128,1.365,.118],
      [.097,1.384,.109],[.143,1.416,.093],[.065,1.494,.059]]
    const fold=path.map(([x,y,z])=>[s*x,y,z])
    for(let j=1;j<fold.length;j++){
      const inner=(j)=>[s*.012,fold[j][1],[.169,.187,.157,.151,.127,.073][j]]
      const points=[inner(j-1),fold[j-1],fold[j],inner(j)]
      f.patch(points,j<4?0x882338:0x50152d,s<0)
    }
    f.stroke(fold,.0021,0xbb735c,5)
    // A contoured sleeve is weighted towards the stationary wrist as it
    // passes the elbow. The evening bag stays between the two gloves.
    f.at((x,y,z)=>[rig.hip,rig.chest,smooth((y-1.108)/.22)])
    const arm=(x,y,z,r)=>[s*x,y,z,r]
    f.sweep([arm(.123,1.403,0,.05),arm(.168,1.418,.012,.071),
      arm(.19,1.369,.024,.065),arm(.199,1.251,.058,.058),
      arm(.207,1.154,.107,.055),arm(.208,1.125,.132,.06),
      arm(.199,1.128,.159,.06),arm(.174,1.132,.197,.056),
      arm(.119,1.13,.271,.041)],.058,tweed,15)
    f.sweep([arm(.131,1.132,.255,.043),arm(.113,1.132,.28,.043)],.043,silk,12)
    f.sweep([arm(.115,1.132,.276),arm(.112,1.132,.281)],.044,gold,12)
    f.at(rig.hip)
    f.sweep([arm(.12,1.131,.266,.03),arm(.093,1.123,.292,.024),
      arm(.076,1.12,.316,.023),arm(.05,1.112,.333,.019)],.023,suede,10)
    for(let j=0;j<4;j++){
      const z=.303+.011*j,y=1.128-.006*j
      f.sweep([arm(.074,y,z,.008),arm(.044,y-.006,z+.01,.008),
        arm(.015+.005*j,y-.012,z+.014,.005)],.007,suede,7)
    }
    f.sweep([arm(.082,1.124,.293,.01),arm(.074,1.143,.315,.009),
      arm(.049,1.14,.319,.007)],.01,suede,7)
  }
  // Clasp, leather gussets, small pearl orchid pinned over the lapel.
  f.at(rig.hip)
  f.loft([[.982,.142,.038,.312],[1.008,.156,.049,.312],[1.077,.148,.044,.312],
    [1.11,.131,.031,.312],[1.115,.126,.026,.312]],leather,24)
  f.stroke([[-.148,1.066,.317],[-.124,1.112,.324],[.124,1.112,.324],[.148,1.066,.317]],.004,gold,6)
  for(const s of pair)f.oval(.008*s,1.122,.329,.008,.009,.006,gold,6,4)
  f.at(rig.chest)
  for(let i=0;i<7;i++){
    const a=i*TAU/7
    f.oval(.102+.021*sin(a),1.398+.021*cos(a),.119,.009,.009,.008,pearl,7,4)
  }
  f.oval(.102,1.398,.125,.013,.013,.008,gold,9,5)
  for(const [h,z] of [[1.157,.139],[1.203,.157],[1.255,.174]])
    f.oval(0,h,z,.0085,.0085,.006,gold,7,4)
}
