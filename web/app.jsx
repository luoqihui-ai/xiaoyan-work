import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import ContractPage,{Workspace,I,CHIPS,BrandLogo,greetingMark,installTabBrand} from '../ui/contracts.jsx'
import {kinds,builtins,fmt,day} from '../contracts/domain.mjs'
import {browserApi,browserDownload} from './vault.mjs'
import {profile,sharing,current,scope,leaveDemo} from './demo-profile.mjs'
import './reset.css'
import '../ui/theme.css'
import '../ui/contracts.css'
import './shell.css'

installTabBrand()
document.body.style.setProperty('--xy-greeting-mark','url('+JSON.stringify(greetingMark)+')')
const icon=(paths,size=18)=><svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths.map((d,i)=><path key={i} d={d}/>)}</svg>
const nav=[['合同管理','contracts'],['我的单据','doc'],['资料库','book'],['技能','spark'],['连接器','plug'],['定时任务','clock']]
const questions=['用销售合同模板起草一份新合同','我想归档一份双方已签字的合同','如何查看即将到期的合同？','我要起草一份保密协议']
const guides=[
 ['出差申请','准备出行信息','写明出差目的、出发地和目的地、往返日期，列出交通、住宿等预算。请先核对公司适用的出行和住宿标准。'],
 ['差旅报销','核对原申请与票据','找到已通过的出差申请，按日期核对交通、住宿和市内交通费用。确认发票抬头、金额和票号，避免重复报销。'],
 ['请假调休','核对假期余额','确认假别、起止时间、请假时长和工作交接人。余额以你所在公司的系统为准。'],
 ['合同用印','准备法务审核信息','核对签约主体、合同最终版本、法务审核记录、用印类型、份数和领取人。签署后可在合同管理里归档原件。'],
 ['查制度','查找现行制度','先核实制度名称、适用岗位和生效日期。网页版没有接入公司知识库，不能确认具体标准或金额。'],
 ['汇报 PPT','准备汇报材料','将报告拆成三部分，先给出本期结论，再列预算与实际差额，最后列出原因和下一步安排。可到费用分析试算差额。'],
 ['归档合同','保存已签署的合同','在合同管理中点「归档已有合同」，填写台账并选择签署件。已保存的草稿可以从详情页上传签署件。请及时导出归档文件备份。'],
 ['到期提醒','查找到期日','进入合同管理，切换到「即将到期」查看未来 30 天内到期的归档合同。网页版不会在后台发送通知。']
]
const menuIcon=['M3 5h18v14H3zM9 5v14']
function read(key,fallback){try{return JSON.parse(localStorage.getItem('xy:'+key+scope))??fallback}catch{return fallback}}
function useSaved(key,initial){
 const [value,set]=useState(()=>read(key,initial))
 function update(v){try{localStorage.setItem('xy:'+key+scope,JSON.stringify(v));set(v)}catch{alert('此浏览器的存储不可用，请检查权限和剩余空间。')}}
 return [value,update]
}
function App(){
 function exit(){
  if(window.confirm('退出当前体验工作区？请先保存正在编辑的内容。'))leaveDemo()
 }
 const [page,setPage]=useState('工作台'),[template,setTemplate]=useState(null)
 const [compact,collapse]=useState(false),[mobile,setMobile]=useState(false)
 const [mode,setMode]=useSaved('theme','auto'),[system,setSystem]=useState(matchMedia('(prefers-color-scheme:dark)').matches)
 const dark=mode==='auto'?system:mode==='dark'
 const [text,setText]=useState(''),[guide,setGuide]=useState(null)
 const editor=useRef(null)
 useEffect(()=>{
  const query=matchMedia('(prefers-color-scheme:dark)')
  const update=e=>setSystem(e.matches)
  query.addEventListener('change',update)
  return ()=>query.removeEventListener('change',update)
 },[])
 useEffect(()=>{document.body.toggleAttribute('data-ds-dark-theme',dark)},[dark])
 useEffect(()=>{
  const close=e=>{if(e.key==='Escape')setMobile(false)}
  window.addEventListener('keydown',close)
  return ()=>window.removeEventListener('keydown',close)
 },[])
 function go(target,t=null){setPage(target);setMobile(false);setGuide(null);setTemplate(t)}
 function compose(q){
  if(q===CHIPS[4][2]){go('费用分析');return}
  go('工作台');setText(q);requestAnimationFrame(()=>editor.current?.focus())
 }
 function task(e){
  e.preventDefault()
  const q=text.trim()
  if(!q)return
  const i=kinds.findIndex(k=>q.includes(k.slice(0,2)))
  if(/用印|盖章/.test(q))setGuide(guides[3])
  else if(/归档|存档|签署件/.test(q))setGuide(guides[6])
  else if(/到期/.test(q))setGuide(guides[7])
  else if(i!==-1||/合同|台账|协议|模板/.test(q))go('合同管理',builtins[i])
  else if(/审批|进度|到哪|谁审批/.test(q))go('我的单据')
  else if(/超支|预算|费用分析|差额/.test(q))go('费用分析')
  else if(/汇报|PPT/i.test(q))setGuide(guides[5])
  else if(/标准|制度|手册|多少/.test(q))setGuide(guides[4])
  else if(/报销|发票/.test(q))setGuide(guides[1])
  else if(/出差|差旅/.test(q))setGuide(guides[0])
  else if(/请假|年假|调休/.test(q))setGuide(guides[2])
  else setGuide(['操作提示','试试输入合同类型','网页版按关键词打开功能和办事指南。例如输入「起草一份服务合同」或「合同归档」。未连接实时 AI 和公司 OA。'])
 }
 const toggle=()=>matchMedia('(max-width:760px)').matches?setMobile(!mobile):collapse(!compact)
 return <div className={'web-shell'+(compact?' collapsed':'')+(mobile?' drawer':'')}>
  {mobile&&<button type="button" className="scrim" aria-label="收起菜单" onClick={()=>setMobile(false)}/>}
  <aside data-slot="sidebar" className="web-side">
   <header>
    <button className="brand-link" aria-label="小砚工作台" onClick={()=>go('工作台')}><BrandLogo wordmark/></button>
    <button className="toggle-nav" onClick={toggle} aria-label={compact?'展开侧栏':'收起侧栏'}>{icon(menuIcon)}</button>
   </header>
   <button className="new-task" onClick={()=>{setText('');go('工作台');requestAnimationFrame(()=>editor.current?.focus())}}>{icon(I.plus,19)}<span>新建任务</span></button>
   <div className="side-label">常用功能</div>
   <nav aria-label="常用功能">{nav.map(([name,i])=><button title={name} aria-label={name} aria-current={page===name?'page':undefined} key={i} onClick={()=>go(name)}>{icon(I[i],19)}<span>{name}</span></button>)}</nav>
   <div className="side-label divider">最近任务</div>
   <button className="recent" title="打开本地台账" onClick={()=>go('合同管理')}>{icon(I.folder,17)}<span>本地合同台账</span></button>
   {sharing&&<button className="recent demo-signout" title="退出登录" aria-label="退出登录" onClick={exit}>{icon(['M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5','M9 12h12m-5-5 5 5-5 5'],17)}<span>退出登录</span></button>}
   <footer><button onClick={()=>go('连接器')} title="网页版说明"><BrandLogo/><span>{profile?.name||'访客工作区'}<small>仅存此浏览器</small></span></button>
    <button className="switch-tone" title={dark?'切换浅色':'切换深色'} aria-label={dark?'切换浅色':'切换深色'} onClick={()=>setMode(dark?'light':'dark')}>{icon(dark?['M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2','M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0']:['M21 13a9 9 0 1 1-10-10 8 8 0 0 0 10 10Z'])}</button>
   </footer>
  </aside>
  <div className="web-main">
   <div className="mobile-head"><button aria-label="打开导航" onClick={toggle}>{icon(menuIcon,20)}</button><button onClick={()=>go('工作台')}><BrandLogo wordmark/></button></div>
   {page==='合同管理'?<ContractPage api={browserApi} downloadBlob={browserDownload} initialTemplate={template}/>:page==='工作台'?
    <main data-phase="hero">
     <header><div className="yf-bar"><strong>工作台</strong><span>3.0</span>
      <div className="yf-actions"><button onClick={()=>go('资料库')}>{icon(I.book,16)}资料库</button><button onClick={()=>go('连接器')}>{icon(I.plug,16)}连接器</button>{sharing&&<button onClick={exit}>退出登录</button>}</div>
     </div></header>
     <div className="web-scroll"><div className="web-home">
      <Workspace goNav={go} compose={compose} scenes={CHIPS} questions={questions} icons={I} icon={icon} preview/>
      <div className="web-tag">{icon(I.folder,16)}我的工作区</div>
      <form onSubmit={task} className="web-input">
       <textarea value={text} aria-label="输入任务" placeholder="输入合同类型或办事事项，例如「起草销售合同」" ref={editor}
        onChange={e=>{setGuide(null);setText(e.target.value)}} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing)task(e)}}/>
       <div><button type="button" title="打开合同管理" onClick={()=>go('合同管理')}>{icon(I.plus,20)}<span>合同管理</span></button>
        <button type="button" onClick={()=>go('连接器')}>网页版 · 本地指引</button><button type="submit" disabled={!text.trim()}>{icon(['M12 20V4m-7 7 7-7 7 7'],16)}办理</button></div>
      </form>
      {guide&&<div className="web-result" role="status"><button onClick={()=>setGuide(null)} aria-label="关闭提示">×</button><strong>{guide[1]}</strong><p>{guide[2]}</p>
       <button onClick={()=>go(guide===guides[5]?'费用分析':'合同管理')}>{guide===guides[5]?'费用分析':'合同管理'}　→</button></div>}
      <p className="web-note">网页版仅在当前浏览器保存数据，未连接真实 OA 和 AI 服务。</p>
     </div></div>
    </main>
   :<Tools key={page} {...{page,go,compose}}/>}
  </div>
 </div>
}

