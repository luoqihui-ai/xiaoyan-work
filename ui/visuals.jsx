// Original vector artwork. Filters stay in the local viewBox, and paint IDs
// are unique to each instance, including when two workspaces are visible.
function usePaint(){
 const root='yf'+React.useId().replace(/[^a-zA-Z0-9_-]/g,'')+'-'
 const id=n=>root+n,fill=n=>'url(#'+id(n)+')'
 const stops=colors=>colors.map((item,i)=>{
  const [color,opacity=1,pos=i/(colors.length-1)]=Array.isArray(item)?item:[item]
  return <stop key={i} offset={pos} stopColor={color} stopOpacity={opacity}/>
 })
 const line=(n,colors,[x1,y1,x2,y2]=[.2,0,.78,1])=><linearGradient id={id(n)} x1={x1} y1={y1} x2={x2} y2={y2}>{stops(colors)}</linearGradient>
 const ball=(n,colors,cx=.7,cy=.18,r=.9)=><radialGradient id={id(n)} cx={cx} cy={cy} r={r}>{stops(colors)}</radialGradient>
 const blur=(n,r)=><filter id={id(n)} x="-100%" y="-150%" width="300%" height="400%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={r}/></filter>
 return {id,fill,line,ball,blur}
}

function Layers({f}){
 // The overlapping zones have their own penumbra, visible through the front panes.
 return <>
  <rect x="22" y="11" width="77" height="77" rx="11" fill={f('side')}/>
  <rect x="24" y="10" width="76" height="76" rx="10.5" fill={f('blue')} stroke={f('edge')} strokeWidth=".85"/>
  <path d="M28 14q2-2 8-2h42" stroke="#d7f4ff" strokeWidth=".9" opacity=".52"/>
  <rect x="43" y="33" width="55" height="51" rx="9" fill="#0036c6" opacity=".65" filter={f('haze')}/>
  <rect x="51" y="37" width="65" height="64" rx="6" fill={f('iceBack')}/>
  <rect x="53" y="36" width="64" height="64" rx="6" fill={f('aqua')} stroke={f('edge')} strokeWidth=".8"/>
  <rect x="73" y="55" width="43" height="44" rx="6" fill="#007beb" opacity=".46" filter={f('haze')}/>
  <rect x="80" y="58" width="51" height="50" rx="5" fill={f('iceBack')}/>
  <rect x="82" y="57" width="50" height="50" rx="5" fill={f('glass')} stroke={f('edge')} strokeWidth=".8"/>
  <rect x="84" y="59" width="46" height="46" rx="4" fill={f('shine')}/>
 </>
}

function Orbit({f}){
 return <>
  <g transform="rotate(31 71 56)">
   <ellipse cx="71" cy="57" rx="72" ry="14.5" stroke="#abceff" strokeWidth="14" fill="none" opacity=".35" filter={f('soft')}/>
   <path d="M-1 56a72 14.5 0 1 1 144 0" stroke={f('milky')} strokeWidth="14" fill="none"/>
   <circle cx="71" cy="55" r="39" fill={f('snow')}/>
   <ellipse cx="71" cy="70" rx="37.5" ry="7" fill="#97bcff" opacity=".3" filter={f('soft')}/>
   <path d="M-1 56a72 14.5 0 0 0 144 0" stroke="#bfdcff" strokeWidth="17" fill="none" opacity=".38"/>
   <path d="M-1 56a72 14.5 0 0 0 144 0" stroke={f('milky')} strokeWidth="14" fill="none"/>
   <path d="M-8 56a79 21.5 0 0 0 158 0" stroke="#fff" strokeWidth="1.4" fill="none" opacity=".83"/>
  </g>
  <circle cx="145" cy="30" r="15" fill={f('marble')}/>
  <ellipse cx="17" cy="89" rx="8" ry="12" transform="rotate(-40 17 89)" fill={f('blue')} opacity=".7"/>
  <circle cx="30" cy="98" r="12" fill={f('lens')}/>
 </>
}

