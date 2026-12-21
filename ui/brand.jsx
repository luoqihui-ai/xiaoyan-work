// 标志文件直接取自「小砚 / 01-标志」。构建时内嵌，离线也能显示标准字。
import mark from './brand/xiaoyan-symbol-color.svg'
import markDark from './brand/xiaoyan-symbol-dark.svg'
import lockup from './brand/xiaoyan-lockup-color.svg'
import lockupDark from './brand/xiaoyan-lockup-dark.svg'
import small from './brand/xiaoyan-small.svg'
import appDark from './brand/xiaoyan-app-dark.svg'

export const productName='小砚'
export const greetingMark=mark

export function BrandLogo({wordmark=false}){
 const width=wordmark?94:30
 return <span className={wordmark?'yf-brand':'yf-mark'} title={productName}>
  <img className="xy-day" src={wordmark?lockup:mark} alt={productName} width={width} draggable="false"/>
  <img className="xy-night" src={wordmark?lockupDark:markDark} alt={productName} width={width} draggable="false"/>
 </span>
}

// 保留宿主为浏览器浅色、深色标签设置的媒体条件。卸载时还原原始链接。
export function installTabBrand(){
 const previous=document.title
 const icons=[...document.head.querySelectorAll('link[rel~="icon"]')]
 const originals=icons.map(link=>link.getAttribute('href'))
 const fallback=icons.length===0
 if(fallback){
  const link=document.createElement('link')
  link.rel='icon'
  link.type='image/svg+xml'
  document.head.appendChild(link)
  icons.push(link)
 }
 icons.forEach(link=>{link.href=link.media.includes('dark')?appDark:small})
 document.title=productName
 return ()=>{
  if(fallback)icons[0].remove()
  else icons.forEach((link,i)=>{
   if(originals[i]==null)link.removeAttribute('href')
   else link.setAttribute('href',originals[i])
  })
  if(document.title===productName)document.title=previous
 }
}
