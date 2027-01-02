'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const test='982374337107595294', source='825305660144615444';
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
 if(/constelação/i.test(body)&&/gnosis|visão|brilho estelar|lunar/i.test(body))return 'drip';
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
function render(kind,title,body,image,es){
 const lines=body.split('\n');
 const fields=[];
 let description=body;
 if(kind==='drip'){
 const find=re=>lines.map(x=>x.match(re)).find(Boolean);
 const element=find(/(Gnosis|Visão|Brilho Estelar|[\p{L} ]*Lunar)\s*[:：]\s*(Cryo|Pyro|Geo|Hydro|Anemo|Electro|Dendro)/iu);
 const constellation=find(/Constelação\s*[:：]\s*(.+)/i);
 const subtitle=find(/Título\s*[:：]\s*(.+)/i);
 if(!element||!constellation||!subtitle)return;
 const emoji=es.find(x=>x.name.toLowerCase().endsWith('_'+element[2].toLowerCase()));
 if(!emoji)return;
 fields.push({name:'['+element[1].trim()+']',value:'<:'+emoji.name+':'+emoji.id+'>'+element[2],inline:true},{name:'[Título]',value:subtitle[1],inline:true},{name:'[Constelação]',value:constellation[1],inline:true});
 description=body.split(/(?:◆|◇|✦|⚜|\n.*(?:Gnosis|Visão|Constelação|Título)\s*[:：])/i)[0].trim();
 }
 if(kind==='quest'){
 const parts=body.split(/(?:^|\n)[〓◆◇✦【 ]*(Elegibilidade|Pré-requisitos|Início|Horário de Início|Disponibilidade|Condições de Participação)[〓】 :：]*\n?/i);
 description=parts[0].trim();
 for(let i=1;i<parts.length;i+=2)fields.push({name:/início|disponibilidade/i.test(parts[i])?'[Início]':'[Elegibilidade]',value:parts[i+1].trim(),inline:false});
 if(!fields.length)return;
 }
 if(!description||!image||description.length>4096||fields.some(f=>!f.value||f.value.length>1024)||description.length+JSON.stringify(fields).length>5500)return;
 return {title,description,fields,color:kind==='drip'?39129:10509236,image:{url:image},footer:{text:'Taverna Hunter'}};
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
if(matches.length!==1){console.log('DRY ambiguous',lang,matches.length);return;}
const v=matches[0];
const obj=await detail(v.post.post_id,lang);
const url=youtube(obj);
console.log('DRY video',lang,v.post.subject,!!url);
if(!url||urls.includes(url))return;
urls.push(url);
}
return p.subject+'\n🇬🇧 [Videoclipe em Inglês]('+urls[0]+')\n🇯🇵 [Videoclipe em Japonês]('+urls[1]+')';
}
async function scan(sample=false){
 const es=await emojis();
 if(es.length<7)throw Error('elementos ausentes');
 const items=new Map();
 for(const gid of [2,6,8]){
 for(const type of [1,3]){
 try{const l=await feed(gid,type);
 console.log('DRY feed',gid,type,l.length);
 for(const x of l)if(gid===2)items.set(x.post.post_id,x);
 }catch(e){console.log('ERROR feed',gid,type,e.message)}
 }}
 let count=0,skip=0;
 for(const [id,x] of items){
 const p=x.post;
 if(/cut[ -]?scene|cinemática|spoiler|cena animada/i.test(p.subject)){skip++;continue}
 if(!sample&&(Date.now()/1000-p.created_at>86400||seen.has(id)))continue;
 if(sample&&!/videoclipe animado|descrição.*missão|constelação/i.test(p.subject+' '+p.content))continue;
 try{
 const d=await detail(id), body=plain(d.post.content);
 const kind=classify(p.subject,body);
 if(!kind)continue;
 const image=d.image_list?.[0]?.url||d.post.images?.[0];
 const payload=kind==='video'?await video(p,d):render(kind,p.subject,body,image,es);
 if(!payload){console.log('DRY review',kind,id);continue}
 const bannerId=['gear','drip'].includes(kind)?'1235115364359209011':'1235115349712699393';
 const banner=await read(channel,bannerId);
 if(!banner.attachments[0])throw Error('banner');
 const pair=[{file:banner.attachments[0].filename},{allowed_mentions:{parse:[]},...(kind==='video'?{content:payload}:{embeds:[payload]})}];
 console.log('DRY prepared',kind,id,pair[0].file,JSON.stringify(pair).length);
 if(!sample)seen.add(id);
 count++;
 }catch(e){console.log('ERROR item',id,e.message)}
 }
 console.log('READY simulation',count,'skipped',skip);
}
const seen=new Set();
let lastSlot='';
async function tick(){
 const now=new Date(Date.now()-10800000);
 const slot=now.toISOString().slice(0,13);
 if(![1,2,4,7].includes(now.getUTCHours())||slot===lastSlot)return;
 lastSlot=slot;
 try{await scan()}catch(e){console.log('ERROR',e.message);lastSlot=''}
}
async function verify(){
 const m=await read(test,'1588812219477524544');
 const es=await emojis(),e=es.find(x=>x.name==='TH_GI_elemento_cryo');
 const expected='<:'+e.name+':'+e.id+'>Cryo';
 const value=m.embeds[0].fields[0].value;
 console.log('LIVE cryo',value===expected, value.includes(e.id),value.length,e.id);
}
if(process.argv.includes('--history-only')){
'use strict';
require('dotenv').config();
const {REST,Routes}=require('discord.js');
const {games,TEST_CHANNEL}=require('../core/gameCodes');
const {extractCodes}=require('../core/discordCodeHistory');
(async()=>{
 const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
 const me=await rest.get(Routes.user('@me'));
 for(const [game,config] of Object.entries(games)){
  for(const id of [config.channel,TEST_CHANNEL]){
   let before,count=0;const codes=new Set();
   for(;;){
    const query=new URLSearchParams({limit:'100'});
    if(before)query.set('before',before);
    const page=await rest.get(Routes.channelMessages(id),{query});
    count+=page.length;
    for(const msg of page)if(msg.author.id===me.id)for(const code of extractCodes(msg,game))codes.add(code);
    if(page.length<100)break;
    const next=page.at(-1).id;if(next===before)throw Error('pagination stalled');before=next;
   }
   console.log('HISTORY_OK',game,id===TEST_CHANNEL?'test':'official',count,codes.size);
  }
 }
 console.log('HISTORY_PROBE_COMPLETE');
})().catch(e=>{console.error('HISTORY_PROBE_FAILED',e.status||e.code||e.name);process.exitCode=1;});

}else if(process.env.RAILWAY_SERVICE_ID==='399c663a-b74e-47cb-9534-3ea769342f02'){
verify().catch(e=>console.log('ERROR verification',e.message));
scan(true).catch(e=>console.log('ERROR sample',e.message)).finally(()=>{tick();setInterval(tick,60000)});
}

