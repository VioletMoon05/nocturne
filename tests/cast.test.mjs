// Requires the local inputs documented in MISSING_ASSETS.md.
// No display, network access or full game launch. The tests use actual GLB
// rig and geometry data, with texture decoding replaced by blank maps.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {basename} from 'node:path'
import {setImmediate as tick} from 'node:timers/promises'
import * as THREE from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {castStream,passengerSheet} from '../people/castStream.js'
import {createCast} from '../people/cast.js'
import {createCompany} from '../people/company.js'
import {gathering} from '../people/celebration.js'
import {createBallroom} from '../people/ballroom.js'
import {preloadCompany,passengerCostume} from '../people/companyWear.js'
import {preloadWardrobe} from '../people/couture.js'
import {createMonarch,preloadMonarch} from '../people/monarch.js'
import {warmCast,passengerPaint} from '../people/tramPortraits.js'
import {createInk} from '../render/ink.js'

const original=GLTFLoader.prototype.parseAsync
const realFetch=globalThis.fetch
test.afterEach(()=>{
  GLTFLoader.prototype.parseAsync=original
  globalThis.fetch=realFetch
  for(const name of ['self','document','requestIdleCallback','cancelIdleCallback'])delete globalThis[name]
})

function mockBrowser(){
  globalThis.document={}
  globalThis.self=globalThis
  globalThis.requestIdleCallback=cb=>setImmediate(cb)
  globalThis.cancelIdleCallback=id=>clearImmediate(id)
  GLTFLoader.prototype.parseAsync=async function(...args){
    const result=await original.apply(this,args)
    result.scene.traverse(o=>{
      if(o.isMesh&&!o.material.map)o.material.map=new THREE.Texture({width:1536,height:1536})
    })
    return result
  }
}
async function decodeRig(file){
  const data=await readFile(new URL(file))
  const size=data.readUInt32LE(12)
  const header=JSON.parse(data.subarray(20,20+size))
  delete header.textures
  delete header.images
  delete header.samplers
  header.materials=header.materials.map(()=>({}))
  const json=Buffer.from(JSON.stringify(header))
  assert.ok(json.length<=size)
  data.fill(32,20,20+size)
  json.copy(data,20)
  return data
}
const ink=(color,{map=null}={})=>new THREE.MeshBasicMaterial({color,map})

test('a single opening cast, one atlas per outfit, and the full original wardrobe after the title',async t=>{
  mockBrowser()
  const requests=[],sources=new Map(),heated=new Set(),warnings=[]
  t.mock.method(console,'warn',(...args)=>warnings.push(args))
  let active=0,peak=0
  globalThis.fetch=async function(file,options) {
    const id=basename(file)
    if(id==='boulevard.glb')assert.equal(options.priority,'high')
    requests.push(id)
    peak=Math.max(peak,++active)
    try{
      const data=await decodeRig(file)
      sources.set(id,data.length)
      return new Response(data)
    }finally{active--}
  }
  const renderer={initTexture:map=>heated.add(map)}
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,16/9,.04,1450)
  camera.position.set(12,1.2,15)
  const early=[preloadWardrobe(renderer),preloadCompany(scene,ink,renderer)]
  const streamliner=preloadMonarch(renderer)
  const cast=createCast({scene,ink,camera})
  const monarch=createMonarch({scene,ink,lights:[],glow:()=>({}),streamliner})
  const lounge=createCompany(cast,{},camera)
  const hero=cast.add({role:'hero'},15,.12,16,1.067)
  const walker=cast.add({role:'walker',street:true,vehicle:0},12,.12,15,1)
  const slot=cast.add({role:'flapper',street:true,variant:3,seed:1.32*47},0,.12,0)
  slot.active=false
  cast.add({role:'maitre',street:true},221,.12,46)
  cast.add({role:'charleston',woman:true,street:true},220,.12,46)
  const dancers=createBallroom({city:{},camera},cast,hero,{})
  gathering(cast)
  const complete=cast.ready()
  const sheet=passengerSheet(scene,true)
  cast.update(0,0,camera.position)
  await Promise.all([cast.ready(camera.position),sheet,...early])
  assert.equal(requests[0],'boulevard.glb')
  assert.equal(requests[1],'tramSittings.glb')
  assert.equal(peak,3)
  assert.equal(hero.mesh.userData.fitting,'ready')
  assert.ok(hero.figure.b.ShoeL)
  assert.equal(walker.mesh.userData.company,'driver')
  assert.equal(walker.mesh.material.map,(await passengerCostume(scene,ink,'driver')).material.map)
  assert.ok(['berry','canary','plume'].includes(slot.mesh.userData.company))
  assert.equal(lounge.patrons[0].mesh.userData.fitting,'loading')
  assert.equal(monarch.ready,false)
  assert.equal(requests.length,11)
  const bytes=()=>[...sources.values()].reduce((sum,n)=>sum+n,0)
  const initial=bytes()
  assert.ok(initial<20*1024*1024)
  assert.ok(heated.has(hero.mesh.material.map))
  assert.equal(dancers.woman.mesh.userData.fitting,'loading')
  cast.appear()
  await complete
  for(let i=0;!monarch.ready&&i<200;i++)await tick()
  assert.ok(monarch.ready)
  assert.equal(requests.length,24)
  assert.equal(sources.size,requests.length)
  assert.equal(peak,3)
  assert.equal(lounge.patrons[0].mesh.userData.fitting,'ready')
  assert.equal(dancers.woman.mesh.userData.fitting,'ready')
  assert.equal(dancers.man.mesh.userData.fitting,'ready')
  assert.equal(lounge.patrons[0].figure.horn.visible,false)
  camera.position.set(-2,97.36,-6.25)
  cast.update(.04,2,camera.position)
  assert.equal(lounge.patrons[0].figure.horn.visible,true)
  assert.deepEqual(warnings,[])
  t.diagnostic('Opening GLBs '+initial+' B of '+bytes()+' B. Saved '+(bytes()-initial)+' B before the title.')
  cast.dispose()
  monarch.dispose()
})

