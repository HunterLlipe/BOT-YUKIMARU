'use strict';
const {buildEmbed,TEST_CHANNEL}=require('../core/gameCodes');
(async()=>{
 if(!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN ausente');
 const art='https://upload-os-bbs.hoyolab.com/upload/2024/11/08/e06b23a40439eaaceea9e13bbfdf24b9_8085563555330174126.png';
 for(const [game,name,count] of [['genshin','Genshin Impact',3],['honkai','Honkai: Star Rail',3],['zzz','Zenless Zone Zero',1]]){
 const embed=buildEmbed(game,{version:'5.2',image:art,imageLanguage:'none',codes:Array.from({length:count},(_,i)=>({code:'TESTEFICTICIO'+(i+1),rewards:'Recompensa fictícia'})),expiresAt:Math.floor(Date.now()/1000)+3600});
 // Historical reference art is only used for Genshin; other games require separately verified artwork.
 if(game!=='genshin') delete embed.image;
 embed.title='[TESTE] '+name+' — '+embed.title;
 embed.description='Simulação de layout. Códigos inválidos para resgate; prazo ilustrativo.';
 const r=await fetch('https://discord.com/api/v10/channels/'+TEST_CHANNEL+'/messages',{method:'POST',headers:{Authorization:'Bot '+process.env.DISCORD_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({embeds:[embed],allowed_mentions:{parse:[]},nonce:'embed-probe-'+game,enforce_nonce:true}),signal:AbortSignal.timeout(15000)});
 if(!r.ok) throw new Error(game+' Discord HTTP '+r.status);
 console.log(game,'entrega confirmada',(await r.json()).id);
 }
})().catch(e=>{console.error(e.message);process.exitCode=1;});
