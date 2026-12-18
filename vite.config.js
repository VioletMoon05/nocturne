import { defineConfig } from 'vite'
import { readFileSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { wardrobePlugin } from './tools/wardrobe.mjs'
import { manifest, preflight, root } from './tools/check-assets.mjs'

const inline=manifest.filter(e=>e.group==='Sonniss').map(e=>'/'+e.path)
export default defineConfig(({command})=>{
  preflight({index:command==='build',quiet:command!=='build'})
  return {
    base:'./',publicDir:false,
    server:{host:'127.0.0.1',port:8475,strictPort:true,fs:{allow:[root,realpathSync(join(root,'node_modules'))],deny:['.env','.env.*','*.{crt,pem}','**/.git/**','tools/**']}},
    plugins:[wardrobePlugin(),{
      name:'nocturne-notices',apply:'build',
      generateBundle() {
        const text=Object.keys(JSON.parse(readFileSync(join(root,'package.json'))).dependencies).map(id=>{
          const dir=join(root,'node_modules',id)
          const pkg=JSON.parse(readFileSync(join(dir,'package.json')))
          return id+' '+pkg.version+'\n\n'+readFileSync(join(dir,'LICENSE'),'utf8').trim()
        }).join('\n\n')
        this.emitFile({type:'asset',fileName:'notices.txt',source:text+'\n'})
      }
    }],
    build:{
      target:'es2022',sourcemap:false,reportCompressedSize:false,
      assetsInlineLimit(file){if(inline.some(end=>file.replaceAll('\\','/').endsWith(end)))return true},
      rollupOptions:{output:{manualChunks(id){
        if(id.includes('/node_modules/three/build/'))return 'engine'
      }}}
    }
  }
})
