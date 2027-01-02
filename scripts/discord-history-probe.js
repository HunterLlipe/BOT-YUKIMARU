'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const source='825305660144615444';
const read=(c,id)=>rest.get(Routes.channelMessage(c,id));
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;
const channels=await rest.get(Routes.guildChannels('825292359960887317'));
console.log('ARTREF channel',channels.filter(c=>c.name.includes('teste-comandos')).map(c=>c.id).join(','));
const m=await read(source,'1580055473888166030');
for(const e of m.embeds)console.log('ARTREF model',JSON.stringify({title:e.title,description:e.description,fields:e.fields,color:e.color,footer:e.footer?.text,image:e.image?.url.split('?')[0],thumbnail:!!e.thumbnail,url:!!e.url}));
const r=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id=47725768',{headers:{'x-rpc-language':'pt-pt'}});
const d=(await r.json()).data.post;
console.log('ARTREF body',d.post.content.slice(0,800));
for(const i of d.image_list)console.log('ARTREF image',i.url,i.width,i.height)
})().catch(e=>console.log('ARTREF error',e.message));