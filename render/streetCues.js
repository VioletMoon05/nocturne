// The cloth, heel and opal transients share the street effects bus. Synthesize
// just once per sound context. Position, reflection delay and the little
// differences in pitch happen at playback time.
const palette={
  rail:    [.46,.222,.48, .56, .38,  .036],
  tug:     [.39,.23, .06, .87, .13,  .061],
  palm:    [.193,.292,.32, .51, .82, .019],
  soleSlide:[.319,.275,.57,.97, .52, .056],
  patter:  [.297,.186,.01, .58, .61, .037],
  stumble: [.394,.356,.742,.74, .19, .119],
  fall:    [.48,.46,1.13, .67, .26,  .069],
  brush:   [.39,.51, .92, .46, .55,  .033],
  startle: [.44,.17, .24, .91, .33,  .103],
  opalDraw:[.43,.314,.091,.6,.24, .097],
  shot:    [.74,.79,1.51, .09,1.8,   .079],
  fleck:   [.36,.29, .44, .17,1.19,  .083]
}
const rate=24000, tau=2*Math.PI
function strike(ctx,id) {
  const [duration,,weight,soft,edge,gap]=palette[id]
  const length=Math.ceil(duration*rate)
  const sound=ctx?ctx.createBuffer(1,length,rate):new AudioBuffer({length,numberOfChannels:1,sampleRate:rate})
  const samples=sound.getChannelData(0)
  const opal=id==='shot',bright=id==='fleck'
  let seed=192432,sub=0,body=0,air=0,prev=0
  // Slowly-moving filtered velvet scrape under a pair of sharp contacts.
  for(let i=0;i<samples.length;i++){
    const t=i/rate,u=t-gap,b=u>0?Math.exp(-u*39):0
    seed=(Math.imul(1664525,seed)+1013904223)|0
    const n=seed/2147483648
    body+=(n-body)*.123
    sub+=(body-sub)*.034
    air+=(n-air)*(.38+.12*Math.sin(t*29))
    const crease=(air-body*.75-sub*.25)*(.65+.26*Math.sin(t*86)+.115*Math.sin(t*203))
    const thud=weight*(3.7*sub+1.28*body)*(Math.exp(-t*(opal?18:28))+.39*b)
    const rustle=soft*crease*(Math.min(1,t*34)*Math.exp(-7.8*t)+.54*b)
    const snap=edge*((n-air)*.71+(n-prev)*.16)*(Math.exp(-t*(opal?112:194))+.24*b)
    let signal=thud+rustle+snap
    if(id==='palm') {
      const cup=Math.sin(tau*(238*t+1.327*(1-Math.exp(-103*t))))
      signal+=.282*cup*Math.exp(-53*t)+.57*(air-body)*Math.exp(-88*t)
    } else if(id==='soleSlide') {
      const scuff=Math.sin(984*t+2.756*Math.sin(t*63)+25*t*t)
      signal+=.27*(crease*.86+scuff*.26)*Math.exp(-11.3*t)
    } else if(id==='patter') {
      const beads=.37+.63*Math.pow(Math.abs(Math.sin(t*78.6+1.27*Math.sin(t*227))),16)
      signal=(snap*1.27+crease*beads*Math.exp(-7.23*t)*1.316)*Math.min(1,t*379)
    } else if(opal) {
      const low=Math.sin(tau*(64*t+2.41*(1-Math.exp(-55*t))))
      signal+=low*.67*Math.exp(-18*t)+crease*1.1*Math.exp(-12*t)
      signal+=(Math.sin(tau*t*1152)+.77*Math.sin(tau*t*1528.1)+.3*Math.sin(tau*t*2370))*.076*Math.exp(-9*t)
    } else if(id==='opalDraw') {
      const bell=t-.104
      if(bell>0)signal+=(.066*Math.sin(tau*1318.51*bell)+.097*Math.sin(tau*2349.32*bell)
        +.041*Math.sin(tau*(3367.5*bell+1.13*bell*bell)))*Math.exp(-17*bell)
      signal+=crease*.15*Math.sin(.57+15.14*t)*Math.exp(-8*t)
    } else if(id==='rail') {
      const ring=.169*Math.sin(tau*t*282)+.083*Math.sin(tau*t*684)+.054*Math.sin(tau*t*1389)
      signal+=ring*Math.exp(-12*t)+.147*crease*Math.exp(-3*t)
    } else if(bright) {
      signal+=.15*Math.sin(tau*(2034*t+6*Math.sin(14*t)))*Math.exp(-22*t)
    }
    samples[i]=Math.tanh(signal*1.6)*Math.min(1,i/8,(samples.length-i)/540)
    prev=n
  }
  return sound
}

