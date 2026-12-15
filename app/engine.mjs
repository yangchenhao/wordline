export function day(now=new Date()){
 let s=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)
 return Date.parse(s)/86400000
}
export function fmt(n){return new Date(n*86400000).toISOString().slice(5,10).replace('-','/')}
export const mix=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
export const norm=s=>s.toLowerCase().replace(/[’]/g,"'").trim().replace(/\s+/g,' ').replace(/[?!.]+$/,'')
export function fresh(){return {words:{},log:[],days:{},size:10,focus:'综合',session:null}}
export const due=(d,t=day())=>Object.keys(d.words).filter(k=>d.words[k].due<=t).sort((a,b)=>d.words[a].due-d.words[b].due).map(Number)
export const status=x=>x?.known?'自评已会':x?.done?'测试掌握':x?.level>1?'基本掌握':x?.level===1?'待巩固':x?.book?'需复习':x?.seen?'学习中':'待学习'
export function draw(bank,d,n,focus){
 const slots=['日常生活','职场沟通','进阶表达','英式口语','工程英语','短语动词','书面阅读','固定表达','进阶表达','日常生活']
 let a=bank.map((w,i)=>i).filter(i=>!d.words[i]?.seen&&(!focus||focus==='综合'||bank[i].c===focus))
 let score=(i)=>{let w=bank[i];return Math.random()**(1/(w.h===1?390:w.h?35:w.e[0]?.[1]?2.3:w.e.length?1:.22))*(w.b>12500?.99:1)}
 let v=a.map(i=>[i,score(i)]).sort((a,b)=>b[1]-a[1]).map(p=>p[0])
 let picked=[],off=Math.floor(Math.random()*slots.length)
 for(let j=0;j<n&&v.length;j++){
 let pos=focus&&focus!=='综合'?0:v.findIndex(i=>bank[i].c===slots[(j+off)%10])
 picked.push(v.splice(pos<0?0:pos,1)[0])
 }
 return picked
}
export function grade(d,i,g,kind,session,t=day()){
 let x=d.words[i]??={};x.seen=true;x.start??=t;x.last=g
 if(kind!=='自评'&&kind!=='诊断'){
  x.attempts=(x.attempts||0)+1
  if(g<4)x.errors=(x.errors||0)+1
 }
 const firstToday=x.tested!==t
 if(g<4){
  Object.assign(x,{book:true,known:false,done:false,level:0,streak:0,due:t+1,active:false,types:[]})
 }else if(!x.done&&!x.known){
  if(firstToday&&kind!=='自评'){
   x.streak=(x.streak||0)+1;x.level=Math.min(7,(x.level||0)+1)
   x.types=[...new Set([...(x.types||[]),kind])]
  }
  if(kind==='拼写'&&g===5)x.active=true
  if(firstToday||!x.due)x.due=t+(kind==='自评'?1:[1,1,3,7,14,30,60,120][x.level||0])
  if(x.streak>=3&&x.active&&t-x.start>=30&&g===5&&x.types?.length>=2)Object.assign(x,{book:false,done:true,due:t+120})
 }else{x.due=t+90}
 if(kind==='诊断'&&g>=4){x.due=t+14;x.level=0;x.streak=0;x.types=[]}
 if(kind!=='自评')x.tested=t
 if(g<4&&session&&!session.bad.includes(i))session.bad.push(i)
 if(session)session.results.push([i,g,kind])
 d.log.push([t,i,g,kind]);if(d.log.length>4000)d.log.shift()
 let a=d.days[t]??=[0,0,0]; if(kind!=='自评'){a[1]++;if(g>=4)a[2]++}
}
export function challenge(bank,i,n,stage,x){
 let w=bank[i],e=w.e[0]?.[0]||'',j=e.toLowerCase().indexOf(w.w.toLowerCase())
 let type=stage==='retry'?'选词':stage==='diag'?n%2?'选词':'释义':n%10===9||stage==='review'&&x?.level>=3&&(n%10===0||x?.level>=5&&!x?.active&&n%5===0)?'拼写':n%5===3&&w.e[0]?.[1]&&e.split(' ').length<=12?'组句':n%5===2&&j!==-1&&e.length>w.w.length+6?'填空':n%2?'选词':'释义'
 if(type==='组句')return {type,parts:mix(e.split(' ')),solution:e}
 const tag=v=>v.m.match(/^[a-z]+\./)?.[0]?.replace(/^v[it]\./,'v.')||'phrase'
 const choices=[i],used=new Set([w.m]);let tries=0
 while(choices.length<4&&tries++<2000){let k=Math.floor(Math.random()*bank.length),b=bank[k];if(used.has(b.m)||tries<150&&b.c!==w.c||tries<850&&tag(w)!==tag(b)||tries<500&&b.m.length>w.m.length*2+4)continue
 used.add(b.m);choices.push(k)}
 return {type,choices:mix(choices),text:type==='填空'?e.slice(0,j)+' ______ '+e.slice(j+w.w.length):type==='释义'?w.w:w.m}
}
