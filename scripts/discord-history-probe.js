'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const source='825305660144615444';
const read=(c,id)=>rest.get(Routes.channelMessage(c,id));
async function feed(gid,type,lang='pt-pt'){
const url='https://bbs-api-os.hoyolab.com/community/post/wapi/getNewsList?gids='+gid+'&type='+type+'&page_size=20';
const res=await fetch(url,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
if(!res.ok)throw Error('HTTP '+res.status);
const json=await res.json();
if(!json.data?.list)throw Error('feed '+json.retcode);
return json.data.list;
}
function classify(title,body=''){
 const t=title+' '+body;
 if(/cut[ -]?scene|cinemática|cena de animação|cena animada|spoiler|animação da missão/i.test(title))return;
 if(/(?:aviso|notificaç[aã]o).*manutenç[aã]o|manutenç[aã]o.*atualizaç[aã]o/i.test(title))return 'maintenance';
 if(/constelação/i.test(body)&&/gnosis|visão|eixo estelar|brilho estelar|lunar/i.test(body))return 'drip';
 if(/descrição.*missão|missão (?:do mundo|lendária|de personagem|do arconte)/i.test(title))return 'quest';
 if(/prévia.*(?:armas?|artefatos?)|nov[ao]s? (?:armas?|artefatos?)/i.test(title))return 'gear';
 if(/trailer|teaser|vídeo|videoclipe|demonstração|coletânea|youtube\.com|youtu\.be/i.test(t))return 'video';
}
const {JSDOM}=require('jsdom');
const channel='1129174644029661184';
async function detail(id,lang="pt-pt"){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
 const j=await res.json();if(!j.data?.post?.post)throw Error('detail '+j.retcode);
 return j.data.post;
}
function plain(html){
 const doc=new JSDOM(html).window.document;
 for(const br of doc.querySelectorAll('br'))br.replaceWith('\n');
 for(const p of doc.querySelectorAll('p,li,div,h1,h2,h3'))p.append('\n');
 return doc.body.textContent.replace(/\u00a0/g,' ').split('\n').map(x=>x.trim()).filter(Boolean).join('\n');
}
async function emojis(){
const me=await rest.get(Routes.user('@me'));
const {items}=await rest.get('/applications/'+me.id+'/emojis');
return items.filter(x=>/gi_elemento/i.test(x.name));
}
async function hunterIcon(){
 const guild=await rest.get(Routes.guild('825292359960887317'));
 if(!guild.icon)throw Error('Taverna sem ícone');
 return 'https://cdn.discordapp.com/icons/'+guild.id+'/'+guild.icon+'.png?size=128';
}
function render(kind,title,body,image,es,icon){
 const lines=body.split('\n');
 const fields=[];
 let description=body;
 if(kind==='drip'){
 const parts=lines.filter(x=>x.startsWith('◆')).map(x=>x.slice(1).trim());
 if(parts[0]?.startsWith('Nome: ')&&parts[2]&&!parts[2].includes(':'))title=parts[0].slice(6)+' - '+parts[2];
 const find=re=>lines.map(x=>x.match(re)).find(Boolean);
 const element=find(/(Gnosis|Visão|Eixo Estelar|Brilho Estelar|[\p{L} ]*Lunar)\s*[:：]\s*(Cryo|Pyro|Geo|Hydro|Anemo|Electro|Dendro)/iu);
 const constellation=find(/Constelação\s*[:：]\s*(.+)/i);
 const subtitle=find(/Título\s*[:：]\s*(.+)/i);
 if(!element||!constellation||!subtitle)return;
 const emoji=es.find(x=>x.name.toLowerCase().endsWith('_'+element[2].toLowerCase()));
 if(!emoji)return;
 fields.push({name:'['+element[1].trim()+']',value:'<:'+emoji.name+':'+emoji.id+'>'+element[2],inline:true},{name:'[Título]',value:subtitle[1],inline:true},{name:'[Constelação]',value:constellation[1],inline:true});
 description=body.split(/(?:◆|◇|✦|⚜|\n.*(?:Gnosis|Visão|Constelação|Título)\s*[:：])/i)[0].trim();
 }
 if(kind==='quest'){
 const parts=body.split('\n').filter(line=>!line.startsWith('※')).join('\n').split(/(?:^|\n)[〓◆◇✦【 ]*(Elegibilidade|Pré-requisitos|Início|Horário de Início|Disponibilidade(?: da Missão)?|Requisitos para (?:o )?Desbloqueio(?: da Missão)?|Condições de Desbloqueio|Condições de Participação)[〓】 :：]*\n?/i);
 description=parts[0].trim();
 for(let i=1;i<parts.length;i+=2)fields.push({name:/início|disponibilidade/i.test(parts[i])?'[Início]':'[Elegibilidade]',value:parts[i+1].trim(),inline:false});
 for(const f of fields)if(f.name==='[Elegibilidade]')f.value=f.value.split('\n').map(x=>'✦ '+x.replace(/^[✦◆●•]\s*/,'')).join('\n');
 fields.sort((a,b)=>a.name.localeCompare(b.name));
 if(!fields.length)return;
 }
 if(!description||(!image&&!['maintenance','gear'].includes(kind))||description.length>4096||fields.some(f=>!f.value||f.value.length>1024)||description.length+JSON.stringify(fields).length>5500)return;
 return {title,description,fields,color:kind==='drip'?39129:10509236,image:image?{url:image}:undefined,footer:{text:'Taverna Hunter',icon_url:icon}};
}
function youtube(d){
const raw=JSON.stringify(d.post);
const m=raw.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|watch\?v=|shorts\/))([\w-]{11})/i);
return m?'https://www.youtube.com/watch?v='+m[1]:null;
}
async function video(p,d){
const urls=[];
for(const lang of ['en-us','ja-jp']){
const l=await feed(2,3,lang);
const same=l.filter(x=>x.post.post_id===p.post_id);
const matches=same.length?same:l.filter(x=>Math.abs(x.post.created_at-p.created_at)<90&&!/cutscene|ムービー「.*ネタバレ/i.test(x.post.subject));
if(matches.length!==1||/cut[ -]?scene|spoiler/i.test(matches[0].post.subject)){console.log('DRY ambiguous',lang,matches.length);return;}
const v=matches[0];
const obj=await detail(v.post.post_id,lang);
const url=youtube(obj);
console.log('DRY video',lang,v.post.subject,!!url);
if(!url||urls.includes(url))return;
urls.push(url);
}
const label=/teaser/i.test(p.subject)?'Teaser':/trailer/i.test(p.subject)?'Trailer':/\bEP\b/i.test(p.subject)?'EP':'Videoclipe';
return p.subject+'\n🇬🇧 ['+label+' em Inglês]('+urls[0]+')\n🇯🇵 ['+label+' em Japonês]('+urls[1]+')';
}

