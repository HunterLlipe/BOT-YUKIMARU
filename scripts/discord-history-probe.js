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
async function detail(id){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':'pt-pt','x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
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
async function run(){
 const d=await detail('47351623');
 const body=JSON.parse(d.post.structured_content).map(o=>typeof o.insert==='string'?o.insert:'\n').join('').trim();
 const lines=body.split('\n');
 if(!body.includes('Danica'))throw Error('personagem');
 const image=d.image_list.find(x=>x.width===1500&&x.height===1500).url;
 const es=await emojis();
const [name,title,role,element,constellation]=lines.filter(x=>x.startsWith('◆')).slice(0,5).map(x=>x.slice(1).trim());
const val=x=>x.split(': ')[1];
const emoji=es.find(e=>e.name.toLowerCase()==='th_gi_elemento_'+val(element).toLowerCase());
const embed={title:val(name)+' - '+role,description:body.split('◆')[0].trim(),fields:[element,title,constellation].map(x=>({name:'['+x.split(':')[0]+']',value:(x===element?'<:'+emoji.name+':'+emoji.id+'>':'')+val(x),inline:true})),color:39129,image:{url:image},footer:{text:'Taverna Hunter'}};
const ch=await rest.get(Routes.channel(test));
if(ch.guild_id!=='825292359960887317'||!ch.name.endsWith('teste-comandos'))throw Error('target');
const a=(await read(channel,'1235115364359209011')).attachments.find(x=>x.id==='1235115363994435634');
const img=await fetch(a.url);if(!img.ok)throw Error('banner');
const send=(body,files,n)=>rest.post(Routes.channelMessages(test),{files,body:{...body,allowed_mentions:{parse:[]},nonce:'danica'+d.post.post_id+'V1'+n,enforce_nonce:true}});
const b=await send({},[{name:a.filename,data:Buffer.from(await img.arrayBuffer())}],1);
console.log('DAN banner',b.id);
const m=await send({embeds:[embed]},[],2);
await new Promise(r=>setTimeout(r,2500));
const c=await read(test,m.id);
console.log('DAN sent',m.id,c.embeds[0].title,c.embeds[0].fields[0].value.includes(emoji.id),c.embeds[0].image?.width,c.mentions.length);
}
if(process.env.RAILWAY_SERVICE_ID==='399c663a-b74e-47cb-9534-3ea769342f02'&&Date.now()<Date.parse('2027-01-02T07:30:00Z'))run().catch(e=>console.log('DAN err',e.message));
