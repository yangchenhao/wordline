'use client'
import {useEffect,useState,useRef} from 'react'
import {House,BookOpen,ChartNoAxesColumn,RefreshCw,Volume2,Star,ChevronRight,CalendarDays,Headphones,SlidersHorizontal,Check,Undo2,X,Search,BookPlus,Lightbulb,Clock3,GraduationCap,Bookmark,Layers,Download,Copy,Mic,Plus,ArrowUpRight,Play,RotateCcw,BookMarked,Zap,ClipboardCheck,CloudCheck} from 'lucide-react'
import {day,fmt,mix,norm,fresh,due,status,draw,grade,challenge} from './engine.mjs'
const today=()=>day(),routes=['home','book','review','stats','settings','study','card']

const labels={review:'间隔复习',screen:'新词筛选',learn:'学习词卡',test:'随堂测验',retry:'错题回顾',diag:'初始诊断',done:'本轮小结'}
const keys=['book','fav','all','weak','known'],filters=['复习本','收藏','总词库','易错','已掌握']
const empty=()=>({screen:[],learn:[],review:[],test:[],retry:[],diag:[],bad:[],results:[],n:0,stage:'screen'})
const pct=(n,m)=>m?Math.round(100*n/m)+'%':'—'
const key='wordline.uk.1'
function Sound({s}){return <button className="icon" aria-label={'朗读 '+s} onClick={()=>{if(!window.speechSynthesis)return alert('当前浏览器无法朗读，请使用系统朗读。');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='en-GB';let voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().replace('_','-')==='en-gb');if(voice)u.voice=voice;u.rate=.9;u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))alert('朗读不可用，请检查设备的英语语音包。')};speechSynthesis.speak(u)}}><Volume2 size={20}/></button>}
function Example({e}){let [en,zh,id]=e,ids=id?.split('-');return <div className="example"><div className="row"><span>{en}</span><Sound s={en}/></div>{zh&&<details><summary>中文翻译</summary><p>{zh}</p></details>}{id&&<small>Tatoeba · {ids.map((v,n)=><a key={v} href={'https://tatoeba.org/en/sentences/show/'+v} target="_blank" rel="noreferrer">{n?'中文':'英文'} </a>)}</small>}{id===''&&<small>WordNet · 语境示例</small>}</div>}
function Card({w,x={},change,preview=false}){
 let ety=encodeURIComponent(w.w),cam=ety.replaceAll('%20','-')
 return <div className="card"><div className="row"><span className="badge">{w.c}</span><button aria-label={x.fav?'取消收藏':'收藏'} className="icon" onClick={()=>change({fav:!x.fav})}><Star fill={x.fav?'#efb749':'none'} color={x.fav?'#b07916':'currentColor'}/></button></div>
 <h1 className="word">{w.w}</h1><div className="phon">{w.p&&<span>/{w.p}/</span>} <Sound s={w.w}/></div>
 <h3>{w.m}</h3>{w.k&&<p className="coll">{w.k}</p>}
 {w.e[0]&&<Example e={w.e[0]}/>}
 {w.e[1]&&<details className="fold"><summary>更多例句</summary><Example e={w.e[1]}/></details>}
 <details className="fold"><summary>词源、构词与辨析</summary>
 {w.a&&<p>{w.a}</p>}{w.o&&<p>词源线索 · {w.o}</p>}{w.r&&<p>相关词素 · {w.r}</p>}{w.f&&<p>词形 · {w.f}</p>}{w.s&&<p>对比学习 · {w.s}</p>}
 {!w.a&&!w.r&&!w.o&&<p>暂未收录可靠的词源拆解。可以查阅词典，或复制问题到项目中精讲。</p>}
 <a target="_blank" rel="noreferrer" href={'https://www.etymonline.com/search?q='+ety}>查词源</a>　<a target="_blank" rel="noreferrer" href={'https://dictionary.cambridge.org/dictionary/english/'+cam}>剑桥词典</a>
 </details>
 <details className="fold"><summary>用自己的话说</summary><p>用 {w.w} 说一句今天可能会用到的话。先说出口，再对照例句检查搭配。</p><CopyBtn value={'请精讲 '+w.w+' 的英式用法、词源和常见搭配，用我的生活和英国工程团队场景考我一道中译英。'} name="复制精讲指令"/></details>
 {preview&&<button className="light full" onClick={()=>change({book:!x.book})}>{x.book?<Check/>:<BookPlus/>}{x.book?'已加入复习本 · 点此取消':'加入复习本'}</button>}
 {!preview&&<button className="light full" onClick={()=>change(x.book?{book:false,due:undefined,known:true,seen:true,done:false}:{book:true,due:today(),known:false,done:false,seen:true,start:x.start??today()})}>{x.book?<Check/>:<BookPlus/>}{x.book?'已在复习本 · 移出并标记已会':'加入复习本'}</button>}</div>
}
function CopyBtn({value,name}){const [ok,set]=useState(false);return <button className="light" onClick={async()=>{try{await navigator.clipboard.writeText(value);set(true)}catch{prompt('复制这段内容',value)}}}><Copy/>{ok?'已复制':name}</button>}
function Question({q,w,bank,answer,reply,next}){
 const [a,set]=useState(''),[indices,pick]=useState([]),[show,reveal]=useState(false),[hint,help]=useState(false)
 const spelling=q.type==='拼写',arr=q.type==='组句',v=arr?indices.map(j=>q.parts[j]).join(' '):a
 const check=()=>reply(norm(v)===norm(q.solution||w.w)?hint?3:5:1,q.type,v)
 const mic=()=>{const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return alert('请点输入框，使用手机键盘上的听写。');const r=new R();r.lang='en-GB';r.onresult=e=>set(e.results[0][0].transcript);r.onerror=()=>alert('未能识别，请用键盘听写或直接输入。');r.start()}
 return <div className="card"><span className="badge">{q.type}练习</span><h2 className={q.type==='释义'?'word':''}>{arr?w.e[0][1]:q.text}</h2>
 {!answer&&!show&&(arr||spelling?<><p>{arr?'按例句顺序点选单词，点已选词可撤回。':'回忆卡片上的英文，可用键盘听写。'}</p>{arr?<><div className="parts line">{indices.map(j=><button key={j} onClick={()=>pick(indices.filter(k=>k!==j))}>{q.parts[j]}</button>)}</div><div className="parts">{q.parts.map((v,j)=><button key={j} disabled={indices.includes(j)} onClick={()=>pick([...indices,j])}>{v}</button>)}</div></>:<div className="row"><input value={a} autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder="输入英文" onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&a.trim())check()}}/><button className="icon" aria-label="语音输入" onClick={mic}><Mic/></button></div>}<button disabled={!v.trim()} className="primary full" onClick={check}>提交</button>{spelling&&<button onClick={()=>help(true)}>{hint?w.w[0]+'… · '+w.w.length+' 个字符':'首字母提示'}</button>}</>:q.choices.map((k,j)=><button className="choice" key={k} onClick={()=>reply(bank[k]===w?hint?3:4:1,q.type,bank[k].w)}><small>{'ABCD'[j]}</small>{q.type==='释义'?bank[k].m:bank[k].w}</button>))}
 {!answer&&!show&&<div className="row"><button onClick={()=>reply(0,q.type,'')}>想不起来</button><button onClick={()=>reveal(true)}>翻卡自评</button></div>}
 {show&&!answer&&<><h2>{w.w} · {w.m}</h2><p>自评单独记录，不计入测验正确率。</p><div className="grid2">{['完全忘记','提示才想起','想了一会儿','立即想起'].map((v,j)=><button className="light" key={j} onClick={()=>reply([0,2,3,4][j],'自评','')}>{v}</button>)}</div></>}
 {answer&&<><p className="badge">{answer[1]==='自评'?'已记录自评':answer[0]>=4?'回答正确':answer[0]===3?'提示后答对，继续巩固':'已加入复习本'}</p>
 {answer[2]&&answer[0]<3&&<p>你的答案 · {answer[2]} {bank.find(b=>b.w===answer[2])?.m}</p>}
 <h3>{w.w} <Sound s={w.w}/></h3><p>{w.m}</p>{w.e[0]&&<Example e={w.e[0]}/>}
 <button className="primary full" onClick={next}>继续</button></>}
 </div>
}
export default function App(){
 const [bank,B]=useState([]),[d,D]=useState(null),[page,P]=useState('home'),[msg,M]=useState('正在读取'),[filter,F]=useState(0),[search,S]=useState(''),[limit,L]=useState(30),[id,I]=useState(0),[hint,H]=useState(false),[err,E]=useState(false)
 const sync=useRef({rev:0,active:false,queue:null,remote:false,blocked:false})
 function route(){let [hash,n]=location.hash.slice(1).split('/');P(routes.includes(hash)?hash:'home');if(hash==='card')I(+n||0);window.scrollTo(0,0)}
 useEffect(()=>{route();window.addEventListener('hashchange',route)
 let live=true
 Promise.all([fetch('/bank.json').then(r=>r.json()),fetch('/api/progress',{cache:'no-store'}).then(r=>r.ok?r.json():null).catch(()=>null)]).then(([b,remote])=>{
 if(!live)return
 let v=sync.current,local=JSON.parse(localStorage.getItem(key)||'null')
 v.remote=!!remote;v.rev=remote?.rev||0
 let initial=remote?.data||local?.data||fresh()
 if(local?.pending&&(!remote||local.rev===remote.rev)){initial=local.data;v.queue=initial}
 if(remote&&local?.pending&&local.rev!==remote.rev&&JSON.stringify(initial)!==JSON.stringify(local.data)){v.blocked=true;initial=local.data;M('云端有更新 · 本机暂存')}else M(remote?'云端已连接':'仅本机保存')
 B(b);D(initial);if(v.queue)flush()
 }).catch(()=>E(true))
 return ()=>{live=false;window.removeEventListener('hashchange',route)}
 },[])
 const save=(data,pending)=>{try{localStorage.setItem(key,JSON.stringify({data,pending,rev:sync.current.rev}))}catch{M('本机存储不可用')}}
 async function flush(){const v=sync.current;if(v.active||v.blocked||!v.remote)return
 v.active=true
 try{while(v.queue){
 const data=v.queue;v.queue=null;M('保存中')
 const r=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json','x-wordline':'1'},body:JSON.stringify({rev:v.rev,data}),keepalive:JSON.stringify(data).length<12000})
 if(!r.ok){v.queue=v.queue||data;if(r.status===409)v.blocked=true;throw Error()}
 v.rev=(await r.json()).rev;save(v.queue||data,!!v.queue);M('云端已保存')
 }}catch{M(v.blocked?'云端有更新 · 本机暂存':'本机暂存 · 待同步')}finally{v.active=false}
 }
 function put(f){let a=structuredClone(d);f(a);D(a);save(a,true);sync.current.queue=a;flush()}
 function go(p){location.hash=p;window.scrollTo(0,0)}
 if(!d)return <main><h1>Wordline</h1><p>{err?'未能载入词库':'正在打开词库…'}</p>{err&&<button onClick={()=>location.reload()}>重新载入</button>}</main>
 const t=today(),du=due(d,t),items=Object.keys(d.words).map(Number),book=items.filter(i=>d.words[i].book),fav=items.filter(i=>d.words[i].fav),known=items.filter(i=>d.words[i].known||d.words[i].done),weak=items.filter(i=>d.words[i].errors).sort((a,b)=>d.words[b].errors-d.words[a].errors)
 const count=d.days[t]||[0,0,0],s=d.session,running=s&&s.stage!=='done',st=s?.stage,i=s?.[st]?.[s?.n],w=bank[i],x=d.words[i]||{},cats=['综合',...new Set(bank.map(w=>w.c))]
 const change=(i,patch)=>put(d=>Object.assign(d.words[i]??={},patch))
 const edit=f=>{put(a=>f(a.session,a));window.scrollTo(0,0);H(false)}
 function prepare(r,a){let id=r[r.stage]?.[r.n];r.answer=null;r.q=id!=null&&['review','test','retry','diag'].includes(r.stage)?challenge(bank,id,r.n,r.stage,a.words[id]):null}
 function forward(r,a){
  r.n++
  while(r.n>=r[r.stage].length){
  r.n=0
  if(r.stage==='review'&&r.screen.length)r.stage='screen'
  else if(r.stage==='screen')r.stage='learn'
  else if(r.stage==='learn'){r.stage='test';r.test=mix(r.learn)}
  else if(r.stage!=='retry'&&r.stage!=='diag'&&r.bad.length){r.retry=mix(r.bad);r.stage='retry'}
  else{if(r.stage==='diag'){a.diagnostic=r.results.filter(y=>y[1]!=='自评');let rate=a.diagnostic.filter(y=>y[1]>=4).length/Math.max(1,a.diagnostic.length);a.size=rate>.85?15:rate<.5?5:10}r.stage='done';break}
  }
  prepare(r,a)
 }
 function start(mode='daily',n=d.size,ids){
 if(running&&!confirm('换一轮练习？已记录的学习结果会保留，当前未完成的题目会结束。'))return
 let r=empty();r.mode=mode
 if(mode==='diag'){r.stage='diag';r.diag=draw(bank,d,60,'综合')}
 else if(mode==='review'){r.stage='review';r.review=ids||du.slice(0,20)}
 else{
 r.review=mode==='daily'?du.slice(0,15):[]
 let size=mode==='daily'?Math.max(0,n-count[0]):n
 if(mode==='daily'&&du.length>25)size=Math.min(size,5)
 r.size=size
 r.screen=draw(bank,d,size+25,d.focus);if(!size)r.screen=[]
 if(r.review.length)r.stage='review'
 if(size===0&&!r.review.length){r.size=5;r.screen=draw(bank,d,30,d.focus)}
 }
 if(!r[r.stage].length){alert('没有符合条件的词，请换个分类或选择复习。');return}
 prepare(r,d);put(a=>a.session=r);go('study');H(false)
 }
 function screen(score){edit((r,a)=>{
 let y=a.words[i]??={};y.start??=t;y.seen=true
 if(score===5)Object.assign(y,{known:true,done:false,due:t+60,book:false})
 else{r.learn.push(i);Object.assign(y,{book:true,due:t+1,level:score,known:false})}
 if(r.learn.length>=r.size)r.screen=r.screen.slice(0,r.n+1)
 else if(r.n+1===r.screen.length)r.screen.push(...draw(bank,a,25,a.focus))
 forward(r,a)
 })}
 function reply(g,type,v){if(s.answer)return;edit((r,a)=>{if(r.stage==='diag'&&type!=='自评')type='诊断';grade(a,i,g,type,r);r.answer=[g,type,v]})}
 const progress=(st==='screen'?s.learn.length:s?.n||0),total=st==='screen'?s?.size:s?.[st]?.length
 const next=()=>edit(forward)
 const test=s?.results.filter(y=>y[2]!=='自评')||[]
 let view
 if(page==='study'&&s){
 view=st==='done'?<section className="narrow"><div className="card center"><ClipboardCheck size={42}/><h1>{s.mode==='diag'?'诊断完成':'本轮完成'}</h1><p>学习 {s.learn.length} 词　复习 {s.review.length} 词</p><h2>{pct(test.filter(y=>y[1]>=4).length,test.length)} 正确率</h2><p>计分 {test.length} 次 · 自评 {s.results.length-test.length} 次</p>{s.mode==='diag'&&<p>按本轮表现建议每天 {d.size} 词，可在设置调整。仅用于安排练习量。</p>}
 {s.bad.length>0&&<><p>需巩固 · {s.bad.map(i=>bank[i].w).join(' / ')}</p><button className="light full" onClick={()=>start('review',0,s.bad)}>再练 {s.bad.length} 个词</button></>}
 <button className="primary full" onClick={()=>go('home')}>回到今日</button><button onClick={()=>start('quick',5)}>再学 5 词</button></div></section>:
 <section className="narrow"><div className="row"><button onClick={()=>go('home')}><X/>暂停</button><b>{labels[st]}</b><span>{st==='screen'?progress:progress+1} / {total}</span></div><progress value={progress} max={total}/>
 {st==='screen'?<div className="card center"><span className="badge">{w.c}</span><h1 className="word">{w.w}</h1><div className="phon">{w.p&&'/'+w.p+'/'}<Sound s={w.w}/></div>
 {hint?<p>{w.e[0]?.[0]||w.m}</p>:<button onClick={()=>H(true)}><Lightbulb/>查看提示</button>}
 <button className="light full" onClick={()=>screen(5)}><Check/>已会，换一个</button><button className="soft full" onClick={()=>screen(1)}>认识但不会用</button><button className="primary full" onClick={()=>screen(0)}>不认识，加入学习</button>
 {s.learn.length>0&&<button onClick={()=>edit((r,a)=>{r.screen=r.screen.slice(0,r.n+1);forward(r,a)})}>先学已选的 {s.learn.length} 个</button>}</div>:st==='learn'?<><Card key={i} w={w} x={x} change={p=>change(i,p)} preview/><div className="row sticky">{s.n>0&&<button className="light" onClick={()=>edit(r=>r.n--)}>上一词</button>}<button className="primary grow" onClick={()=>edit((r,a)=>{let y=a.words[i];if(!y.learned){(a.days[t]??=[0,0,0])[0]++;y.learned=true}forward(r,a)})}>{s.n===total-1?'开始测验':'下一词'}</button></div></>:<Question key={st+'-'+s.n} q={s.q} w={w} bank={bank} answer={s.answer} reply={reply} next={next}/>}
 </section>
 }else if(page==='book'){
 let list=([book,fav,bank.map((_,i)=>i),weak,known][filter]).filter(i=>!search||bank[i].w.toLowerCase().includes(norm(search))||bank[i].m.includes(search))
 view=<><div className="row"><h1>词汇本</h1><button className="light" onClick={()=>{F(2);S('');document.querySelector('input')?.focus()}}><Plus/>查词加入</button></div><div className="tabs">{filters.map((f,j)=><button className={j===filter?'on':''} key={f} onClick={()=>{F(j);L(30)}}>{f}</button>)}</div><div className="search"><Search/><input value={search} onChange={e=>S(e.target.value)} placeholder="搜索英文或中文释义"/></div>
 <div className="row"><p>共 {list.length.toLocaleString()} 条</p>{list.length>0&&filter!==2&&<button onClick={()=>start('review',0,mix(list).slice(0,10))}>随机抽查</button>}</div>
 {!list.length&&<div className="card center"><BookMarked/><h3>{search?'此分类下没有匹配词条':'这里还没有词条'}</h3><p>学习时标记不熟悉、答错或手动加入的词会进入复习本。星标收藏单独保存。</p><button className="light" onClick={()=>F(2)}>浏览总词库</button></div>}
 <div className="panel">{list.slice(0,limit).map(i=><div className="entry" key={i}><button className="grow" onClick={()=>go('card/'+i)}><strong>{bank[i].w}</strong><span>{bank[i].m}</span><small>{status(d.words[i])}{d.words[i]?.due?' · '+fmt(d.words[i].due)+' 复习':''}</small></button><Sound s={bank[i].w}/><button className="icon" aria-label="切换收藏" onClick={()=>change(i,{fav:!d.words[i]?.fav})}><Star fill={d.words[i]?.fav?'#efb749':'none'}/></button></div>)}</div>
 {limit<list.length&&<button className="light full" onClick={()=>L(limit+40)}>更多词条</button>}</>
 }else if(page==='card'&&bank[id]){const y=d.words[id]||{};view=<section className="narrow"><button onClick={()=>go('book')}>返回词汇本</button><Card key={id} w={bank[id]} x={y} change={p=>change(id,p)}/><p>{status(y)} · 答题 {y.attempts||0} 次 · 失误 {y.errors||0} 次</p>
 <button className="light full" onClick={()=>start('review',0,[id])}>练习这个词</button>
 {d.log.filter(r=>r[1]===id).slice(-8).reverse().map(([t,i,g,k],n)=><p key={n}>{fmt(t)}　{k}　{g}/5</p>)}</section>
 }else if(page==='review'){
 view=<section className="narrow"><h1>复习</h1><div className="card"><h2>今天到期 {du.length} 词</h2><p>{du.length?'先复习等待时间最久的词，每轮最多 20 个。':'没有积压。可以从收藏或已学词中抽查。'}</p><button className="primary full" disabled={!du.length} onClick={()=>start('review')}>开始到期复习</button>
 {[[book,'复习本抽查'],[weak,'错题重练'],[fav,'收藏抽查'],[known,'已掌握抽查']].map(([a,n])=><button key={n} className="choice" disabled={!a.length} onClick={()=>start('review',0,mix(a).slice(0,10))}>{n} · {a.length}<ChevronRight/></button>)}</div><p>复习间隔为 1、3、7、14、30、60、120 天。失误后次日再练。连续三次跨日通过、完成无提示拼写、练过两种题型且满 30 天，最后一次 5 分即可毕业。</p></section>
 }else if(page==='stats'){
 let week=Array.from({length:7},(_,i)=>t+i-6),results=d.log.filter(v=>v[0]>=t-6&&v[3]!=='自评'),right=results.filter(v=>v[2]>=4).length,done=items.filter(i=>d.words[i].done).length
 let report='近七日 · 新学 '+week.reduce((n,v)=>n+(d.days[v]?.[0]||0),0)+' 词，计分练习 '+results.length+' 次，正确率 '+pct(right,results.length)+'。易错词（累计） '+weak.slice(0,12).map(i=>bank[i].w).join(', ')
 view=<><h1>学习进度</h1>{d.diagnostic&&<p>初始诊断 · {d.diagnostic.filter(v=>v[1]>=4).length} / {d.diagnostic.length} 道计分题正确</p>}<div className="metrics">{[['累计学习',items.filter(i=>d.words[i].learned).length],['自评已会',known.length-done],['测试掌握',done],['复习本',book.length]].map(([label,n])=><div key={label}><small>{label}</small><h2>{n}</h2></div>)}</div>
 <div className="card"><h3>过去七天 · 答题次数</h3><div className="bars">{week.map(v=>{let m=d.days[v]?.[1]||0;return <div key={v}><small>{m}</small><b style={{height:3+90*m/Math.max(1,...week.map(v=>d.days[v]?.[1]||0))}}/><small>{fmt(v)}</small></div>})}</div><p>{report}</p>
 {['拼写','选词','释义','组句','填空','诊断'].map(k=>{let a=results.filter(r=>r[3]===k);return a.length?<div className="row" key={k}><p>{k} · {a.length} 次</p><b>{pct(a.filter(y=>y[2]>=4).length,a.length)}</b></div>:null})}
 <CopyBtn name="复制复盘摘要" value={report+'。请据此帮我复盘，并用易错词逐题抽查。'}/></div><p>自评分开记录。分题型统计保留最近 4,000 次记录。</p><button className="light" onClick={()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...d,index:Object.fromEntries(items.map(i=>[i,bank[i].w]))})],{type:'application/json'}));a.download='Wordline-'+fmt(t).replace('/','-')+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}><Download/>导出学习记录</button></>
 }else if(page==='settings'){
 view=<section className="narrow"><div className="row"><h1>学习设置</h1><button onClick={()=>go('home')}>完成</button></div><div className="card"><h3>每日新词</h3><div className="tabs">{[5,10,15,20].map(n=><button key={n} className={d.size===n?'on':''} onClick={()=>put(a=>a.size=n)}>{n} 词</button>)}</div><h3>抽词范围</h3><div className="parts">{cats.map(c=><button key={c} className={d.focus===c?'on':''} onClick={()=>put(a=>a.focus=c)}>{c}</button>)}</div>
 <p>综合模式优先加入英国生活与工程场景。每 10 道随堂题安排 1 道英文输入，可改用翻卡自评。</p>
 <h3>诊断与进度</h3><p>60 道词义识别题，可以暂停。完成后按正确率调整每日词数，答错的词进入复习本。</p><button className="light" onClick={()=>start('diag')}>开始诊断</button><p>{msg}。有冲突时先在进度页导出本机记录，避免同时在两台设备上作答。</p>
 <h3>关于词库</h3><p>12,000 个词和表达。参考 ECDICT 的英国国家语料库词频字段，同一拼写按主词条收录。口语和技术用法另作补充。分类为学习建议。通用音标由 eSpeak NG 英式模型自动转写，仅供参考。部分释义和例句来自自动筛选，可能包含其他义项或美式拼写。</p>
 <a href="/credits.txt" target="_blank">词库来源与许可</a>　<a href="https://chatgpt.com/g/g-p-6b2123c7288c8191b59f0aab49042523/project" target="_blank">回到英语项目</a></div></section>
 }else{
 let sample=(t%108),y=bank[sample],date=new Intl.DateTimeFormat('zh-CN',{timeZone:'Europe/London',month:'long',day:'numeric',weekday:'long'}).format(new Date())
 const complete=count[0]>=d.size&&!du.length
 view=<><div className="row heading"><h1>今日学习</h1><span><CalendarDays size={17}/>{date}</span></div>
 <div className="hero"><div className="heroText"><div className="eyebrow">DAILY PRACTICE</div><h2>{running?'接着上次学':complete?'今日目标已完成':d.focus==='综合'?'每日英式英语':d.focus}</h2><p>{running?labels[st]+' · '+(progress||0)+' / '+total:'新词 '+count[0]+' / '+d.size+'　·　待复习 '+du.length+' 词'}</p><progress value={Math.min(count[0],d.size)} max={d.size}/><button className="primary" onClick={()=>running?go('study'):start()}><Play fill="currentColor" size={17}/>{running?'继续学习':complete?'再学 5 词':'开始今日学习'}</button></div></div>
 <div className="quick">{[[Zap,'快速学习','5 个新词',()=>start('quick',5)],[RefreshCw,'间隔复习',du.length+' 词到期',()=>go('review')],[GraduationCap,'词汇诊断',d.diagnostic?'成绩 '+pct(d.diagnostic.filter(v=>v[1]>=4).length,d.diagnostic.length):'60 题 · 可暂停',()=>d.diagnostic?go('stats'):running&&s.mode==='diag'?go('study'):start('diag')]].map(([Icon,k,desc,fn])=><button key={k} onClick={fn}><i><Icon/></i><span><b>{k}</b><small>{desc}</small></span><ChevronRight size={17}/></button>)}</div>
 <div className="low"><section><div className="row"><h2>每日一词</h2><button onClick={()=>go('card/'+sample)}>看详解<ChevronRight size={16}/></button></div>
 <div className="panel feature"><div className="row"><strong>{y.w}</strong><Sound s={y.w}/></div><span>{y.m}</span><p>{y.e[0][0]}</p></div></section>
 <section><div className="row"><h2>我的词汇本</h2><button onClick={()=>go('book')}>查看<ChevronRight size={16}/></button></div><div className="panel saved">{[[BookMarked,'待巩固',book.length,0],[Star,'已收藏',fav.length,1],[Layers,'总词库',bank.length,2]].map(([Icon,label,n,k])=><button key={label} onClick={()=>{F(k);S('');go('book')}}><Icon size={19}/>{label}<b>{n.toLocaleString('en-GB')}</b></button>)}</div></section></div>
 </>
 }
 return <><header><div><button className="brand" onClick={()=>go('home')}><img alt="" src="/favicon.svg"/>Wordline</button><nav>{[[House,'今日','home'],[BookOpen,'词汇本','book'],[RefreshCw,'复习','review'],[ChartNoAxesColumn,'进度','stats']].map(([Icon,label,k])=><button className={page===k?'active':''} key={k} onClick={()=>{if(k==='book'){F(0);S('')}go(k)}}><Icon size={18}/>{label}</button>)}</nav><button aria-label="学习设置" className="icon" onClick={()=>go('settings')}><SlidersHorizontal size={20}/></button></div></header><main>{view}<footer><CloudCheck size={16}/>{msg}{msg.includes('暂存')&&<button onClick={()=>go('stats')}>导出记录</button>}</footer></main></>
}
