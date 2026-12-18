import { beat } from './score.js'

// Twelve on the Meridian. A four-beat mechanical pickup and a bell
// on each of the twelve sounding bars. The B-flat of the clock threads
// the changes, including the altered thirteenth in the eighth bar.
const voices=[
  // bass, left hand, three upper notes, low bow, high bow
  [34,50,55,60,65,67,74], // B♭6/9
  [39,50,55,58,65,67,77], // E♭maj9
  [31,53,57,58,62,69,74], // Gm9
  [36,51,55,58,62,67,75], // Cm9 → F13
  [38,53,57,58,62,69,77], // B♭maj7/D
  [39,50,55,58,65,70,79], // E♭maj9
  [36,51,55,58,62,67,75], // Cm9
  [38,54,58,60,63,66,75], // D7(♭9, ♭13)
  [31,53,57,58,62,69,77], // Gm9
  [39,54,58,60,65,66,75], // E♭m6/9
  [29,51,58,60,67,67,75], // F9sus → F7♭9
  [34,50,55,60,65,67,74]  // B♭6/9
]

// Concert pitches. The scoops and rests leave space for the clock,
// the ascending fans and the two toasts at the starts of bars 6 and 10.
const horn=[
  [[2.49,58,.46,-61],[3.11,60,.39],[3.68,62,.29]],
  [[.07,65,1.72,-40],[2.03,63,.55],[2.716,62,.724],[3.68,58,.29]],
  [[.043,62,2.34,-33],[2.76,60,.347],[3.23,58,.57,-16]],
  [[.056,55,.756,-37],[1.04,58,.56],[1.69,62,.33],[2.084,60,.88,-46],[3.216,57,.61]],
  [[.107,58,1.88,-54],[2.49,60,.423],[3.061,62,.426],[3.652,65,.297]],
  [[.116,67,2.46,-56],[2.822,65,.298],[3.236,63,.51,-14]],
  [[.141,62,.88,-31],[1.281,58,.51],[2.138,55,.91],[3.472,58,.411,-28]],
  [[.073,60,1.24,-54],[1.739,63,.38],[2.24,66,.64,-19],[3.576,69,.321,-21]],
  [[.053,70,1.659,-38],[1.782,69,.242],[2.097,67,1.53,-22]],
  [[.217,66,1.29,-18],[1.659,65,.334],[2.128,63,1.45,-29]],
  [[.114,60,.755,-32],[1.149,58,.72],[2.174,57,1.,-44],[3.34,60,.511]],
  [[.047,62,.479,-20],[.672,65,.314],[1.104,70,2.911,-56]]
]

export function midnightScore() {
  const result=[]
  function play(voice,pulse,key,duration,gain,bend=0) {
    if(voice==='piano')gain*=1.24
    if(voice==='tenor')gain*=1.086
    result.push({voice,key,start:pulse*beat,length:duration*beat,gain,bend})
  }
  function chord(t,notes,length,level,spacing=.031) {
    notes.forEach((k,j)=>play('piano',t+j*spacing,k,length,level*(j===notes.length-1?1.17:.82)))
  }
  // Spring, escapement, three turns of the key, then the latch.
  for(let k=0;k<3;k++) {
    for(let j=0;j<13;j++) {
      const hand=j/12
      const at=.548+.78947*k+.65*(hand+.055*Math.sin(hand*Math.PI*2))
      play('ratchet',at/beat,58.7+Math.sin(j*4.28+k)*.86,.091,.127*(1-.21*hand))
    }
    play('tick',(1.209+.78947*k)/beat,49,.186,.147)
  }
  play('tick',2.933/beat,43,.23,.214)
  play('tick',2.967/beat,62,.166,.23)
  play('bow',2.277,65,2.41,.037,-28)
  play('bow',2.799,70,2.27,.043,-17)
  for(let i=0;i<12;i++) {
    const v=voices[i],p=4*(i+1)
    const next=voices[(i+1)%12]
    const last=i===11
    const lift=last?1.22:i===0?.77:i===5?.98:1.
    for(const [t,key,length,bend] of horn[i]) {
      const gain=.132*(length<.47?.756:1)*(last?.974:1)
      play('tenor',p+t,key,length,gain,bend)
    }
    // Piano supports the low strokes, then trades the high end of the
    // phrase with a silver mallet, doubling the quick fans in the sky.
    chord(p+(i%2?.093:.043),v.slice(1,5),last?4.26:1.771,lift*.047)
    if(i===3)chord(p+2.07,[51,57,60,62],1.122,.041)
    else if(i===10)chord(p+1.941,[51,54,57,60,63],1.048,.044)
    else if(!last&&i!==0&&i!==5)chord(p+(i%2?2.53:2.28),v.slice(2,5),.773,.032)
    play('bow',p+.099,v[5],last?4.58:3.619,.053*lift,-13)
    play('bow',p+(last?.86:.317),v[6],last?4.62:3.248,.047*lift,-17)
    if(i===3||i===6||i===10) {
      const keys=[v[2],v[3],v[4],v[2]+12,v[3]+12,v[4]+12]
      keys.forEach((key,j)=>{
        const t=p+2.517+j*.227
        play('piano',t,key,.685,.026+j*.0021)
        if(j%2===0)play('vibes',t+.042,key,1.081,.025)
      })
    }
    // Slow two in the rhythm section. A bass pickup across the barline
    // anticipates the higher answering phrase in the second half.
    play('bass',p+.013,v[0],last?2.672:1.62,.151*lift)
    if(!last) {
      const step=i===3?29:v[0]+(v[0]>36?-5:7)
      play('bass',p+2.017,step,i===3||i===7?.79:1.374,.112)
      if([3,4,7,10].includes(i))play('bass',p+3.082,next[0]+1,.734,.089)
    } else {
      play('bass',p+2.012,34,3.981,.106)
    }
    if(i>0) {
      play('kick',p+.018,45,.186,last?.046:.032)
      if(!last)play('kick',p+2.011,44,.147,.023)
      for(let j=0;j<(last?2:4);j++) {
        const air=Math.sin(i*.32+j*2.23)
        play('brush',p+j+.046+.014*air,j%2?65:59,.781,.0096+.0028*air)
        if(j%2)play('ride',p+j+.022,59,last?1.86:.737,last?.015:.0087)
        if(!last&&j%2)play('brush',p+j+.659,57,.21,.006)
      }
    }
  }
  const answers=[
    [4.38,70],[5.12,74],[6.11,77],
    [10,79],[10.77,74],[11.58,70],[12.06,74],
    [16,67],[16.75,70],[17.5,74],
    [24.036,79],[24.468,75],[25.037,74],[25.72,70],
    [28,77],[28.5,75],[29,74],[29.5,70],[30,67],
    [35,69],[35.56,72],[36,74],[38.02,77],
    [40.07,78],[40.69,75],[42.143,70],[43.039,65],
    [46.48,72],[47.161,69],[48,70],[48.42,74],[49.131,77]
  ]
  for(const [t,key] of answers)play('vibes',t,key,1.242,.0315)
  chord(49.069,[58,62,65,67,72,77],3.68,.047,.067)
  for(const [j,key] of [62,65,67,70,74,77,79,82].entries()){
    play('piano',51.184+j*.273,key,2.242,.035-j*.0014)
    if(j===7)play('vibes',51.196+j*.273,key,2.46,.032)
  }
  return result.sort((a,b)=>a.start-b.start)
}