// The bodywork makes the initial crunch. The first bending mode of the
// ironwork rings through it and a loose joint answers just after the jolt.
// Each row is onset, partial in Hz, amplitude and time to silence.
const fittings={
  lampHit:[[0,143,.186,1.03],[.012,361,.132,1.38],[.004,919,.137,1.7],
    [.012,938,.072,1.11],[.096,1821,.069,.64],[.255,2601,.025,.42]],
  signalHit:[[0,202,.168,1.1],[.004,739,.112,1.39],[.009,1626,.066,.96],
    [.057,777,.078,.71],[.121,1461,.043,.49],[.223,1938,.052,.29]],
  railHit:[[0,187,.207,.93],[.004,290,.175,1.45],[.006,674,.116,1.11],
    [.037,1233,.08,.89],[.133,503,.081,1.03],[.167,1324,.047,.49]]
}
function ironwork(ctx,out,id,level,side,force){
  const pan=ctx.createStereoPanner()
  pan.pan.value=Math.min(1,Math.max(-1,side))
  pan.connect(out)
  const t=ctx.currentTime+.007,ratio=.98+.049*Math.random()
  for(const [on,freq,amp,tail] of fittings[id]){
    const at=t+on*(1.03-.11*force),end=at+tail*(.46+.56*force)
    const node=ctx.createOscillator(),ampNode=ctx.createGain()
    node.frequency.setValueAtTime(freq*ratio*(1+.037*force),at)
    node.frequency.setTargetAtTime(freq*ratio,at,.013)
    const g=ampNode.gain
    g.setValueAtTime(0,at)
    g.linearRampToValueAtTime(level*amp*force,at+.003)
    g.exponentialRampToValueAtTime(.00001,end)
    node.connect(ampNode).connect(pan)
    node.start(at)
    node.stop(end+.005)
  }
}

export function streetCues() {
  const buffers=new Map()
  let scuff=-1
  function play(ctx,out,id,level,side,force=1){
    if(fittings[id])return ironwork(ctx,out,id,level,side,force)
    const time=ctx.currentTime
    if(id==='startle'||id==='fall'){
      if(time<scuff)return
      scuff=time+(id==='fall'?.061:.127)
    }
    if(!buffers.has(id))buffers.set(id,strike(ctx,id))
    const buffer=buffers.get(id)
    const pitch=.93+Math.random()*.143
    function part(delay,strength,pan,speed) {
      const source=ctx.createBufferSource()
      const amp=ctx.createGain(),space=ctx.createStereoPanner()
      source.buffer=buffer
      source.playbackRate.value=speed*pitch
      amp.gain.value=level*strength*palette[id][1]
      space.pan.value=Math.min(1,Math.max(-1,pan))
      source.connect(amp).connect(space).connect(out)
      source.start(time+.003+delay)
    }
    part(0,force,side,1)
    if(id==='shot'){
      part(.081,.209,side-.47,.811)
      part(.153,.117,side+.7,.753)
      part(.291,.048,side+.1,.61)
    }else if(id==='startle')part(.138,.64,side-.12,1.19)
  }
  // A single gesture can call three of these together. Make just their
  // short mono samples while the city loads. No nodes are connected and
  // pitch, echo and position are still chosen at the moment of contact.
  play.prepare=ctx=>{
    if(!ctx&&typeof AudioBuffer!=='function')return
    for(const id of Object.keys(palette)){
      if(buffers.has(id))continue
      try{buffers.set(id,strike(ctx,id))}
      catch{break} // Older audio implementations can retry on first use.
    }
  }
  return play
}
