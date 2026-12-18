// Render a small bank of reusable one-shots. No network or audio permission
// is required to construct the fallback voices.
const tau = Math.PI*2
export const frequency = n => 440 * Math.pow(2,(n-69)/12)
export const sampleRate = 24000
function rng(seed) {
  return () => (seed=(seed*48271)%2147483647) / 1073741823.5 - 1
}

function tenor(data, f, rate, random) {
  const N = 2048
  const warm = new Float32Array(N)
  const bright = new Float32Array(N)
  // Resonances at the body, bore and bell. We retain even harmonics for
  // a conical woodwind and roll off high partials as the breath relaxes.
  const lobe = (x,center,width) => Math.exp(-((x-center)**2)/(width*width))
  for (let h=1;h<Math.min(32,rate*.43/f);h++) {
    const hz = h*f
    const body = .71 + .86*lobe(hz,520,240) + .48*lobe(hz,1120,400)
    const bite = 1.29*lobe(hz,2010,620) + .72*lobe(hz,3070,790)
    const power = (h%2?.92:1.08)/h**1.19
    const phase = random()*.71 - .68*h
    for (let j=0;j<N;j++) {
      const p = Math.sin(tau*h*j/N + phase)*power
      warm[j] += p*body
      bright[j] += p*bite
    }
  }
  let p=0, wind=0, jitter=0, slow=0, rasp=0
  for (let i=0;i<data.length;i++) {
    const t = i/rate
    const air = random()
    wind += .017*(air-wind)
    jitter += .0025*(air-jitter)
    slow += .00037*(air-slow)
    rasp += .42*(air-rasp)
    const attack = Math.min(1,t*21)
    const vib = Math.sin(tau*5.06*t + .34*Math.sin(t*3.74))
    const depth = Math.min(1,Math.max(0,(t-.125)*2.33))
    p = (p + N*f/rate * (1 + .0048*depth*vib + .008*jitter + .015*slow))%N
    const k=p|0, j=(k+1)%N, blend=p-k
    const body = warm[k]*(1-blend) + warm[j]*blend
    const reed = bright[k]*(1-blend) + bright[j]*blend
    const lip = .64 + .37*Math.exp(-6*t) + .06*vib
    const note = (body + reed*lip)*(.38+.026*depth*vib+.042*wind)
    data[i] = attack*note + (.012 + .065*Math.exp(-35*t))*(rasp-wind)
  }
}

// A bowed string for use if a recorded note cannot be decoded.
function bowed(data,f,rate,random) {
  const size=2048
  const table=new Float32Array(size)
  for(let k=1;k<Math.min(26,rate*.42/f);k++) {
    const hz=k*f, phase=random()*.47
    const peak=Math.exp(-((hz-2510)**2)/(860**2))
    const power=(.274+.189*peak)/k**1.24
    for(let j=0;j<size;j++)table[j]+=power*Math.sin(tau*k*j/size+phase)
  }
  let phase=0, hair=0
  for(let i=0;i<data.length;i++) {
    const t=i/rate, depth=Math.min(1,Math.max(0,(t-.225)*1.81))
    const wave=Math.sin(t*30.67+f*.0017+.34*Math.sin(t*2.26))
    hair+=.26*(random()-hair)
    phase=(phase+size*f/rate*(1+.0042*wave*depth+.0028*hair))%size
    const k=phase|0, blend=phase-k
    const string=table[k]*(1-blend)+table[(k+1)%size]*blend
    data[i]=string*Math.min(1,t*16)+hair*(.007+.078*Math.exp(-32*t))
  }
}

// Add exponentially damped, slightly inharmonic strings using recurrent
// oscillators. The offset between unisons gives the piano its natural beat.
function strings(data, f, rate, bass, random) {
  const stiffness = bass?.000023:.00015
  const decay = bass?1.22:.87
  const partials = bass ? [1,.58,.36,.15,.13,.06,.031,.05,.021,.05,.031]
                        : [1,.65,.31,.23,.12,.075,.031,.043,.024,.021,.010,.013]
  for (let voice=0;voice<(bass?1:2);voice++) {
    for (let i=0;i<partials.length;i++) {
      const k = i+1
      const hz = f*k*Math.sqrt(1+stiffness*k*k) + voice*.54
      if (hz>rate*.45) break
      const amp = partials[i] * (voice?.194:bass?.50:.317)
      const fall = Math.exp(-decay*(.8 + k*.29 + k*k*.012)/rate)
      const w = tau*hz/rate
      const phase = random() * (bass?1.4:.55)
      let a=Math.sin(phase-w)*amp/fall,b=Math.sin(phase)*amp
      const scale=2*Math.cos(w)*fall,zz=fall*fall
      for (let j=0;j<data.length;j++) {
        data[j] += b
        const next = b*scale - a*zz
        a=b
        b=next
      }
    }
  }
  let wood=0
  for (let j=0;j<data.length;j++) {
    const t=j/rate
    wood += (random()-wood) * (bass?.105:.23)
    const thump = (bass?.152:.084)*Math.exp(-t*83)*wood
    data[j]=Math.min(1,t*(bass?117:196))*data[j]+thump
  }
}

