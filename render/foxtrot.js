// Midnight Turn • E-flat major, 32 bars. The first and second sections
// share an opening call. Its answer changes when the strings take the lead.
import { beat } from './score.js'

// The bass, four piano voices, then a pair of sustained string tones.
const changes={
  Eb:[39,55,58,62,65,67,74], Cm:[36,51,55,58,62,67,75],
  Fm:[29,51,56,60,67,68,75], Bb:[34,50,56,60,67,68,74],
  Gm:[31,53,58,62,69,65,74], C7:[36,52,55,58,61,64,73],
  Db:[37,53,56,60,63,65,75], Eb7:[39,55,58,61,65,67,73],
  Ab:[32,55,60,63,70,67,72], Abm:[32,54,59,63,70,66,71],
  D7:[38,54,57,60,63,66,75], G7:[31,53,56,59,62,65,71],
  F7:[29,51,57,60,67,69,75], Gb:[30,52,58,61,68,64,73],
  Eb6:[39,55,58,60,65,67,72]
}
const form=[
  'Eb','Cm','Fm','Bb', 'Gm','C7','Fm','Bb',
  'Eb','Cm','Db','Eb7','Ab','Abm','Fm','Bb',
  'Cm','G7','Cm','F7', 'Ab','D7','Gm','Bb',
  'Eb','Cm','Fm','Bb', 'Gm','Gb','Fm','Eb6'
]

// [onset, concert pitch, duration, dynamic, portamento in cents].
const tune=[
  [[.32,67,1.11,.88,-87],[1.66,70,1.52,1,-42],[3.44,67,.41,.79,-8]],
  [[.05,63,1.97,.93,-39],[2.64,62,.31,.64,-29],[3.00,63,.79,.89,-8]],
  [[.05,68,.98,1,-71],[1.35,67,.47,.79,3],[1.98,65,1.61,.85,-32]],
  [[.67,62,.73,.75,-29],[1.68,63,.34,.66,-11],[2.04,65,.83,.87,-18],[3.32,62,.36,.73,5]],
  [[.04,58,2.15,.92,-74],[2.66,62,.31,.79,-26],[3.13,65,.61,.82,-11]],
  [[.06,64,1.59,.98,-16],[1.97,67,.56,.81,-18],[2.79,70,.87,.91,-31]],
  [[.14,72,1.23,1,-62],[1.67,68,.47,.83,4],[2.36,65,1.09,.85,-19]],
  [[.11,62,2.17,.95,-44],[2.71,65,.43,.82,-21],[3.37,70,.54,.68,-31]],

  [[.20,67,1.39,.95,-55],[1.97,70,1.36,1,-41],[3.61,67,.26,.72,-12]],
  [[.1,63,2.31,.90,-23],[2.73,67,.33,.70,-20],[3.11,70,.57,.81,-28]],
  [[.03,68,.87,.94,-39],[1.01,65,.54,.81,-8],[1.81,63,1.67,.89,5]],
  [[.48,61,.81,.88,-32],[1.68,58,.32,.73,-17],[2.07,61,.79,.88,-58],[3.39,65,.39,.74,-21]],
  [[.03,67,1.1,.88,-45],[1.36,68,.72,.88,1],[2.58,72,1.15,1,-41]],
  [[.04,71,1.49,.94,-26],[1.98,68,.74,.90,-12],[2.91,66,.58,.77,-6]],
  [[.05,65,1.64,.98,-22],[2.12,63,.58,.69,-10],[3.04,60,.58,.75,-19]],
  [[.12,62,2.93,.93,-58]],

  [[.12,63,1.42,.92,-40],[1.73,67,.38,.79,-7],[2.31,72,1.44,1,-49]],
  [[.13,71,1.48,.84,3],[1.99,68,.51,.67,-26],[2.68,67,1.04,.80,-12]],
  [[.31,63,.76,.80,-59],[1.29,62,.51,.7,-15],[2.04,60,1.39,.88,-33]],
  [[.62,57,.51,.72,-27],[1.66,60,.35,.71,-30],[2.07,63,1.52,.89,-32]],
  [[.08,67,.85,.83,-28],[1.14,68,1.69,1,-69],[3.10,67,.61,.73,-6]],
  [[.08,66,1.56,.92,5],[1.91,63,.67,.79,-12],[2.89,62,.69,.84,-36]],
  [[.02,65,1.44,.91,-61],[1.74,67,.34,.67,-18],[2.28,70,1.43,.93,-37]],
  [[.01,68,2.14,.88,-22],[2.71,65,.53,.8,-28],[3.47,62,.31,.68,-12]],

  [[.3,67,1.09,.9,-64],[1.66,70,1.49,1,-34],[3.44,67,.45,.77,-11]],
  [[.04,63,1.91,.95,-39],[2.66,62,.31,.69,-19],[3.02,63,.79,.87,-7]],
  [[.05,68,1.11,1,-71],[1.44,67,.44,.75,4],[2.02,65,1.61,.89,-31]],
  [[.68,62,.71,.79,-31],[1.67,63,.33,.66,-8],[2.07,65,.81,.86,-15],[3.31,62,.31,.72,4]],
  [[.13,58,1.23,.81,-42],[1.62,62,.43,.73,-24],[2.11,65,1.61,.84,-21]],
  [[.12,64,1.63,.89,-36],[2.08,61,.64,.76,-7],[2.97,58,.62,.71,-18]],
  [[.07,60,.63,.91,-78],[.89,63,.68,.79,-30],[1.86,68,1.37,.96,-41],[3.56,65,.33,.7,-12]],
  [[.05,63,3.18,.95,-53]]
]

