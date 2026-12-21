import {Buffer} from 'buffer'
import JSZip from 'jszip'
import {maxFile} from './domain.mjs'
import {clean,requireOK} from './record.mjs'

export async function checksum(bytes){
 const hash=await globalThis.crypto.subtle.digest('SHA-256',bytes)
 return Buffer.from(hash).toString('hex')
}
export async function checkFile(name,bytes){
 const fname=clean(name,220)
 requireOK(fname&&!/[\\/\r\n]/.test(fname),'请检查文件名')
 const ext=fname.slice(fname.lastIndexOf('.')).toLowerCase()
 requireOK(bytes?.length>0&&bytes.length<=maxFile,'单份文件须大于 0 且不超过 12 MB')
 const b=Buffer.from(bytes)
 const matches={
 '.pdf':()=>b.subarray(0,5).toString()==='%PDF-'&&b.subarray(-2048).includes('%%EOF'),
 '.jpg':()=>b[0]===255&&b[1]===216&&b[2]===255&&b.lastIndexOf(Buffer.from([255,217]))>2,
 '.jpeg':()=>matches['.jpg'](),
 '.png':()=>b.subarray(0,8).toString('hex')==='89504e470d0a1a0a'&&b.includes('IHDR')&&b.subarray(-24).includes('IEND'),
 '.docx':async()=>{
  try{if(!b.subarray(0,4).equals(Buffer.from([80,75,3,4])))return false
   const zip=await JSZip.loadAsync(b)
   return zip.file('word/document.xml')&&zip.file('[Content_Types].xml')&&!zip.file(/vbaProject\.bin$/i).length
  }catch{return false}
 }}
 requireOK(Object.hasOwn(matches,ext)&&await matches[ext](),'文件内容与格式不符，请上传 PDF、DOCX、JPG 或 PNG')
 return {name:fname,sha:await checksum(b),size:b.length,bytes:b}
}
