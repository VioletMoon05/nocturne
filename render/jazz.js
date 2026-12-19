import { beat, scoreBar, matineeBar } from './score.js'
import { createSession } from './session.js'
import { ballroomLevel, danceMusic } from './danceMusic.js'
import { createReprise } from './reprise.js'
import { createRiverSound } from './riverSound.js'
import { railway } from './railSound.js'
import { streetCues } from './streetCues.js'
import { streetVoices } from './streetVoices.js'
import { strideSound } from './strideSound.js'
import { createAvenueAudio } from './avenueAudio.js'
import { createChimes } from '../play/chimes.js'
import { bridgeZ, rivergate } from '../city/river.js'
import { makeRoom, renderNote, sampleRate } from './instruments.js'
import BankWorker from './bank.worker.js?worker&inline'

const files = import.meta.glob('../assets/band/*.mp3', { eager:true, query:'?url', import:'default' })
const clamp = x => Math.max(0,Math.min(x,1))
const pans = { tenor:-.15, piano:.22, bass:-.04, vibes:-.27, ride:.13, brush:.24, kick:0 }
const ranges = {tenor:3, piano:4, bass:3, vibes:3, bow:4}
const dynamics = { tenor:.27, piano:.21, bass:.29, bow:.217 }
const ambience=['wind','traffic','lift','engine','tram','carriage']
const levelFade=.018

function gain(ctx, destination, amount = 1) {
  const n=ctx.createGain()
  n.gain.value=amount
  n.connect(destination)
  return n
}

function hold(param,t) {
  if(param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t)
  else {
    const level=param.value
    param.cancelScheduledValues(t)
    param.setValueAtTime(level,t)
  }
}

function stereo(ctx, destination, location = 0) {
  const node=ctx.createStereoPanner()
  node.pan.value=location
  node.connect(destination)
  return node
}

function preparePCM(measure) {
  const pcm=new Map()
  const pending=new Map()
  const start=performance.now()
  let worker, timer, finished=false
  const desktop=globalThis.__NOCTURNE_DESKTOP__
  function finish(status) {
    if(finished)return
    finished=true
    measure.bank=status
    measure.bankMs=Math.round(performance.now()-start)
    clearTimeout(timer)
    worker?.terminate()
    for(const callbacks of pending.values())for(const ready of callbacks)ready()
    pending.clear()
  }
  function store(id,array) {
    if(pcm.has(id))return
    pcm.set(id,array)
    if(id.startsWith('piano'))measure.pianoWarm=(measure.pianoWarm||0)+1
    const callbacks=pending.get(id)
    if(callbacks) {
      for(const ready of callbacks)ready()
      pending.delete(id)
    }
  }
  function startWorker() {
    try {
      worker=new BankWorker({name:'Nocturne • sound bank'})
      // City construction can occupy the whole first browser task. Give
      // the worker its full timeout once messages can actually arrive,
      // and restart it whenever another sample comes through.
      function watch() {
        clearTimeout(timer)
        timer=setTimeout(()=>finish('deferred'),5200)
      }
      timer=setTimeout(watch,0)
      worker.onmessage=({data})=>{
        if(finished)return
        if(!data){finish('ready');return}
        watch()
        store(data.id,data.pcm)
      }
      worker.onerror=()=>finish('fallback')
    } catch {
      // Restricted browser configurations can still build a voice on demand.
      finish('fallback')
    }
  }
  if(desktop?.pcmUrl&&desktop?.pcmIdsUrl) {
    // Inside the Rust desktop shell, stream pre-synthesized native f32 buffers
    // directly instead of spinning up a JS synthesis worker.
    const controller=new AbortController()
    const {signal}=controller
    timer=setTimeout(()=>controller.abort(),5200)
    fetch(desktop.pcmIdsUrl,{signal}).then(r=>r.ok?r.json():Promise.reject()).then(async ids=>{
      if(finished)return
      const queue=[...ids]
      async function pull() {
        while(queue.length&&!finished) {
          const id=queue.shift()
          const r=await fetch(desktop.pcmUrl+id,{signal})
          if(!r.ok)throw Error('Missing native PCM '+id)
          const buf=await r.arrayBuffer()
          if(!buf.byteLength||buf.byteLength%4)throw Error("Invalid native PCM")
          if(!finished&&!signal.aborted)store(id,new Float32Array(buf))
        }
      }
      await Promise.all([pull(),pull(),pull(),pull()])
      finish('ready')
    }).catch(()=>{
      clearTimeout(timer)
      controller.abort()
      if(!finished)startWorker()
    })
  } else {
    startWorker()
  }
  function whenReady(id,fn) {
    if (pcm.has(id) || finished) {fn();return}
    if(!pending.has(id))pending.set(id,[])
    pending.get(id).push(fn)
  }
  return {
    pcm,whenReady,
    dispose() {pending.clear();finish('closed');pcm.clear()}
  }
}

