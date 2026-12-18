import { createShell } from './shell.js'
import { readPreferences } from './preferences.js'

const byId=id=>document.getElementById(id)
const prefs=readPreferences()
const shell=createShell({canvas:byId('city'),hud:byId('hud'),prefs})

function issue(message){
  byId('play').hidden=byId('city').hidden=byId('hud').hidden=true
  byId('issue').textContent=message
  byId('problem').hidden=false
  byId('retry').onclick=()=>location.reload()
}

// Handle gamepad navigation between city construction stages as well.
let previous=0
function poll(t) {
  if(document.body.dataset.ready==='true')return
  shell.poll(previous?Math.min(.08,(t-previous)*.001):0)
  previous=t
  requestAnimationFrame(poll)
}
requestAnimationFrame(poll)
import('../main.js').then(({boot})=>boot(shell,prefs)).catch(error=>{
  console.error(error)
  shell.dispose()
  issue('The city could not start. Check your connection and hardware acceleration, then reload in a browser that supports WebGL 2.')
})
