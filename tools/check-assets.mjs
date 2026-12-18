import { readFileSync, statSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const here=fileURLToPath(import.meta.url)
export const root=resolve(dirname(here),'..')
export const manifest=JSON.parse(readFileSync(join(root,'tools/required-assets.json'),'utf8'))
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const digestSet=new Set(manifest.map(e=>e.sha256))
const restricted=new Set(manifest.map(e=>e.path.toLowerCase()))
const lower=s=>s.toLowerCase().replaceAll('\\','/')
function validateFile(path,b) {
  if(!b.length || b.subarray(0,45).toString().startsWith('version https://git-lfs.github.com/'))return false
  if(path.endsWith('.glb'))return b.length>=24 && b.toString('ascii',0,4)==='glTF' &&
    b.readUInt32LE(4)===2 && b.readUInt32LE(8)===b.length
  if(path.endsWith('.mp3'))return b.length>=128 && (b.toString('ascii',0,3)==='ID3'||(b[0]===255&&(b[1]&224)===224))
  if(path.endsWith('.js'))return /\bexport\b/.test(b.toString('utf8'))
  return true
}
// Compare staged contents, including renamed or deleted-on-disk copies, before upload.
// A game made from an archive or a replacement cast can also build without Git.
export function checkIndex(dir=root) {
  if(!existsSync(join(dir,'.git')))return []
  const git=(...args)=>execFileSync('git',args,{cwd:dir,maxBuffer:128*1024*1024,windowsHide:true})
  const files=git('ls-files','--stage','-z').toString().split('\0').filter(Boolean)
  const suspect=[],seen=new Set()
  const originals=manifest.map(({path})=>join(dir,path)).filter(existsSync)
  const releaseHashes=new Set(digestSet)
  const blobHashes=new Set(originals.map(path=>{
    const b=readFileSync(path)
    releaseHashes.add(sha(b))
    if(path.endsWith('.js'))releaseHashes.add(sha(b.toString().replaceAll('\r\n','\n')))
    return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex')
  }))
  for(const entry of files) {
    const at=entry.indexOf('\t'),path=entry.slice(at+1),[mode,id]=entry.slice(0,at).split(' ')
    if(restricted.has(lower(path))||blobHashes.has(id)||/^(dist|raw|private|\.private|node_modules)\//i.test(path)){
      suspect.push(path)
      continue
    }
    if(mode==='120000'||mode==='160000'||seen.has(id))continue
    seen.add(id)
    // Use a single batch below for manifest matches, including absent originals.
  }
  if(seen.size) {
    const ids=[...seen]
    const batch=execFileSync('git',['cat-file','--batch'],{input:ids.join('\n')+'\n',cwd:dir,maxBuffer:512*1024*1024,windowsHide:true})
    let i=0
    for(const id of ids) {
      const end=batch.indexOf(10,i)
      const size=Number(batch.toString('utf8',i,end).split(' ')[2])
      if(!Number.isFinite(size))throw Error('Unreadable Git object '+id)
      const b=batch.subarray(end+1,end+1+size)
      const lfs=b.length<1024&&b.toString().match(/^oid sha256:([0-9a-f]{64})$/m)
      if(releaseHashes.has(lfs?lfs[1]:sha(b)))suspect.push(...files.filter(e=>e.includes(id)).map(e=>e.slice(e.indexOf('\t')+1)))
      i=end+size+2
    }
  }
  return suspect
}
export function preflight({dir=root,index=true,exact=false,quiet=false}={}) {
  const missing=[],bad=[],changed=[]
  for(const {path,group,sha256} of manifest){
    const file=join(dir,path)
    if(!existsSync(file)||!statSync(file).isFile()){missing.push(group+' / '+path);continue}
    const bytes=readFileSync(file)
    if(!validateFile(path,bytes))bad.push(path)
    else if(sha(bytes)!==sha256)changed.push(path)
  }
  const staged=index?checkIndex(dir):[]
  const issues=[
    [missing,'Missing required local inputs'],[bad,'Broken files or unhydrated pointers'],
    [staged,'Remove these release-only files from the Git index before building'],
    [exact?changed:[],'Release inputs differ from the audited originals']
  ].filter(([list])=>list.length)
  if(issues.length)throw Error('Nocturne preflight stopped.\n'+issues.map(([list,title])=>title+'\n  '+list.join('\n  ')).join('\n')+
    '\nRead MISSING_ASSETS.md for restoration and replacement instructions.')
  if(!quiet){
    if(changed.length)console.warn('Using alternate local inputs. Check their licences and test in game.\n  '+changed.join('\n  '))
    console.log('Nocturne • '+manifest.length+' required inputs present. '+(index?'Source index checked.':''))
  }
  return {changed}
}
if(process.argv[1] && resolve(process.argv[1])===here){
  try { preflight({exact:process.argv.includes('--exact')}) }
  catch(e){console.error(e.message);process.exitCode=1}
}
