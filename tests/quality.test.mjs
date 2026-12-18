import test from 'node:test'
import assert from 'node:assert/strict'
import {createQuality,warmStartup} from '../play/quality.js'
import {createPrint} from '../render/print.js'
import {createWater} from '../render/water.js'
import {PerspectiveCamera,Scene} from 'three'

const rtx='ANGLE (NVIDIA, NVIDIA GeForce RTX 5080 (0x00002C02) Direct3D11 vs_5_0 ps_5_0, D3D11)'
function fixture({gpu='',host,quality='Auto',limit=0,w=1920,h=1080,dpr=1,ram=8,threads=8,maxTextureSize=16384}={}) {
  const patch=host?Object.assign(new EventTarget(),{quality:host}):null
  const win=globalThis.window={
    innerWidth:w,innerHeight:h,devicePixelRatio:dpr,patch,
    navigator:{deviceMemory:ram,hardwareConcurrency:threads}
  }
  const canvas={width:300,height:150}
  const camera={userData:{},updateProjectionMatrix(){}}
  const prefs={quality,limit}
  const sizes=[],passes=[],mirrors=[]
  const gl={
    getExtension(name){assert.equal(name,'WEBGL_debug_renderer_info');return gpu?{UNMASKED_RENDERER_WEBGL:1}:null},
    getParameter(p){assert.equal(p,1);return gpu}
  }
  const renderer={
    getContext:()=>gl,capabilities:{maxTextureSize},
    setSize(width,height,style){
      assert.equal(style,false)
      sizes.push([width,height])
      Object.assign(canvas,{width,height})
    }
  }
  const print={resize(...args){passes.push(args)}}
  const water={resize(...args){mirrors.push(args)}}
  const warm=warmStartup(renderer,prefs)
  const q=createQuality({renderer,camera,canvas,print,water,prefs})
  let time=0
  function run(hz,seconds,noise=0) {
    let n=0
    const start=time, count=Math.round(hz*seconds)
    for(let i=0;i<count;i++){
      const t=start+i*1000/hz+Math.sin(i*.9)*noise
      if(q.allow(t)){q.measure(t);n++}
    }
    time=start+count*1000/hz
    return n
  }
  function hostChange(value){
    patch.quality=value
    patch.dispatchEvent(new Event('qualitychange'))
  }
  return {win,canvas,camera,prefs,q,warm,sizes,passes,mirrors,run,hostChange,
    gap(ms){time+=ms},size:()=>[canvas.width,canvas.height]}
}

test('display cadence and all frame limits work across refresh rates',()=>{
  for(const hz of [30,50,59.94,60,75,90,100,120,144,165,240]) {
    for(const limit of [0,30,60,120]){
      const f=fixture({limit,quality:'High'})
      const target=Math.min(hz,limit||hz)
      const rate=f.run(hz,10,.35)/10
      assert.ok(Math.abs(rate-target)<.15,'rate '+hz+'/'+limit+' = '+rate)
      assert.ok(Math.abs(f.q.fps-target)<1.8,'stats '+hz+'/'+limit+' = '+f.q.fps)
      assert.ok(Math.abs(1000/f.q.frameMs-f.q.fps)<.001)
      assert.equal(f.passes.length,1)
    }
  }
})

test('a fractional refresh with a jittery main thread does not shed frames',()=>{
  for(const hz of [59.94,119.88]) {
    const {q}=fixture({limit:Math.round(hz)})
    let n=0,seed=3
    const total=Math.round(hz*180)
    for(let i=0;i<total;i++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0
      const t=i*1000/hz+3*seed/2**32
      if(q.allow(t))n++
    }
    assert.ok(n>=total-2,'lost '+(total-n)+' of '+total+' frames at '+hz+' Hz')
  }
})

test('a hitch does not release a burst of late frames; reset immediately admits one',()=>{
  const {q,prefs,passes}=fixture({limit:30})
  assert.equal(q.allow(0),true)
  assert.equal(q.allow(12),false)
  assert.equal(q.allow(87),true)
  assert.equal(q.allow(99),false)
  q.reset()
  assert.equal(q.allow(99),true)
  assert.equal(q.allow(114),false)
  prefs.limit=60
  q.apply()
  assert.equal(q.allow(115),true)
  assert.equal(q.allow(120),false)
  assert.equal(q.allow(131),true)
  assert.equal(passes.length,1)
})

