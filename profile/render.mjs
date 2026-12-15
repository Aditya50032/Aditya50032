import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
const read=n=>JSON.parse(fs.readFileSync('profile/'+n))
const p=read('config.json'),icons=read('icons.json')
const python=(args=[],input='')=>execFileSync(process.env.PYTHON||'python3',['profile/assets.py',...args],{input,encoding:'utf8'}).trim()
const face=JSON.parse(python())
const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const rand=i=>Math.abs(Math.sin(i*134.7+5)*49381)%1
const file='data/github.json',cached=fs.existsSync('profile/'+file)&&read(file)
const sample=cached.user!==p.user
const data=sample?{stats:[146,21,9,31,18],languages:{Python:41,TypeScript:24,'Jupyter Notebook':19,Java:10,Other:6},
 days:Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2025,11,16+i)).toISOString().slice(0,10),contributionCount:i>=258&&i<=273?2:rand(i)<.62?0:1+Math.floor(rand(i+400)*5)}))}:cached
const days=data.days.slice(-365)
let best=0,stop=0,run=0,current=0,total=0
days.forEach(({contributionCount:n},i)=>{
 total+=n;run=n?run+1:0
 if(run>best){best=run;stop=i}
 if(n||i<days.length-1)current=run
})
const date=i=>new Date(days[i].date).toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'})
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const glyphs={B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Z:[31,1,2,4,8,16,31],A:[14,17,17,31,17,17,17],D:[30,17,17,17,17,17,30],I:[31,4,4,4,4,4,31],T:[31,4,4,4,4,4,4],Y:[17,17,10,4,4,4,4]}
const css=`
@keyframes pop{0%,96%,100%{opacity:0;transform:scale(.3)}6%,90%{opacity:1;transform:scale(1)}}
@keyframes flip{0%,96%,100%{opacity:0;transform:scaleX(0)}6%,90%{opacity:1;transform:scaleX(1)}}
@keyframes drop{0%,96%,100%{opacity:0;transform:translateY(-29px)}5%,90%{opacity:1;transform:none}}
@keyframes glow{0%,96%,100%{opacity:.08}6%,90%{opacity:1;filter:none}14%{filter:brightness(1.65)}22%{filter:none}}
@media(prefers-reduced-motion:no-preference){.a{transform-box:fill-box;transform-origin:center;animation:var(--fx) 12s ease-in-out var(--d) infinite both}}`
const anim=(d,k='pop')=>'class="a" style="--fx:'+k+';--d:'+Math.round(d)+'ms"'
const group=(s,d,k)=>'<g '+anim(d,k)+'>'+s+'</g>'
const fonts=new Map(),cards={}
fs.mkdirSync('profile/cards',{recursive:true})
for(const dark of [true,false]){
const [bg,line,fg,mut,e,lo,mid,red,hi]=(dark?'140A0B 2E1A1C FBF3EC C49F99 24100F 5A0D12 9A1218 E1141A FF5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(s=>'#'+s)
const shades=[e,lo,mid,red,hi]
const text=(x,y,s,z=25,c=fg,a='start')=>`<text x="${x}" y="${y}" font-size="${z}" fill="${c}" text-anchor="${a}">${escape(s)}</text>`
const box=(x,y,w,h,c,r=3,attr='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attr}/>`
const sq=(x,y,w,c,d,k)=>box(x,y,w,w,c,Math.min(4,w*.18),d==null?'':anim(d,k))
function card(id,w,h,s,alt,url){
 if(!fonts.has(id))fonts.set(id,python(['font'],[...s.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m=>m[1]).join('').replaceAll('&amp;','&').replaceAll('&gt;','>').replaceAll('&lt;','<')))
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="JB,monospace"><title>${escape(alt)}</title><style>@font-face{font-family:JB;src:url(data:font/ttf;base64,${fonts.get(id)})}${css}</style>${box(1,1,w-2,h-2,bg,24,'stroke="'+line+'" stroke-width="2"')}${s}</svg>`
 const path='profile/cards/'+id+'-'+(dark?'dark':'light')+'.svg'
 fs.writeFileSync(path,svg)
 cards[id]??={alt,url}
 cards[id][dark?'dark':'light']=path
}
const title=(s,w=1280,tag='')=>sq(36,36,17,red)+text(69,56,s,30)+text(w-34,54,tag,20,mut,'end')
const label=sample?'Sample data':''
const colors=(dark?'170B0D 280D10 521017 96141E EA3840 FF8277 FFE1C2':'43070A 771116 A51319 CF252B EB4B45 FF9885 FFE1CC').split(' ').map(s=>'#'+s)
let header=face.map((v,i)=>{
 const x=i%40
 const row=Math.floor(i/40)
 const level=[13,23,31,43,79,157].filter(t=>v>=t).length
 return sq(50+x*8,50+row*8,7,colors[level],(x+row)*14)
}).join('')
const size=Math.min(22,810/(p.name.length*6))
header+=text(429,78,'@'+p.user,25,hi)+text(1228,78,'01 / PROFILE',20,mut,'end')
header+=range(7,y=>range(p.name.length*6-1,x=>{
 const on=(glyphs[p.name[Math.floor(x/6)]]?.[y]||0)&(16>>(x%6))
 const X=430+x*size,Y=120+y*size
 return sq(X,Y,size-3,rand(x+92*y)>.78?lo:e)+(on?sq(X,Y,size-3,y<3?hi:red,x*46+y*11,'glow'):'')
}))
card('header',1280,420,header+text(430,328,p.role,31)+text(430,373,p.place,25,mut),p.fullName+' | '+p.role+' | '+p.place)
card('about',1280,337,title('git log --graph',1280,'HEAD -> main')+p.log.map(([line,when],i)=>{
 const y=117+59*i
 return group((i?box(47,y-62,4,56,mid):'')+sq(39,y-18,20,i?red:hi)+text(82,y,createHash('sha1').update(line).digest('hex').slice(0,7),23,hi)+text(219,y,line,24)+text(1243,y,when,21,mut,'end'),i*430)
}).join(''),p.log.map(l=>l[0]).join(' · '))
function icon(name,x,y,z,c){
 const path=icons[name.toLowerCase()]
 const shape=path?'<path fill="'+c+'" d="'+path+'"/>':name==='Java'?'<path fill="none" stroke="'+c+'" stroke-width="1.7" d="M4 10h14v4q0 6-7 6t-7-6ZM18 11q8 0 0 6M3 23h17M9 8q-4-3 2-7M13 8q-2-2 2-5"/>':name==='Email'?'<path fill="none" stroke="'+c+'" stroke-width="2" d="M2 5h20v14H2ZM2 5l10 8L22 5"/>':name==='LinkedIn'?box(1,1,22,22,c)+text(12,18,'in',15,bg,'middle'):'<path fill="none" stroke="'+c+'" stroke-width="2" d="M5 4v16M12 6h7v14M15 2l-4 4 4 4"/><circle cx="5" cy="4" r="3" fill="'+c+'"/><circle cx="5" cy="20" r="3" fill="'+c+'"/><circle cx="19" cy="20" r="3" fill="'+c+'"/>'
 return `<g transform="translate(${x} ${y}) scale(${z/24})">${shape}</g>`
}
card('stack',1280,399,title('Tech stack',1280,'02 / TOOLKIT')+p.tools.map((n,i)=>{
 const x=35+i%8*153,y=87+Math.floor(i/8)*147
 return group(box(x,y,138,134,e,14)+icon(n,x+43,y+20,52,hi)+text(x+69,y+109,n,20,fg,'middle'),i*118,'flip')
}).join(''),p.tools.join(', '))

const names=['Commits','PRs','Issues','Stars','Repos']
card('stats',630,414,title('GitHub stats',630,label)+data.stats.map((n,i)=>{
 const count=Math.ceil(10*Math.log1p(n)/Math.log1p(Math.max(1,...data.stats))),x=79+i*118
 return range(count,j=>range(4,k=>sq(x-41+k*21,316-j*21,18,j===count-1?hi:j<3?mid:red,110*i+115*j+k*22,'drop')))+group(text(x,314-count*21,n,28,fg,'middle'),count*110+100*i)+text(x,366,names[i],21,mut,'middle')
}).join('')+text(315,396,'Yearly activity  /  stars & repos to date',17,mut,'middle'),label+' '+names.map((n,i)=>n+' '+data.stats[i]).join(', '))
const sorted=Object.entries(data.languages).filter(([k])=>k!=='Other').sort((a,b)=>b[1]-a[1])
const langs=sorted.slice(0,4),rest=sorted.slice(4).reduce((s,l)=>s+l[1],data.languages.Other||0)
if(rest)langs.push(['Other',rest])
const palette=[hi,red,dark?'#FBAC82':'#EE8546',dark?'#AE657C':'#92466E',mut]
let sum=langs.reduce((s,l)=>s+l[1],0),acc=0,prev=0
card('languages',630,414,title('Languages',630,label||'By bytes')+(sum?langs.map(([name,v],i)=>{
 acc+=v
 const end=Math.round(100*acc/sum),n=end-prev,start=prev;prev=end
 return range(n,j=>{const k=start+j;return sq(35+k%10*26,107+Math.floor(k/10)*26,22,palette[i],k*19)})+sq(318,124+i*49,15,palette[i])+text(345,139+i*49,name,Math.min(21,182/(name.length*.61)))+text(600,139+i*49,n+'%',20,mut,'end')
}).join(''):text(35,220,'No language data yet')),label+' Languages by code size: '+langs.map(l=>l[0]).join(', '))
const offset=new Date(days[0].date).getUTCDay()
let lastMonth=''
let calendar=days.map(({date:d,contributionCount:n},i)=>{
 const col=Math.floor((i+offset)/7),x=37+col*16,y=143+((i+offset)%7)*16
 const month=date(i).split(' ')[0]
 let s=''
 if(month!==lastMonth&&col<51&&(!i||col>2)){s=text(x,122,month,18,mut);lastMonth=month}
 return s+sq(x,y,13,shades[Math.min(4,n)],col*22)+(i<=stop&&i>stop-best?sq(x,y,13,hi,1250+(i-stop+best)*Math.min(95,1300/best),'glow'):'')
}).join('')
card('streak',1280,322,title('Contribution streak',1280,label||data.followers+' followers')+calendar+text(37,290,days[0].date+'  /  '+days.at(-1).date,20,mut)+text(874,290,best?'Best run   '+date(stop-best+1)+' to '+date(stop):'',20,hi,'end')+['Contributions','Current streak','Longest streak'].map((s,i)=>text(919,131+i*60,s,21,mut)+text(1241,131+i*60,[total,current+'d',best+'d'][i],28,i===2?hi:fg,'end')).join(''),label+' '+total+' contributions, current streak '+current+' days, longest '+best+' days')
card('projects',1280,89,title('Selected projects',1280,'03 / REPOSITORIES'),'Selected projects')
p.projects.forEach(([repo,desc,lang,...tags],i)=>{
 let lines=['']
 for(const word of desc.split(' ')){
  if((lines.at(-1)+' '+word).length>41)lines.push('')
  lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
 }
 let x=35
 const chips=tags.map(t=>{const w=t.length*12+32;x+=w+12;return box(x-w-12,220,w,38,e,8)+text(x-w+4,246,t,19,hi)}).join('')
 card('project'+i,630,290,group(text(35,57,repo,Math.min(29,865/repo.length),hi)+text(596,57,'↗',29,mut,'end'),0)+group(lines.map((l,k)=>text(35,110+k*32,l,22)).join(''),270)+group(chips+'<circle cx="'+(573-lang.length*12)+'" cy="239" r="7" fill="'+(lang==='TypeScript'?'#3178C6':'#E37933')+'"/>'+text(595,246,lang,19,mut,'end'),540),repo+': '+desc,'https://github.com/'+p.user+'/'+repo)
})
p.links.forEach(([n,url],i)=>card('link'+i,300,94,group(icon(n,31,27,39,hi)+text(91,56,n,25)+text(268,55,'↗',24,mut,'end'),160*i,'flip'),n,url))
card('footer',1280,112,text(35,65,'$ git push origin main',24)+range(29,i=>sq(392+i*18,48,14,i>24?hi:red,55*i))+group(text(1244,65,'Everything up-to-date',23,mut,'end'),1720),'git push origin main · Everything up-to-date')
}
const rows=[['header'],['about'],['stack'],['stats','languages'],['streak'],['projects'],['project0','project1'],['project2','project3'],p.links.map((_,i)=>'link'+i),['footer']]
function layout(theme){
 return rows.map(row=>'<p align="center">'+row.map(key=>{
 const c=cards[key],width=({1:100,2:49,4:23})[row.length]
 const src=t=>theme?'data:image/svg+xml;base64,'+fs.readFileSync(c[t]).toString('base64'):c[t]
 let img=`<img width="${width}%" alt="${escape(c.alt)}" src="${src(theme||'light')}">`
 if(!theme)img='<picture><source media="(prefers-color-scheme: dark)" srcset="'+src('dark')+'">'+img+'</picture>'
 return c.url?'<a href="'+escape(c.url)+'">'+img+'</a>':img
 }).join(' ')+'</p>').join('\n\n')
}
fs.writeFileSync('README.md',layout()+'\n')
fs.writeFileSync('preview.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Aditya Pathak · GitHub</title><style>body{margin:0;background:#0d1117;color:white;font:14px system-ui}main,nav{max-width:896px;margin:auto;padding:12px}nav{display:flex;align-items:center;gap:8px}strong{margin-right:auto}button{cursor:pointer;padding:8px 14px;background:transparent;color:inherit;border:1px solid #8886;border-radius:20px}button[aria-pressed=true]{background:#ce1822;color:white}p{margin:0 0 10px}img{vertical-align:middle}a{color:inherit;text-decoration:none}.light{background:white;color:#1f2328}body:not(.light) #light,.light #dark{display:none}</style><nav><strong>Aditya50032 / README.md</strong><button aria-pressed="true">Dark</button><button aria-pressed="false">Light</button></nav><main id="dark">${layout('dark')}</main><main id="light">${layout('light')}</main><script>const b=document.querySelectorAll('button');b.forEach((el,i)=>el.onclick=()=>{document.body.classList.toggle('light',i===1);b.forEach(x=>x.setAttribute('aria-pressed',x===el))})</script></html>`)
