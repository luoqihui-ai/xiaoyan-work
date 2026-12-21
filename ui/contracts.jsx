import {Crystal} from './visuals.jsx'
export {Workspace} from './workspace.jsx'
export {BrandLogo,productName,greetingMark,installTabBrand} from './brand.jsx'
import {kinds,builtins,blank,day,labels,definitions,term,fmt,fill,matches,expiry,sample,maxFile,templateError,dataError} from '../contracts/domain.mjs'
const paths={
 diagonal:'M5 19 18 6M6 6h12v12',right:'M9 5l7 7-7 7',
 plus:'M12 5v14M5 12h14', back:'M20 12H4m7-7-7 7 7 7',arrow:'M5 12h14m-6-6 6 6-6 6',down:'m7 9 5 5 5-5',
 file:'M5 3h10l4 4v14H5ZM14 3v5h5M9 12h6M9 16h4', add:'M5 3h10l4 4v14H5ZM14 3v5h5M12 11v6M9 14h6',
 search:'M20 20l-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0',upload:'M12 15V3m-5 5 5-5 5 5M4 14v6h16v-6',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5', close:'M6 6l12 12M18 6 6 18',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 archive:'M3 4h18v5H3zM5 9v11h14V9M10 13h4',check:'M4 12l5 5L20 6',
 refresh:'M20 10a8 8 0 1 0-1 7M20 5v5h-5',
 edit:'M14 5l5 5m-4-6 2-2 5 5-2 2L9 20l-6 1 1-6z',
 clone:'M9 9h12v12H9zM5 15H3V3h12v2', grid:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z'
}
function Icon({n,s=17}){return <svg width={s} height={s} fill="none" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7"><path d={paths[n]}/></svg>}
function B({n,children,c='',...props}){return <button type="button" className={'cb '+c} {...props}>{n&&<Icon n={n}/>}{children}</button>}
function Templates({templates,choose}){
 return <div className="ct-cards">{templates.map(t=>{
  const i=kinds.indexOf(t.kind)
  return <button className={'ct-card cc'+i} key={t.id} aria-label={t.title+' · 使用模板'} title={'使用'+t.title+'模板'} onClick={()=>choose(t)}>
   <Crystal kind={['pointer','parcel','tiles','shield'][i]}/><b>{t.title}</b><small>{['产品销售与交付','货物采购与验收','项目委托与结算','信息披露与保护'][i]}</small><i><Icon n="diagonal" s={16}/></i>
  </button>
 })}</div>
}
function Doc({d}){
 const i=kinds.indexOf(d.kind),r=definitions[i]
 return <article className="ct-doc">
  <div className="ct-meta"><span>{d.kind}　/　{d.no||'保存后生成编号'}</span><span>草稿 · 待审核</span></div>
  <h2>{d.title||d.kind}</h2>
  <p>甲方{i!==3&&'（'+r[1]+'）'}　{d.a||'【待填】'}</p>
  <p>乙方{i!==3&&'（'+r[2]+'）'}　{d.b||'【待填】'}</p>
  <p>{i===3?'保密期限':'合同期限'}　{term(d)}</p>
  {fill(d).split('\n').map((line,j)=><p key={j} className={/^[一二三四五六七八九十]+、|^第.{1,4}条/.test(line)?'ct-section':''}>{line.split(/(【待填[^】]*】)/).map((v,k)=>v.startsWith('【待填')?<mark key={k}>{v}</mark>:v)}</p>)}
  <div className="ct-sign"><span>甲方签章</span><span>乙方签章</span></div>
 </article>
}
function Field({d,k,label,change,area=false,type='text',wide=false,required=false,hint='',...rest}){
 const control={value:d[k]||'',onChange:e=>change({[k]:e.target.value}),placeholder:hint,'aria-label':label,maxLength:area?3000:150,...rest}
 return <label className={wide?'ct-wide':''}><span>{label}{required&&<em> *</em>}</span>{area?<textarea rows={2} {...control}/>:<input type={type} {...control}/>}</label>
}
function Editor({d,change}){
 const ref=React.useRef(null)
 function insert(label){
  const f=ref.current,tag='{{'+label+'}}',pos=f.selectionStart+tag.length
  change({text:f.value.slice(0,f.selectionStart)+tag+f.value.slice(f.selectionEnd)})
  requestAnimationFrame(()=>{f.focus();f.setSelectionRange(pos,pos)})
 }
 return <div className="ct-wide ct-insert">
  <label>正文模板<textarea aria-label="正文模板" value={d.text||''} ref={ref} onChange={e=>change({text:e.target.value})} rows={12} maxLength={20000} placeholder="输入条款，点击下方字段即可插入变量"/></label>
  <small>在光标位置插入字段。标题、编号、双方名称、期限和签章栏会自动排版。</small>
  <div>{labels.filter(k=>d.kind!==kinds[3]||!['含税金额','付款安排'].includes(k)).map(k=><B key={k} onClick={()=>insert(k)}>{d.kind==='保密协议'?({'业务内容':'目的与范围','履行安排':'使用方式','验收要求':'资料处理'}[k]||k):k}</B>)}</div>
 </div>
}
function FormFields({d,change,archive,template}){
 const i=kinds.indexOf(d.kind),defs=definitions[i],nda=i===3
 function field(k,label,props={}){return <Field {...{d,k,label,change}} {...props}/>}
 if(template)return <div className="ct-form">
  {field('title','模板名称',{required:true,maxLength:60,hint:'例如　渠道采购框架合同'})}
  <label>模板类型<select aria-label="模板类型" value={d.kind} onChange={e=>change({kind:e.target.value})}>{kinds.map(x=><option key={x}>{x}</option>)}</select></label>
  <Editor d={d} change={change}/>
  <small className="ct-wide">保存前，请将正文中的具体客户名称、金额等信息替换为可复用字段。</small>
 </div>
 return <div className="ct-form">
  <h3>基本信息</h3>
  {field('title','合同名称',{wide:true,required:true,hint:'填写项目与合同全称'})}
  {field('no','合同编号',{required:archive,hint:archive?'与签署件一致':'留空自动编号',maxLength:64})}
  {field('owner','经办人',{required:archive,hint:'输入姓名'})}
  {field('a',nda?'甲方':'甲方 · '+defs[1],{required:archive,hint:'填写主体全称'})}
  {field('b',nda?'乙方':'乙方 · '+defs[2],{required:archive,hint:'填写主体全称'})}
  {!nda&&field('amount','含税金额（元）',{required:archive,inputMode:'decimal',hint:'0.00',wide:!archive})}
  {archive&&field('signed','签署日期',{required:true,type:'date',max:day(),wide:nda})}
  {field('start',nda?'保密开始日期':'开始日期',{type:'date',required:archive})}
  <div><div className="ct-between"><span>结束日期</span><label className="ct-tick"><input type="checkbox" checked={!!d.longTerm} onChange={e=>change({longTerm:e.target.checked})}/>长期</label></div>
  <input aria-label="结束日期" type="date" disabled={!!d.longTerm} value={d.longTerm?'':d.end||''} onChange={e=>change({end:e.target.value})}/></div>
  {!archive&&<>
   <h3>业务条款</h3>
   {['subject','plan','check','pay','other'].map((k,j)=>{
    const name=j===4?'补充约定':defs[3+j]
    return name&&d.text.includes('{{'+labels[7+j]+'}}')?<React.Fragment key={k}>{field(k,name,{wide:true,area:true,hint:j===4?'例如违约责任、争议处理及附件清单':'填写约定内容'})}</React.Fragment>:null
   })}
   <details className="ct-wide"><summary>调整本份合同正文</summary><Editor d={d} change={change}/></details>
  </>}
  {field('notes','内部备注',{wide:true,area:true,hint:'仅存入台账，不写入 Word 正文'})}
 </div>
}
function Uploader({d,change,file,setFile,append,browser}){
 const ref=React.useRef(null)
 return <div className="ct-upload">
  <h3>{append?'补充归档文件':'上传签署件'}</h3>
  <input type="file" aria-label="选择归档文件" ref={ref} hidden accept=".pdf,.docx,.jpg,.jpeg,.png" onChange={e=>setFile(e.target.files[0]||null)}/>
  <button className="ct-drop" type="button" onClick={()=>ref.current.click()} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();setFile(e.dataTransfer.files[0]||null)}}>
   <Crystal kind={file?'archive':'upload'}/><b>{file?file.name:'点击选择文件，或拖到这里'}</b>
   <small>{file?(file.size/1024/1024).toFixed(2)+' MB　点击更换':'PDF、DOCX、JPG、PNG　每份最大 12 MB'}</small>
  </button>
  <Field d={d} k="attachmentNote" label="附件说明" change={change} hint="例如　双方盖章扫描件" maxLength={300}/>
  <label className="ct-confirm"><input type="checkbox" checked={!!d.confirm} onChange={e=>change({confirm:e.target.checked})}/><span>{append?'我已核对这份补充件对应的合同。':'我已核对签署件及台账信息，确认合同已签署。'}归档后原件和记录将锁定，后续只能补充附件。</span></label>
  <aside>{browser?'文件仅存此浏览器，请妥善备份。':'文件仅存本机。'}系统核对文件格式和重复情况，不验证签章真伪，也不会发起 OA 审批。</aside>
 </div>
}
const endpoint=typeof __XY_BROWSER_ONLY__!=='undefined'&&__XY_BROWSER_ONLY__?null:'/api/yunfan/contracts'
async function hostApi(nonce,action,data,file){
 if(!endpoint)throw Error('网页未连接本机合同库')
 const opt={credentials:'same-origin'}
 let url=endpoint
 if(action==='history')url+='?'+new URLSearchParams({view:'history',id:data.id})
 else if(action){
  opt.method='POST';opt.headers={'x-yunfan-csrf':nonce}
  const payload=JSON.stringify(['bundle','ledger'].includes(action)?{action,ids:data}:{action,data})
  if(file){
   opt.body=new FormData();opt.body.append('payload',payload);opt.body.append('file',file)
  }else{opt.headers['content-type']='application/json';opt.body=payload}
 }
 const res=await fetch(url,opt)
 if(res.ok&&['bundle','ledger'].includes(action))return res.blob()
 const j=await res.json().catch(()=>({}))
 if(!j.ok)throw Error(j.error||'无法连接本机合同库，请重新打开工作台')
 return j
}
function saveBlob(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob);link.download=name
 document.body.appendChild(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
const time=t=>new Date(t).toLocaleString('sv-SE',{timeZone:'Asia/Shanghai'}).slice(0,16)
function Badge({d}){
 const text=expiry(d)
 return <span className="ct-badge" data-status={text}>{text}</span>
}
function Info({d}){
 return <dl className="ct-facts">
 {Object.entries({'合同编号':d.no,'合同类型':d.kind,'甲方':d.a,'乙方':d.b,'含税金额':fmt(d.amount),'经办人':d.owner,'合同期限':term(d),'签署日期':d.signed,'归档时间':d.archivedAt&&time(d.archivedAt),'来源':d.source+(d.sourceVersion?' V'+d.sourceVersion:''),'内部备注':d.notes}).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v||'—'}</dd></div>)}
 </dl>
}
function ConfirmDialog({ask,dismiss}){
 const dialog=React.useRef(null)
 const note=React.useId()
 React.useLayoutEffect(()=>{
  const node=dialog.current
  node.showModal()
  return ()=>node.close()
 },[])
 return <dialog ref={dialog} role="alertdialog" className="ct-dialog"
  aria-label={ask.title} aria-describedby={note} onCancel={e=>{e.preventDefault();dismiss()}}>
  <h2>{ask.title}</h2><p id={note}>{ask.note}</p>
  <div className="ct-actions"><B onClick={dismiss}>取消</B>
   <B c="primary danger" onClick={()=>{dismiss();ask.fn()}}>{ask.ok}</B>
  </div>
 </dialog>
}
let retained=null
export default function ContractPage({api=hostApi,downloadBlob,initialTemplate}={}){
 const {useState,useEffect,useRef}=React
 const [repo,setRepo]=useState(null),[mode,setMode]=useState(initialTemplate?'draft':'list'),[d,setD]=useState(()=>initialTemplate?blank(initialTemplate):{}),[history,setHistory]=useState([])
 const [q,setQ]=useState(''),[tab,setTab]=useState('全部'),[kind,setKind]=useState(''),[file,setFile]=useState(null)
 const [dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[toast,setToast]=useState('')
 const [ask,setAsk]=useState(null),[menu,setMenu]=useState(false)
 const wrap=useRef(null),timer=useRef(null),exportArea=useRef(null)
 useEffect(()=>{
  if(!menu)return
  const outside=e=>{if(!exportArea.current?.contains(e.target))setMenu(false)}
  const escape=e=>{
   if(e.key==='Escape'){
    setMenu(false)
    exportArea.current?.querySelector('button')?.focus()
   }
  }
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  document.addEventListener('keydown',escape)
  return ()=>{
   document.removeEventListener('pointerdown',outside)
   document.removeEventListener('focusin',outside)
   document.removeEventListener('keydown',escape)
  }
 },[menu])
 function jump(page,data={}){
  setMode(page);setD(data);setError('');setFile(null);setDirty(false);setAsk(null);setMenu(false);setHistory([])
  retained=null
  if(wrap.current)wrap.current.scrollTop=0
 }
 const info=t=>{clearTimeout(timer.current);setToast(t);timer.current=setTimeout(()=>setToast(''),3400)}
 async function work(fn){
  if(busy)return
  setBusy(true);setError('')
  try{await fn()}catch(e){setError(e.message==='Failed to fetch'?'未能读取文件或连接本机服务，请核对台账后重新选择文件。':e.message||'操作未完成，请重试')}finally{setBusy(false)}
 }
 function reload(){return work(async()=>{
  const r=await api()
  setRepo(r)
  if(retained?.nonce===r.nonce){setMode(retained.mode);setD(retained.d);setDirty(true);info('已恢复尚未保存的表单，请重新选择附件')}
 })}
 useEffect(()=>{reload();return ()=>clearTimeout(timer.current)},[])
 useEffect(()=>{
  if(!dirty)return
  retained={nonce:repo?.nonce,mode,d:{...d,confirm:false}}
  const warn=e=>{e.preventDefault();e.returnValue=''}
  window.addEventListener('beforeunload',warn);return ()=>window.removeEventListener('beforeunload',warn)
 },[dirty,d,mode])
 const confirm=(title,note,ok,fn)=>setAsk({title,note,ok,fn})
 const change=patch=>{
  setD(old=>({...old,...patch,confirm:patch.confirm===true}));setDirty(true);setError('')
 }
 const open=(t)=>jump('draft',blank(t))
 const direct=()=>jump('archive',{...blank(),imported:true,signed:'',text:''})
 const newTemplate=()=>jump('template',{title:'',text:'',kind:kinds[0]})
 async function detail(item){
  jump('detail',item)
  const r=await api(repo?.nonce,'history',item);setHistory(r.history)
 }
 const show=item=>work(()=>detail(item))
 function reset(){setQ('');setTab('全部');setKind('')}
 function save(action,data=d){
  return work(async()=>{
   const upload=action==='archive'||action==='append'
   if(action==='template'){
    if(!data.title.trim())throw Error('请填写模板名称')
    const err=templateError(data.text,data.kind);if(err)throw Error(err)
   }
   if(action==='draft'||action==='archive'){
    const err=dataError(data,action==='archive');if(err)throw Error(err)
   }
   if(upload&&(!file||!data.confirm))throw Error('请选择文件并勾选核对确认')
   if(upload&&file.size>maxFile)throw Error('文件超过 12 MB，请先压缩')
   const r=await api(repo.nonce,action,data,upload?file:null)
   setRepo(r);reset()
   if(action==='hide'||action==='template')jump(data.type==='template'||action==='template'?'library':'list')
   else await detail(r.value)
   info(({draft:'草稿已保存，可下载 Word 或继续编辑',archive:'已归档，原件已锁定',template:'模板已保存',append:'补充件已保存',hide:'已移出列表'})[action])
  })
 }
 function back(){
  const go=()=>{
   if(mode==='template')jump('library')
   else if(['append','draft','archive'].includes(mode)&&d.id)show(repo.items.find(i=>i.id===d.id))
   else jump('list')
  }
  if(dirty)confirm('放弃本次编辑？','未保存的修改会丢失。之前保存的版本仍然保留。','放弃修改',go)
  else go()
 }
 function discard(item){
  confirm(item.type==='template'?'停用此模板？':'移出这份草稿？','它将不再显示在列表中。历史版本会保留，已归档的原件不受影响。','确认移出',()=>save('hide',item))
 }
 async function hostDownload(view,item,f){
   if(!endpoint)throw Error('网页未连接本机合同库')
   const res=await fetch(endpoint+'?'+new URLSearchParams({view,id:item.id,version:item.version,file:f?.id||''}),{credentials:'same-origin'})
   if(!res.ok||res.headers.get('content-type')?.includes('json'))throw Error((await res.json().catch(()=>null))?.error||'下载未完成，请重新打开工作台')
   return res.blob()
 }
 function download(view,item,f){
  return work(async()=>{
   const blob=await (downloadBlob||hostDownload)(view,item,f)
   const name=view==='template'?item.title.replace(/[\\/:*?"<>|]/g,'_')+'_空白模板.docx':f?f.name:(item.no+'_'+item.title).replace(/[\\/:*?"<>|]/g,'_')+'_草稿V'+item.version+'.docx'
   saveBlob(blob,name);info(f?'已核对文件校验值，已请求下载原件':'Word 草稿已生成，请检查下载列表')
  })
 }
 function listExport(action){
  setMenu(false)
  work(async()=>{const b=await api(repo.nonce,action,rows.map(x=>x.id))
   saveBlob(b,action==='ledger'?'合同台账_'+day()+'.xlsx':'合同归档_'+day()+'.zip')
   info('已请求下载，请妥善保管导出文件')})
 }
 const items=repo?.items||[],templates=repo?.templates||[]
 const rows=items.filter(c=>matches(c,q,kind,tab)),tk=templates.filter(t=>t.builtin)
 const title={draft:d.id?'编辑草稿':'起草合同',archive:d.id?'上传签署件':'归档已有合同',append:'补充附件',template:d.id?'编辑模板':'新建模板',library:'模板库',detail:'合同详情'}[mode]
 const temp=mode==='template',arch=mode==='archive',append=mode==='append',lib=mode==='library',isDetail=mode==='detail'
 const latest=history[0]?.version===d.version
 const demo=()=>{const load=()=>{setD({...sample({id:d.sourceId,title:d.source,kind:d.kind,text:d.text,version:d.sourceVersion}),no:d.no});setDirty(true)}
  if(dirty)confirm('填入示例数据？','将替换这份草稿的业务字段，不会自动保存。','填入示例',load);else load()}
 return <main className="ct" data-view={mode} ref={wrap}>
  <div className="ct-wrap">
  {error&&<div role="alert" className="ct-error">{error}<B n="close" aria-label="关闭提示" onClick={()=>setError('')}/></div>}
  {toast&&<div role="status" className="ct-toast"><Icon n="check"/>{toast}</div>}
  {!repo?<div className="ct-empty">{busy?'正在读取本机合同库…':<B n="refresh" onClick={reload}>重新连接本机合同库</B>}</div>:mode==='list'?<>
   <header className="ct-head"><div><h1>合同管理</h1><span className="ct-local"><Icon n="lock" s={13}/>{repo.browser?'仅存此浏览器':repo.sandbox?'独立测试库':'仅存本机'}</span></div>
    <div><B n="upload" onClick={direct}>归档已有合同</B><B c="primary" n="plus" onClick={()=>jump('library')}>起草合同</B></div></header>
   {repo.browser&&<p className="web-privacy">合同和附件仅保存在当前浏览器。清理网站数据会删除记录，请及时导出备份。</p>}
   <div className="ct-sub"><h2>常用模板</h2><B c="link" onClick={()=>jump('library')}>管理模板 <Icon n="right" s={15}/></B></div>
   <Templates templates={tk} choose={open}/>
   {templates.length>tk.length&&<div className="ct-custom"><small>我的模板</small>{templates.slice(4,8).map(t=><B key={t.id} n="file" onClick={()=>open(t)}>{t.title}</B>)}</div>}
   <section className="ct-ledger-panel" aria-label="合同台账">
   <div className="ct-sub ct-ledger"><h2>合同台账</h2><div><B c="bare" n="refresh" title="刷新台账" aria-label="刷新台账" disabled={busy} onClick={reload}/>
    <div className="ct-export" ref={exportArea}><B n="download" disabled={!rows.length||busy} aria-expanded={menu} onClick={()=>setMenu(!menu)}>导出 <Icon n="down" s={14}/></B>
    {menu&&<div className="ct-popup"><B onClick={()=>listExport('ledger')}>当前台账 Excel（{rows.length}）</B><B disabled={!rows.some(x=>x.archived)} onClick={()=>listExport('bundle')}>归档文件 ZIP（{rows.filter(x=>x.archived).length}）</B></div>}</div>
   </div></div>
   <div className="ct-controls">
    <div className="ct-tabs">{['全部','草稿','已归档','即将到期','已到期'].map(t=><button key={t} aria-pressed={tab===t} title={t==='即将到期'?'含今天在内的未来 30 天内到期':t}
      onClick={()=>{setTab(t);setMenu(false)}}>{t} <span>{items.filter(i=>matches(i,'','',t)).length}</span></button>)}</div>
    <div><label className="ct-search"><Icon n="search"/><input type="search" aria-label="检索合同" placeholder="名称、编号、签约方、经办人" value={q} onChange={e=>setQ(e.target.value)}/></label>
    <select value={kind} aria-label="按类型筛选" onChange={e=>setKind(e.target.value)}><option value="">全部类型</option>{kinds.map(k=><option key={k}>{k}</option>)}</select></div>
   </div>
   <div className="ct-table">
    <div className="ct-row ct-th"><span>合同名称 / 编号</span><span>合同类型</span><span>含税金额（元）</span><span>到期日</span><span>状态</span><span/></div>
    {rows.map(item=><button className="ct-row ct-entry" key={item.id} onClick={()=>show(item)}>
     <span><span className={'ct-icon cc'+kinds.indexOf(item.kind)}><Icon n={item.archived?'archive':'file'} s={18}/></span><span><b>{item.title}</b><small>{item.no}</small></span></span>
     <span>{item.kind}</span><span>{fmt(item.amount)}</span><span>{item.longTerm?'长期':item.end||'—'}</span><span><Badge d={item}/></span><Icon n="right" s={15}/></button>)}
    {!rows.length&&<div className="ct-empty">
     <Crystal kind="archive"/>
     <b>{!items.length?'还没有合同':'没有找到符合条件的合同'}</b>
     {!items.length?<span>选择模板起草第一份合同，或 <button onClick={direct}>上传已有签署件</button></span>:<B c="link" onClick={reset}>清除筛选</B>}
    </div>}
   </div>
   <div className="ct-footer"><span aria-live="polite">共 {rows.length} 份合同</span><span>“即将到期”包含未来 30 天内到期的已归档合同</span></div></section>
  </>:<>
   <header className="ct-head ct-sticky">
    <div><B c="bare" n="back" onClick={back} disabled={busy} aria-label="返回合同管理"/><h1>{title}</h1>{!lib&&!isDetail&&<span className="ct-local">{dirty?'尚未保存':d.kind}</span>}</div>
    <div>
     {lib?<B c="primary" n="plus" onClick={newTemplate}>新建模板</B>:isDetail?
      <>{!d.imported&&<B n="download" disabled={busy} onClick={()=>download('word',d)}>下载 Word 草稿</B>}
      {!d.archived&&<B n="edit" onClick={()=>jump('draft',d)}>编辑草稿</B>}
      <B c="primary" n="upload" onClick={()=>jump(d.archived?'append':'archive',{...d,confirm:false})}>{d.archived?'补充附件':'上传签署件'}</B></>:
      <>{!arch&&!append&&!temp&&!d.id&&<B c="link" onClick={demo}>填入示例</B>}
      <B disabled={busy} onClick={back}>取消</B><B c="primary" n="check" disabled={busy} onClick={()=>save(mode)}>{busy?'保存中…':arch?'确认归档':append?'保存补充件':temp?'保存模板':'保存草稿'}</B></>}
    </div>
   </header>
   {lib?<><h3 className="ct-pad">选择一个模板开始起草</h3><Templates templates={tk} choose={open}/>
    <div className="ct-sub ct-ledger"><h2>模板管理</h2><small>内置模板可复制后调整，修改不会影响已保存的合同。</small></div>
    <div className="ct-table">{templates.map(t=><div className="ct-trow" key={t.id}>
     <span className={'ct-icon cc'+kinds.indexOf(t.kind)}><Icon n="file"/></span><div><b>{t.title}</b><small>{t.builtin?'内置示例':'我的模板'}　{t.kind}　V{t.version}</small></div>
     {!t.builtin&&<><B c="muted" onClick={()=>discard(t)}>停用</B><B c="link" onClick={()=>jump('template',t)}>编辑</B></>}
     <B c="link" n="download" disabled={busy} onClick={()=>download('template',t)}>空白 Word</B><B n="clone" onClick={()=>jump('template',{title:t.title+'副本',kind:t.kind,text:t.text})}>复制模板</B><B c="soft" onClick={()=>open(t)}>使用模板</B>
    </div>)}</div></>:isDetail?<div className="ct-detail">
     <div className="ct-box">
      <div className="ct-between"><h2>{d.title}</h2><Badge d={d}/></div><Info d={d}/>
      {!d.archived&&<div className="ct-actions"><B n="clone" onClick={()=>jump('draft',{...d,title:d.title+'副本',id:undefined,no:'',version:undefined})}>另存新合同</B>
       <B c="link" onClick={()=>jump('template',{kind:d.kind,title:'',text:d.text})}>正文存为模板</B>
       <B c="muted" onClick={()=>discard(d)}>移出草稿</B></div>}
     </div>
     <div>
      {d.archived&&<section className="ct-box"><h3>归档文件（{d.files.length}）</h3>
       {d.files.map(f=><div className="ct-attachment" key={f.id}>
        <div className="ct-between"><b>{f.role}　{f.name}</b><B n="download" c="link" disabled={busy} onClick={()=>download('file',d,f)}>下载</B></div>
        <small>{time(f.at)}　{(f.size/1024).toFixed(1)} KB　{f.note}</small>
        <details><summary>查看 SHA-256 校验值</summary><code>{f.sha}</code></details>
       </div>)}
      </section>}
      {!d.imported&&<details className="ct-box" open={!d.archived}><summary>草稿预览 · V{d.version}</summary><Doc d={d}/></details>}
      <section className="ct-box"><h3>版本记录</h3>{latest&&history.map((h,i)=><div className="ct-history" key={h.version}>
       <span>V{h.version}　{h.archived?h.files.length>1?'补充附件':'合同归档':h.version===1?'建立草稿':'更新草稿'}<small>{time(h.updated)}</small></span>
       {!h.archived&&i>0&&<B c="link" onClick={()=>download('word',h)}>下载此版</B>}</div>)}</section>
     </div></div>:
    <div className="ct-split" key={mode}>
     <div className="ct-box">
      {append?<><h2>{d.title}</h2><Info d={d}/></>:<>
       {arch&&d.imported&&<label className="ct-which">合同类型<select aria-label="合同类型" value={d.kind} onChange={e=>change({kind:e.target.value})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>}
       <FormFields {...{d,change,template:temp,archive:arch}}/></>}
     </div>
     <div className="ct-preview">
      {arch||append?<div className="ct-box"><Uploader browser={repo.browser} {...{d,change,file,append}} setFile={f=>{setFile(f);change({confirm:false})}}/></div>:<>
       <div className="ct-between"><h3>{temp?'示例预览':'实时预览'}</h3><small>业务草稿，签署前请法务核对</small></div>
       <Doc d={temp?sample(d):d}/></>}
     </div>
    </div>}
  </>}
  </div>
  {ask&&<ConfirmDialog ask={ask} dismiss={()=>setAsk(null)}/>}
 </main>
}

export {I,CHIPS,SUGGESTIONS} from './entries.mjs'
