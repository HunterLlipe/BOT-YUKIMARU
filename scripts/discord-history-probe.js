'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const source='825305660144615444';
const read=(c,id)=>rest.get(Routes.channelMessage(c,id));
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;
const roles=await rest.get(Routes.guildRoles('825292359960887317'));for(const r of roles.filter(r=>/viajante/i.test(r.name)))console.log('TVROLE',r.id,r.name,r.mentionable);
const w=(await read(source,'1580055410310914069')).embeds[0];console.log('TVROLE weapon',JSON.stringify(w).slice(0,1450));
})().catch(e=>console.log('TVROLE error',e.message));