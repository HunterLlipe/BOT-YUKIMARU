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
 if(!Array.isArray(emojis)) throw new Error('Resposta inesperada');
 console.log('EMOJI_COUNT '+emojis.length);
 for(const {id,name,animated,available} of emojis) console.log('EMOJI '+name+' '+id+' animated='+Boolean(animated)+' available='+String(available));
 console.log('EMOJI_INVENTORY_COMPLETE');
 await new Promise(resolve=>setTimeout(resolve,3000));
})().catch(e=>{console.error(e.message);process.exitCode=1;});