function Discs({f}){
 // Oblique annuli. Back wall, bore and face are separate surfaces.
 const face='M0-39a39 39 0 1 1 0 78 39 39 0 1 1 0-78M0-11a11 11 0 1 0 0 22 11 11 0 1 0 0-22'
 return <>
  <g transform="translate(57 54) rotate(-29) scale(.64 1)">
   <path d="M0-39h-22a39 39 0 1 0 0 78H0Z" fill={f('deep')}/>
   <circle r="12" fill={f('bore')}/>
   <path d={face} fill={f('blue')} fillRule="evenodd" stroke={f('edge')} strokeWidth=".46"/>
   <ellipse cx="27" cy="13" rx="10" ry="18" fill="#0c3bf3" opacity=".42" filter={f('haze')}/>
  </g>
  <g transform="translate(94 54) rotate(-3) scale(.59 .81)">
   <path d={face} transform="translate(-7 1)" fill={f('iceBack')} fillRule="evenodd" opacity=".67"/>
   <path d={face} fill={f('lens')} fillRule="evenodd" stroke={f('edge')} strokeWidth=".94"/>
   <path d="M0-11a11 11 0 1 1 0 22q9-13 0-22Z" fill="#527feb" opacity=".24"/>
  </g>
  <circle cx="131" cy="65" r="17" fill={f('marble')}/>
 </>
}

function Pointer({f}){
 return <>
  <ellipse cx="66" cy="50" rx="42" ry="43" fill={f('side')}/>
  <ellipse cx="70" cy="50" rx="40" ry="43" fill={f('blue')} stroke={f('edge')} strokeWidth=".7"/>
  <ellipse cx="92" cy="69" rx="18" ry="20" fill="#073bd1" opacity=".65" filter={f('haze')}/>
  <circle cx="38" cy="82" r="16" fill={f('pearl')}/>
  <circle cx="101" cy="70" r="24" fill={f('iceBack')} opacity=".85"/>
  <circle cx="106" cy="70" r="24" fill={f('pearl')} stroke={f('edge')} strokeWidth=".9"/>
  <path d="m101 57 42 23-16 2-10 15z" fill="#0032ee" opacity=".5" filter={f('soft')}/>
  <path d="m106 54-5 8 12 34 6 3 9-15 16-1 4-5Z" fill={f('deep')}/>
  <path d="M106 54l42 24-20 1Z" fill={f('blue')}/>
  <path d="M106 54l22 25-9 20Z" fill={f('prism')}/>
  <path d="m106 54 22 25 20-1" fill="none" stroke="#94b5ff" strokeWidth=".9"/>
 </>
}

function Tiles({f}){
 const tile=(x,y,r=10)=><g transform={'translate('+x+' '+y+')'}>
  <rect x="-7" y="3" width="45" height="45" rx={r} fill="#d9edff" opacity=".83"/>
  <rect width="45" height="45" rx={r} fill={f('frost')} stroke={f('edge')} strokeWidth=".86"/>
  <rect x="1" y="1" width="42" height="42" rx={r} fill={f('shine')}/>
 </g>
 return <>
  <g transform="rotate(5 46 31)">{tile(27,5)}</g>
  <g transform="rotate(-7 46 81)">{tile(29,59)}</g>
  <g transform="rotate(-12 106 31)">{tile(89,6,22.5)}</g>
  <g transform="rotate(-13 108 80)">{tile(91,55)}</g>
  <path d="m74 76 33 28 13-25z" fill="#2c6aff" opacity=".4" filter={f('soft')}/>
  <path d="m73 73 41 2-22 33Z" fill={f('prism')}/>
  <path d="M73 73l41 2-5 4Z" fill="#bde1ff" opacity=".67"/>
  <ellipse cx="104" cy="92" rx="8" ry="20" transform="rotate(33 104 92)" fill={f('side')}/>
  <ellipse cx="106" cy="93" rx="6.5" ry="18" transform="rotate(33 106 93)" fill={f('lens')}/>
 </>
}


function Parcel({f}){
 return <g transform="translate(80 0)">
  <path d="M-50 56v20q0 5 5 8L-6 104q6 3 12 0l39-20q5-3 5-8V56Z" fill={f('prism')}/>
  <path d="M0 78v27q3 0 6-1l39-20q5-3 5-8V56Z" fill={f('blue')}/>
  <path d="M-46 51-6 32Q0 29 6 32l40 19q9 4 0 9L6 80q-6 3-12 0l-40-20q-9-5 0-9Z" fill={f('aqua')}/>
  <path d="m-37 45 37 20 38-20" fill="none" stroke="#0066e5" strokeWidth="9" filter={f('haze')}/>
  <path d="M-51 27v17q0 6 6 9l40 20q5 2 10 0l40-20q6-3 6-9V27Z" fill={f('iceBack')}/>
  <path d="M-51 27v17q0 6 6 9l40 20q2.5 1 5 1V48Z" fill={f('glass')}/>
  <path d="M-46 22-6 3Q0 0 6 3l40 19q10 5 0 10L6 52q-6 3-12 0l-40-20q-10-5 0-10Z" fill={f('milky')} stroke={f('edge')}/>
  <circle cx="46" cy="85" r="13" fill={f('marble')}/>
 </g>
}