function sampleBank(ctx,{pcm,whenReady}) {
  const natural = {tenor:[],piano:[],bass:[],bow:[]}
  const generated = new Map()
  const request=new AbortController()
  async function warm() {
    const entries = Object.entries(files)
    entries.sort(([a],[b])=> a.includes('sax69')?-1:b.includes('sax69')?1:0)
    async function load() {
      while (entries.length && !request.signal.aborted) {
        const [file,url]=entries.shift()
        const match=file.match(/(sax|piano|bass|violin)(\d+)\.mp3$/)
        if (!match) continue
        const type=match[1]==='sax'?'tenor':match[1]==='violin'?'bow':match[1]
        const key=Number(match[2])
        try {
          const response=await fetch(url,{signal:request.signal})
          if (!response.ok) continue
          const buffer=await ctx.decodeAudioData(await response.arrayBuffer())
          const d=buffer.getChannelData(0)
          let peak=.00001
          for (let i=0;i<d.length;i++) peak=Math.max(peak,Math.abs(d[i]))
          let start=0
          while (start<d.length && Math.abs(d[start])<.060*peak) start++
          const offset=Math.max(0,start/buffer.sampleRate-.013)
          const length=Math.min(d.length-start,Math.floor(.61*buffer.sampleRate))
          let energy=0
          for(let i=0;i<length;i++) energy+=d[i+start]**2
          const rms=Math.sqrt(energy/Math.max(1,length))
          const volume=Math.min(1.27/peak,dynamics[type]/Math.max(.006,rms))
          natural[type].push({type,key,buffer,offset,volume,recorded:true})
        } catch {
          // A failed decode only switches this instrument to the local synth.
        }
      }
    }
    await Promise.all([load(),load(),load()])
  }
  function get(type,key=60) {
    if (natural[type]?.length) {
      let choice, distance=Infinity
      for (const n of natural[type]) {
        const dist=Math.abs(key-n.key)
        if (dist<distance) { choice=n; distance=dist }
      }
      if (distance <= 5) return choice
    }
    const pitch = ranges[type] ? Math.round(key/ranges[type])*ranges[type] : 60
    const id = type+pitch
    let value = generated.get(id)
    if (!value) {
      const samples=pcm.get(id) || renderNote(type,pitch)
      pcm.delete(id)
      const buffer=ctx.createBuffer(1,samples.length,sampleRate)
      buffer.copyToChannel(samples,0)
      value={type,key:pitch,buffer,offset:0,volume:1,recorded:false}
      generated.set(id,value)
    }
    return value
  }
  return {
    warm,get,natural,
    whenReady(id,fn) {if(generated.has(id))fn();else whenReady(id,fn)},
    cancel:()=>request.abort()
  }
}

function makeBus(ctx,prepared) {
  const master=ctx.createGain()
  // User levels are separate from the moving listener, the projection
  // fade and the pause envelope. Only menu sounds bypass the city.
  const world=gain(ctx,master,0)
  const menu=gain(ctx,master)
  const dynamics=ctx.createDynamicsCompressor()
  dynamics.threshold.value=-12
  dynamics.knee.value=14
  dynamics.attack.value=.009
  dynamics.ratio.value=3
  dynamics.release.value=.26
  dynamics.connect(world)
  const score=gain(ctx,dynamics)
  const screenMusic=gain(ctx,dynamics)
  const musicBus=gain(ctx,score)
  const effectsBus=gain(ctx,score)
  const effects=gain(ctx,effectsBus,.83)
  const pan=stereo(ctx,musicBus)
  const room=makeRoom(ctx,prepared)
  const reverberation=gain(ctx,musicBus,.29)
  room.connect(reverberation)
  const acoustics=ctx.createBiquadFilter()
  acoustics.type='lowpass'
  acoustics.frequency.value=7200
  acoustics.Q.value=-3
  acoustics.connect(pan)
  acoustics.connect(room)
  const music=gain(ctx,acoustics,1.03)
  const matinee=gain(ctx,acoustics,0)
  const instruments={},balance={}
  for(const [id,location] of Object.entries(pans)) {
    const strip=balance[id]=stereo(ctx,music,location)
    instruments[id]=(id==='piano'||id==='tenor')?gain(ctx,strip):strip
  }
  return {master,world,menu,score,screenMusic,musicBus,effectsBus,
    effects,acoustics,pan,reverberation,music,instruments,matinee,balance}
}

function playNote(ctx, destination, bank, event, at) {
  const {voice,key,bend=0}=event
  const n=bank.get(voice,key)
  const source=ctx.createBufferSource()
  source.buffer=n.buffer
  source.playbackRate.value=2**((key-n.key)/12)
  const wind=voice==='tenor', bow=voice==='bow'
  const usable=(n.buffer.duration-n.offset)*.986/source.playbackRate.value
  const release=Math.min(.23*usable,wind?.158:voice==='piano'?.47:bow?.264:.10)
  const length=Math.max(.038,Math.min(event.length,usable-release))
  const attack=wind?.034:voice==='bass'?.009:bow?Math.min(.116,length*.36):.003
  const balance={bass:.78,piano:1.41,brush:.72,ride:.67}
  const level=event.gain*n.volume*(balance[voice]??1)
  const amp=gain(ctx,destination,0)
  source.connect(amp)
  source.detune.setValueAtTime(bend,at)
  if(bend) {
    const scoop=Math.min(.154,length*.34)
    source.detune.linearRampToValueAtTime(bend*.39,at+scoop*.55)
    source.detune.linearRampToValueAtTime(4.2,at+scoop)
    source.detune.linearRampToValueAtTime(0,at+scoop+.034)
  }
  if(wind && n.recorded && length>.43) {
    // One slowly opening vibrato, tied to the note's envelope.
    for(let t=.21;t<length;t+=.025) {
      const depth=clamp((t-.21)*2.11)
      const beat=Math.sin(t*31.86 + .31*Math.sin(3.59*t))
      source.detune.linearRampToValueAtTime(13.6*depth*beat,at+t)
    }
  }
  if(wind) source.detune.linearRampToValueAtTime(-48,at+length+release*.72)
  if(bow && n.recorded && length>.43) {
    // Staggered, shallow vibrato keeps the two bowed lines independent.
    for(let t=.25;t<length;t+=.028) {
      const depth=clamp((t-.24)*1.66)
      const wave=Math.sin(t*30.87 + key*.31 + .31*Math.sin(t*5.37))
      source.detune.linearRampToValueAtTime(9.6*depth*wave+1.91*Math.sin(t*2.71),at+t)
    }
    source.detune.linearRampToValueAtTime(-6,at+length+release*.52)
  }
  amp.gain.setValueAtTime(0,at)
  amp.gain.linearRampToValueAtTime(level*(bow?.49:1),at+attack)
  if(bow) amp.gain.linearRampToValueAtTime(level,at+length*.51)
  if(wind && length>.1) amp.gain.linearRampToValueAtTime(level*1.08,at+length*.44)
  amp.gain.linearRampToValueAtTime(level*(wind?.78:bow?.52:.91),at+length)
  amp.gain.exponentialRampToValueAtTime(.00001,at+length+release)
  source.start(at,n.offset)
  source.stop(at+length+release+.01)
  return length
}