test('queued jobs follow a moving camera and inactive extras stay last',async()=>{
  mockBrowser()
  const queue=castStream({})
  const eye=new THREE.Vector3()
  const order=[]
  const register=(x,active=true)=>queue.fit({position:new THREE.Vector3(x,0,0),active},async()=>{order.push(x)})
  const waiting=[register(100),register(30),register(99,false)]
  const close=register(10)
  queue.focus(eye)
  await close
  assert.deepEqual(order,[10])
  queue.appear()
  queue.appear()
  eye.x=100
  await Promise.all(waiting)
  assert.deepEqual(order,[10,100,30,99])
  queue.dispose()
})

test('both passenger shader variants prepare with matching live source and isolated expressions',()=>{
  const {ink}=createInk()
  const group=new THREE.Group()
  warmCast(group,ink)
  assert.deepEqual(group.children.map(m=>m.type),['Mesh','SkinnedMesh'])
  assert.notEqual(group.children[0].material,group.children[1].material)
  function shader(material){
    const {vertexShader,fragmentShader}=THREE.ShaderLib.basic
    const shader={vertexShader,fragmentShader,uniforms:{}}
    material.onBeforeCompile(shader)
    return [shader.vertexShader,shader.fragmentShader]
  }
  for(const [i,mesh] of group.children.entries()){
    const sample=mesh.material
    const live=passengerPaint(ink,{id:i?0:7,turn:.92},new THREE.Texture(),!i)
    assert.equal(sample.defines.INK_COMPANY,1)
    assert.equal(sample.customProgramCacheKey(),live.customProgramCacheKey())
    assert.equal(sample.vertexColors,live.vertexColors)
    assert.equal(sample.side,live.side)
    assert.deepEqual(sample.defines,live.defines)
    assert.deepEqual(shader(sample),shader(live))
    assert.notEqual(sample.userData.expression,live.userData.expression)
  }
})

test('bounded transfers continue after an asset error and disposal settles unstarted work',async()=>{
  const queue=castStream({})
  let running=0,peak=0
  const tasks=Array.from({length:17},(_,i)=>queue.prime(async()=>{
    peak=Math.max(++running,peak)
    await tick()
    running--
    if(i===0)throw Error('simulated decode failure')
  }))
  const result=await Promise.allSettled(tasks)
  assert.equal(peak,2)
  assert.equal(result.filter(r=>r.status==='rejected').length,1)
  const later=queue.fit({position:new THREE.Vector3(100,0,0)},()=>assert.fail('disposed work ran'))
  queue.appear()
  queue.dispose()
  await later
})

test('a broken costume leaves an animated stand-in while other actors complete',async t=>{
  mockBrowser()
  const errors=[]
  t.mock.method(console,'warn',(...args)=>errors.push(args[0]))
  globalThis.fetch=async function(file){
    if(file.endsWith('driver.glb'))return new Response('',{status:404})
    return new Response(await decodeRig(file))
  }
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(42,1,.04,1450)
  const cast=createCast({scene,ink,camera})
  const driver=cast.add({role:'walker',street:true,vehicle:0},1,.12,1)
  const original=driver.mesh.geometry
  const other=cast.add({role:'walker',street:true,vehicle:1},3,.12,1)
  await cast.ready(camera.position)
  assert.equal(driver.mesh.userData.company,'fallback')
  assert.equal(driver.mesh.geometry,original)
  assert.equal(other.mesh.userData.company,'tweed')
  assert.equal(errors.length,1)
  cast.update(.016,.016,camera.position)
  assert.equal(driver.mesh.visible,true)
  cast.dispose()
})