function Tools({page,go,compose}){
 const [filter,search]=useState('')
 const [list,setList]=useSaved('todos',[])
 const [costs,setCosts]=useState(['','',''])
 const [budget,setBudget]=useState('')
 const actual=costs.reduce((a,b)=>a+Math.round(Number(b)*100),0)/100
 const difference=Math.round((actual-Number(budget))*100)/100
 const field=(label,v,f)=><label key={label}>{label}（元）<input type="number" step="0.01" min="0" placeholder="0.00" value={v} onChange={e=>{if(e.target.value===''||Number(e.target.value)>=0)f(e.target.value)}}/></label>
 const desc={'资料库':'网页办事指南，仅供参考。请以公司现行制度为准。','技能':'打开合同模板，或将示例填入工作台。','连接器':'网页体验版 · 数据保存在当前设备的浏览器。','费用分析':'填写预算和费用，实时计算差额。金额仅用于本次试算。','我的单据':'下列申请为流程示例，未连接真实 OA。','定时任务':'本地待办清单。仅在打开此页时显示到期状态，不会后台发送通知。'}
 return <main className="yf-page web-tools">
  <button className="back" onClick={()=>go('工作台')}>←　工作台</button>
  <h1>{page}</h1><p>{desc[page]}</p>
  {page==='费用分析'&&<section><h2>差旅支出</h2><div className="two">{field('批准预算',budget,setBudget)}{['往返交通','住宿','其他费用'].map((s,i)=>field(s,costs[i],v=>setCosts(costs.map((c,j)=>i===j?v:c))))}</div>
   <h2>合计　{fmt(actual)}</h2><p>{budget?(difference>0?'超出预算　':'剩余预算　')+fmt(Math.abs(difference)):'填写预算后查看差额'}</p></section>}
  {page==='我的单据'&&<section><h2>深圳出差申请 · 示例</h2><p>审批中　/　待直属主管审批</p><ol><li>申请人已提交出差计划</li><li>直属主管审核出差目的与预算</li><li>通过后转交部门负责人</li></ol><button onClick={()=>go('连接器')}>查看连接状态</button></section>}
  {page==='连接器'&&<><section><h2>浏览器合同库　·　已启用</h2><p>可以起草、编辑、下载和归档合同。数据仅存此浏览器，不跨设备同步。清除站点数据或关闭无痕窗口可能导致记录丢失。请及时下载备份。</p><button onClick={()=>go('合同管理')}>进入合同管理 →</button></section>
   <section><h2>公司 OA、知识库与 AI　·　未接入</h2><p>网页体验版提供本地功能和操作指引。实时问答、查询本人单据和提交审批请使用已配置的桌面版。请勿在此输入任何密钥。</p></section></>}
  {page==='资料库'&&<><input type="search" aria-label="搜索指南" placeholder="搜索办事指南" value={filter} onChange={e=>search(e.target.value)}/>
   {guides.filter(row=>row.join('').includes(filter.trim())).map(([name,title,content])=><section key={name}><h2>{name}　·　{title}</h2><p>{content}</p></section>)}
   {!guides.some(row=>row.join('').includes(filter.trim()))&&<p>没有找到匹配的指南</p>}</>}
  {page==='技能'&&<><section><h2>合同起草</h2>{builtins.map(t=><button key={t.id} onClick={()=>go('合同管理',t)}>{t.title} ↗</button>)}</section><section><h2>常用办理</h2>{CHIPS.map(([label,,q])=><button key={label} onClick={()=>compose(q)}>{label} ↗</button>)}</section></>}
  {page==='定时任务'&&<section><form onSubmit={e=>{e.preventDefault();const data=new FormData(e.target);const name=data.get('item').trim();if(name){setList([...list,{id:crypto.randomUUID(),title:name,when:data.get('when')}]);e.target.reset()}}}>
   <label>事项<input required maxLength="120" name="item" placeholder="例如　检查本周到期合同"/></label><label>到期日<input type="date" required name="when" defaultValue={day()}/></label><button>添加待办</button></form>
   {list.map(t=><p className="todo" key={t.id}><label><input type="checkbox" checked={!!t.done} onChange={()=>setList(list.map(x=>x.id===t.id?{...x,done:!x.done}:x))}/> {t.title}</label><span>{t.done?'已完成':t.when<day()?'已逾期':t.when===day()?'今天到期':'待完成'}　{t.when}</span></p>)}</section>}
 </main>
}
if(sharing&&!profile)location.replace('/')
else {
 if(sharing){
  const check=()=>{if(current()?.space!==profile.space)leaveDemo()}
  window.addEventListener('pageshow',check)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()})
  setTimeout(leaveDemo,Math.max(0,profile.until-Date.now()))
 }
 createRoot(document.getElementById('root')).render(<App/>)
}