// A soft mallet striking a bar whose first transverse overtone is tuned
// to two octaves. A slowly rotating fan modulates the resonator.
function vibraphone(data,f,rate) {
  const partials=[[1,.52,1.92],[4.01,.083,5.17],[9.69,.027,14.1],[14.42,.012,21]]
  for (const [multiple,level,damping] of partials) {
    if (multiple*f>rate*.46) continue
    let phase=0, strength=level
    const step=tau*multiple*f/rate, fade=Math.exp(-damping/rate)
    for (let i=0;i<data.length;i++) {
      data[i]+=strength*Math.sin(phase)
      phase+=step
      strength*=fade
    }
  }
  for (let j=0;j<data.length;j++) {
    data[j] *= Math.min(1,j/(.005*rate))*(.89+.11*Math.cos(j*tau*4.7/rate))
  }
}

function noise(data, type, rate, random) {
  let lp=0, band=0, air=0, brown=0
  for (let i=0;i<data.length;i++) {
    const t=i/rate
    const x=random()
    air += .84*(x-air)
    lp += .25*(x-lp)
    band += .037*(x-band)
    brown += .0031*(x-brown)
    let y=0
    switch (type) {
      case 'kick':
        y = .71*Math.sin(tau*(56*t-.4*Math.exp(-54*t)))*Math.exp(-16*t)
        break
      case 'ride':
        y = (.66*(air-lp)+.16*Math.sin(tau*3647*t)+.108*Math.sin(tau*4781*t)
          + .082*Math.sin(tau*2917*t))*Math.exp(-5*t)
        break
      case 'brush':
        y = (.55*(lp-band) + .52*(air-lp))*(
          .52*Math.exp(-17*t) + .74*Math.exp(-95*(t-.24)**2))
        break
      case 'step':
        y = (1.7*band + .47*lp)*Math.exp(-26*t)
        y += (band + .31*lp)*Math.exp(-57*Math.abs(t-.088))
        break
      case 'bump':
        y = (.77*Math.sin(tau*(71*t-.54*Math.exp(-56*t)))+.62*lp)*Math.exp(-19*t)
        y += (.44*band+.18*Math.sin(tau*248*t)+.12*Math.sin(tau*391*t))*Math.exp(-35*Math.abs(t-.061))
        break
      case 'doors': {
        const hush=Math.min(1,t*44)*Math.exp(-5.3*t)
        const latch=Math.exp(-44*Math.abs(t-.26))
        y = (1.16*(air-lp)+.36*band)*hush
        y += (.51*Math.sin(tau*169*t)+.18*Math.sin(tau*267*t)+.68*lp)*latch
        break
      }
      case 'ratchet': {
        const tooth=(.91*lp+.44*air+.26*Math.sin(tau*1146*t))*Math.exp(-338*t)
        const drag=.26*(band-lp)*Math.exp(-69*t)
        const body=(.137*Math.sin(tau*496*t)+.053*Math.sin(tau*937*t))*Math.exp(-89*t)
        y=tooth+drag+body
        if(t>.0072)y+=(.36*lp+.165*air)*Math.exp(-304*(t-.0072))
        break
      }
      case 'tick': {
        const catchTime=t-.036
        const click=(.43*air+.31*Math.sin(tau*1890*t)+.22*Math.sin(tau*2831*t))
        y = click*Math.exp(-174*t)+.26*Math.sin(tau*342*t)*Math.exp(-32*t)
        if(catchTime>0) y+=.53*click*Math.exp(-213*catchTime)
        break
      }
      case 'wind':
        y = (4.56*brown+.29*band+.019*lp)*(.84+.11*Math.sin(tau*t*.625))
        break
      case 'breeze': {
        // Air buffets the two sides of the basket at different times.
        const gust=.45+.23*Math.sin(tau*t*.375)+.16*Math.sin(tau*t*.875)
        const wire=Math.sin(tau*238*t+5*Math.sin(tau*t*.5)+4*band)
        const sweep=Math.sin(tau*415*t+1.7*Math.sin(tau*t*.75))
        y=(2.17*brown+.813*band+.089*lp+.008*air)*(.55+gust)
          +(.026*wire+.008*sweep)*gust*gust
        break
      }
      case 'burner': {
        const flutter=.91+.042*Math.sin(tau*13*t)+.078*Math.sin(tau*7.5*t)
        const roar=3.74*brown+1.42*band+.35*lp+.048*air
        y=(roar+.12*Math.sin(tau*t*48+5*band))*flutter
        break
      }
      case 'rope': {
        const bend=Math.exp(-38*(t-.243)**2)
        const pitch=tau*(361*t-87*t*t)+.22*Math.sin(tau*t*41)+.31*band
        const strain=.123*Math.sin(pitch)+.056*Math.sin(pitch*2.051)+.2*band
        const plank=.274*Math.sin(tau*144*t)+.176*Math.sin(tau*253*t)+1.26*lp
        y=strain*bend*(.62+.38*Math.sin(tau*33*t))+
          plank*Math.exp(-42*Math.abs(t-.102))+.67*plank*Math.exp(-54*Math.abs(t-.451))
        break
      }
      case 'traffic':
        y = (1.36*band+.34*lp+.057*air)*(.76+.14*Math.sin(tau*t*.375))
        break
      case 'passing': {
        const p=tau*54*t+.059*Math.sin(tau*3*t)
        const motor=.29*Math.sin(p)+.18*Math.sin(2*p)+.074*Math.sin(3*p)
        const wet=.81*band+.35*lp+.14*air
        y = motor*(.76+.13*Math.sin(p/3)) + wet*(.75+.15*Math.cos(tau*7*t))
        break
      }
      case 'lift':
        y = .36*band+.35*Math.sin(tau*67*t)+.14*Math.sin(tau*134*t)+.09*Math.sin(tau*415*t)
        break
      case 'tram': {
        const rail = (t*1.625)%1
        const joint = Math.exp(-rail*28) + .66*Math.exp(-Math.abs(rail-.22)*37)
        const motor = .21*Math.sin(tau*73*t)+.14*Math.sin(tau*146*t)
        y = motor + (1.11*band+.13*lp)*(.69+joint) + .34*joint*Math.sin(tau*111*t)
          + .035*Math.sin(tau*803*t + .07*Math.sin(tau*2*t))*Math.cos(tau*.625*t)
        break
      }
      case 'carriage': {
        // Inside the car, rail joints reach each bogie in turn. A window
        // latch rattles briefly after the wooden floor has stopped moving.
        const wheel=(t*1.625)%1
        const clack=Math.exp(-27*wheel)+.69*Math.exp(-34*Math.abs(wheel-.22))
        const vibration=Math.sin(tau*96*t)+.58*Math.sin(tau*193*t)+.46*Math.sin(tau*267*t)
        const pane=Math.exp(-16*Math.abs(wheel-.34))
        y = .19*clack*vibration+(.89*band+.14*lp)*(.73+clack)+1.74*brown
        y += .055*pane*(Math.sin(tau*537*t)+Math.sin(tau*644*t))
        break
      }
      case 'projector': {
        const sprocket=(t*24+.013*Math.sin(t*tau*.625))%1
        const pull=Math.exp(-13*sprocket)+.41*Math.exp(-31*Math.abs(sprocket-.43))
        const motor=.066*Math.sin(tau*96*t)+.027*Math.sin(tau*144*t)
        const ring=Math.sin(tau*611*t)+.71*Math.sin(tau*1583*t)
        y = motor+.16*band+.044*lp+pull*(1.27*lp+.219*air+.186*ring)
        break
      }
      case 'engine': {
        const p = tau*36*t + .03*Math.sin(tau*3*t)
        y = (.38*Math.sin(p)+.17*Math.sin(2*p)+.12*Math.sin(3*p)
          + .16*Math.sin(4*p)+.53*band) * (.81+.19*Math.cos(.5*p))
        break
      }
    }
    data[i] = y
  }
}

