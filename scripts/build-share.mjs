// Build a public, browser-only version from the reviewed assets of build-web.
import fs from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import JSZip from 'jszip'
import './build-web.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const read=file=>fs.readFile(path.join(root,file),'utf8')
const dest=path.join(root,'web/share')
const assets=new Map()
const source=await JSZip.loadAsync(await fs.readFile('web/小砚-3.0-网页部署包.zip'))
for(const [name,item] of Object.entries(source.files)){
 if(/^(?:app|module)-[A-Z0-9]+\.(?:css|js)$/.test(name)||/^icon(-dark)?\.svg$/.test(name))assets.set(name,await item.async('string'))
}
assets.set('work.html',(await source.file('index.html').async('string')).replace('<html lang=','<html data-demo lang=').replace('<title>小砚</title>','<title>小砚 · 体验工作台</title>'))
assets.set('index.html',await read('web/demo.html'))
assets.set('login.css',await read('web/login.css')+'\n'+await read('web/demo.css'))
assets.set('logo.svg',await read('ui/brand/xiaoyan-lockup-color.svg'))
assets.set('mark.svg',await read('ui/brand/xiaoyan-symbol-color.svg'))
for(const file of ['demo-profile.mjs','demo-start.mjs'])assets.set(file,await read('web/'+file))
for(const [name,body] of assets){
 if(/(?:\bsk-[a-zA-Z\d_-]{16,}|\byf_[A-Za-z0-9_-]{12,}|YUNFAN_OA_KEY|YUNFAN_KB_KEY|AIHUBMIX_API_KEY|\/Users\/|https?:\/\/(?:\d{1,3}\.){3}\d{1,3}|\bYF\d{4,}\b|\?token=|\/api\/yunfan\/|OA Key)/i.test(body))throw Error('发现不可分享的本机字段 '+name)
}
await fs.mkdir(dest,{recursive:true})
for(const f of await fs.readdir(dest)){
 if(!assets.has(f)){
  if(!/^(?:app|module)-[A-Z0-9]+\.(?:js|css)$/.test(f))throw Error('请检查部署目录中来源不明的文件 '+f)
  await fs.unlink(path.join(dest,f))
 }
}
for(const [file,text] of assets)await fs.writeFile(path.join(dest,file),text)
console.log('体验包检查完成，共 '+assets.size+' 份静态资源。')
