import test from 'node:test'
import assert from 'node:assert/strict'
import { normalise,persist,readPreferences } from '../play/preferences.js'

test('old and invalid values fall back to known settings',()=>{
  const p=normalise({limit:25,master:200,music:-1,mouse:1,stick:NaN,quality:'Capture',deadzone:65,vibration:'yes',debug:1})
  assert.deepEqual(p,{quality:'Auto',limit:0,master:100,music:0,effects:100,mouse:25,stick:100,invert:false,deadzone:35,vibration:true,hints:true,motion:false})
})
test('system preference is the initial motion setting, with a local override',()=>{
  assert.equal(normalise(null,true).motion,true)
  assert.equal(normalise({motion:false},true).motion,false)
})
test('a sandbox blocking storage can still change settings',()=>{
  globalThis.matchMedia=()=>({matches:true})
  const p=readPreferences()
  persist(p,'vibration',false)
  persist(p,'master',0)
  persist(p,'debug',true)
  assert.equal(p.vibration,false)
  assert.equal(p.master,0)
  assert.equal(p.motion,true)
  assert.equal(p.debug,undefined)
})
