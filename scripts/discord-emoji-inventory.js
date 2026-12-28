'use strict';
(async()=>{
 const token=process.env.DISCORD_TOKEN;
 if(!token) throw new Error('DISCORD_TOKEN ausente');
 async function get(path){
 const r=await fetch('https://discord.com/api/v10'+path,{headers:{Authorization:'Bot '+token},signal:AbortSignal.timeout(15000)});
 if(!r.ok) throw new Error('Discord HTTP '+r.status);
 return r.json();
 }
 const channel=await get('/channels/982374337107595294');
 if(!/^\d+$/.test(channel.guild_id||'')) throw new Error('Servidor não identificado');
 const emojis=await get('/guilds/'+channel.guild_id+'/emojis');
 console.log(JSON.stringify(emojis.map(({id,name,animated,available})=>({id,name,animated,available}))));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