// Use the channel history as a restart-safe receipt for each half of the announcement.
const activation=Date.parse('2027-01-02T07:09:00Z')/1000;
const recent=()=>rest.get(Routes.channelMessages(source),{query:new URLSearchParams({limit:'100'})});
const log=(...args)=>console.log('[teyvat]',...args);
async function publish(m){
 if(m.flags&1)return;
 try{await rest.post(Routes.channelMessageCrosspost(source,m.id))}
 catch(e){if(e.code!==40033)throw e}
}
async function deliver(id,kind,payload,banner,me,notification,files=[]){
 const history=await recent();
 const name='teyvat-'+id.split('-')[0]+'.png';
 const own=m=>m.author.id===me;
 const first=history.find(m=>own(m)&&m.attachments.some(a=>a.filename===name));
 const matched=history.find(m=>kind==='video'?payload.match(/watch\?v=([\w-]+)/g).some(v=>m.content.includes(v.slice(8))):m.embeds.some(e=>e.title===payload.title));
 if(matched&&!first){log('already present',id);return}
 const send=(suffix,body,files)=>rest.post(Routes.channelMessages(source),{body:{allowed_mentions:{parse:[]},...body,nonce:'ty'+id+suffix,enforce_nonce:true},files});
 let b=first;
 if(!b){
 const r=await fetch(banner.url,{signal:AbortSignal.timeout(15000)});
 if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error('banner unavailable');
 b=await send('b',{},[{name,data:Buffer.from(await r.arrayBuffer())}]);
 }
 await publish(b);
 if(matched&&!own(matched))return;
 const m=matched||await send('n',kind==='video'?{content:payload}:{embeds:[payload],...notification},files);
 if(kind==='video'){
 let valid=false;
 for(const delay of [1500,4000,9000]){
 await new Promise(resolve=>setTimeout(resolve,delay));
 if((await read(source,m.id)).embeds.filter(e=>e.video?.url).length>=2){valid=true;break}
 }
 if(!valid)throw Error('players pending');
 }
 await publish(m);
 log('published',id,kind,b.id,m.id);
}
async function prepare(id,p,es){
 const d=await detail(id);
 let body=plain(d.post.content);
 if(d.post.structured_content){
 const ops=JSON.parse(d.post.structured_content);
 const rich=ops.map(x=>typeof x.insert==='string'?x.insert:'\n').join('').trim();
 if(/◆ Nome:/.test(rich)&&/◆ Constelação:/.test(rich))body=rich;
 }
 if(/cut[ -]?scene|cinemática|spoiler|cena (de animação|animada)/i.test(p.subject+' '+body))return;
 const kind=classify(p.subject,body)||(youtube(d)?'video':null);
 if(!kind)return;
 if(kind==='drip'&&!/◆\s*Nome\s*:/i.test(body))return;
 const image=(kind==='drip'&&d.image_list?.find(i=>i.width===i.height)?.url)||d.image_list?.[0]?.url||d.post.images?.[0];
 if(kind==='gear')return gear(d,p.subject,body,await hunterIcon());
 const payload=kind==='maintenance'?maintenance(p.subject,body,d.image_list||[],await hunterIcon()):kind==='video'?await video(p,d):render(kind,p.subject,body,image,es,await hunterIcon());
 if(!payload)throw Error('missing fields or video');
 if(kind!=='video'&&(payload.title.length>256||payload.fields.length>25))throw Error('embed limits');
 const bannerId=kind==='maintenance'?'1235115474325340160':['gear','drip'].includes(kind)?'1235115364359209011':'1235115349712699393';
 const banner=(await read(channel,bannerId)).attachments[0];
 if(!banner)throw Error('no banner');
 return {kind,payload,banner,notification:notice(kind,body)};
}

