import fs from 'node:fs'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import c from './config.json' with {type:'json'}
const file='profile/data/github.json', sample=!fs.existsSync(file)
const {stats,languages,days}=sample?{stats:[247,38,17,21,14,12],languages:{Java:42,Python:24,JavaScript:21,HTML:13},days:Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10),contributionCount:(i*37%23)%7<3?0:i%9+1}))}:JSON.parse(fs.readFileSync(file))
const pixels=await sharp('profile/avatar.jpg').resize(40,40).raw().toBuffer()
const font=(await subset(fs.readFileSync('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff'),Array.from({length:95},(_,i)=>String.fromCharCode(32+i)).join(''),{targetFormat:'woff2'})).toString('base64')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const loop=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const glyph={P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],U:[17,17,17,17,17,17,14],T:[31,4,4,4,4,4,4],H:[17,17,17,31,17,17,17],V:[17,17,17,17,17,10,4],I:[31,4,4,4,4,4,31],K:[17,18,20,24,20,18,17]}
let md='', preview=''
for(const mode of ['dark','light']){
const dark=mode==='dark', bg=dark?'#101218':'#fffafa',ink=dark?'#fff4ef':'#211821',muted=dark?'#b2b7c7':'#565966',line=dark?'#292e39':'#ede5e5',red=dark?'#ff596a':'#c52042',blue=dark?'#70d6fa':'#006887'
const text=(x,y,s,size=15,color=ink)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${esc(s)}</text>`
const box=(x,y,w,h,color,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
const anim=(i,s,type='rise')=>`<g style="animation:${type} 8s ${i*.045}s infinite both">${s}</g>`
let html=''
function card(id,title,h,body,width=840,url='',alt=title){
const path='profile/cards/'+id+'-'+mode+'.svg'
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${h}" viewBox="0 0 ${width} ${h}"><title>${esc(alt)}</title>
<style>@font-face{font-family:plex;src:url(data:font/woff2;base64,${font})}text{font-family:plex,monospace}g{transform-box:fill-box;transform-origin:center}
@keyframes rise{0%,100%{opacity:0;transform:translateY(7px)}9%,84%{opacity:1;transform:none}}
@keyframes flip{0%,100%{transform:scaleX(0)}9%,84%{transform:none}}
@keyframes drop{0%,100%{opacity:0;transform:translateY(-14px)}9%,84%{opacity:1;transform:none}}
@media(prefers-reduced-motion:reduce){g{animation:none!important}}</style>
<rect x=".5" y=".5" width="${width-1}" height="${h-1}" rx="15" fill="${bg}" stroke="${line}"/>${title?box(26,24,10,10,red)+text(48,35,title,16,ink):''}${body}</svg>`
fs.writeFileSync(path,svg)
const pct=width===840?'100%':width===414?'48%':'32%'
const img=`<img width="${pct}" src="${path}" alt="${esc(alt)}">`
const link=s=>url?`<a href="${esc(url)}">${s}</a>`:s
html+=link(img)
if(dark)md+=link(`<picture><source media="(prefers-color-scheme: dark)" srcset="${path}">${img.replace('-dark.svg','-light.svg')}</picture>`)+(width===840?'\n\n':' ')
}
const name=c.name.split(' ')[0].toUpperCase()
card('intro','',242,loop(40,y=>anim(y*.4,loop(40,x=>box(22+x*5,21+y*5,4.7,4.7,'#'+pixels.toString('hex',(40*y+x)*3,(40*y+x)*3+3),.65))))+
text(254,48,'@'+c.username+'   /   '+c.name,16,blue)+loop(7,y=>loop(name.length*6-1,x=>{
const on=glyph[name[Math.floor(x/6)]]?.[y]&(16>>(x%6)),left=254+x*13,top=72+y*13
return box(left,top,11,11,line)+(on?anim(x*.55,box(left,top,11,11,red)):'')
}))+text(254,201,c.role+'   /   '+c.location,19),840,'',c.name+' - '+c.role+' in '+c.location)
const lines=['']
for(const word of c.about.split(' ')){
 if(lines.at(-1).length+word.length+1>74) lines.push('')
 lines[lines.length-1]=(lines.at(-1)+' '+word).trim()
}
card('about','01   ABOUT ME',72+lines.length*28,anim(0,lines.map((s,i)=>text(26,73+i*28,s,17)).join('')),840,'',c.about)
card('stack','02   TOOLKIT',198,c.stack.map((s,i)=>{
const x=24+i%6*133,y=55+Math.floor(i/6)*65,icon=icons['si'+(s==='Java'?'Openjdk':s[0]+s.slice(1).toLowerCase().replaceAll(' ',''))]
return anim(i*2,box(x,y,126,56,line,8)+(icon?`<path transform="translate(${x+9} ${y+18}) scale(.83)" fill="${i%2?blue:red}" d="${icon.path}"/>`:box(x+11,y+21,14,14,red))+text(x+35,y+33,s,13),'flip')
}).join(''),840,'',c.stack.join(', '))
card('projects','03   SELECTED PROJECTS',58,'')
c.projects.forEach(([title,desc,tags,repo],i)=>{
let rows=['']
for(const word of desc.split(' ')){if(rows.at(-1).length+word.length>40)rows.push('');rows[rows.length-1]+=word+' '}
card('project'+i,'',205,anim(i*2,text(21,36,title,20)+rows.map((s,j)=>text(21,69+j*22,s,15,muted)).join('')+text(21,181,tags,14,blue)+(repo?text(365,181,'->',16,red):'')),414,repo?'https://github.com/'+c.username+'/'+repo:'',title+' - '+desc)
if(dark&&i%2)md+='\n\n'
})
const label=sample?text(698,34,'Sample data',14,blue):''
card('stats','04   GITHUB ACTIVITY',235,label+stats.map((v,i)=>{
const x=32+i*133
return loop(v?Math.ceil(9*Math.log1p(v)/Math.log1p(Math.max(...stats))):0,j=>anim(j*2+i,box(x,144-j*11,104,8,i%2?blue:red),'drop'))+text(x,181,v,23)+text(x,207,['Commits','PRs','Issues','Stars','Repos','Followers'][i],15,muted)
}).join(''))

