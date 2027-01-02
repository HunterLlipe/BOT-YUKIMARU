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

const target='982374337107595294';
if(!channels.some(c=>c.id===target&&c.name.includes('teste-comandos')))throw Error('target');
const e=m.embeds[0],fields=e.fields.map(({name,value})=>({name,value,inline:false}));
const embed={title:e.title,color:e.color,fields,image:{url:e.image.url},footer:{text:e.footer.text,icon_url:e.footer.icon_url}};
const banner=(await read('1129174644029661184','1235115364359209011')).attachments[0];
const r=await fetch(banner.url);if(!r.ok)throw Error('banner');
const send=(suffix,body,files)=>rest.post(Routes.channelMessages(target),{body:{...body,allowed_mentions:{parse:[]},nonce:'artifact15800554738'+suffix,enforce_nonce:true},files});
const recent=await rest.get(Routes.channelMessages(target));
if(recent.some(x=>x.embeds.some(y=>y.title===embed.title)))return console.log('ARTTEST exists');
const b=await send('b',{},[{name:banner.filename,data:Buffer.from(await r.arrayBuffer())}]);
const n=await send('e',{embeds:[embed]});
const result=await read(target,n.id),v=result.embeds[0];
console.log('ARTTEST verified',b.id,n.id,v.title,v.fields.length,v.fields.every((f,i)=>f.value===fields[i].value&&f.name===fields[i].name),!!v.image,!v.url,result.attachments.length,v.footer.text)
})().catch(e=>console.log('ARTTEST error',e.message));