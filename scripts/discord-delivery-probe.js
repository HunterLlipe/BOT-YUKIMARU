'use strict';
const channel='982374337107595294';
(async()=>{
 if(!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN ausente');
 const r=await fetch('https://discord.com/api/v10/channels/'+channel+'/messages',{method:'POST',headers:{Authorization:'Bot '+process.env.DISCORD_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({content:'[TESTE TÉCNICO] Yukimaru — verificação de entrega. Nenhum código de resgate real.',allowed_mentions:{parse:[]},nonce:'yukimaru-probe-20261228',enforce_nonce:true}),signal:AbortSignal.timeout(15000)});
 if(!r.ok) throw new Error('Discord HTTP '+r.status);
 const m=await r.json();console.log('Entrega confirmada:',m.id);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