function Shield({f}){
 const shape='M74 6q4-2 8 0l37 14q4 2 4 6c0 35-13 58-41 75q-4 3-8 0C46 84 33 61 33 26q0-4 4-6Z'
 return <>
  <g transform="rotate(9 78 54)">
   <path d={shape} transform="translate(-5 2)" fill={f('side')}/>
   <path d={shape} fill={f('blue')} stroke={f('edge')}/>
   <path d={shape} transform="translate(7 13) scale(.84)" fill="#0038dc" filter={f('soft')} opacity=".65"/>
   <path d={shape} transform="translate(11 10) scale(.84)" fill={f('lens')} stroke={f('edge')} strokeWidth="1.2"/>
   <path d="M77 15l36 14q0 40-36 67Z" fill={f('glass')} opacity=".85"/>
  </g>
  <circle cx="39" cy="80" r="17" fill={f('pearl')}/>
  <circle cx="130" cy="42" r="8" fill={f('marble')}/>
 </>
}

function Archive({f}){
 return <>
  <path d="M25 24h28l12 10h55q8 0 8 9l-4 47H24l-7-57q-1-9 8-9Z" fill={f('blue')}/>
  <rect x="38" y="15" width="77" height="68" rx="7" fill={f('milky')} transform="rotate(-11 76 51)"/>
  <rect x="52" y="27" width="71" height="55" rx="7" fill={f('aqua')} transform="rotate(8 87 54)"/>
  <path d="M23 54q-1-8 8-8h104q8 0 6 9l-11 36q-2 7-9 7H42q-8 0-10-7Z" fill={f('glass')} stroke={f('edge')}/>
  <circle cx="126" cy="86" r="14" fill={f('marble')}/>
 </>
}
function Upload({f}){
 return <>
  <rect x="27" y="50" width="105" height="42" rx="12" fill={f('blue')}/>
  <rect x="43" y="13" width="75" height="80" rx="10" fill={f('aqua')} stroke={f('edge')}/>
  <path d="M78 30q2-2 4 0l16 17q2 3-2 3h-9v19H73V50H63q-3 0-1-3Z" fill="#fff"/>
  <path d="M29 63h29l8 10h28l8-10h33q7 0 5 7l-8 26q-2 8-10 8H38q-8 0-10-8l-8-26q-2-7 9-7Z" fill={f('glass')} stroke={f('edge')} strokeWidth="1.4"/>
 </>
}
const artworks={upload:Upload,layers:Layers,orbit:Orbit,discs:Discs,pointer:Pointer,parcel:Parcel,tiles:Tiles,shield:Shield,archive:Archive}
export function Crystal({kind}){
 const {fill:f,line,ball,blur}=usePaint()
 const Shape=artworks[kind]
 return <svg viewBox="0 0 160 112" className={'yf-crystal yf-art-'+kind} fill="none" aria-hidden="true" focusable="false">
  <defs>
   {line('blue',['#629dff','#4188ff','#2068ff','#0048fc'],[.25,0,.6,1])}
   {line('side',['#c2deff','#6097ff','#276eff','#a1c4ff'],[0,0,0,1])}
   {line('deep',['#488aff','#165bfb','#073ae4','#2e6fff'],[.04,.3,.53,1])}
   {line('prism',['#599cff','#0654f6','#0743ef','#77b7ff'],[.85,0,.26,.93])}
   {line('bore',['#1652d6','#0344e0','#468bff'])}
   {line('aqua',[['#bcdeff',.98],['#68bbff',.96],['#65b4ff',.84],['#b1d6ff',.75]])}
   {line('iceBack',[['#96ceff',.85],['#67a9ff',.58],['#d7ecff',.7],['#95beff',.53]])}
   {line('glass',[['#f4fbff',.92],['#d9eeff',.78],['#c0deff',.81],['#edf6ff',.66]],[1,0,.16,.93])}
   {line('frost',['#fff','#e9f3ff','#cfe4ff'],[.88,0,.24,1])}
   {line('milky',['#e4efff','#fff','#f5faff','#fff'],[.04,0,.9,.72])}
   {line('edge',[['#fff',.95],['#fff',.25],['#5b9aff',.14],['#fff',.7]],[0,0,.82,.9])}
   {line('shine',[['#fff',.45],['#fff',0,.37],['#fff',0,.85],['#fff',.43]],[.8,0,.2,1])}
   {ball('marble',['#82baff','#3a90ff','#0065f9','#0049e4'],.7,.2,.87)}
   {ball('snow',['#fff',['#f5faff',1,.24],['#e3efff',1,.7],'#acd0ff'],.55,.06,.97)}
   {ball('pearl',[['#fff',.94],['#e1edff',.95],['#9cbfff',.84],['#4b8cff',.67],['#e1f3ff',.94]],.66,.74,.81)}
   {ball('lens',[['#ecf6ff',.92],['#bdd8ff',.86],['#92bbff',.76],['#d8f1ff',.9]],.8,.63,.97)}
   {blur('soft',3.3)}{blur('haze',6)}
  </defs>
  <Shape f={f}/>
 </svg>
}

