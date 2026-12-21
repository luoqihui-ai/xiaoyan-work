import fs from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'
import JSZip from 'jszip'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
// Only the files generated here belong in the Vercel project.
const out='web/dist'
const result=await build({
 entryPoints:['web/app.jsx'],outdir:out,entryNames:'[name]-[hash]',chunkNames:'module-[hash]',
 bundle:true,format:'esm',splitting:true,charset:'utf8',minify:true,metafile:true,write:false,
 platform:'browser',target:['chrome109','safari16','firefox115'],loader:{'.svg':'dataurl'},
 inject:['web/react.mjs'],define:{__XY_BROWSER_ONLY__:'true','process.env.NODE_ENV':'"production"'}
})
const files=new Map(result.outputFiles.map(f=>[path.basename(f.path),f.contents]))
const entry=Object.entries(result.metafile.outputs).find(([,item])=>item.entryPoint==='web/app.jsx')
const script=path.basename(entry[0]),style=path.basename(entry[1].cssBundle)
files.set('index.html',`<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>小砚</title>
<link rel="icon" type="image/svg+xml" href="/icon.svg">
<link rel="icon" type="image/svg+xml" href="/icon-dark.svg" media="(prefers-color-scheme: dark)">
<link rel="stylesheet" href="/${style}"><script type="module" src="/${script}"></script></head>
<body><div id="root"></div><noscript>请开启 JavaScript 后使用小砚。</noscript></body>
</html>`)
files.set('icon.svg',await fs.readFile('ui/brand/xiaoyan-small.svg'))
files.set('icon-dark.svg',await fs.readFile('ui/brand/xiaoyan-app-dark.svg'))
files.set('vercel.json',await fs.readFile('web/vercel.json'))
for(const [name,bytes] of files){
 if(/\/api\/yunfan\/contracts|YUNFAN_OA_KEY|YUNFAN_KB_KEY|AIHUBMIX_API_KEY|\/Users\/|https?:\/\/(?:\d{1,3}\.){3}\d{1,3}|\?token=|云帆财〔/.test(Buffer.from(bytes).toString()))throw Error('不应发布的本机字段 '+name)
}
await fs.mkdir(out,{recursive:true})
for(const file of await fs.readdir(out)){
 if(files.has(file)||['.vercel','.gitignore','.vercelignore'].includes(file))continue
 if(!/^(?:app|module)-[A-Z0-9]+\.(?:js|css)$/.test(file))throw Error('部署目录中出现未识别的文件 '+file)
 await fs.unlink(path.join(out,file))
}
const archive=new JSZip()
for(const [name,bytes] of files){
 archive.file(name,bytes)
 await fs.writeFile(path.join(out,name),bytes)
 console.log(name,Math.ceil(bytes.length/1024)+' KB')
}
// Generate from the in-memory allowlist, never from a directory that could contain credentials.
await fs.writeFile('web/小砚-3.0-网页部署包.zip',await archive.generateAsync({type:'nodebuffer',compression:'DEFLATE'}))
