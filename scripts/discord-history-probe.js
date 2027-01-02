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
(async()=>{
for(const id of ['1588812217246285844','1588812219477524544']){
const m=await read(test,id);console.log('CHECK',id,m.attachments.length,m.embeds[0]?.title,!!m.embeds[0]?.image,m.mentions.length);}
for(const lang of ['pt-pt','ja-jp','en-us']){
const l=await feed(2,3,lang);
const v=l.find(x=>/cutscene/i.test(x.post.subject))||l[1];
console.log('SCHEMA',lang,Object.keys(v).join(','),Object.keys(v.post).join(','),JSON.stringify(v.post).match(/.{0,25}(?:youtu|video_id).{0,75}/g)?.slice(0,3).join(' '),v.post.created_at,v.post.subject);
if(lang==='pt-pt')console.log('TITLES',l.map(x=>x.post.subject.slice(0,32)).join('|'));
}
})().catch(e=>console.log('CHECK_ERR',e.message));