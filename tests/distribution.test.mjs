import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync,existsSync,realpathSync,mkdtempSync,writeFileSync,rmSync } from 'node:fs'
import { join,dirname,resolve } from 'node:path'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { manifest,root,checkIndex,preflight } from '../tools/check-assets.mjs'

test('the project defaults to a private, self-contained single-player release',()=>{
  const patch=JSON.parse(readFileSync(join(root,'patch.json')))
  assert.equal(patch.channel,'private')
  assert.equal(patch.files,'dist')
  assert.deepEqual(patch.recipe.players,{min:1,max:1})
})
test('required asset paths are local, unique, ignored and pinned',()=>{
  const ignore=readFileSync(join(root,'.gitignore'),'utf8')
  const names=new Set()
  for(const {path,sha256} of manifest){
    assert.ok(!names.has(path))
    assert.match(sha256,/^[0-9a-f]{64}$/)
    assert.match(path,/^(people|assets)\/[A-Za-z0-9/]+\.(js|glb|mp3)$/)
    if(existsSync(join(root,'.git'))){
      const result=execFileSync('git',['check-ignore','--no-index','--',path],{cwd:root,windowsHide:true}).toString()
      assert.equal(result.trim(),path)
    }else if(!path.endsWith('.glb'))assert.ok(ignore.split(/\r?\n/).includes('/'+path))
    names.add(path)
  }
  assert.deepEqual([...new Set(manifest.map(e=>e.group))].sort(),['Cast','Mixamo','Sonniss'])
})
test('an incomplete checkout cannot produce a silent or mannequin build',()=>{
  assert.throws(()=>preflight({dir:join(root,'tests'),index:false,quiet:true}),/Missing required local inputs[\s\S]*MISSING_ASSETS\.md/)
})
test('renamed LFS pointers cannot be committed as a way around source omissions',t=>{
  const base=realpathSync(tmpdir())
  const dir=mkdtempSync(join(base,'nocturne-index-'))
  t.after(()=>{
    if(dirname(dir)===base&&realpathSync(dir)===dir&&dir.startsWith(join(base,'nocturne-index-')))rmSync(dir,{recursive:true,force:true})
  })
  const git=(...args)=>execFileSync('git',args,{cwd:dir,windowsHide:true,stdio:'pipe'})
  git('init','-q')
  writeFileSync(join(dir,'renamed.asset'),'version https://git-lfs.github.com/spec/v1\noid sha256:'+manifest[0].sha256+'\nsize 20225\n')
  git('add','--','renamed.asset')
  assert.deepEqual(checkIndex(dir),['renamed.asset'])
})
test('source index is clean even after staging',()=>{
  if(existsSync(resolve(root,'.git')))assert.deepEqual(checkIndex(),[])
})
