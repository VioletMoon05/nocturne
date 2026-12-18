// After the Last Tram • a 32-bar ballad in D minor.
// Note numbers are concert pitch, so the score can drive either the sampled
// quartet or the fallback synthesizers. Time within a bar is measured in beats.
export const beat = 60 / 76

// Bass root followed by a close voicing for the right hand.
const chords = {
  Dm9: [38,53,57,60,64], G13: [31,53,57,59,64],
  C9: [36,52,55,58,62], Cmaj9: [36,52,55,59,62],
  Fmaj9: [29,52,55,57,60], Em7b5: [40,50,55,58,64],
  A7b9: [33,49,55,58,64], Dm6: [38,53,57,59,64],
  A7alt: [33,49,55,60,65], Bb13: [34,50,56,60,67],
  Am9: [33,52,55,59,60], Ab13: [32,54,58,60,65],
  Gm9: [31,53,57,58,62], D7b9: [38,54,57,60,63],
  Bbmaj9: [34,50,57,60,65], F6: [29,50,55,57,60],
  C13: [36,52,58,62,69], Dm11: [38,53,55,60,64],
}

export const changes = [
  'Dm9','G13','Cmaj9','Fmaj9','Em7b5','A7b9','Dm6','A7alt',
  'Dm9','Bb13','Am9','Ab13','Gm9','A7alt','Dm9','D7b9',
  'Gm9','C13','Fmaj9','Bbmaj9','Em7b5','A7alt','Dm9','A7b9',
  'Dm9','G13','Cmaj9','F6','Em7b5','A7alt','Dm6','Dm11'
]

// [start, pitch, duration, accent, entry bend in cents]. Rests alternate
// with longer held notes, leaving real breathing space for the reed player.
const head = [
  [[.17,69,1.54,1,-52],[1.81,67,.32,.67,-8],[2.22,65,.82,.78,-17],[3.14,64,.52,.60,5]],
  [[.57,62,.45,.82,-64],[1.04,64,1.85,.83,-19]],
  [[.08,67,.94,.83,-26],[1.13,69,.35,.67,6],[1.61,71,1.42,.77,-30],[3.26,67,.54,.64,-11]],
  [[.06,64,2.49,.78,-45]],
  [[.61,62,.62,.73,-28],[1.56,65,.44,.75,-8],[2.08,67,.88,.87,-22],[3.07,70,.64,.78,-31]],
  [[.05,69,.74,.91,-12],[.97,64,.57,.68,6],[1.68,61,.48,.75,-18],[2.3,58,.61,.62,4]],
  [[.04,62,2.71,.83,-83]],
  [[2.53,60,.28,.62,-24],[2.94,61,.61,.68,-16],[3.63,64,.31,.75,5]],

  [[.03,69,1.38,.92,-17],[1.62,67,.38,.70,3],[2.11,65,1.42,.86,-22]],
  [[.07,62,.73,.72,-19],[1.08,60,.42,.69,1],[1.67,58,1.22,.67,-28]],
  [[.59,59,.39,.68,-64],[1.06,60,1.16,.75,-33],[2.44,64,.81,.74,-18]],
  [[.11,63,1.63,.78,-38],[2.08,60,.43,.66,1],[2.69,58,.94,.69,-12]],
  [[.09,57,.62,.69,-11],[.82,58,.31,.74,8],[1.24,62,1.71,.89,-34]],
  [[.52,60,.59,.79,-27],[1.25,61,.42,.81,-18],[1.83,64,.94,.85,-12],[3.09,65,.46,.67,4]],
  [[.05,62,2.19,.80,-37]],
  [[1.59,63,.47,.64,-14],[2.17,66,.72,.81,-31],[3.05,69,.78,.82,3]],

  [[.08,70,2.38,1,-39],[2.67,69,.51,.69,1],[3.32,67,.49,.82,-12]],
  [[.06,64,.75,.84,-28],[1.02,62,.44,.66,6],[1.62,60,1.14,.73,-31]],
  [[.15,65,.95,.84,-42],[1.38,67,.40,.77,-16],[1.97,69,1.58,.88,-23]],
  [[.03,72,.76,1,-37],[.91,69,.83,.82,-19],[1.92,65,1.62,.79,-29]],
  [[.52,64,1.04,.75,-21],[1.74,62,.63,.72,3],[2.49,58,.92,.71,-12]],
  [[.14,57,1.17,.72,-29],[1.77,60,.56,.78,-16],[2.4,61,.44,.75,-21],[3.19,64,.56,.72,-11]],
  [[.09,65,2.12,.91,-46],[2.62,64,.57,.64,-7],[3.27,62,.49,.71,5]],
  [[.18,61,1.32,.75,-62],[2.52,64,.47,.68,-12],[3.16,67,.64,.81,-22]],

  [[.05,69,1.69,.95,-48],[1.95,67,.43,.71,8],[2.51,65,.70,.79,-22],[3.34,64,.46,.67,-9]],
  [[.52,62,.43,.69,-47],[1.05,64,1.60,.81,-21]],
  [[.18,67,1.05,.83,-32],[1.48,71,.49,.71,-7],[2.13,69,.61,.75,-33],[2.94,67,.81,.69,-16]],
  [[.09,65,1.88,.84,-37],[2.46,64,.62,.66,-9],[3.29,62,.38,.59,3]],
  [[.15,58,1.19,.67,-25],[1.73,62,.71,.75,-12],[2.62,67,.95,.82,-24]],
  [[.07,65,.68,.81,-39],[.96,64,.45,.73,6],[1.63,61,1.13,.76,-18],[3.15,57,.56,.63,-3]],
  [[.07,62,3.39,.87,-68]],
  [],
]