test('30 fps cap and a 60 Hz monitor with a higher limit do not lower Auto',()=>{
  for(const limit of [30,60,120,0]){
    const f=fixture({limit,gpu:rtx})
    f.run(60,15)
    assert.equal(f.q.tier,'Ultra')
    assert.equal(f.q.autoScale,1)
    assert.equal(f.sizes.length,1)
    assert.ok(Math.abs(f.q.fps-(limit===30?30:60))<.01)
  }
})

test('desktop Auto, high density screens and every manual preset keep their budgets',()=>{
  const f=fixture({gpu:rtx,w:2560,h:1440,dpr:2})
  const {q,prefs,passes,mirrors,camera,warm}=f
  assert.equal(warm,true)
  for(const [quality,width,height,aa,high,ultra,cinematic,tier,reflection] of [
    ['Auto',2560,1440,true,true,true,false,'Ultra',1536],
    ['Cinematic',3840,2160,true,true,true,true,'Ultra',2048],
    ['Ultra',3840,2160,true,true,true,false,'Ultra',1536],
    ['High',2560,1440,true,true,false,false,'High',896],
    ['Light',1280,720,false,false,false,false,'Light',448]
  ]) {
    prefs.quality=quality
    q.apply()
    assert.equal(q.quality,quality)
    assert.equal(q.tier,tier)
    assert.equal(camera.userData.reflectionSize,reflection)
    assert.equal(camera.userData.cinematic,cinematic)
    assert.equal(camera.userData.ultra,ultra)
    assert.deepEqual(passes.at(-1),[width,height,aa,high,ultra,false,cinematic])
    assert.deepEqual(mirrors.at(-1),[width,height,!aa,high,ultra])
    if(quality!=='Auto'){
      f.run(12,8)
      assert.equal(q.autoScale,1)
      assert.deepEqual(f.size(),[width,height])
    }
  }
})

test('Patch quality changes wait for gameplay, update all targets and preserve prefs',()=>{
  const f=fixture({gpu:rtx,quality:'Cinematic',host:'high',w:1280,h:720,dpr:2})
  f.hostChange('medium')
  f.prefs.effects=50
  f.q.apply()
  assert.deepEqual(f.size(),[2560,1440])
  f.run(60,.1)
  assert.deepEqual(f.size(),[1280,720])
  assert.equal(f.q.tier,'Auto')
  assert.deepEqual(f.passes.at(-1).slice(2),[true,false,false,false,false])
  f.hostChange('low')
  f.run(60,.1)
  assert.deepEqual(f.size(),[960,540])
  assert.equal(f.camera.userData.reflectionSize,320)
  assert.equal(f.q.tier,'Light')
  assert.deepEqual(f.passes.at(-1).slice(2),[false,false,false,false,false])
  assert.equal(f.q.quality,'Cinematic')
  assert.equal(f.prefs.quality,'Cinematic')
  f.hostChange('high')
  f.run(60,.1)
  assert.deepEqual(f.size(),[2560,1440])
  assert.equal(f.camera.userData.cinematic,true)
  f.q.dispose()
  f.hostChange('low')
  f.run(60,.1)
  assert.equal(f.q.tier,'Ultra')
})

test('a host downgrade never increases Auto load after a sustained slowdown',()=>{
  const f=fixture({host:'high'})
  f.run(15,5)
  assert.equal(f.q.tier,'Light')
  let area=f.canvas.width*f.canvas.height
  for(const host of ['medium','low']){
    f.hostChange(host)
    f.run(60,.1)
    assert.equal(f.q.tier,'Light')
    const next=f.canvas.width*f.canvas.height
    assert.ok(next<=area)
    area=next
  }
})

test('unknown saved settings fall back to valid Auto dimensions and display cadence',()=>{
  const f=fixture({quality:'stale',limit:-1})
  assert.deepEqual(f.size(),[1920,1080])
  assert.equal(f.q.quality,'Auto')
  assert.equal(f.run(144,3),432)
})

test('Auto starts conservatively on laptops, small devices and unknown adapters',()=>{
  for(const options of [{gpu:'Intel(R) Iris(R) Xe Graphics'},{gpu:'SwiftShader'},{ram:4},{threads:2}]) {
    const f=fixture(options)
    assert.equal(f.warm,false)
    assert.equal(f.q.tier,'Light')
    assert.ok(f.canvas.width<=1280)
    f.run(60,16)
    assert.equal(f.q.tier,'Auto')
    assert.deepEqual(f.size(),[1600,900])
  }
  for(const gpu of ['','NVIDIA GeForce RTX 5080 Laptop GPU']){
    const f=fixture({gpu,dpr:2})
    assert.equal(f.q.tier,'Auto')
    assert.deepEqual(f.size(),[1920,1080])
  }
  for(const options of [{quality:'Light'},{host:'medium'},{host:'low'}]) {
    assert.equal(fixture({gpu:rtx,...options}).warm,false)
  }
})