const done=new Set();
async function scan(){
 const items=new Map();
 for(const gid of [2,6,8])for(const type of [1,3]){
 try{
 const rows=await feed(gid,type);
 log('feed',gid,type,rows.length);
 if(gid===2)for(const {post:p} of rows)items.set(p.post_id,p);
 }catch(e){log('feed error',gid,type,e.message);if(gid===2)throw e}
 }
 const me=await rest.get(Routes.user('@me')),es=await emojis();
 let failed=false;
 for(const [id,p] of [...items].sort((a,b)=>a[1].created_at-b[1].created_at)){
 if(!(p.created_at>=Math.max(activation,Date.now()/1000-86400))||done.has(id))continue;
 try{
 const pair=await prepare(id,p,es);
 if(pair)for(const [i,x] of [pair].flat().entries())await deliver(i?id+'-'+i:id,x.kind,x.payload,x.banner,me.id,x.notification,x.files);
 done.add(id);
 }catch(e){failed=true;log('pending',id,e.message)}
 }
 if(failed)throw Error('retry pending');
 log('scan complete');
}
async function preflight(){
 const ch=await rest.get(Routes.channel(source));
 if(ch.type!==5||ch.guild_id!=='825292359960887317'||typeof Routes.channelMessageCrosspost!=='function')throw Error('announcement channel');
 await recent();
 const es=await emojis();
 if(es.length<7)throw Error('emojis');
 for(const id of ['1235115349712699393','1235115364359209011','1235115474325340160'])if(!(await read(channel,id)).attachments.length)throw Error('banner');
 log('ready',source,'01 02 04 07 America/Sao_Paulo');
}
let busy=false,slot='',ready=false,next=0;
async function tick(){
 if(busy||Date.now()<next)return;
 busy=true;
 try{
 if(!ready){await preflight();ready=true}
 const local=new Date(Date.now()-10800000);
 const key=local.toISOString().slice(0,13);
 if([1,2,4,7].includes(local.getUTCHours())&&key!==slot){await scan();slot=key}
 }catch(e){log('retry',e.message);next=Date.now()+300000}
 finally{busy=false}
}
module.exports=function start(){
 if(process.env.RAILWAY_SERVICE_ID!=='47b64ce0-4ce8-4d0b-93c2-5b626133405f')return;
 tick();setInterval(tick,60000);
};
function maintenancePreview({version,stamp,pc,mobile,matchingImage,icon}){
 const fields=[];
 if(Number.isSafeInteger(stamp)&&stamp>0)fields.push({name:'Início da manutenção',value:'<t:'+stamp+':F> • <t:'+stamp+':R>',inline:false});
 const sizes=[['PC',pc],['Dispositivos móveis',mobile]].filter(([,v])=>/^\d+(?:[.,]\d+)?$/.test(String(v))&&Number(String(v).replace(',','.'))>0).map(([k,v])=>'**'+k+'** — '+String(v).replace('.',',')+' GB');
 if(sizes.length)fields.push({name:'[Descrição do pré-download]',value:'Espaço estimado para o pré-download\n'+sizes.join('\n'),inline:false});
 return {title:'Aviso de Manutenção da Versão '+version,description:'Caro(a) Viajante,\nA equipe de desenvolvimento realizará uma manutenção para atualizar o jogo para a versão '+version+'.'+(sizes.length?'\n\nVocê pode baixar parte dos recursos com antecedência para entrar no jogo mais rapidamente após a manutenção.':''),fields,color:15695665,image:{url:matchingImage||'https://upload-os-bbs.hoyolab.com/upload/2026/06/26/0/99f9c7235fc4754ba50560467adbb166_3114265298582189115.jpeg'},footer:{text:'Taverna Hunter',icon_url:icon}};
}