// Four slightly mismatched pipes under a single valve. The roof of the
// station answers the first, shorter call before the pressure rises again.
function whistle(data,rate,random) {
  const phase=[0,.77,1.45,3.99]
  const pipes=[292.68,350.14,438.92,525.83]
  const weight=[.241,.165,.114,.071]
  const echo=Math.round(.137*rate), across=Math.round(.241*rate)
  let pressure=0,jet=0,wind=0,gust=0,tail=0
  for(let i=0;i<data.length;++i) {
    const t=i/rate
    const valve=t<.065?0:t<.319?.87:t<.535?0:t<1.539?1:0
    pressure+=(valve-pressure)*(valve>pressure?29:12)/rate
    const noise=random()
    jet+=(noise-jet)*.48
    wind+=(noise-wind)*.108
    gust+=(wind-gust)*.0046
    tail+=(pressure-tail)*6/rate
    const breath=(jet-wind)*(.112*pressure+.18*tail+.25*Math.abs(valve-pressure))
    let sound=0
    for(let k=0;k<4;k++) {
      const wave=.0028*Math.sin((17.4+k*.79)*t+2.41*k)+.013*gust
      const tuning=1-(1-pressure)*(.082-.009*k)+wave+.0046*wind
      phase[k]+=tau*pipes[k]*tuning/rate
      const a=phase[k],bite=.14+.19*pressure
      const pipe=Math.sin(a)+bite*Math.sin(2*a+.246)+.086*Math.sin(3*a-.13)
      sound+=pipe*weight[k]*(1+.026*Math.sin(t*51+k))
    }
    const wall=(i>echo?.247*data[i-echo]:0)+(i>across?.133*data[i-across]:0)
    const fade=Math.min(1,(data.length-1-i)/(.17*rate))
    data[i]=(sound*pressure*pressure+breath+wall)*fade
  }
}

