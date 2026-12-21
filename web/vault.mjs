import {openDB} from 'idb'
import {scope} from './demo-profile.mjs'
import {builtins,blank,maxFile} from '../contracts/domain.mjs'
import {buildRecord,normalizedCode,requireOK} from '../contracts/record.mjs'

// No credentials, uploaded files or contract fields leave this browser.
let connection
const nonce=crypto.randomUUID()
function database(){
 if(!connection)connection=openDB('xiaoyan-contracts'+scope,1,{
  upgrade(db){
   const entries=db.createObjectStore('entries',{keyPath:'id'})
   entries.createIndex('code','code',{unique:true})
   const versions=db.createObjectStore('versions',{keyPath:['id','version']})
   versions.createIndex('entry','id')
   const files=db.createObjectStore('files',{keyPath:'id'})
   files.createIndex('hash','sha',{unique:true})
  },
  terminated(){connection=undefined}
 }).catch(()=>{connection=undefined;throw Error('此浏览器无法写入本地数据，请检查网站存储权限。')})
 return connection
}

function list(all){
 const visible=all.filter(d=>!d.hidden).sort((a,b)=>b.updated.localeCompare(a.updated))
 return {ok:true,browser:true,nonce,items:visible.filter(d=>d.type==='contract'),templates:[...builtins,...visible.filter(d=>d.type==='template')]}
}
async function save(db,action,form,upload){
 let file
 if(upload){
  requireOK(upload.size>0&&upload.size<=maxFile,'单份附件限 12 MB')
  const {checkFile}=await import('../contracts/file.mjs')
  file=await checkFile(upload.name,new Uint8Array(await upload.arrayBuffer()))
 }
 const tx=db.transaction(['entries','versions','files'],'readwrite')
 const entries=tx.objectStore('entries'),versions=tx.objectStore('versions'),files=tx.objectStore('files')
 try{
  const all=await entries.getAll(),{templates}=list(all)
  const old=all.find(d=>d.id===form.id)
  const source=!old&&!form.imported&&action==='draft'
   ?builtins.find(d=>d.id===form.sourceId)||await versions.get([form.sourceId,form.sourceVersion]):null
  const value=buildRecord({action,form,old,file,templates,source,randomUUID:()=>crypto.randomUUID()})
  const code=normalizedCode(value)
  requireOK(!code||!all.some(d=>d.id!==value.id&&normalizedCode(d)===code),'合同编号已存在，请核对原合同')
  if(file){
   requireOK(!await files.index('hash').getKey(file.sha),'此文件已经归档，请勿重复上传')
   await files.add({id:value.files.at(-1).id,owner:value.id,sha:file.sha,bytes:new Uint8Array(file.bytes)})
  }
  await entries.put({...value,code})
  await versions.add(value)
  await tx.done
  return {...list([value,...all.filter(d=>d.id!==value.id)]),value}
 }catch(error){
  try{tx.abort()}catch{}
  await tx.done.catch(()=>{})
  if(error.name==='QuotaExceededError')throw Error('浏览器存储空间不足，未保存。请先导出备份。')
  throw error
 }
}
const vault={
 async file(owner,id){
  const db=await database()
  const meta=(await db.get('entries',owner))?.files.find(f=>f.id===id)
  const file=await db.get('files',id)
  const {checksum}=await import('../contracts/file.mjs')
  requireOK(meta&&file?.owner===owner&&await checksum(file.bytes)===meta.sha,'附件缺失或校验失败，请核对备份。')
  return file
 }
}
export async function browserApi(session,action,form,file){
 const db=await database()
 if(!action)return list(await db.getAll('entries'))
 requireOK(session===nonce,'页面已切换，请刷新台账')
 if(action==='history')return {history:(await db.getAllFromIndex('versions','entry',form.id)).reverse()}
 if(action==='ledger'||action==='bundle'){
  const {ledger,bundle}=await import('../contracts/export.mjs')
  const rows=list(await db.getAll('entries')).items.filter(d=>form.includes(d.id))
  requireOK(rows.length===form.length,'记录已变化，请刷新后重试')
  if(action==='bundle')return bundle(vault,rows,true)
  return new Blob([await ledger(rows,true)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
 }
 return save(db,action,form,file)
}
export async function browserDownload(view,item,file){
 if(view==='file')return new Blob([(await vault.file(item.id,file.id)).bytes],{type:'application/octet-stream'})
 const {word}=await import('../contracts/export.mjs')
 const d=view==='template'?{...blank(item),type:'contract',title:item.title,no:'【待填】',version:item.version,other:'【待填　补充约定】'}:item
 return word(d,true)
}
