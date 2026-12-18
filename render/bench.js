import { Matrix4, Raycaster, Vector2, Vector3 } from 'three'

const mapping=new Map(Array.from('AWSEDFTGYHUJK',(letter,i)=>['Key'+letter,60+i]))
const byId=id=>document.getElementById(id)

// A controller button, a computer key and a finger can all hold the same
// note. Lift the damper only once and release on the last owner.
export function createBench({canvas,camera,scene,sound,people,hud,canStart}) {
  const jam=sound.jam
  const enter=byId('sit-in'), exit=byId('stand-up'), pedal=byId('pedal')
  const panel=byId('bench'), chord=byId('chord'), answer=byId('answer')
  const letters=byId('key-letters')
  const header=hud.querySelector('header')
  const rows=['ebony','ivory'].map(name=>scene.getObjectByName('The Opal Room • '+name+' keys'))
  const labels=[]
  const touchLayout=matchMedia('(pointer:coarse), (hover:none)')
  const matrix=new Matrix4(), point=new Vector3()
  const ray=new Raycaster(), ndc=new Vector2(), hits=[]
  const owners=new Map(), pointers=new Set(), pedals=new Set()
  let played=false
  let railY=0

  for(const [code,note] of mapping) {
    const row=rows.find(m=>m.userData.pitches.includes(note))
    const label=document.createElement('span')
    label.textContent=code.slice(-1)
    label.dataset.code=code
    const black=row===rows[0]
    label.className=black?'sharp':'natural'
    letters.append(label)
    labels.push({note,label,black,row,index:row.userData.pitches.indexOf(note),x:0,y:0})
  }

  function positionHeader() {
    if(innerWidth>.75*innerHeight)return
    // In a tall window the score fills the top of the picture. Place the
    // three controls beside the engraved lyre, clear of the sheet music.
    point.set(-7.269,96.984,-5.551).project(camera)
    const y=Math.round((1-point.y)*innerHeight*.5)
    if(railY!==y) {
      railY=y
      header.style.setProperty('--piano-rail',y+'px')
    }
  }
  function positionLabels() {
    // The guides lie on the same beveled key tops that receive pointer hits.
    for(const target of labels) {
      const {label,black,row,index}=target
      row.getMatrixAt(index,matrix)
      // Keep both rows above the moving hands, and the accidentals above
      // the naturals, as on the two rows of the computer keyboard.
      if(black)point.set(-.053,.007,0)
      else point.set(-.049,.0095,0)
      point.applyMatrix4(matrix).applyMatrix4(row.matrixWorld).project(camera)
      const x=Math.round((1+point.x)*.5*innerWidth)
      const y=Math.round((1-point.y)*.5*innerHeight)
      if(target.x!==x){target.x=x;label.style.left=x+'px'}
      if(target.y!==y){target.y=y;label.style.top=y+'px'}
    }
  }
  function hit(x,y,mouse) {
    // The letters sit behind the hands, where the raised black keys
    // leave only a few pixels of exposed ivory at small window sizes.
    if(mouse&&!hud.hidden&&!letters.hidden&&!touchLayout.matches) {
      const half=Math.min(6,innerWidth*.012)
      for(const key of labels)if(Math.abs(key.x-x)<=half&&Math.abs(key.y-y)<=7)return key.note
    }
    const box=canvas.getBoundingClientRect()
    ndc.set(2*(x-box.left)/box.width-1,1-2*(y-box.top)/box.height)
    ray.setFromCamera(ndc,camera)
    hits.length=0
    ray.intersectObjects(rows,false,hits)
    const match=hits[0]
    if(match)return match.object.userData.pitches[match.instanceId]
    // Hairline gaps between the white keys still belong to the nearest
    // ivory. Clamp the fallback to the front and back edges of the row.
    const height=96.882
    ray.ray.at((height-ray.ray.origin.y)/ray.ray.direction.y,point)
    if(point.x>=-7.236 && point.x<=-6.95)
      return rows[1].userData.pitches[Math.round((point.z+5.551)/.0276+25.5)]
  }
  function held(note) {
    for(const value of owners.values())if(value===note)return true
    return false
  }
  function release(id) {
    const note=owners.get(id)
    if(!owners.delete(id))return
    if(!held(note)){
      labels[note-60]?.label.classList.remove('held')
      jam.up(note)
    }
  }
  function play(id,note,velocity) {
    if(owners.get(id)===note)return
    release(id)
    if(note===undefined)return
    played=true
    if(!held(note)){
      labels[note-60]?.label.classList.add('held')
      jam.down(note,velocity)
    }
    owners.set(id,note)
  }
  function sustain(owner,down) {
    if(down)pedals.add(owner)
    else pedals.delete(owner)
    if(jam.pedal!==!!pedals.size)jam.sustain(!!pedals.size)
  }
  function clear() {
    for(const id of pointers)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id)
    owners.clear()
    pointers.clear()
    pedals.clear()
    for(const {label} of labels)label.classList.remove('held')
    letters.classList.remove('pad-sharp')
    pedal.setAttribute('aria-pressed','false')
    played=false
    if(jam.active)jam.reset()
  }
  function end() {
    if(!jam.active)return
    clear()
    jam.stop()
    people.setPiano(false)
    hud.classList.remove('performing')
    canvas.classList.remove('performing')
    panel.hidden=letters.hidden=true
    canvas.focus({preventScroll:true})
  }
  function start() {
    if(jam.active||!canStart())return false
    if(sound.state==='locked'){sound.activate()}
    people.setPiano(true)
    jam.start()
    positionHeader()
    hud.classList.add('performing')
    canvas.classList.add('performing')
    enter.hidden=letters.hidden=true
    panel.hidden=false
    chord.textContent=jam.chord
    answer.textContent='Try the amber keys'
    canvas.focus({preventScroll:true})
    return true
  }
  function key(e) {
    if(e.altKey||e.metaKey||e.ctrlKey)return false
    const code=e.code
    const confirm=code==='Enter'||code==='NumpadEnter'
    if(confirm&&e.target?.closest?.('button,a'))return false
    if(!jam.active) {
      if(!confirm || !canStart())return false
      if(!e.repeat)start()
      return true
    }
    if(code==='Escape'||confirm) {
      if(!e.repeat)end()
      return true
    }
    if(code==='Space') {
      if(e.target?.closest?.('button'))return false
      if(!e.repeat)sustain('keyboard',true)
      return true
    }
    if(!mapping.has(code))return false
    if(!e.repeat)play(code,mapping.get(code),e.shiftKey?1:.76)
    return true
  }
  function keyup(code){
    if(!jam.active)return
    if(code==='Space')sustain('keyboard',false)
    release(code)
  }
  function pad(code,down) {
    if(code==='Enter')return down&&start()
    if(!jam.active)return false
    if(code==='Escape'){if(down)end();return true}
    if(code==='Space'){sustain('pad',down);return true}
    if(!mapping.has(code))return false
    const owner='pad:'+code
    if(down)play(owner,mapping.get(code),.8)
    else release(owner)
    return true
  }
  window.addEventListener('keyup',e=>keyup(e.code),true)
  function touch(e) {
    const note=hit(e.clientX,e.clientY,e.pointerType==='mouse')
    const velocity=e.pointerType==='pen'?.35+.65*e.pressure:.8
    play(e.pointerId,note,velocity)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!jam.active||e.button!==0)return
    e.preventDefault()
    e.stopImmediatePropagation()
    canvas.setPointerCapture(e.pointerId)
    pointers.add(e.pointerId)
    canvas.focus({preventScroll:true})
    touch(e)
  },true)
  canvas.addEventListener('pointermove',e=>{
    if(jam.active&&pointers.has(e.pointerId))touch(e)
  },true)
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    canvas.addEventListener(event,e=>{if(pointers.delete(e.pointerId))release(e.pointerId)},true)
  window.addEventListener('blur',clear)
  window.addEventListener('pagehide',clear)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()})
  canvas.addEventListener('webglcontextlost',end)
  enter.onclick=start
  exit.onclick=end
  pedal.onclick=()=>{
    sustain('touch',!pedals.has('touch'))
    canvas.focus({preventScroll:true})
  }
  function update() {
    if(jam.active&&!people.state.performing)end()
    const offer=!jam.active && !hud.hidden && canStart()
    if(enter.hidden===offer)enter.hidden=!offer
    if(!jam.active||hud.hidden)return
    positionHeader()
    if(!touchLayout.matches||document.body.dataset.input==='pad')positionLabels()
    if(letters.hidden)letters.hidden=false
    if(chord.textContent!==jam.chord)chord.textContent=jam.chord
    const text=jam.answering?'Sax reply':!played?'Try the amber keys':'Grand piano'
    if(answer.textContent!==text)answer.textContent=text
    if(pedal.getAttribute('aria-pressed')!==String(jam.pedal))
      pedal.setAttribute('aria-pressed',String(jam.pedal))
  }
  return {start,end,key,keyup,pad,update,clear}
}