const traveler='839061096001568808';
function notice(kind,body){
 if(kind!=='drip')return {allowed_mentions:{parse:[]}};
 const name=body.match(/◆\s*Nome\s*[:：]\s*([^\n◆]+)/i)?.[1].trim();
 if(!name||name.length>90||/[<>@]/.test(name))throw Error('nome de drip');
 return {content:'<@&'+traveler+'>, '+name+' vai chegar na próxima versão de Genshin Impact!',allowed_mentions:{parse:[],roles:[traveler]}};
}
function maintenance(title,body,images,icon){
 const version=title.match(/versão\s*(\d+\.\d+)/i)?.[1];
 const date=body.match(/(\d{4})[/-](\d\d?)[/-](\d\d?)\s+(\d\d?):(\d\d)\s*\(UTC\s*([+-]\d+)\)/i);
 if(!version||!date)throw Error('horário ou versão ausente');
 const [,y,m,d,h,min,offset]=date;
 const stamp=Date.UTC(+y,m-1,+d,h-offset,+min)/1000;
 const pc=body.match(/\bPC\s*[:：]\s*(\d+(?:[.,]\d+)?)\s*GB/i)?.[1];
 const mobile=body.match(/(?:Móvel|Dispositivos móveis|Mobile)\s*[:：]\s*(\d+(?:[.,]\d+)?)\s*GB/i)?.[1];
 const matchingImage=images.find(i=>Math.abs(i.width/i.height-1080/390)<0.15)?.url;
 const e=maintenancePreview({version,stamp,pc,mobile,matchingImage,icon});
 e.title=title;
 const hours=body.match(/durar\s+(\d+)\s*horas/i)?.[1];
 if(hours)e.fields[0].value+='\nDuração prevista de **'+hours+' horas**.';
 return e;
}
async function recognize(images,fn,full=true){
 const {createWorker,OEM}=require('tesseract.js');
 const {langPath}=require('@tesseract.js-data/por');
 const {createCanvas,loadImage}=require('canvas');
 const worker=await createWorker('por',OEM.LSTM_ONLY,{langPath,cacheMethod:'none'});
 try{
 for(const item of images){
 const u=new URL(item.url);if(u.protocol!=='https:'||!u.hostname.endsWith('.hoyolab.com'))throw Error('image host');
 const r=await fetch(u,{signal:AbortSignal.timeout(15000),redirect:'error'});if(!r.ok)throw Error('image');
 const img=await loadImage(Buffer.from(await r.arrayBuffer()));
 if(img.width*img.height>6000000)throw Error('dimensions');
 const cv=createCanvas(img.width*2,img.height*2),ctx=cv.getContext('2d');ctx.drawImage(img,0,0,cv.width,cv.height);
 const {data}=full?await worker.recognize(cv.toBuffer(),{},{text:true}):{data:{}};
 await fn(data,img,worker,cv);
 }
 }finally{await worker.terminate()}
}

