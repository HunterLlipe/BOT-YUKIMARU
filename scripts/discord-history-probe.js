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
async function fix(){
const es=await emojis(),cry=es.find(x=>x.name==='TH_GI_elemento_cryo');
const id='1588812219477524544';
const m=await read(test,id);
if(!m.content.includes('Exemplo histórico')||!cry)throw Error('unexpected example');
const embeds=m.embeds;
const f=embeds[0].fields[0];
if(f.value.includes('1529709445674963015')){
 f.value=f.value.replace('1529709445674963015',cry.id);
 await rest.patch(Routes.channelMessage(test,id),{body:{embeds,allowed_mentions:{parse:[]}}});
}
console.log('FIXED',(await read(test,id)).embeds[0].fields[0].value);
}
fix().catch(e=>console.log('ERROR',e.message));
(async()=>{for(const lang of ['pt-pt','ja-jp','en-us']){
 const l=await feed(2,3,lang);
 const v=l.find(x=>/And the Snow Falls/i.test(x.post.subject)&&!/EP Especial/i.test(x.post.subject));
 if(v){const d=await detail(v.post.post_id);console.log('VIDEO',lang,v.post.subject,v.post.created_at,JSON.stringify(d.post).match(/.{0,12}youtu.{0,66}/gi)?.slice(0,3).join(' '));}
 else console.log('VIDEO',lang,l[0].post.subject);
}})().catch(e=>console.log('ERROR',e.message));