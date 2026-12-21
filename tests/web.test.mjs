import test from 'node:test'
import assert from 'node:assert/strict'
import 'fake-indexeddb/auto'
import JSZip from 'jszip'
import {browserApi,browserDownload} from '../web/vault.mjs'
import {builtins,day,sample} from '../contracts/domain.mjs'

test('网页版 · 四类模板、草稿、版本冲突、独立浏览器会话',async()=>{
 const {nonce,browser,items}=await browserApi()
 assert.equal(browser,true)
 assert.deepEqual(items,[])
 for(const t of builtins){
  const form=sample(t)
  const {value:d}=await browserApi(nonce,'draft',form)
  assert.equal(d.kind,t.kind)
  assert.equal(d.version,1)
  const {value:edited}=await browserApi(nonce,'draft',{...d,notes:'草稿测试'})
  await assert.rejects(browserApi(nonce,'draft',d),/版本已变化/)
  await assert.rejects(browserApi(nonce,'draft',{...form,no:d.no}),/编号已存在/)
  assert.deepEqual((await browserApi(nonce,'history',edited)).history.map(r=>r.version),[2,1])
 }
 const {browserApi:again}=await import('../web/vault.mjs?reload')
 const reloaded=await again()
 assert.notEqual(nonce,reloaded.nonce)
 assert.equal(reloaded.items.length,4)
 await assert.rejects(again(nonce,'hide',reloaded.items[0]),/页面已切换/)
})

test('网页版 · 自定义模板、签署件校验、归档、附件回读、Excel 和 ZIP',async()=>{
 const {nonce}=await browserApi()
 const {title,kind,text}=builtins[0]
 const {value:t}=await browserApi(nonce,'template',{title:title+'（自定义）',kind,text})
 const {value:d}=await browserApi(nonce,'draft',sample(t))
 assert.equal(d.sourceId,t.id)
 const word=await browserDownload('word',d)
 const bytes=await word.arrayBuffer()
 const doc=await JSZip.loadAsync(bytes)
 assert.ok((await doc.file('word/document.xml').async('string')).includes(d.title))
 const file=new File([bytes],'签署件模拟.docx')
 const form={...d,signed:day(),confirm:true}
 await assert.rejects(browserApi(nonce,'archive',form,new File(['bad'],'错误.pdf')),/文件内容与格式不符/)
 await assert.rejects(browserApi(nonce,'archive',{...form,confirm:false},file),/确认/)
 const {value:a}=await browserApi(nonce,'archive',form,file)
 await assert.rejects(browserApi(nonce,'append',{...a,confirm:true},file),/已经归档/)
 await assert.rejects(browserApi(nonce,'hide',a),/不可移除/)
 assert.deepEqual(await (await browserDownload('file',a,a.files[0])).arrayBuffer(),bytes)
 const excel=await JSZip.loadAsync(await (await browserApi(nonce,'ledger',[a.id])).arrayBuffer())
 assert.ok(excel.file('xl/worksheets/sheet1.xml'))
 const zip=await JSZip.loadAsync(await (await browserApi(nonce,'bundle',[a.id])).arrayBuffer())
 assert.ok(zip.file('合同台账.xlsx'))
 const fileInZip=zip.file(/签署件模拟\.docx$/)[0]
 assert.deepEqual(await fileInZip.async('arraybuffer'),bytes)
})
