import {openDemo,unlock,current} from './demo-profile.mjs'
const $=id=>document.getElementById(id)
const form=document.querySelector('form')
function show(msg='',ok=false){
 $('message').textContent=msg
 $('message').className=ok?'ok':'error'
 $('message').hidden=!msg
}
function render(){
 const setup=location.hash==='#register'
 document.title=setup?'注册体验账号 · 小砚':'小砚 · 办公助手体验版'
 $('login').removeAttribute('aria-current')
 $('register').removeAttribute('aria-current')
 $(setup?'register':'login').setAttribute('aria-current','page')
 $('title').textContent=setup?'注册体验账号':'登录小砚'
 $('hint').textContent=setup?'自选昵称和 6 位数字体验码，仅在此浏览器使用。请勿使用真实工号或常用密码。':'可直接体验，也可以用本浏览器注册的昵称登录。'
 $('submit').textContent=setup?'注册并返回登录':'登录'
 $('confirmGroup').hidden=!setup
 $('confirm').required=setup
 $('confirm').disabled=!setup
 $('pin').value=$('confirm').value=''
 show()
 if(location.hash==='#out')show('已退出体验工作区。',true)
}
function guard(){
 if(current())location.replace('/work.html')
}
window.addEventListener('pageshow',guard)
window.addEventListener('hashchange',render)
form.oninput=()=>show()
$('guest').onclick=()=>{try{openDemo()}catch{show('请允许浏览器使用网站存储后重试。')}}
form.onsubmit=async e=>{
 e.preventDefault()
 const setup=location.hash==='#register'
 const name=$('nickname').value.trim(),pin=$('pin').value
 if(!/^[\p{L}\p{N}_-]{1,12}$/u.test(name))return show('昵称可用 1 至 12 个中英文、数字、短横线或下划线。')
 if(!/^\d{6}$/.test(pin))return show('请输入 6 位数字体验码。')
 if(setup&&pin!==$('confirm').value)return show('两次输入的体验码不一致。')
 $('submit').disabled=true
 try{
  await unlock(name,pin,setup)
  if(setup){
   history.replaceState(null,'','/#login')
   render()
   show('注册成功，请用刚设置的体验码登录。',true)
   $('pin').focus()
  }
 }catch(e){show(e.constructor===Error?e.message:'请检查浏览器的网站存储权限。')}
 finally{$('submit').disabled=false}
}
render()
