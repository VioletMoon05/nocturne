// The Herald. The first impact of each impression is the timing mark
// shared with the animator. The smaller rollers run in quarter turns.
export const pressDurations={sheet:1.734,cylinder:1.702,typing:1.511,returnKey:1.061,wire:3.073}

export function makePressTake(key,{strike,cloth,bell,a,rate,random}) {
  if(key==='sheet'){
    // Press bed, runner, counterweight, then a fresh sheet sliding home.
    for(const [t,f,d,g] of [
      [0,87,.089,.186],[.003,169,.053,.098],[.009,379,.018,.131],
      [.011,782,.022,.06],[.063,62,.096,.132],[.084,186,.019,.103],
      [.17,97,.038,.096],[.218,534,.032,.083],[.238,912,.043,.047],
      [.747,97,.068,.064],[.822,114,.052,.104],[.851,641,.038,.051],
      [1.384,134,.051,.104],[1.403,328,.029,.079],[1.533,1022,.019,.054]
    ])strike(t,f,d,g,-.092)
    cloth(0,.168,.243,.539,.372)
    cloth(.014,.518,.093,.716,.359)
    cloth(.22,.149,.156,.493,.694)
    cloth(.287,.478,.119,.887,.582)
    cloth(.652,.208,.132,.617,.462)
    cloth(.843,.463,.093,.65,.429)
    cloth(1.21,.241,.12,.832,.714)
    cloth(1.397,.104,.177,.68,.836)
    cloth(1.48,.205,.089,.45,.33)
    for(let k=0;k<16;k++){
      const t=.091+.089*k+.008*random()
      strike(t,1417+random()*112,.009,.041)
      strike(t+.007,348+random()*41,.017,.045)
      cloth(t,.023,.076,.577,.9)
    }
  }else if(key==='cylinder'){
    // A soft bearing hum, four pairs of gear teeth, and the rush of the web.
    for(let k=0;k<4;k++){
      const t=.036+.4125*k
      const amount=1-.091*k
      strike(t,197,.079,.094*amount,-.164)
      strike(t+.022,537,.029,.081*amount,-.26)
      strike(t+.074,417,.047,.066*amount)
      strike(t+.212,229,.046,.055*amount,-.07)
      cloth(t,.274,.162*amount,.82,.412)
      cloth(t+.17,.176,.11*amount,.404,.258)
    }
    let roll=0,low=0
    for(let j=0;j<a.length;j++){
      const t=j/rate
      const angle=2*Math.PI*t/1.65
      const envelope=Math.min(1,t/.061,(a.length-j)/(.057*rate))
      roll+=.114*(random()-roll)
      low+=.022*(roll-low)
      const sweep=.836+.099*Math.sin(4*angle)+.064*Math.sin(7*angle)-.086*Math.cos(angle)
      a[j]+=envelope*sweep*(.056*Math.sin(angle*119+.36*Math.sin(6*angle))
        +.021*Math.sin(angle*213)+.12*roll+.224*low)
    }
  }else if(key==='typing'){
    // The type bar and the escapement are separate, slightly offset clicks.
    for(const t of [.026,.152,.239,.449,.551,.714,.791,.927,1.227,1.345]){
      const weight=.816+.187*random()
      strike(t,187+random()*29,.033,.147*weight,-.046)
      strike(t+.0024,409+random()*34,.016,.104*weight)
      strike(t+.0047,930+random()*94,.012,.1*weight)
      strike(t+.033,628+random()*37,.013,.073)
      cloth(t,.036,.198*weight,.34,.782)
      cloth(t+.031,.022,.121,.328,.511)
    }
  }else if(key==='returnKey'){
    bell(1538,.018,.432,1.204)
    cloth(.13,.272,.153,.718,.587)
    for(let j=0;j<11;j++)strike(.142+j*.017,744,.013,.043)
    strike(.397,138,.028,.153,-.149)
    strike(.425,448,.017,.081,-.082)
    cloth(.392,.112,.148,.193,.722)
  }else if(key==='wire'){
    // The telegraph sounder spells CITY. Down and return stops use
    // distinct pitches. This is the lever itself, with no electronic tone.
    const dot=.064
    let at=.021
    for(const word of ['-.-.','..','-','-.--']){
      for(const mark of word){
        const duration=(mark==='.'?1:3)*dot
        strike(at,814,.016,.117)
        strike(at,1571,.011,.082)
        cloth(at,.027,.251,.3,.716)
        strike(at+duration,692,.014,.089)
        strike(at+duration,263,.016,.077)
        cloth(at+duration,.018,.157,.28,.821)
        at+=duration+dot
      }
      at+=2*dot
    }
  }
}

const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function pressReach(x,z){
  const room=ease((x+108.1)/2.461)*ease((-83.94-x)/2.73)*ease((z+12.14)/2.24)*ease((14.06-z)/1.791)
  const lobby=ease((4.18-Math.abs(x+96))/2.86)*ease((20.4-z)/7.34)*ease((z-9.6)/2.27)
  return Math.max(room,lobby*.692)
}

export function createPress(){
  let cycle=-1,copy=-1,morse=-1
  function update(time,play){
    // Retain the active beat across a short step outside and back so a
    // half-played copy cannot sound twice when the listener turns around.
    if(!play)return
    // Schedule just over two mixer ticks ahead. On entering or resuming
    // mid-turn, listen from the current phase rather than replaying a thump.
    const count=Math.floor((time+.126)/1.65)
    if(cycle!==count){
      const offset=count*1.65-time
      play('sheet',-102.8,1.82,5.16,19.31,.219,1,offset)
      play('cylinder',-101.17,1.59,5.22,17.94,.181,1,offset)
      cycle=count
    }
    const bar=Math.floor((time+.015)/1.937)
    if(copy!==bar){
      const pattern=(bar%9+9)%9
      const position=bar*1.937-time
      const left=pattern===0||pattern===2||pattern===3||pattern===4||pattern===8
      if(pattern===4||pattern===7)play('returnKey',left?-90.71:-89.29,1.56,6.7,11.6,.148,1,position)
      else if(pattern!==6)play('typing',left?-90.71:-89.29,1.56,6.7,12.91,.188,
        (left?.912:1.086)+.052*Math.sin(2.575*bar),position)
      copy=bar
    }
    const report=Math.floor((time+1.172)/8.719)
    if(report!==morse){
      play('wire',-90.51,1.331,-3.55,11.73,.181,1,report*8.719-time-1.172)
      morse=report
    }
  }
  return {update}
}