function writer(events) {
  return (voice,onset,key,duration,gain,bend=0)=>
    events.push({voice,start:onset*beat,key,length:duration*beat,gain,bend})
}

export function foxtrotBar(number) {
  const section=Math.floor(number/32)%3
  const i=number%32, bar=i%8
  const notes=changes[form[i]], after=changes[form[(i+1)%32]]
  const air=Math.sin(number*2.736+.52)
  const events=[], add=writer(events)
  const [root,first,second,third,top,lowString,highString]=notes
  const strings=section===1 && i<16
  const solo=section===2 && i>=8 && i<24

  const melody=tune[i]
  for(let j=0;j<melody.length;j++) {
    const [onset,key,length,strength,scoop]=melody[j]
    const loose=.021+.014*air
    if(strings) {
      add('bow',onset+loose,key+12,length+.064,.070*strength,scoop*.34)
      if(length>.91)add('piano',onset,key,length*.93,.051*strength)
    } else if(solo) {
      add('piano',onset,key+12,length+.26,.083*strength)
      if(!j)add('vibes',onset+.043,key,length+.33,.041*strength)
    } else {
      const room=(melody[j+1]?.[0]??3.995)-onset
      if(!j&&onset>.16 && bar!==0)add('tenor',onset-.128,key-1,.12,.061,-44)
      add('tenor',onset+loose,key,Math.min(room-.029,length+.109),.124*strength,scoop)
    }
  }

  // A close voicing, brushed in slightly from the bass. The mallet
  // answers the sax in the rests, then doubles the occasional upper note.
  const delay=[.055,.276,.047,.088,.227,.091,.042,.327][bar]
  for(let k=1;k<=4;k++) {
    add('piano',delay+.018*k,notes[k],bar%2?1.32:1.92,.045*(k===4?1.02:.81))
  }
  if(bar===1||bar===3||bar===5) {
    add('piano',2.56,first,.67,.029)
    add('piano',2.596,third,.73,.036)
    add('piano',2.63,top,.79,.038)
  }
  if([0,2,4,7].includes(bar)) {
    const at=bar===7?2.81:2.23
    add('vibes',at,third+12,1.04,.029)
    add('vibes',at+.53,top+12,.82,.024)
    add('piano',at+.51,second+12,.68,.04)
  }
  const phraseEnd=(bar===7 || bar===3)
  add('bow',.02,lowString,phraseEnd?2.18:3.56,strings?.031:.052,-18)
  if(!strings) {
    add('bow',bar%2?.326:.082,highString,phraseEnd?2.47:3.41,.046,-12)
    if(phraseEnd)add('bow',2.65,after[6]-(after[6]>74?2:1),1.17,.041,-11)
  }
  if(solo && phraseEnd)add('tenor',2.227,third,1.507,.087,-74)

  // Two easy steps and the smaller passing steps in between.
  const fifth=root+(root>36?-5:7)
  add('bass',.014,root,1.67,.145)
  add('bass',2.025,fifth,phraseEnd?.88:1.39,.106)
  if(phraseEnd)add('bass',3.102,after[0]+(root<after[0]?-1:1),.72,.082)
  if(bar===4||bar===6)add('bass',1.197,second-24,.46,.064)
  for(let k=0;k<4;k++) {
    const sweep=Math.sin(k*2.21+bar*.447+air*.27)
    add('brush',k+.041+.018*sweep,k%2?65:59,k%2?.73:.92,(k%2?.011:.0075)*(1+.217*sweep))
    if(k%2)add('ride',k+.018,59,.59,.007)
    if(k%2 && bar!==7)add('brush',k+.647,57,.19,.006)
  }
  add('kick',.004,45,.174,.034)
  add('kick',2.01,43,.141,.023)
  return events.sort((a,b)=>a.start-b.start)
}

export function turnOrnament(firstBeat) {
  const bar=Math.floor(firstBeat/4)%32
  const notes=changes[form[bar]], next=changes[form[(bar+1)%32]]
  const events=[],add=writer(events)
  // One rising sweep follows the joined hands. The last two notes settle
  // on the following chord as the dancers step back into closed position.
  const keys=[notes[1],notes[2],notes[3],notes[4],notes[2]+12,notes[3]+12,notes[4]+12]
  for(let j=0;j<keys.length;j++) {
    const at=.444+j*.223
    add('piano',at,keys[j],.68,.028+.003*j)
    if(j%2===0)add('vibes',at+.034,keys[j],1.36,.017+.002*j)
  }
  add('bow',1.361,notes[4]+12,2.413,.041,-39)
  add('vibes',3.23,notes[3]+12,1.19,.039)
  add('vibes',4.064,next[4]+12,1.72,.052)
  add('piano',4.092,next[3]+12,1.55,.041)
  add('vibes',5.621,next[2]+12,1.14,.027)
  return events.sort((a,b)=>a.start-b.start)
}
