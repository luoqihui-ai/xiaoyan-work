// Shared rules for SQLite and the web app. Storage and I/O stay in their own adapters.
import {kinds,day,dataError,templateError} from './domain.mjs'
export class InputError extends Error {}
export function requireOK(v,message){if(!v)throw new InputError(message)}
export function clean(x,max=150){
 requireOK(x==null||typeof x==='string','字段格式不符')
 const s=(x??'').trim().normalize('NFC')
 requireOK(s.length<=max,'字段过长，请缩短至 '+max+' 字内')
 requireOK(!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(s),'请移除不可见控制字符')
 return s
}

export const normalizedCode=d=>d.no&&!d.hidden?d.no.normalize('NFKC').toUpperCase():null
export function buildRecord({action,form,file,old,source,templates,randomUUID}){
 const id=old?.id||randomUUID(),now=new Date().toISOString()
 requireOK(!form.id||old&&!old.builtin&&!old.hidden&&old.version===form.version,'版本已变化，请刷新后重新核对')
 const base={id,version:(old?.version||0)+1,created:old?.created||now,updated:now}
 let d
 if(action==='hide'){
  requireOK(old&&!old.archived,'已归档合同不可移除')
  d={...old,...base,hidden:true}
 }else if(action==='template'){
  requireOK(!old||old.type==='template','请检查模板')
  d={...base,type:'template',title:clean(form.title,60),kind:clean(form.kind),text:clean(form.text,20000)}
  requireOK(d.title&&kinds.includes(d.kind),'请填写模板名称和类型')
  const error=templateError(d.text,d.kind);requireOK(!error,error)
  requireOK(!templates.some(t=>t.title===d.title&&t.id!==id),'模板名已使用，请换一个名称')
 }else if(action==='append'){
  requireOK(old?.archived&&old.type==='contract'&&file,'请核对当前归档记录')
  requireOK(form.confirm===true,'请核对补充附件')
  d={...old,...base}
 }else{
  requireOK(['draft','archive'].includes(action)&&(!old||old.type==='contract'&&!old.archived),'无法覆盖已归档合同')
  const archived=action==='archive',imported=old?.imported??(form.imported===true)
  requireOK(!imported||archived,'已有签署件请直接归档')
  requireOK(!archived||old||imported,'请先保存草稿再归档，已有签署件可直接归档')
  const t=old||(!imported&&source)
  requireOK(imported||t&&(old||t.type==='template'||t.builtin)&&t.kind===form.kind,'所选模板不存在或合同类型不符')
  d={...base,type:'contract',archived,imported,files:[],longTerm:form.longTerm===true}
  for(const k of ['title','kind','a','b','no','owner','start','end','amount'])d[k]=clean(form[k])
  if(!d.no&&!imported)d.no='HT-'+day().replaceAll('-','')+'-'+id.slice(0,6).toUpperCase()
  if(d.longTerm)d.end=''
  if(d.kind==='保密协议')d.amount=''
  d.notes=clean(form.notes,3000)
  if(!imported){
   d.source=old?.source??t.title;d.sourceId=old?.sourceId??t.id;d.sourceVersion=old?.sourceVersion??t.version
   d.text=clean(form.text,20000)
   for(const k of ['subject','plan','check','pay','other'])d[k]=clean(form[k],5000)
   if(d.kind==='保密协议')d.pay=''
  }else d.source='直接归档'
  if(archived){
   requireOK(file&&form.confirm===true,'请上传签署件并确认已核对')
   d.signed=clean(form.signed);d.archivedAt=now
  }
  const error=dataError(d,archived);requireOK(!error,error)
 }
 if(file){
  requireOK(['append','archive'].includes(action)&&d.archived,'只允许归档时添加附件')
  d.files=[...d.files,{id:randomUUID(),name:file.name,sha:file.sha,size:file.size,at:now,role:action==='append'?'补充件':'签署件',note:clean(form.attachmentNote,300)}]
 }
 return d
}