// Compact silhouettes replace the large illustrations in the shortcut strip.
export function QuickGlyph({kind}){
 const {line,fill:f}=usePaint()
 const blue=f('blue'),ice=f('ice')
 return <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" fill="none">
  <defs>
   {line('blue',['#589cff','#1766ff','#0547eb'],[.25,.1,.72,1])}
   {line('ice',['#c8eaff','#8dc6ff','#66a2ff'],[.88,0,0,.91])}
  </defs>
  {kind==='plane'&&<>
   <path fill={blue} d="M3 13 27 3q3-1 2 2L19 29q-1 2-2-.5L13 18 3 15q-2-1 0-2Z"/>
   <path fill={ice} d="M27 5 13 18 6 16Z"/><path fill="#94dbff" d="m27 5-14 13 2 4z"/>
  </>}
  {kind==='receipt'&&<>
   <rect x="5" y="3" width="18" height="25" rx="3" fill={ice}/>
   <path d="M9 6h10m-10 5h6" stroke="#fff" strokeWidth="2" strokeLinecap="round"/>
   <circle cx="21" cy="21" r="9" fill={blue}/>
   <path d="m18 17 3 4 3-4m-6 5h6m-3-1v5" stroke="white" strokeWidth="1.65" strokeLinecap="round"/>
  </>}
  {kind==='cal'&&<>
   <rect x="3" y="6" width="26" height="23" rx="6" fill={ice}/>
   <path d="M3 13v-2Q3 6 9 6h14q6 0 6 5v2z" fill={blue}/>
   <path d="M9 4v4m14-4v4" stroke="#0653eb" strokeWidth="3" strokeLinecap="round"/>
   <path d="m11 20 3.5 3.5 6-7" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
  </>}
  {kind==='seal'&&<>
   <path d="M11 16q0-1-1-3a7 7 0 1 1 12 0q-1 2-1 3v4H11Z" fill={blue}/>
   <rect x="5" y="24" width="22" height="4" rx="2" fill={blue}/>
   <path d="M4 22q0-6 6-6h12q6 0 6 6v1H4Z" fill={ice}/>
  </>}
  {kind==='book'&&<>
   <path d="M2 7q0-3 3-2l11 3v21L4 26q-2-.5-2-3Z" fill={ice}/>
   <path d="M30 7q0-3-3-2L16 8v21l12-3q2-.5 2-3Z" fill={blue}/>
   <path d="M6 11l6 2m-6 3 5 1.5" stroke="white" strokeWidth="1.9" strokeLinecap="round"/>
  </>}
  {kind==='spark'&&<>
   <rect x="2" y="5" width="28" height="19" rx="4" fill={ice}/>
   <path d="M12 28h8m-4-5v5" stroke="#1760ff" strokeWidth="2.6" strokeLinecap="round"/>
   <path d="M16 7c1.5 5 3 6 8 7.5-5 1.5-6.5 2.5-8 7.5-1.5-5-3-6-8-7.5C13 13 14.5 12 16 7Z" fill={blue}/>
   <circle cx="26" cy="7" r="3.7" fill="white"/>
  </>}
 </svg>
}