async function artifact(worker,cv){
 const original=cv.toBuffer();
 const ctx=cv.getContext('2d'),w=cv.width,im=ctx.getImageData(0,0,w,cv.height);
 for(let i=0;i<im.data.length;i+=4){
 const v=im.data[i+1]<(i/4/w<.42?145:198)&&!(i/4%w<w*.415&&((i/4/w>w*.44&&i/4/w<w*.515)||(i/4/w>w*.53&&i/4/w<w*.599)))?0:255;
 im.data[i]=im.data[i+1]=im.data[i+2]=v;
 }
 ctx.putImageData(im,0,0);
 let png=cv.toBuffer();
 async function region(x,y,width,height,mode){
 await worker.setParameters({tessedit_pageseg_mode:mode});
 const r=await worker.recognize(png,{rectangle:{left:Math.round(x*w),top:Math.round(y*w),width:Math.round(width*w),height:Math.round(height*w)}});
 return r.data.text.trim().replace(/\s+/g,' ');
 }
 const name=await region(.07,.25,.86,.115,'7');
 let two=await region(.416,.438,.57,.092,'7');
 if(!/\d/.test(two)){
 const second=await worker.recognize(original,{rectangle:{left:Math.round(.09*w),top:Math.round(.515*w),width:Math.round(.80*w),height:Math.round(.043*w)}});
 const continuation=second.data.text.trim();
 if(/^em\s+\d+(?:[.,]\d+)?%\.?$/i.test(continuation))two+=' '+continuation;
 else{
 const raw=await require('canvas').loadImage(original);ctx.drawImage(raw,0,0);
 const backup=ctx.getImageData(0,0,w,cv.height);
 for(let i=0;i<backup.data.length;i+=4){
 const v=backup.data[i+1]<198&&!(i/4%w<w*.415&&i/4/w>w*.44&&i/4/w<w*.491)?0:255;
 backup.data[i]=backup.data[i+1]=backup.data[i+2]=v;
 }
 ctx.putImageData(backup,0,0);
 const old=png;png=cv.toBuffer();
 const full=await region(.08,.427,.88,.117,'6');png=old;
 const pos=full.indexOf(two);
 if(pos>=0)two=full.slice(pos);
 }
 }
 const four=await region(.08,.537,.85,Math.max(.14,cv.height/w-1.79),'6');
 return cleanArtifact(name,two,four);
}
function cleanArtifact(name,two,four){
 name=name.replace(/^(?:[a-z]{1,2}|[A-Z]) (?=[A-ZÀ-Ú])/,'').replace(/ (?:[a-z]|[A-Z]{1,2}\.?)$/,'');
 two=two.replace(/^[^\p{L}]+/u,'').replace(/ATQ\+/,'ATQ +').replace(/%,$/,'%.');
 four=four.replace(/^.{1,28}?\s(?=(?:Nos \d+s|Ao desencadear|Quando o portador lançar|O Dano causado)\b)/,'').replace(/Britho/g,'Brilho').replace(/Estreta/g,'Estrela');
 return {name,two,four:four.replace('após após','após').replace('aumenta à Taxa','aumenta a Taxa').replace('Ão possuir','Ao possuir').replace('1] acúmulo','1 acúmulo')};
}

