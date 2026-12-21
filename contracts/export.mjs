import {Document,Footer,Packer,Paragraph,Table,TableRow,TableCell,TextRun,WidthType,AlignmentType,PageNumber,HeadingLevel,BorderStyle} from 'docx'
import ExcelJS from 'exceljs'
import JSZip from 'jszip'
import {fill,term,expiry,day,fmt,definitions,kinds,validMoney} from './domain.mjs'
import {requireOK} from './record.mjs'
export const safeName=s=>String(s).normalize('NFC').replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').replace(/^\.+/,'').slice(0,110)||'合同'
const font={ascii:'Times New Roman',hAnsi:'Times New Roman',eastAsia:'Arial Unicode MS'}
const normal={size:24,font,color:'191F2B'}
const p=(s,opt={},run={})=>new Paragraph({spacing:{line:284,after:104},...opt,children:[new TextRun({...normal,...run,text:s})]})
export async function word(d,browser=false){
 requireOK(d.type==='contract'&&!d.imported,'此记录以原始签署件为准')
 const defs=definitions[kinds.indexOf(d.kind)]
 const draft=fill(d)
 const pending=draft.includes('【待填')||!d.a||!d.b||!d.start||!d.end&&!d.longTerm||d.kind!==kinds[3]&&!validMoney(d.amount)
 const notes='业务草稿　'+(pending?'信息待补全，':'')+'签署前请交法务审核'
 const roles=defs[1]==='甲方'?['甲方','乙方']:['甲方（'+defs[1]+'）','乙方（'+defs[2]+'）']
 const none={style:BorderStyle.NONE,size:0,color:'FFFFFF'}
 const sig=new Table({columnWidths:[4680,4680],width:{type:WidthType.DXA,size:9360},
  borders:{top:none,bottom:none,left:none,right:none,insideHorizontal:none,insideVertical:none},
  rows:[new TableRow({cantSplit:true,children:[d.a,d.b].map((name,i)=>new TableCell({
   width:{type:WidthType.DXA,size:4680},margins:{right:160,top:80,bottom:0,left:0},
   children:[p(roles[i]+'签章',{spacing:{after:0}},{bold:true,size:22}),
     p('__________________________',{spacing:{before:886,after:80}},{size:21}),p(name||'【待填】',{},{size:21}),p('日期　　　　年　　月　　日',{},{size:20})]
  }))})]})
 const center=AlignmentType.CENTER
 const body=[
  p(d.title,{heading:HeadingLevel.TITLE,alignment:center,keepNext:true,spacing:{after:140}},{size:36,bold:true}),
  p('编号　'+d.no+'　　　'+notes,{alignment:center,keepNext:true,spacing:{after:220}},{size:19,color:'53647A'}),
  p(roles[0]+'　'+(d.a||'【待填】'),{keepNext:true}),
  p(roles[1]+'　'+(d.b||'【待填】'),{keepNext:true}),
  p((d.kind===kinds[3]?'保密期限':'合同期限')+'　'+term(d),{keepNext:true}),
  ...draft.split(/\r?\n/).map(line=>/^[一二三四五六七八九十]+、|^第.{1,4}条/.test(line)?p(line,
   {heading:HeadingLevel.HEADING_1,keepNext:true,spacing:{before:124,after:88}},{size:25,bold:true}):p(line,{widowControl:true})),
  sig]
 const footer=new Footer({children:[new Paragraph({alignment:center,children:[new TextRun({font,size:18,color:'62718A',children:[(browser?'小砚':'云帆科技')+'　合同草稿　V'+d.version+'　　　第 ',PageNumber.CURRENT,' 页']})]})]})
 const doc=new Document({creator:'小砚',title:d.title,styles:{default:{document:{run:normal}}},sections:[{
   properties:{page:{size:{width:12240,height:15840},margin:{left:1440,right:1440,top:1440,bottom:1440,footer:700}}},
   footers:{default:footer},children:body}]})
 return browser?Packer.toBlob(doc):Packer.toBuffer(doc)
}
export async function ledger(rows,browser=false){
 const wb=new ExcelJS.Workbook()
 const s=wb.addWorksheet('合同台账',{views:[{state:'frozen',xSplit:1,ySplit:1,showGridLines:false}]})
 s.columns=['合同编号','合同名称','类型','状态','甲方','乙方','含税金额（元）','经办人','开始日期','结束日期','签署日期','归档日期','附件数','签署件 SHA-256','来源','内部备注'].map((header,i)=>({header,width:[27,36,13,14,29,29,19,16,16,16,16,16,10,68,24,36][i]}))
 for(const d of rows)s.addRow([d.no,d.title,d.kind,expiry(d),d.a,d.b,d.amount?Number(d.amount):null,d.owner,d.start,d.longTerm?'长期':d.end,d.signed||'',d.archivedAt?day(Date.parse(d.archivedAt)):'',d.files.length,d.files[0]?.sha||'',d.source,d.notes])
 s.autoFilter='A1:P1'
 s.eachRow((r,n)=>{
  r.height=n===1?29:36
  r.eachCell({includeEmpty:true},(c,i)=>{
   c.font={name:'PingFang SC',size:11,bold:n===1,color:{argb:n===1?'FFFFFFFF':'FF25344A'}}
   c.alignment={vertical:'middle',horizontal:i===7?'right':'left',indent:1,wrapText:true}
   c.fill={type:'pattern',pattern:'solid',fgColor:{argb:n===1?'FF245CCD':n%2?'FFF1F6FF':'FFFFFFFF'}}
   if(n>1&&i===7)c.numFmt='#,##0.00'
  })
 })
 const sheet=await wb.xlsx.writeBuffer()
 return browser?new Uint8Array(sheet):Buffer.from(sheet)
}
export async function bundle(vault,rows,browser=false){
 const archive=rows.filter(r=>r.archived)
 requireOK(archive.length,'当前列表没有已归档合同')
 const size=archive.reduce((s,r)=>s+r.files.reduce((m,f)=>m+f.size,0),0)
 requireOK(size<=96*1024*1024,'本次文件超过 96 MB，请缩小筛选范围后分批导出')
 const z=new JSZip()
 z.file('合同台账.xlsx',await ledger(archive,browser))
 for(const d of archive){
  const dir=z.folder(safeName(d.no)+'_'+d.id.slice(0,8))
  dir.file('归档信息.json',JSON.stringify(d,null,2))
  for(const [i,f] of d.files.entries())dir.file((i+1)+'_'+safeName(f.name),(await vault.file(d.id,f.id)).bytes)
 }
 return z.generateAsync({type:browser?'blob':'nodebuffer'})
}