export function scoreBar(number) {
  const bar = number%32
  const variation = (number>>5)%3
  const chord = chords[changes[bar]]
  const next = chords[changes[(bar+1)%32]]
  const looseness = Math.sin(number*7.329 + 14.723)
  const events = []
  const add = (voice,start,key,length,gain,bend = 0) =>
    events.push({voice,start:start*beat,key,length:length*beat,gain,bend})

  const phrase = head[bar]
  const pianoChorus = variation===1 && (bar < 8 || (bar>=16 && bar<24))
  const response = variation===2 && bar<24
  for (let j=0;j<phrase.length;j++) {
    const [start,key,duration,gain,bend]=phrase[j]
    if (pianoChorus) {
      add('piano',start,key+12,duration*1.25,.092*gain)
      if (duration > .9) add('piano',start+.014,key,duration*.96,.058*gain)
    } else if (response) {
      // The third chorus trades two bars at a time with the vibraphone.
      const k=chord[1+((j+bar+2)%4)]
      if (bar%4<2) add('vibes',start,k+12,duration+.57,.063*gain)
      else add('tenor',start+.039,k+(k<57?12:0),duration+.092,.112*gain,1.45*bend)
    } else {
      const onset=start+.048+looseness*.014
      const room=(phrase[j+1]?.[0]??4.07)-start
      const sustain=Math.min(room-.035,duration+.119)
      const grace=(bar%8===1 || bar%8===5) && !j && onset>.28
      if (grace) add('tenor',onset-.142,key-1,.114,.070*gain,-32)
      add('tenor',onset,key,sustain,.143*gain,bend*(duration>.7?1.64:1.17))
    }
  }

  const chordHit = (at,length,gain,skip = 0) => {
    for (let i=1; i<chord.length; i++) {
      if (i===skip) continue
      add('piano',at + .011*i,chord[i],length,gain*(i===4?1.12:.85))
    }
  }
  const anticipations = [.044,.255,.075,.025,.192,.052,.026,.133]
  chordHit(anticipations[bar%8],bar%2?1.45:2.14,.046)
  if (bar%4===1 || bar%4===3) chordHit(2.62,.82,.032,2)
  if (bar%4===0 || bar%8===5) {
    const extension=bar%4===0?chord[4]+12:chord[3]+12
    add('piano',1.672+.018*looseness,extension,.724,.041)
    add('piano',2.02,chord[3]+12,.683,.032)
    add('vibes',2.036,chord[3]+12,1.104,.026)
  }
  if (!response && (bar%4===1 || bar%4===3)) {
    add('vibes',2.724+.024*looseness,chord[3]+12,1.13,.036)
    add('vibes',3.212,chord[4]+12,.82,.029)
  }
  if (!pianoChorus && (bar%4===3 || bar%8===6)) {
    add('piano',2.215,chord[2]+12,.57,.052)
    add('piano',2.643,chord[3]+12,.61,.049)
    add('piano',3.049,chord[4]+12,.89,.047)
  }
  if (pianoChorus && (bar%4===1 || bar%4===3)) {
    add('tenor',2.64,chord[4],1.054,.067,-51)
  }

  const root = chord[0]
  add('bass',.01,root,1.74,.166)
  const fifth = root + (root>36?-5:7)
  if (bar%4===3 || variation===1) {
    add('bass',1.15,chord[1]-12,.73,.092)
    add('bass',2.04,fifth,.85,.118)
    add('bass',3.02,next[0]+(fifth<next[0]?-1:1),.73,.092)
  } else add('bass',2.04,fifth,1.49,.124)

  for (let j=0; j<4; ++j) {
    add('brush',j+.024,j%2?67:59,.85,j%2?.015:.010)
    if (j%2) add('ride',j+.047,60,.57,.011)
    if (j%2 && bar%3) add('ride',j+.642,59,.35,.008)
  }
  add('kick',0,44,.17,.032)
  add('kick',2.05,43,.16,.023)
  return events.sort((a,b)=>a.start-b.start)
}

// The Royale's accompanist plays a solo reduction in the same key, on the
// same clock. The two arrangements can overlap gently in the foyer.
export function matineeBar(number) {
  const bar=number%32
  const chord=chords[changes[bar]]
  const events=[]
  const hit=(start,key,length,gain)=>events.push({
    voice:'piano',matinee:true,start:start*beat,key,length:length*beat,gain
  })
  const bass=chord[0]+(chord[0]<31?24:12)
  hit(.006,bass,1.56,.096)
  hit(2.03,bass+(bass>47?-5:7),1.16,.078)
  const lift=bar%4===3
  for (const t of [.61,1.065,lift?2.56:2.636,3.04]) {
    const g=t%1<.41?.042:.033
    hit(t,chord[1],.54,g)
    hit(t+.018,chord[t>2?3:2],.61,g*1.12)
    if (t%1<.41) hit(t+.032,chord[4],.68,g)
  }
  const register=(number>>5)%2
  for (const [onset,key,duration,accent] of head[bar]) {
    const note=key+(register===0 || key<61?12:0)
    const t=onset+.034
    hit(t,note,duration*1.15,.131*accent)
    if (duration>1.12) {
      hit(t+.034,note-12,duration*.82,.043*accent)
      if (t+.89<3.91) hit(t+.83,note,.71,.036)
    }
  }
  if (lift) {
    for(let j=0;j<4;j++) hit(3.074+.212*j,chord[1+j]+12,.49,.046)
  }
  return events
}
