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

async function search(type){
let cursor='',seen=new Set();
for(let i=0;i<6;i++){
const url='https://bbs-api-os.hoyolab.com/community/post/wapi/getNewsList?gids=2&type='+type+'&page_size=20&last_id='+cursor;
const j=await (await fetch(url,{headers:{'x-rpc-language':'pt-pt','x-rpc-client_type':'4'}})).json();
const l=j.data?.list;if(!l?.length)break;
console.log('DAN page',i,l[0].post.post_id,l.at(-1).post.created_at,j.data.last_id);
if(seen.has(l[0].post.post_id))break;seen.add(l[0].post.post_id);
for(const {post:p} of l){
if(type===3&&i>=2&&i<=4)console.log('DAN titles',p.post_id,p.subject);
if(!/danica|sombra guardiã|empregada chefe|constelação/i.test(p.subject+' '+p.content))continue;
console.log('DAN match',p.post_id,p.subject);

const d=await detail(p.post_id),b=plain(d.post.content);
console.log('DAN body',p.post_id,d.image_list?.length,JSON.stringify(b.slice(0,950)));
if(/constelação/i.test(b)&&/danica/i.test(p.subject))return;
}
cursor=j.data.last_id||l.at(-1).post.post_id;
if(j.data.is_last)break;
}
}
(async()=>{for(const t of [1,2,3])await search(t)})().catch(e=>console.log('DAN err',e.message));