export function renderNote(type,key=60,rate=sampleRate) {
  const lengths = {tenor:3.5,piano:3.8,bass:2,bow:4.28,vibes:2.9,brush:.78,ride:1.4,kick:.36,step:.32,bump:.52,doors:.87,tick:.265,ratchet:.104,rope:.704,whistle:2.78}
  const end = Math.ceil((lengths[type]??8)*rate)
  const extension = type in lengths ? 0 : Math.floor(.036*rate)
  const data = new Float32Array(end+extension)
  const random = rng(311 + key*23 + (extension?type.charCodeAt(0)*13+type.length:0))
  if (type === 'tenor') tenor(data,frequency(key),rate,random)
  else if (type === 'whistle') whistle(data,rate,random)
  else if (type === 'bow') bowed(data,frequency(key),rate,random)
  else if (type === 'vibes') vibraphone(data,frequency(key),rate)
  else if (type === 'piano' || type === 'bass') strings(data,frequency(key),rate,type==='bass',random)
  else noise(data,type,rate,random)
  // Blend a short continuation back into the start. This preserves the
  // phase of the motors without a rhythmic dip at every loop boundary.
  for (let i=0;i<extension;i++) {
    const fade=.5-.5*Math.cos(Math.PI*i/extension)
    data[i]=data[i]*fade+data[end+i]*(1-fade)
  }
  return extension?data.subarray(0,end):data
}

export function renderRoom(rate=48000) {
  const count = Math.round(rate*1.68)
  const pair=[new Float32Array(count),new Float32Array(count)]
  const random = rng(116)
  for (const data of pair) {
    let damp=0
    for (let i=0;i<count;i++) {
      const t=i/rate
      damp += .49*(random()-damp)
      data[i]=damp*Math.min(1,t*46)*Math.exp(-4.38*t)
    }
    for (const ms of [16,32,47,64,81,106]) {
      data[Math.floor(rate*(ms+.67*random())*.001)] += .71
    }
  }
  return pair
}

export function makeRoom(ctx,prepared) {
  const rate=ctx.sampleRate
  const count=Math.round(rate*1.68)
  let pair=[prepared?.get('room0'),prepared?.get('room1')]
  if(!pair.every(data=>data?.length===count))pair=renderRoom(rate)
  prepared?.delete('room0')
  prepared?.delete('room1')
  const impulse=ctx.createBuffer(2,count,rate)
  for(let channel=0;channel<2;channel++)impulse.copyToChannel(pair[channel],channel)
  const room = ctx.createConvolver()
  room.buffer = impulse
  return room
}
