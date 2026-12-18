// Auto only selects among the renderer's existing passes. Hold a size for
// several seconds before trading frame time for more pixels and reflections.
const scales=[1,.88,.77,.67,.58]
const pixels={Light:1280*720,Auto:1920*1080,High:2560*1440,Ultra:3840*2160,Cinematic:3840*2160}
const selected=prefs=>Object.hasOwn(pixels,prefs.quality)?prefs.quality:'Auto'
const profiles=new WeakMap()

function profile(renderer) {
  if(profiles.has(renderer))return profiles.get(renderer)
  const gl=renderer.getContext()
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  const gpu=info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):''
  const {deviceMemory,hardwareConcurrency}=window.navigator
  const small=deviceMemory<=4||hardwareConcurrency<=4||
    /SwiftShader|llvmpipe|Basic Render Driver|Intel.*(?:U?HD|Iris)|Vega [3-8]\b|Mali|Adreno|PowerVR/i.test(gpu)
  // Reserve the original 1440p Ultra starting point for known desktop cards.
  // Hidden adapter names and laptop variants start on a smaller budget.
  const fast=!small&&/\bRTX (?:5080|5090)\b(?! Laptop)/i.test(gpu)
  const result={small,fast}
  profiles.set(renderer,result)
  return result
}

export function warmStartup(renderer,prefs) {
  const quality=selected(prefs)
  if(quality==='Light'||(window.patch?.quality??'high')!=='high')return false
  const {small,fast}=profile(renderer)
  // Leave the street sheets on demand when memory is tight. The car entry
  // sequence uploads the nearest ones before turning the camera around.
  return !small&&(fast||window.navigator.deviceMemory>=8||quality!=='Auto')
}

export function createQuality({renderer,camera,canvas,print,water,prefs}) {
  const {small,fast}=profile(renderer)
  const patch=window.patch
  let quality,host,tier,period=0,deadline=-Infinity
  let scale=1,autoScale=1,step=0,pending=false
  let previous=null,settle=0,elapsed=0,longest=0,frames=0,frameMs=0,fps=0
  let slow=0,steady=0,probation=0,recovery=7

  function restartSample() {
    previous=null
    settle=4
    elapsed=longest=frames=slow=steady=0
  }
  function reset() {
    deadline=-Infinity
    restartSample()
  }

  function resize() {
    const nextHost=patch?.quality??'high'
    const nextQuality=selected(prefs)
    if(host!==nextHost||quality!==nextQuality) {
      // A host downgrade must not restore expensive effects that Auto has
      // already dropped. Start fresh when the user changes presets.
      const downgrade=nextHost==='low'||(host==='high'&&nextHost==='medium')
      if(quality!==nextQuality||!downgrade)step=small&&nextHost!=='low'?2:0
      quality=nextQuality
      host=nextHost
      probation=0
      recovery=7
    }
    pending=false
    const low=host==='low',medium=host==='medium'
    const auto=quality==='Auto'
    const boosted=auto&&fast&&!medium&&!low
    if(low||quality==='Light'||(auto&&step>=2))tier='Light'
    else if(medium)tier='Auto'
    else if(boosted)tier=step===0?'Ultra':'High'
    else tier=quality==='Cinematic'?'Ultra':quality
    const light=tier==='Light',ultra=tier==='Ultra'
    const cinematic=ultra&&quality==='Cinematic',high=ultra||tier==='High'

    const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight)
    let area=boosted?pixels.High:pixels[quality]
    if(low)area=pixels.Light
    else if(medium||(auto&&small))area=Math.min(area,1600*900)
    const dpr=Math.min(window.devicePixelRatio||1,low ? .75 : medium ? 1 : auto ? 2 : Infinity)
    const limit=renderer.capabilities.maxTextureSize
    const native=Math.min(dpr,Math.sqrt(area/(w*h)),limit/Math.max(w,h))
    // Avoid making a small iframe illegible, even at the lowest Auto step.
    const floor=Math.sqrt(768*432/(w*h))
    scale=auto?Math.min(native,Math.max(native*scales[step],floor)):native
    autoScale=scale/native
    const width=Math.max(1,Math.round(w*scale)),height=Math.max(1,Math.round(h*scale))
    if(width!==canvas.width||height!==canvas.height)renderer.setSize(width,height,false)
    camera.aspect=w/h
    camera.updateProjectionMatrix()
    camera.userData.ultra=ultra
    camera.userData.cinematic=cinematic
    camera.userData.reflectionSize=ultra?Math.min(width,cinematic?2048:1536):
      high?896:Math.min(width,low?320:light?448:640)
    print.resize(width,height,!light,high,ultra,false,cinematic)
    water?.resize(width,height,light,high,ultra)
    restartSample()
  }

  function apply() {
    const limit=Number(prefs.limit)
    const next=[30,60,120].includes(limit)?1000/limit:0
    if(next!==period) {
      period=next
      reset()
    }
    if(quality!==selected(prefs))resize()
  }

  function allow(t) {
    if(period) {
      // Advance from the intended presentation time. Starting at t on each
      // frame would turn a 60 fps limit into 48 fps on a 144 Hz display.
      if(t+1<deadline)return false
      // Absorb a late refresh without restarting the schedule on every
      // jittery 59.94 Hz tick. A real stall discards the missed deadlines.
      if(t-deadline>period*1.5)deadline=t
      deadline=Math.max(t,deadline+period)
    }
    // Never clear the canvas between frames or while the menu is paused.
    if(pending)resize()
    return true
  }

  function measure(t) {
    const delta=t-previous
    if(previous===null||delta<=0||delta>2000) {
      restartSample()
      previous=t
      return
    }
    previous=t
    if(settle) {settle--;return}
    elapsed+=delta
    longest=Math.max(longest,delta)
    frames++
    if(elapsed<950||frames<6)return
    frameMs=elapsed/frames
    fps=1000/frameMs
    // Report all frames but ignore one outlier per window for decisions.
    // 120 and Display are ceilings. Never force a 60 Hz panel down to Light
    // because its refresh rate cannot match the selected ceiling.
    const budget=Math.max(1000/60,period)
    const load=(elapsed-longest)/((frames-1)*budget)
    elapsed=longest=frames=0
    if(quality!=='Auto')return

    slow=load>1.16?slow+1:0
    steady=load<1.04?steady+1:0
    if((slow>=2||load>1.45)&&step<scales.length-1) {
      // If a recovery immediately failed, wait longer before trying again.
      if(probation)recovery=Math.min(28,recovery*2)
      probation=0
      step=Math.min(scales.length-1,step+(load>1.85?2:1))
      pending=true
    } else if(steady>=recovery&&step>0) {
      step--
      probation=4
      pending=true
    } else if(probation>0) {
      probation--
      if(!probation)recovery=7
    }
  }

  const changed=()=>{pending=true}
  patch?.addEventListener?.('qualitychange',changed)
  function dispose() {patch?.removeEventListener?.('qualitychange',changed)}
  apply()
  return {
    resize,apply,allow,measure,reset,dispose,
    get quality(){return quality},get tier(){return tier},
    get scale(){return scale},get autoScale(){return autoScale},
    get fps(){return fps},get frameMs(){return frameMs}
  }
}
