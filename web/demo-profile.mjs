// Browser-only profiles for the public demo. Never request real OA credentials.
export const sharing=typeof document!=='undefined'&&document.documentElement.hasAttribute('data-demo')
const slot='xy.demo.profile'
export function current(){
 try{
  const p=JSON.parse(sessionStorage.getItem(slot))
  if(p?.until>Date.now()&&/^(guest|[0-9a-f]{32})$/.test(p.space))return p
 }catch{}
 return null
}
export const profile=sharing?current():null
export const scope=profile?':'+profile.space:''
export function openDemo(space='guest',name='访客工作区'){
 sessionStorage.setItem(slot,JSON.stringify({space,name,until:Date.now()+8*3600000}))
 location.replace('/work.html')
}
export function leaveDemo(){
 sessionStorage.removeItem(slot)
 location.replace('/#out')
}
const hex=bytes=>Array.from(new Uint8Array(bytes),v=>v.toString(16).padStart(2,'0')).join('')
export async function unlock(name,pin,register){
 const k='xy.demo.user:'+name.toLowerCase()
 const old=JSON.parse(localStorage.getItem(k))
 if(register&&old)throw Error('此昵称已在本浏览器注册，请直接登录。')
 if(!register&&!old)throw Error('此浏览器还没有这个昵称，请先注册或直接体验。')
 const salt=old?.salt||crypto.randomUUID()
 const encoder=new TextEncoder()
 const base=await crypto.subtle.importKey('raw',encoder.encode(pin),'PBKDF2',false,['deriveBits'])
 const derived=hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:encoder.encode(salt),iterations:600000,hash:'SHA-256'},base,512))
 const check=derived.slice(0,64)
 if(register){
  if(localStorage.getItem(k))throw Error('此昵称已注册，请直接登录。')
  localStorage.setItem(k,JSON.stringify({salt,check,name}))
 }else if(old.check!==check)throw Error('体验码不正确，请重新输入。')
 else openDemo(derived.slice(64,96),old.name)
}
