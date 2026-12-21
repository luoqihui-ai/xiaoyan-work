// The same renderer drives the editor preview and the Word exporter.
export const kinds = ['销售合同','采购合同','服务合同','保密协议']
export const MB = 1024 * 1024
export const maxFile = 12 * MB
export const labels = ['合同名称','合同编号','甲方','乙方','含税金额','开始日期','结束日期','业务内容','履行安排','验收要求','付款安排','补充约定']
export const definitions = [
 ['客户为甲方，供货方为乙方','买方','卖方','产品、规格与数量','交付时间、地点及运输','验收标准及异议期限','付款节点与开票要求'],
 ['采购、到货与验收','采购方','供应方','采购清单、数量与单价','到货计划与收货地点','验收方式及不合格品处理','开票及结算条件'],
 ['项目交付与服务结算','委托方','服务方','服务范围与交付成果','服务里程碑与双方分工','成果验收及修改安排','服务费、开票及支付方式'],
 ['信息范围与保密期限','甲方','乙方','合作目的与保密信息范围','允许使用的方式与人员','资料返还、销毁与例外情形','']
]
const texts = [
`一、销售标的
甲方向乙方购买下列产品。{{业务内容}}
二、交付与验收
乙方按以下约定交付。{{履行安排}}
甲方按以下约定验收。{{验收要求}}
三、价款与支付
双方约定含税总价为{{含税金额}}。{{付款安排}}
四、其他约定
{{补充约定}}`,
`一、采购内容
甲方采购、乙方供应的货物明细如下。{{业务内容}}
二、供货与查验
乙方依约安排供货。{{履行安排}}
甲方按约查验货物。{{验收要求}}
三、对账与结算
本次采购含税总价为{{含税金额}}。{{付款安排}}
四、其他约定
{{补充约定}}`,
`一、服务范围
甲方委托乙方提供以下服务。{{业务内容}}
二、履行与交付
双方按以下计划推进项目。{{履行安排}}
双方按以下标准核验成果。{{验收要求}}
三、服务费用
含税服务费共计{{含税金额}}。{{付款安排}}
四、其他约定
{{补充约定}}`,
`一、合作目的与信息范围
双方为以下合作事项交换信息。{{业务内容}}
二、使用与保护
接收方仅按双方约定的目的和范围使用保密信息。{{履行安排}}
三、资料处理
双方就资料返还、销毁及适用例外作出以下约定。{{验收要求}}
四、其他约定
{{补充约定}}`]
export const builtins=kinds.map((kind,i)=>({id:'base'+i,kind,title:kind,text:texts[i],version:1,builtin:true}))
export const day=(now=Date.now())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(now)
export const dateOK=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
export const fmt=n=>n===''||n==null?'—':'¥'+Number(n).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})
export const term=c=>[c.start||'待填',c.longTerm?'长期':c.end||'待填'].join(' 至 ')
export function expiry(c,now=day()){
 if(!c.archived)return '草稿'
 if(!c.longTerm&&c.end<now)return '已到期'
 if(!c.longTerm&&Date.parse(c.end)-Date.parse(now)<=30*86400000)return '即将到期'
 return c.start>now?'未开始':'履行中'
}
export function fill(c){
 const v=[c.title,c.no,c.a,c.b,c.amount!==''&&c.amount!=null?fmt(c.amount)+' 元':'',c.start,c.longTerm?'长期':c.end,c.subject,c.plan,c.check,c.pay,c.other||'暂无补充约定。']
 const hint=definitions[kinds.indexOf(c.kind)]
 return (c.text||'').replace(/\{\{([^{}]+)\}\}/g,(_,k)=>{
  const idx=labels.indexOf(k)
  const prompt=idx>=7&&idx<=10?hint?.[idx-4]||k:k
  return v[idx]||'【待填　'+prompt+'】'
 })
}
export function matches(c,q,kind,tab,now=day()){
 const words=q.toLowerCase().trim().split(/\s+/)
 const haystack=[c.title,c.no,c.a,c.b,c.owner,c.subject,c.notes,c.signed,c.kind,...(c.files||[]).map(f=>f.name)].join(' ').toLowerCase()
 return (!kind||c.kind===kind)&&words.every(w=>haystack.includes(w))&&
   (!tab||tab==='全部'||(tab==='已归档'?c.archived:expiry(c,now)===tab))
}
export const blank=(t=builtins[0])=>({title:'',no:'',a:'',b:'',amount:'',owner:'',start:'',end:'',longTerm:false,subject:'',plan:'',check:'',pay:'',other:'',notes:'',kind:t.kind,text:t.text,source:t.title,sourceId:t.id,sourceVersion:t.version})
export function sample(t){
 const c=blank(t),i=kinds.indexOf(t.kind)
 return {...c,title:['协同平台授权销售合同','办公设备采购合同','客户系统实施服务合同','项目合作保密协议'][i],a:i===1?'云帆科技有限公司':'示例甲公司',b:i===1?'示例乙公司':'云帆科技有限公司',owner:'业务示例',amount:['36000','12000','58000',''][i],start:day(),end:day(Date.now()+364*86400000),
 subject:['协同平台标准版 100 个用户许可，使用期一年。','会议终端 4 台，含税单价 3,000 元。','部署客户管理系统，交付管理员手册并开展两次培训。','评估联合项目。保密信息包括双方标明保密的需求文档和技术方案。'][i],
 plan:['生效后五个工作日内向甲方指定管理员交付账号。','生效后十个工作日内送达甲方指定办公地址。','甲方提供测试环境，乙方在四周内完成部署与培训。','仅限项目组成员为本次评估使用，未经对方同意不得向第三方披露。'][i],
 check:['管理员在交付后五个工作日内核对许可数量和登录功能。','收货后五个工作日内核对数量和功能，故障设备由乙方更换。','甲方依据确认的需求清单验收，乙方按反馈修正交付成果。','合作终止后十个工作日内返还或删除资料。已公开信息不在约定范围内。'][i],
 pay:i===3?'':'验收完成后乙方开具发票，甲方收到发票后十个工作日内付款。',other:'本示例仅用于流程演示。违约责任、争议处理等条款待双方及法务核对。'}
}
export function templateError(text,kind){
 if(!text?.trim())return '请填写模板正文'
 const fields=Array.from(text.matchAll(/\{\{([^{}]+)\}\}/g),m=>m[1])
 const wrong=fields.find(f=>!labels.includes(f))
 if(wrong)return '未识别字段「'+wrong+'」，请使用下方字段按钮'
 if(/[{}]/.test(text.replace(/\{\{([^{}]+)\}\}/g,'')))return '请检查模板内的双花括号'
 if(kind==='保密协议'&&fields.some(f=>['含税金额','付款安排'].includes(f)))return '保密协议未设置金额与付款字段'
 return ''
}
export const validMoney=n=>/^((0|[1-9]\d{0,10})(\.\d{1,2})?)$/.test(n)&&Number(n)>0
export function dataError(d,archive=false){
 if(!d.title?.trim())return '请填写合同名称'
 if(!kinds.includes(d.kind))return '请选择合同类型'
 if(d.no&&!/^[\p{L}\d()（）_.\-/【】]{1,64}$/u.test(d.no))return '编号可使用文字、数字、括号、短横线、下划线、点和斜线'
 if(d.amount&&!validMoney(d.amount))return '请填写正数金额，保留至多两位小数'
 if((d.start&&!dateOK(d.start))||(d.end&&!dateOK(d.end)))return '请检查合同日期'
 if(d.start&&d.end&&!d.longTerm&&d.start>d.end)return '结束日期不能早于开始日期'
 if(d.a&&d.b&&d.a.trim()===d.b.trim())return '请核实甲乙双方名称'
 if(!d.imported){const err=templateError(d.text,d.kind);if(err)return err}
 if(!archive)return ''
 if(!d.no?.trim()||!d.a?.trim()||!d.b?.trim()||!d.owner?.trim())return '请补齐合同编号、甲乙双方全称和经办人'
 if(d.kind!=='保密协议'&&!validMoney(d.amount))return '归档前请填写合同含税金额'
 if(!d.start||(!d.end&&!d.longTerm))return '请填写合同期限或勾选长期'
 if(!dateOK(d.signed)||d.signed>day())return '请填写有效签署日期，不能晚于今天'
 return ''
}