const boldNumbers=s=>s.replace(/\d+(?:[.,]\d+)?%/g,'**$&**');
async function gear(d,title,body,icon){
 const images=d.image_list||[],cards=images.filter(i=>i.height>i.width*1.6);
 const version=title.match(/versão\s*(\d+\.\d+)/i)?.[1], weapons=/armas?/i.test(title);
 if(!version||!cards.length)throw Error('prévia incompleta');
 const banner=(await read(channel,'1235115364359209011')).attachments[0];
 const base={color:16172079,footer:{text:'Taverna Hunter',icon_url:icon}};
 const names=Array.from(body.matchAll(/["“]([^"”\n]+?)\s*\((?:Arco|Espadão|Espada|Lança|Catalisador)\)["”]/gi),m=>m[1].trim());
 const entries=[],fields=[];
 await recognize(cards,async(data,img,worker,cv)=>{
 if(!weapons){
 const {name,two,four}=await artifact(worker,cv);
 if(!/^[\p{L}][\p{L} '’,-]{3,65}$/u.test(name)||!/\d/.test(two)||/em \.|mais \./.test(four)||four.length<30||!/[.!]$/.test(four)||/[|<>]/.test(two+four))throw Error('conjunto ilegível');
 fields.push({name:'◆  __'+name+'__',value:'\x602 peças\x60  '+boldNumbers(two)+'\n\n\x604 peças\x60  '+boldNumbers(four.replace(/\. (?=Esse efeito|Quando o portador|Depois que|Ao possuir)/g,'.\n\n')),inline:false});return;
 }
 const text=data.text.replace(/\bO\.(\d+s)/g,"0.$1").replace(/\bl(\d+s)/g,"1$1"),stats=text.match(/ATQ Básico\s+(\d{3})\s+([^\n]+?)\s+(\d+(?:[.,]\d+)?%?)[ \t]*\n/i);
 const level=text.match(/Nv\.\s*(\d+).*?Refinamento\s*Nv\.\s*([1-5\]])/i);
 const name=names.find(n=>text.includes(n))||text.match(/^([\p{L}][\p{L} '’,-]+)\n\((?:Arco|Espadão|Espada|Lança|Catalisador)\)/mu)?.[1]||(names.length===cards.length?names[entries.length]:null);
 if(!stats||!level||!name||data.confidence<78)throw Error('atributos de arma incompletos');
 const skill=text.slice(stats.index+stats[0].length).split(/Materiais de Ascensão|Como Obter/)[0].split(/\n\s*\n/).flatMap(s=>s.split(/\n(?=[*•])/)).filter(s=>/^[*•]/.test(s.trim())).map(s=>'• '+boldNumbers(s.trim().slice(1).trim().replace(/\s+/g,' '))).join('\n');
 if(skill.length<25||skill.length>1024||!/[.!*]$/.test(skill))throw Error('habilidade de arma incompleta');
 const size=Math.round(img.width*.825),height=Math.round(img.width*.95),crop=require('canvas').createCanvas(size,height);
 crop.getContext('2d').drawImage(img,Math.round((size-img.width)/2),-Math.round(img.width*.18));
 const file='arma-'+entries.length+'.png';
 entries.push({kind:'gear',banner,files:[{name:file,data:crop.toBuffer()}],payload:{...base,title:'Descrição da Nova Arma da Versão '+version+' "'+name+'"',description:'(Exemplos baseados no Nv.'+level[1]+' e Rank de Refinamento Nv.'+level[2].replace(']','1')+')',fields:[{name:'[Atributo Secundário]',value:stats[2]+' - '+stats[3],inline:true},{name:'[ATQ Básico]',value:stats[1],inline:true},{name:'[Habilidade]',value:skill,inline:false}],image:{url:'attachment://'+file}}});
 },weapons);
 if(weapons){if(new Set(entries.map(x=>x.payload.title)).size!==cards.length||names.length>cards.length)throw Error('armas divergentes');return entries}
 fields.slice(0,-1).forEach(f=>f.value+='\n\n━━━━━━━━━━━━━━━━━━━━');
 if(fields.some(f=>f.value.length>1024)||!images[0]?.url)throw Error('conjuntos incompletos');
 return [{kind:'gear',banner,payload:{...base,title,fields,image:{url:images[0].url}}}];
}

(async()=>{
const es=await emojis();
for(const id of ['47725768','46159967']){
try{const d=await detail(id),pair=await prepare(id,d.post,es);for(const x of [pair].flat()) console.log('TVFINAL',id,x.payload.title,x.payload.fields.map(f=>f.name+' '+f.value.split('\n')[0]).join('|'),x.files?.[0]?.data.length||0)}
catch(e){console.log('TVFINAL error',id,e.message)}
}
})()