function makeLoop(ctx,bank,bus,name,offset=0,spatial=false) {
  const voice=ctx.createBufferSource()
  voice.loop=true
  const pan=(spatial||['tram','passing','breeze','burner'].includes(name))?stereo(ctx,bus.effects):null
  const volume=gain(ctx,pan||bus.effects,0)
  voice.connect(volume)
  bank.whenReady(name+'60',()=>{
    if(ctx.state==='closed')return
    voice.buffer=bank.get(name).buffer
    voice.start(0,offset)
  })
  return {voice,volume:volume.gain,pan:pan?.pan}
}

function sceneTone(ctx,bus,x,frequencies,duration,level,character='sine') {
  const at=ctx.currentTime+.008
  const p=stereo(ctx,bus.effects,x)
  for (let j=0;j<frequencies.length;j++) {
    const note=ctx.createOscillator()
    note.type=character
    note.frequency.value=frequencies[j]
    const v=gain(ctx,p,0)
    note.connect(v)
    v.gain.setValueAtTime(0,at)
    v.gain.linearRampToValueAtTime(level/(j+1),at+.016)
    v.gain.exponentialRampToValueAtTime(.00001,at+duration)
    note.start(at)
    note.stop(at+duration+.04)
  }
}

export function createSound(camera,midnight) {
  const street=streetCues()
  const voices=streetVoices()
  const measure={bank:'linking'}
  const pcm=preparePCM(measure)
  const mix={master:90,music:80,effects:100}
  let chimes
  let ctx, standby, staged, bus, bank, loops, muted=false, paused=false, unavailable=false
  let bar=0, atBar=0, phrase=[], index=0, lastMix=-1, bankReady=false
  let theatre=0, lastTick=-1, pauseTimer=0, passage=null, heldCue=false, station=null
  const jam=createSession(()=>({ctx,bus,bank,live:!!ctx&&!paused&&!muted&&!unavailable}),
    {gain,stereo,hold,playNote})
  const floor=danceMusic({gain,stereo,playNote,hold})
  const coda=createReprise(camera,{gain,stereo,playNote,hold})
  const launch=rivergate?createRiverSound(camera,{gain,stereo}):null
  const footsteps=strideSound()
  const avenue=createAvenueAudio(camera,{gain,stereo,footsteps})
  const highLine=railway(camera,{makeLoop,playNote,gain,stereo,sceneTone})
  const gate={angle:0,now:-100,bell:-100,moving:false}
  const motors=[]
  const notes=[]
  const players={beat:0,left:0,right:0,leftKey:53,rightKey:64,breath:0,reed:69,keys:new Float32Array(128)}
  // The dancers may run on a visual clock. The musicians follow the actual
  // note onsets and releases, including pickups, rests and the piano solo.
  function samplePlayers() {
    if(!ctx || !bar || paused || muted || ctx.state!=='running')return null
    const t=ctx.currentTime-(ctx.outputLatency||0)
    players.beat=Math.max(0,(bar-1)*4+(t-atBar)/beat)
    players.left=players.right=players.breath=0
    players.keys.fill(0)
    for(const n of notes) {
      const age=t-n.at
      if(n.sax) {
        if(age<-.08 || age>n.length+.17)continue
        const air=clamp((age+.08)/.133)*clamp((n.length+.17-age)/.212)
        players.breath=Math.max(players.breath,air)
        if(age>=0)players.reed=n.key
      } else {
        const hold=Math.min(.44,n.length)
        if(age<-.087 || age>hold+.13)continue
        const strike=clamp(1.12-age*2.34)
        const lift=clamp((age+.087)/.083)*clamp((hold+.13-age)/.132)
        players.keys[n.key]=Math.max(players.keys[n.key],clamp((age+.024)/.031)*lift)
        if(n.key<=57) {
          players.left=Math.max(players.left,lift*(.26+.74*strike))
          players.leftKey=n.key
        } else {
          players.right=Math.max(players.right,lift*(.26+.74*strike))
          players.rightKey=n.key
        }
      }
    }
    return players
  }
  const musicClock=()=>ctx?ctx.currentTime:0
  function tick() {
    if (!ctx || ctx.state!=='running' || paused || muted) return
    const now = ctx.currentTime
    while(notes.length && notes[0].end<now-.56)notes.shift()
    if (!bar) {
      // Let the ambient bed begin immediately, but give the first downbeat
      // the same recorded quartet as the rest of the set.
      if (!bankReady && now<.84) return
      atBar=now+.084
    }
    for (;;) {
      if (index>=phrase.length) {
        if (phrase.length) atBar += 4*beat
        if (atBar<now-4*beat) atBar=now+.015
        phrase=scoreBar(bar).concat(matineeBar(bar)).sort((a,b)=>a.start-b.start)
        bar++
        index=0
      }
      const event=phrase[index]
      const at=atBar+event.start
      if (at>now+.23) break
      if (at>=now-.07 && (!event.matinee || theatre>.004)) {
        const out=event.matinee?bus.matinee:bus.instruments[event.voice]
        const onset=Math.max(now+.002,at)
        const length=playNote(ctx,out,bank,event,onset)
        if(!event.matinee && (event.voice==='tenor'||event.voice==='piano')) {
          notes.push({at:onset,key:event.key,sax:event.voice==='tenor',length,end:onset+length})
        }
      }
      ++index
    }
  }
  // Leave the city (including room and projector tails) behind the screen.
  // Keep the six rising notes and piano pedal on the listener's music level.
  function openScreen() {
    if(passage)return
    passage=gain(ctx,bus.screenMusic)
    const t=ctx.currentTime+.008
    const score=bus.score.gain
    hold(score,t)
    score.linearRampToValueAtTime(.17,t+.248)
    score.linearRampToValueAtTime(0,t+.51)
    playNote(ctx,passage,bank,{voice:'piano',key:50,length:.66,gain:.077},t)
    const keys=[62,69,74,76,81,84]
    const delay=[.015,.143,.268,.381,.51,.634]
    for(let i=0;i<keys.length;i++) {
      playNote(ctx,stereo(ctx,passage,.124*i-.31),bank,{
        voice:'vibes',key:keys[i],length:1.074-delay[i],gain:.1-.008*i
      },t+delay[i])
    }
    const output=bus.world.gain
    output.setValueAtTime(1.42,t+.91)
    output.exponentialRampToValueAtTime(.002,t+1.215)
    output.linearRampToValueAtTime(0,t+1.266)
  }
  function applyLevels(initial=false) {
    if(!ctx||!bus)return
    const t=ctx.currentTime
    function set(node,amount) {
      const param=node.gain
      if(initial||ctx.state!=='running') {
        param.cancelScheduledValues(0)
        param.value=amount*.01
      } else {
        hold(param,t)
        param.linearRampToValueAtTime(amount*.01,t+levelFade)
      }
    }
    set(bus.master,muted?0:mix.master)
    set(bus.musicBus,mix.music)
    set(bus.screenMusic,mix.music)
    set(bus.effectsBus,mix.effects)
    set(bus.menu,mix.effects)
  }
  function levels(prefs) {
    let changed=false
    for(const key of Object.keys(mix)) {
      const value=prefs?.[key]
      if(!Number.isFinite(value))continue
      const next=Math.max(0,Math.min(value,100))
      if(mix[key]!==next){mix[key]=next;changed=true}
    }
    if(changed)applyLevels()
    return {...mix}
  }
  function suspendLater() {
    clearTimeout(pauseTimer)
    // Do not cut a confirmation short if it opened the pause menu.
    const tail=chimes.until-ctx.currentTime
    pauseTimer=setTimeout(()=>{
      if(!ctx||(!paused&&!muted))return
      if(ctx.state==='running'&&ctx.currentTime<chimes.until){suspendLater();return}
      ctx.suspend().catch(()=>{})
    },Math.max(222,tail*1000+48))
  }
  function chime(id) {
    if(unavailable||muted||heldCue||!mix.master||!mix.effects||globalThis.document?.hidden)return
    if(!ctx) {
      // Hover and programmatic initial focus are not activation gestures.
      if(globalThis.navigator?.userActivation?.hasBeenActive===false)return
      activate()
    }
    if(!ctx||!chimes.play(id))return
    if(paused||ctx.state!=='running')ctx.resume().catch(()=>{})
    if(paused)suspendLater()
  }
  function volume(immediate=false) {
    if (!ctx)return
    const silent=paused||muted
    const t=ctx.currentTime,output=bus.world.gain
    clearTimeout(pauseTimer)
    hold(output,t)
    if(!silent && passage) {
      const score=bus.score.gain
      hold(score,t)
      // Escape may interrupt a ringing note mid-cycle. Crossfade the cue
      // into the room if sound is still live, otherwise restart under black.
      if(output.value>.002 && ctx.state==='running') {
        passage.gain.setValueAtTime(1,t)
        passage.gain.linearRampToValueAtTime(0,t+.083)
        score.linearRampToValueAtTime(1,t+.129)
      } else {
        passage.disconnect()
        score.setValueAtTime(1,t)
      }
      passage=null
    }
    if(silent&&immediate) {
      output.setValueAtTime(0,t)
      ctx.suspend().catch(()=>{})
    } else if(silent) {
      output.setTargetAtTime(0,t,.027)
      output.setValueAtTime(0,t+.19)
      suspendLater()
    } else {
      output.setTargetAtTime(1.42,t,.05)
      ctx.resume().then(tick).catch(()=>{})
    }
  }
  // On Windows, synchronously opening an audio device can block the first
  // keypress for half a second. Start disconnected and bind only the
  // browser's existing default output while geometry is being built. Never
  // enumerate devices, select an endpoint or open a microphone. On browsers
  // without this route the first gesture creates an ordinary context.
  async function prime() {
    if(ctx || standby || unavailable || typeof AudioContext==='undefined' ||
       typeof AudioContext.prototype.setSinkId!=='function')return
    const at=performance.now()
    let s
    try {
      s=standby=new AudioContext({latencyHint:'interactive',sampleRate:48000,sinkId:{type:'none'}})
      measure.standbyMs=Math.round(performance.now()-at)
      if(s.state==='running')await s.suspend()
      if(s===standby && s.sinkId?.type==='none')await s.setSinkId('')
      if(s===standby) {
        measure.outputMs=Math.round(performance.now()-at)
        // Native convolver setup may be as expensive as generating the
        // impulse. Prepare it disconnected while the worker is still busy.
        // No source starts and no signal reaches the device before a gesture.
        const stage=staged={bank:sampleBank(s,pcm),bus:null,count:0}
        // Decode and level the quartet during loading. Analysing twenty-five
        // takes between the first footsteps can stall several frames in a row.
        // The disconnected graph remains silent until a gesture.
        stage.music=stage.bank.warm()
        stage.music.then(()=>{measure.quartetMs=Math.round(performance.now()-at)})
        function prepare(id,fn) {
          pcm.whenReady(id,()=>{
            if(standby!==s || !pcm.pcm.has(id))return
            try {fn()} catch { /* The gesture can retry on demand. */ }
          })
        }
        prepare('room1',()=>{
          const at=performance.now()
          stage.bus=makeBus(s,pcm.pcm)
          measure.earlyRoomMs=Math.round(performance.now()-at)
        })
        for(const name of ambience)prepare(name+'60',()=>{
          stage.bank.get(name)
          stage.count++
        })
      }
    } catch {
      if(s && standby===s) {standby=null;s.close().catch(()=>{})}
    }
  }
  function activate() {
    if (unavailable) return
    if (!ctx) {
      try {
        const begin=performance.now()
        let part=begin
        measure.available=pcm.pcm.size+(staged?.count||0)+(staged?.bus?2:0)
        // An early gesture or a failed switch gets a fresh default output.
        if(standby?.sinkId?.type==='none') {
          standby.close().catch(()=>{})
          standby=staged=null
        }
        ctx=standby||new AudioContext({latencyHint:'interactive'})
        voices.prepare(ctx)
        footsteps.prepare(ctx)
        standby=null
        measure.contextMs=Math.round(performance.now()-part)
        part=performance.now()
        bus=staged?.bus||makeBus(ctx,pcm.pcm)
        applyLevels(true)
        bus.master.connect(ctx.destination)
        measure.roomMs=Math.round(performance.now()-part)
        part=performance.now()
        bank=staged?.bank||sampleBank(ctx,pcm)
        chimes=createChimes(ctx,bus.menu,bank)
        const music=staged?.music||bank.warm()
        staged=null
        music.finally(()=>{bankReady=true;tick()})
        loops={}
        for(const name of ambience)loops[name]=makeLoop(ctx,bank,bus,name)
        volume()
        measure.loopsMs=Math.round(performance.now()-part)
        measure.setupMs=Math.round(performance.now()-begin)
      } catch (e) {
        unavailable=true
        ctx?.close().catch(()=>{})
        ctx=null
        console.warn('Audio unavailable',e)
        return
      }
    }
    tick()
  }
  function toggle() {
    if(!ctx) {activate();return}
    jam.reset()
    muted=!muted
    if(muted) {floor.close();coda.close();chimes.stop(levelFade)}
    applyLevels()
    volume()
  }
  function update(state={},time=0,clockTime=time,city=null) {
    if(jam.active&&!paused)jam.update()
    if (!ctx || unavailable || paused || muted) return
    const {x,y,z}=camera.position
    theatre=clamp((z-44.8)*.48)*clamp((60.9-z)*.54)
           *clamp((12.-Math.abs(x-48))*.61)*clamp((7.3-y)*.44)
    tick()
    const now=ctx.currentTime
    // Duck the club and the dancers together. The coda remains in time
    // across the bridges, the lift, the balloon and the other viewpoints.
    const midnightLevel=midnight?.active&&!jam.active?(1-.67*clamp((80-y)/68))*(1-theatre):0
    const show=midnight?.active&&!jam.active?clamp((midnight.duration-midnight.time)/1.269):0
    coda.update(ctx,bus,bank,midnight,midnightLevel)
    const hall=jam.active?0:ballroomLevel(camera.position,state)*(1-show)
    if(bankReady || now>.49 || !hall)floor.update(ctx,bus,bank,state,hall)
    if (now-lastMix<.036) return
    if(lastMix<0 && Math.max(hall,show)>.98)bus.music.gain.setValueAtTime(0,now)
    lastMix=now
    const distance=Math.hypot(x+3,y-97.45,z+9)
    const toStreet=clamp((91-y)/68)
    const clearAir=jam.active?0:(1-theatre)*(1-show)
    avenue.update(ctx,bus,state,clearAir,city,time)
    footsteps.update(state,avenue.shelter)
    highLine.update(ctx,bus,bank,city,state,clearAir)
    const indoors=clamp((z+3)*.48)*clamp((y-91)/4)*clamp((14-Math.abs(x))*.58)
    const driving=!!state.driving
    const aboard=!!state.tramRide
    const sailing=!!state.boating && !state.boat?.boarding
    const shore=launch?.update(ctx,bus.effects,state,city,time,avenue.vault)||0
    const radio=sailing?.496:driving?.38:state.elevated?.274:0
    const live=Math.max(.086,1.17/(1+distance*.049))
    const club=live*(1-.21*indoors)
    const speed=clamp(Math.abs(state.speed||0)/19)
    const air=state.balloon
    const altitude=state.flying?Math.max(state.flight==='cruise'?.76:0,clamp((state.altitude-96)/19)):0
    const loft=altitude*altitude*(3-2*altitude)
    const side=(-3-x)*camera.matrixWorld.elements[0] + (-9-z)*camera.matrixWorld.elements[2]
    const keys=Math.hypot(x+6.93,y-97.048,z+5.56)
    const keySide=(-6.93-x)*camera.matrixWorld.elements[0]+(-5.56-z)*camera.matrixWorld.elements[2]
    const nearPiano=clamp((4.27-keys)/2.36)
    const apply=(p,v,t=.29)=>p.setTargetAtTime(v,now,t)
    const second=Math.floor(clockTime)
    if(lastTick!==second) {
      lastTick=second
      const d=Math.hypot(x-48,y-100.3,z-53.3)
      if(d<23) {
        const strength=.199*clamp((23-d)/16)**2
        const side=((48-x)*camera.matrixWorld.elements[0]+(53.3-z)*camera.matrixWorld.elements[2])/Math.max(4,d)
        playNote(ctx,stereo(ctx,bus.effects,.76*side),bank,
          {voice:'tick',key:second%2?58:62,length:.16,gain:strength},now+.002)
      }
    }
    const setLevel=((club*(1-.52*toStreet)+radio)*(1-loft)+.657*loft)*(1-theatre)
    apply(bus.music.gain,jam.active?0:setLevel*(1-clamp(hall*1.37))*(1-show),jam.active?.056:hall>.25||show>.25?.089:.29)
    apply(bus.matinee.gain,jam.active?0:.83*theatre)
    apply(bus.acoustics.frequency,Math.max(sailing?4370:driving?2730:480,8470-indoors*3900-toStreet*7250-distance*61,4380*theatre,7260*loft,8470*hall,8470*midnightLevel))
    // Approach the pianist and the sound moves to the keyboard. At the
    // railing the horn leads again, with the combo spread behind it.
    apply(bus.instruments.piano.gain,1+.59*nearPiano,.16)
    apply(bus.instruments.tenor.gain,1-.21*nearPiano,.16)
    apply(bus.balance.piano.pan,pans.piano*(1-nearPiano)+.39*nearPiano*keySide/Math.max(1.56,keys),.11)
    apply(bus.balance.tenor.pan,pans.tenor*(1-nearPiano)+.44*nearPiano*side/Math.max(2,distance),.11)
    apply(bus.pan.pan,side/Math.max(4,distance)*.32*(1-toStreet)*(1-.82*nearPiano)*(1-loft)*(1-hall)*(1-show))
    apply(bus.reverberation.gain,.214+indoors*.28+toStreet*.04+theatre*.197+.141*loft+.15*hall+.124*show)
    apply(loops.wind.volume,(.026+.028*loft)*(1-indoors*.67)*(1-toStreet*.62)*(1-theatre)*(1-.83*hall))
    apply(loops.traffic.volume,(.011+toStreet*.017+speed*.011)*(state.elevated?.26:aboard?.46:1)*(1-.96*theatre)*(1-.971*loft)*(1-.83*hall)*(1-.79*shore)*(1-avenue.shelter))
    if(air&&!loops.burner) {
      loops.burner=makeLoop(ctx,bank,bus,'burner')
      loops.port=makeLoop(ctx,bank,bus,'breeze',.71)
      loops.starboard=makeLoop(ctx,bank,bus,'breeze',4.102)
      loops.port.pan.value=-.76
      loops.starboard.pan.value=.76
    }
    if(loops.burner) {
      const wide=state.flightView==='wide'
      const d=air?Math.hypot(air[0]-x,air[1]+3-y,air[2]-z):100
      const side=air?((air[0]-x)*camera.matrixWorld.elements[0]+(air[2]-z)*camera.matrixWorld.elements[2])/Math.max(3,d):0
      const heat=air?air[3]:0
      const source=wide?.37:clamp(1-(d-3)/27)
      apply(loops.burner.volume,source*(.006+.107*heat**1.55),.11)
      apply(loops.burner.voice.playbackRate,.771+.44*heat,.121)
      apply(loops.burner.pan,.66*side,.08)
      const wind=loft*(.042+.024*speed+.011*Math.sin(.81*time))*(wide?1.31:1)
      apply(loops.port.volume,wind)
      apply(loops.starboard.volume,wind)
      apply(loops.port.voice.playbackRate,.87+.17*speed)
      apply(loops.starboard.voice.playbackRate,.943+.193*speed)
    }
    if(theatre>0 && !loops.projector)loops.projector=makeLoop(ctx,bank,bus,'projector')
    if(loops.projector) {
      const booth=Math.hypot(x-48,y-5.3,z-47.04)
      apply(loops.projector.volume,.070*theatre/(1+.102*booth))
    }
    apply(loops.lift.volume,state.riding?.083:0,.095)
    const rpm=avenue.engine
    apply(loops.engine.volume,!driving?0:rpm?.031+.017*speed:.094+.043*speed,.10)
    apply(loops.engine.voice.playbackRate,rpm?rpm*1.364:.83+speed*1.47,.11)
    // Two voices let one exhaust recede while the next overtakes it.
    // Estimate radial velocity in listener space for the change of pitch.
    let motor=null
    if(state.passing && toStreet>.05 && theatre<.98) {
      if (!motors.length) for(const offset of [0,1.74])
        motors.push({...makeLoop(ctx,bank,bus,'passing',offset),id:null,time:-1})
      const [cx,cy,cz,velocity,id]=state.passing
      const d=Math.hypot(cx-x,cy-y,cz-z)
      const road=clamp(velocity/9.8)
      const pan=((cx-x)*camera.matrixWorld.elements[0]+(cz-z)*camera.matrixWorld.elements[2])/Math.max(3.8,d)
      motor=motors.find(m=>m.id===id) || (motors[0].time<=motors[1].time?motors[0]:motors[1])
      const elapsed=now-motor.time
      const radial=motor.id===id && elapsed<.24?(d-motor.distance)/Math.max(.01,elapsed):0
      const doppler=343/(343+Math.min(27,Math.max(-27,radial)))
      const level=(.025+.103*road)*clamp(1-d/32)**2*toStreet*(1-.93*theatre)*(1-avenue.shelter*.84)
      apply(motor.pan,.92*pan,.065)
      apply(motor.volume,level*(aboard?.37:driving?.56:1),.089)
      apply(motor.voice.playbackRate,(.66+.44*road+.067*(id%5))*doppler,.081)
      motor.id=id
      motor.distance=d
      motor.time=now
    }
    for(const m of motors)if(m!==motor)apply(m.volume,0,.154)
    // Keep the station call in the shed while the listener passes it,
    // including the tram's hidden return from one end of the line to the other.
    if(station) {
      const dx=station.x-x,dz=station.z-z
      const d=Math.hypot(dx,station.y-y,dz)
      const side=(dx*camera.matrixWorld.elements[0]+dz*camera.matrixWorld.elements[2])/Math.max(3,d)
      const level=.133*clamp(1-d/74)**2/(1+.022*d)
      apply(station.level.gain,level*(aboard?.67:1),.029)
      apply(station.pan.pan,.83*side,.062)
      if(station.end<now || d>76)station=null
    }
    const rollingCar=clamp(Math.abs(state.speed||0)/8)
    apply(loops.carriage.volume,aboard?.015+.197*rollingCar:0,.17)
    apply(loops.carriage.voice.playbackRate,.48+.74*rollingCar,.11)
    if(shore && city?.localTrain) {
      // Hear the nearest point along the full length of the train.
      const [tx,ty,tz,v]=city.localTrain
      const dx=Math.sign(tx-x)*Math.max(0,Math.abs(tx-x)-24)
      const d=Math.hypot(dx,ty-y,tz-z)
      const pan=(dx*camera.matrixWorld.elements[0]+(tz-z)*camera.matrixWorld.elements[2])/Math.max(4,d)
      if(!loops.rail)loops.rail=makeLoop(ctx,bank,bus,'tram',.47)
      apply(loops.rail.volume,.177*clamp(1-d/119)**2,.132)
      apply(loops.rail.pan,.79*pan,.093)
      apply(loops.rail.voice.playbackRate,1.26*343/(343+v*dx/Math.max(4,d)),.116)
    } else if(loops.rail)apply(loops.rail.volume,0)
    // Drive both the signal bell and the chain noise from the physical
    // bascules. A listener on the stair hears the same opening as a pilot.
    if(shore && Math.abs(z-bridgeZ)<111 && city) {
      const elapsed=now-gate.now
      const angle=city.bridgeAngle||0
      const rate=elapsed<.25&&elapsed>.005?(angle-gate.angle)/elapsed:0
      const moving=Math.abs(rate)>.003
      const dx=241.02-x,dz=bridgeZ-4.227-z
      const d=Math.hypot(dx,7.741-y,dz)
      const pan=(dx*camera.matrixWorld.elements[0]+dz*camera.matrixWorld.elements[2])/Math.max(4,d)
      const volume=clamp(1-d/111)**1.31*shore
      if(moving && (!gate.moving||now-gate.bell>=1.493)) {
        sceneTone(ctx,bus,pan*.83,[622.3,938,1272,1793,2537],1.16,.096*volume)
        gate.bell=now
      }
      if(!moving && gate.moving && elapsed<.25)
        sceneTone(ctx,bus,pan*.71,[68,112,194],.514,.074*volume,'triangle')
      if(moving&&!loops.chain)loops.chain=makeLoop(ctx,bank,bus,'carriage',.23,true)
      if(loops.chain) {
        const spin=clamp(Math.abs(rate)*4.4)
        apply(loops.chain.volume,.113*volume*spin,.14)
        apply(loops.chain.pan,pan*.6,.08)
        apply(loops.chain.voice.playbackRate,.352+.245*spin,.074)
      }
      gate.angle=angle
      gate.now=now
      gate.moving=moving
    } else if(loops.chain)apply(loops.chain.volume,0)
    if (aboard) {
      apply(loops.tram.volume,.012+.081*rollingCar,.11)
      apply(loops.tram.pan,0,.12)
      apply(loops.tram.voice.playbackRate,.48+.74*rollingCar,.11)
    } else if (state.tram) {
      const [tx,ty,tz,velocity]=state.tram
      const d=Math.hypot(tx-x,ty-y,tz-z)
      const rolling=clamp(Math.abs(velocity||0)/8)
      const stereo=((tx-x)*camera.matrixWorld.elements[0]+(tz-z)*camera.matrixWorld.elements[2])/Math.max(4,d)
      apply(loops.tram.volume,(.011+.18*rolling)*clamp(1-d/70)**2*toStreet*(1-.98*theatre)*(1-avenue.shelter*.67),.12)
      apply(loops.tram.pan,stereo*.73,.08)
      apply(loops.tram.voice.playbackRate,.49+.68*rolling,.20)
    } else apply(loops.tram.volume,0)
  }
  function play(id,x,y,z,force=1,speed=1.5) {
    if (!ctx || unavailable || paused || muted) return
    const a=camera.position
    const dx=(x??a.x)-a.x,dy=(y??a.y)-a.y,dz=(z??a.z)-a.z
    const distance=Math.hypot(dx,dy,dz)
    const level=(1-.975*theatre*clamp((distance-8)/9))/(1+.117*distance)
    const side=(dx*camera.matrixWorld.elements[0]+dz*camera.matrixWorld.elements[2])/Math.max(3,distance)
    const tone=(f,d,v,t)=>sceneTone(ctx,bus,side,f,d,v*level,t)
    const sample=(voice,key,length,v)=>playNote(ctx,bus.effects,bank,
      {voice,key,length,gain:v*level},ctx.currentTime+.008)
    switch (id) {
      case 'screen': openScreen();break
      case 'launchStart':
        if(!launch?.play(ctx,bus.effects,id,side))tone([62,119,220],.421,.063,'triangle')
        break
      case 'launchHorn':
        if(!launch?.play(ctx,bus.effects,id,side))tone([226,283,452],1.18,.082,'triangle')
        break
      case 'horn':
        if(!voices.play(ctx,bus.effects,id,level,side,distance))tone([342,432,684],.87,.081,'triangle')
        break
      case 'tram': tone([641,952,1280,1878,2643],1.83,.163);break
      case 'station':
        if(distance<74 && !station) {
          const pan=stereo(ctx,bus.effects,.83*side)
          const level=gain(ctx,pan,0)
          const key=x<0?60:62
          const onset=ctx.currentTime+.012
          const length=playNote(ctx,level,bank,{voice:'whistle',key,length:2.68,gain:1},onset)
          station={x,y,z,pan,level,end:onset+length+.12}
        }
        break
      case 'castoff':
        sample('rope',59,.66,.128)
        tone([658.9,989,1323.1],1.91,.041)
        break
      case 'moored':
        sample('rope',55,.62,.12)
        tone([440,662,885],1.42,.039)
        break
      case 'burner':
        sample('tick',50,.183,.082)
        break
      case 'embark':
        sample('doors',59,.68,.124)
        tone([742,1111,1509,2317,3191],1.37,.068)
        break
      case 'alight':
        sample('doors',61,.74,.124)
        tone([557,837,1101,1540],.91,.044)
        break
      case 'brake':
        sample('rope',69,.378,.114)
        sample('bump',54,.208,.081)
        break
      case 'kerb':
        sample('bump',48+Math.random()*3,.161,.196)
        sample('tick',53,.119,.062)
        break
      case 'alarm':
      case 'protest':
      case 'gasp':
        if(!voices.play(ctx,bus.effects,id,level,side,distance,force))avenue.gesture('gasp',level,side)
        break
      case 'breath':
        avenue.gesture(id,level,side)
        break
      case 'lampHit':
      case 'signalHit': {
        // The casting rings after the opal shade breaks. Keep the small
        // procedural tail under the recorded glass or metal attack.
        const recorded=avenue.reportSound(id==='lampHit'?'cabinGlass':'coachHit',level,side,force,x,y,z,distance)
        street(ctx,bus.effects,id,level*(recorded?.34:1),side,force)
        break
      }
      case 'railHit':
      case 'palm':
      case 'soleSlide':
      case 'patter':
        street(ctx,bus.effects,id,level,side,force)
        break
      case 'shot':
        // Retain a little of the Opal's original high ring over its report.
        street(ctx,bus.effects,id,level*(avenue.reportSound(id,level,side,force,x,y,z,distance)?.235:1),side)
        break
      case 'patrolShot':
      case 'cabinGlass':
      case 'coachHit':
      case 'fleck':
      case 'nearMiss':
      case 'wound':
      case 'coatFall':
      case 'tubeShort':
      case 'waterStrike':
        if(!avenue.reportSound(id,level,side,force,x,y,z,distance)){
          const fallback=id==='patrolShot'?'shot':id==='coatFall'||id==='wound'?'fall':'fleck'
          street(ctx,bus.effects,fallback,level*.81,side)
        }
        break
      case 'rail':
      case 'tug':
      case 'brush':
      case 'fall':
      case 'stumble':
      case 'startle':
      case 'opalDraw':
        street(ctx,bus.effects,id,level,side)
        if(id==='rail'||id==='tug')avenue.gesture(id,level,side)
        if(id==='tug')sample('rope',67,.212,.066)
        if(id==='fall'||id==='brush')sample('bump',48+Math.random()*5,.185,.113)
        break
      case 'crash':
        avenue.coachSound(id,level,side)
        sample('bump',45,.417,.57)
        tone([51,78,143,257],.424,.226,'triangle')
        break
      case 'scrape':
        avenue.coachSound(id,level,side)
        sample('bump',52,.294,.28)
        break
      case 'latch':
      case 'shut':
        if(!avenue.coachSound(id,level,side))sample('doors',id==='latch'?64:54,.45,.181)
        if(id==='shut')sample('bump',51,.206,.133)
        break
      case 'bump': sample('bump',57+Math.random()*3,.37,.155);break
      case 'lift':
      case 'bell':
        if(!voices.play(ctx,bus.effects,'bell',level,side,distance))tone([1046.5,1567.98,2107.2],1.43,.056)
        else voices.play(ctx,bus.effects,'clack',level*.61,side,distance,1,.34)
        break
      case 'drink': tone([1823,2331,3108],.56,.031);break
      case 'receiver':
      case 'ring':
      case 'dial':
      case 'replace':
        highLine.telephone(ctx,bus,bank,id,side,distance,level)
        break
      case 'heels':
      case 'oxfords':
      case 'step':
      case 'footstep':
        footsteps.play(ctx,bus.effects,id,x,y,z,distance,side,force,speed)
        break
      case 'start': tone([62,114,184],.49,.082,'triangle');break
      case 'door':
        voices.play(ctx,bus.effects,'clack',level,side,distance)
        if(!voices.play(ctx,bus.effects,'door',level,side,distance,1,.12))sample('doors',55,.63,.17)
        sample('bump',46,.21,.093)
        break
    }
  }
  return {
    prime, activate, toggle, update, play, jam, levels, chime,
    prepareStreet(city){
      avenue.prepare(standby,city)
      street.prepare(standby||ctx)
      voices.prepare(standby||ctx)
      footsteps.prepare(standby||ctx)
    },
    get effectsBus() { return bus?.effectsBus??null },
    get musicBus() { return bus?.musicBus??null },
    // A distant room can use the acoustic samples already decoded for
    // the band. Never synthesize or fetch a note just for the street.
    roomNote(output,voice,key,length,level) {
      if(!ctx||paused||muted||unavailable||ctx.state!=='running'||globalThis.document?.hidden||
         output?.context!==ctx||!bank?.natural?.[voice]?.some(n=>Math.abs(n.key-key)<=5))return
      return playNote(ctx,output,bank,{voice,key,length,gain:level},ctx.currentTime+.005)
    },
    get performance() { return jam.active?jam.players():samplePlayers() },
    setPaused(value,immediate=false) {
      if(value)jam.reset()
      if(value){floor.close(immediate);coda.close(immediate)}
      if(value&&immediate)chimes?.stop()
      // A hidden tab freezes the projection clock. Freeze its audio clock
      // too, preserving the scheduled cut so focus cannot revive the city
      // just as the film fills the screen. A regular pause ends the cue.
      if(value && immediate && passage && (!paused || heldCue)) {
        heldCue=paused=true
        clearTimeout(pauseTimer)
        ctx.suspend().catch(()=>{})
        return
      }
      paused=!!value
      const continueCue=heldCue && !paused && !muted && passage
      heldCue=false
      if(continueCue) {
        ctx.resume().then(tick).catch(()=>{})
        return
      }
      volume(immediate)
    },
    dispose() {
      jam.stop()
      floor.close(true)
      coda.dispose()
      avenue.dispose()
      voices.dispose()
      footsteps.dispose()
      launch?.dispose()
      unavailable=paused=true
      clearTimeout(pauseTimer)
      chimes?.stop()
      chimes=null
      staged?.bank.cancel()
      bank?.cancel()
      pcm.dispose()
      const graph=ctx||standby
      ctx=standby=staged=null
      if(graph && graph.state!=='closed')graph.close().catch(()=>{})
      motors.length=notes.length=0
      loops=bus=bank=passage=null
    },
    get state() { return unavailable?'unavailable':!ctx?'locked':muted?'muted':'playing' },
    get time() { return musicClock() },
    report() { return {
      state:this.state, bar, setup:measure, context:ctx?.state, standby:standby?.state,
      session:jam.report(), ballroom:floor.report(), celebration:coda.report(),
      river:launch?.report(),
      street:avenue.report(),
      voices:voices.report(),
      footfalls:{...footsteps.foley},
      elevated:highLine.report(),
      instruments:bank?Object.fromEntries(Object.entries(bank.natural).map(([k,a])=>[k,a.length])):{}
    } }
  }
}
