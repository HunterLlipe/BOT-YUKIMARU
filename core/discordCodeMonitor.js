'use strict';
const {games,publish,buildEmbed}=require('./gameCodes');
const {readHistory}=require('./discordCodeHistory');
function freshAnnouncements(game,announcements,seen){
 const used=new Set(seen);
 const batches=[];
 let size=0;
 for(const a of announcements){
  const embed=buildEmbed(game,a);
  for(const [i,c] of a.codes.entries()){
   const key=c.code.toUpperCase();
   if(used.has(key))continue;
   used.add(key);
   const cost=embed.fields[i].value.length+16;
   let last=batches.at(-1);
   if(!last||last.version!==a.version||last.expiresAt!==a.expiresAt||
      last.codes.length>=24||size+cost>5600){
    last={...a,codes:[]};
    batches.push(last);
    size=0;
   }
   last.codes.push(c);
   size+=cost;
  }
 }
 return batches;
}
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
     for(const batch of freshAnnouncements(game,announcements,seen)){
      if(stopped)break;
      await send(bot,game,batch,production);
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
