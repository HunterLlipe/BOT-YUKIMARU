'use strict';
const {games,publish,buildEmbed}=require('./gameCodes');
const {readHistory}=require('./discordCodeHistory');
function startDiscordMonitor(bot,{fetchAnnouncements,production=false,intervalMs=300000,onError=console.error,history=readHistory,send=publish,baseline=null}){
 let busy=false,stopped=false;
 async function tick(){
  if(busy||stopped)return;
  busy=true;
  try{
   for(const game of Object.keys(games)){
    if(stopped)break;
    try{
     const seen=await history(bot,game,production);
     const announcements=await fetchAnnouncements(game);
     if(production && !baseline) throw new Error('Baseline obrigatório em produção');
     if(baseline) for(const code of await baseline(bot,game,announcements)) seen.add(code.toUpperCase());
     for(const a of announcements){
      if(stopped)break;
      buildEmbed(game,a);
      const codes=a.codes.filter(c=>!seen.has(c.code.toUpperCase()));
      if(!codes.length)continue;
      await send(bot,game,{...a,codes},production);
      for(const c of codes)seen.add(c.code.toUpperCase());
     }
    }catch(e){onError(e);}
   }
  }finally{busy=false;}
 }
 const timer=setInterval(tick,intervalMs);
 void tick();
 return {tick,stop(){stopped=true;clearInterval(timer);}};
}
module.exports={startDiscordMonitor};
