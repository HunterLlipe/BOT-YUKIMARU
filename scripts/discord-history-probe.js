'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const source='825305660144615444';
const read=(c,id)=>rest.get(Routes.channelMessage(c,id));
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;
const m=await read(source,'1567028407408140390');for(const e of m.embeds) console.log('REF1567',JSON.stringify({title:e.title,description:e.description,fields:e.fields,footer:e.footer?.text,image:e.image?.url.split('?')[0],color:e.color}));console.log('REF1567 body',m.content,m.attachments.map(a=>a.filename).join(','))})().catch(e=>console.log('REF1567 error',e.message));