async function videoPreview(){
 const ch=await rest.get(Routes.channel(test));
 if(ch.guild_id!=='825292359960887317'||!ch.name.endsWith('teste-comandos'))throw Error('target');
 const d=await detail('48002343');
 const content=(await video(d.post,d))?.replaceAll('Videoclipe em','Teaser em');
 if(!content||!content.includes('Memórias Irrecuperáveis')||!content.includes('🇬🇧'))throw Error('video');
 const hist=await rest.get(Routes.channelMessages(source),{query:new URLSearchParams({limit:'100'})});if(hist.some(x=>x.content.includes('Memórias Irrecuperáveis')||x.content.includes('6wyYT35ZfhQ')))throw Error('already posted');
 const a=(await read(channel,'1235115349712699393')).attachments.find(x=>x.id==='1235115349440204821');
 const me=await rest.get(Routes.user('@me'));
 const list=await rest.get(Routes.channelMessages(test),{query:new URLSearchParams({limit:'100'})});
 const own=list.filter(x=>x.author.id===me.id);
 const send=(content,files,n)=>rest.post(Routes.channelMessages(test),{files,body:{content,allowed_mentions:{parse:[]},nonce:'video48002343test'+n,enforce_nonce:true}});
 const name='Noticias_Gerais_GI_48002343.png';
 let b=own.find(x=>x.attachments.some(y=>y.filename===name));
 if(!b){
 const img=await fetch(a.url);if(!img.ok)throw Error('banner');
 b=await send('',[{name,data:Buffer.from(await img.arrayBuffer())}],1);
 }
 console.log('VTEST banner',b.id,b.attachments.length);
 const m=own.find(x=>x.content===content)||await send(content,[],2);
 for(const ms of [1500,4000,9000,15000]){
 await new Promise(r=>setTimeout(r,ms));
 const check=await read(test,m.id);
 console.log('VTEST result',m.id,check.content===content,check.mentions.length,check.embeds.map(e=>[e.type,!!e.video?.url,e.title].join(':')).join('|'));
 if(check.embeds.filter(e=>e.video?.url).length===2)break;
 }
}
if(process.env.RAILWAY_SERVICE_ID==='399c663a-b74e-47cb-9534-3ea769342f02'&&Date.now()<Date.parse('2027-01-02T08:00:00Z'))videoPreview().catch(e=>console.log('VTEST error',e.message));