test('single hitches and focus gaps leave quality unchanged',()=>{
  const f=fixture({gpu:rtx})
  for(let i=0;i<5;i++) {
    f.run(60,1)
    f.gap(260)
  }
  f.run(60,2)
  f.run(45,.9)
  f.q.reset()
  f.gap(600000)
  f.run(60,2)
  f.gap(800)
  f.run(60,2)
  assert.equal(f.sizes.length,1)
  assert.ok(Math.abs(f.q.fps-60)<.001)
})

test('repeated render times over 500 ms still trigger emergency downscaling',()=>{
  const f=fixture({gpu:'SwiftShader'})
  const initial=f.canvas.width
  f.run(1.5,10)
  assert.ok(f.canvas.width<initial)
})

test('a sustained slowdown degrades in steps and recovery backs off on a failed upgrade',()=>{
  const f=fixture({gpu:rtx})
  f.run(48,1.3)
  assert.equal(f.q.tier,'Ultra')
  f.run(48,1)
  assert.equal(f.q.tier,'High')
  assert.ok(f.q.autoScale<1)
  f.run(60,5)
  assert.equal(f.q.tier,'High')
  f.run(60,3)
  assert.equal(f.q.tier,'Ultra')
  // Cover a partial measurement window plus one full slow window.
  f.run(36,2)
  assert.equal(f.q.tier,'High')
  f.run(60,9)
  assert.equal(f.q.tier,'High')
  f.run(60,7)
  assert.equal(f.q.tier,'Ultra')
  f.run(20,6)
  assert.equal(f.q.tier,'Light')
  assert.equal(f.q.autoScale,.58)
  assert.equal(f.camera.userData.ultra,false)
  assert.equal(f.mirrors.at(-1)[2],true)
})

test('tiny, rotated and ultrawide windows retain valid camera and render dimensions',()=>{
  const f=fixture({w:0,h:0})
  assert.deepEqual(f.size(),[1,1])
  assert.equal(f.camera.aspect,1)
  Object.assign(f.win,{innerWidth:360,innerHeight:800,devicePixelRatio:3})
  f.q.resize()
  f.run(15,4)
  assert.ok(f.canvas.width>=360)
  assert.equal(f.camera.aspect,360/800)
  const wide=fixture({w:8000,h:800,maxTextureSize:4096,quality:'Cinematic'})
  assert.deepEqual(wide.size(),[4096,410])
})

test('actual print and river passes switch MSAA, history, lamp maps and water detail',()=>{
  globalThis.window={innerWidth:1920,innerHeight:1080,devicePixelRatio:1,navigator:{}}
  const camera=new PerspectiveCamera(42,1,.04,1450)
  camera.position.set(268,4,0)
  camera.lookAt(268,0,-35)
  const renderer={
    capabilities:{maxTextureSize:16384,maxSamples:4},
    extensions:{has:name=>name==='EXT_color_buffer_float'},
    getContext:()=>({getExtension:()=>null}),
    setSize(){},initRenderTarget(){}
  }
  const print=createPrint(renderer,{glow:{},points:[]})
  const water=createWater({scene:new Scene(),camera})
  const prefs={quality:'Auto',limit:0}
  const q=createQuality({renderer,camera,canvas:{},print,water,prefs})
  try {
    for(const [mode,samples,bits,lamps,pixels,triangles] of [
      ['Auto',2,8,0,0,90000],['Ultra',4,8,2,1024,90000],
      ['Light',0,0,0,0,51216],['Cinematic',4,16,4,1536,90000],
      ['High',4,8,0,0,90000],['Light',0,0,0,0,51216]
    ]){
      prefs.quality=mode
      q.apply()
      water.update({},1/60,1)
      const report=print.report()
      assert.equal(print.samples,samples)
      assert.equal(report.historyBits,bits)
      assert.equal(report.lampCapacity,lamps)
      assert.equal(report.lampResolution,pixels)
      assert.equal(water.report().triangles,triangles)
      assert.equal(water.report().mirror,true)
    }
  }finally{
    q.dispose()
    water.dispose()
  }
})
