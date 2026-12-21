import {Crystal,QuickGlyph} from './visuals.jsx'

export function Workspace({api,goNav,compose,scenes,questions,icons,icon,preview=false}){
 const [name,setName]=React.useState('')
 const [pending,setPending]=React.useState(null)
 const [question,setQuestion]=React.useState(0)
 const [failed,setFailed]=React.useState(false)
 const load=React.useCallback(()=>{
  return api('/applications').then(r=>{
   setFailed(!r.ok)
   setPending((r.items||[]).filter(x=>x.status==='审批中'))
  })
 },[api])
 React.useEffect(()=>{
  if(preview)return
  let live=true
  api('/me').then(r=>{if(live&&r.ok)setName(r.me?.姓名||'')})
  load()
  window.addEventListener('focus',load)
  return ()=>{live=false;window.removeEventListener('focus',load)}
 },[api,load,preview])
 const state=preview?'查看示例单据的审批节点':failed?'连接异常，点击重试':!pending?'正在读取审批进度…':pending.length?pending.length+' 张单据正在审批':'暂无审批中的单据'
 const cards=[
  ['合同管理','起草合同、归档与查找原件','layers',()=>goNav('合同管理')],
  ['审批进度',state,'orbit',failed?load:()=>goNav('我的单据')],
  ['费用分析',preview?'试算支出与预算差额':'汇总部门支出与预算差额','discs',()=>compose(scenes[4][2])]
 ]
 return <span className="yf-home">
  <span className="yf-greeting">
   <strong role="heading" aria-level="1">{preview?'你好，我是小砚':name?'Hi, '+name:'你好，欢迎回来'}</strong>
   <span>今天想办点什么？</span>
  </span>
  <span className="yf-center">
   <span className="yf-ideas">
    <span className="yf-idea-cap">{icon(icons.spark,16)}试试这样问</span>
    <button type="button" className="yf-idea" title="填入对话" onClick={()=>compose(questions[question])}><span aria-live="polite">{questions[question]}</span></button>
    <button type="button" className="yf-switch" aria-label="换个问题" title="换个问题" onClick={()=>setQuestion((question+1)%questions.length)}>{icon(icons.refresh,15)}</button>
   </span>
   <strong className="yf-section-name" role="heading" aria-level="2">常用功能</strong>
   <span className="yf-launchers">
    {cards.map(([title,desc,kind,fn])=><button type="button" className="yf-tile" key={title} aria-label={title} onClick={fn} title={title==='费用分析'?'填入对话':desc}>
     <Crystal kind={kind}/><b>{title}</b><span>{desc}</span><i>{icon(icons.arrow,16)}</i>
    </button>)}
   </span>
   <strong className="yf-section-name" role="heading" aria-level="2">快捷办理</strong>
   <span className="yf-quick">
    {[2,1,3,6,0,5].map(i=>{
     const [title,ic,prompt]=scenes[i]
     return <button key={ic} type="button" onClick={()=>compose(prompt)} title={prompt}><i><QuickGlyph kind={ic}/></i>{title}</button>
    })}
   </span>
  </span>
 </span>
}