const sorted=Object.entries(languages).sort((a,b)=>b[1]-a[1]),total=sorted.reduce((n,e)=>n+e[1],0)
const groups=sorted.slice(0,4)
if(sorted.length>4)groups.push(['Other',sorted.slice(4).reduce((n,e)=>n+e[1],0)])
let sum=0,index=0
const palette=[red,blue,'#b183e3','#da9839','#499d81']
card('languages','05   CODE BY LANGUAGE',212,label+groups.map(([s,n],i)=>{
sum+=n
const count=Math.round(sum*100/total)-index
return loop(count,()=>{const k=index++;return anim(k/4,box(26+k%20*25,63+Math.floor(k/20)*25,21,21,palette[i],4))})+box(565,62+i*26,12,12,palette[i])+text(590,74+i*26,s,15)+text(757,74+i*26,count+'%',15,muted)
}).join(''))
let best=0,end=0,run=0,contributions=0
days.forEach(({contributionCount:n},i)=>{contributions+=n;run=n?run+1:0;if(run>best){best=run;end=i}})
const start=end-best+1,offset=new Date(days[0].date).getUTCDay()
card('calendar','06   CONTRIBUTIONS   /   LAST YEAR',246,label+days.map(({contributionCount:n},i)=>{
const k=i+offset,x=26+Math.floor(k/7)*14.7,y=58+k%7*15
return box(x,y,12,12,n?blue:line)+(i>=start&&i<=end?anim(24*(i-start)/best,box(x,y,12,12,red)):'')
}).join('')+text(26,193,contributions+' contributions     Current streak  '+run+'d     Longest  '+best+'d',17)+text(26,222,best?'Longest run   /   '+days[start].date+' to '+days[end].date:'No contribution streak yet',14,red))
for(const [s,url] of Object.entries(c.links))card(s,'',64,anim(2,box(24,26,12,12,blue)+text(54,39,s,18)+text(220,39,'->',18,red)),270,url,s)
if(dark)md+='\n\n'
card('footer','',76,text(25,44,'$ git push origin main',15)+loop(24,i=>anim(i,box(255+14*i,32,11,11,red)))+anim(25,text(625,44,'Everything up-to-date',14,blue)),840,'','git push origin main')
preview+='<section id="'+mode+'">'+html+'</section>'
}
fs.writeFileSync('README.md',md)
fs.writeFileSync('preview.html','<!doctype html><meta charset=utf-8><meta name="viewport" content="width=device-width"><title>'+esc(c.name)+' | Portfolio</title><style>body{margin:0;background:#090b10}section{max-width:840px;margin:auto;padding:20px;font:14px monospace;text-align:center}img{vertical-align:top;margin:0 .35% 12px;max-width:99%}#light{background:white;display:none}body:has(#light:target){background:white}#light:target{display:block}body:has(#light:target) #dark{display:none}nav{text-align:center;padding:16px;background:#161923}nav a{font:16px monospace;color:#92dcff;margin:20px}</style><nav><a href="#dark">Dark</a><a href="#light">Light</a></nav>'+preview)

