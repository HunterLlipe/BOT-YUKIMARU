'use strict';
require('dotenv').config();
const {REST,Routes}=require('discord.js');
const {games,TEST_CHANNEL}=require('../core/gameCodes');
const {extractCodes}=require('../core/discordCodeHistory');
(async()=>{
 const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
 const me=await rest.get(Routes.user('@me'));
 for(const [game,config] of Object.entries(games)){
  for(const id of [config.channel,TEST_CHANNEL]){
   let before,count=0;const codes=new Set();
   for(;;){
    const query=new URLSearchParams({limit:'100'});
    if(before)query.set('before',before);
    const page=await rest.get(Routes.channelMessages(id),{query});
    count+=page.length;
    for(const msg of page)if(msg.author.id===me.id)for(const code of extractCodes(msg,game))codes.add(code);
    if(page.length<100)break;
    const next=page.at(-1).id;if(next===before)throw Error('pagination stalled');before=next;
   }
   console.log('HISTORY_OK',game,id===TEST_CHANNEL?'test':'official',count,codes.size);
  }
 }
 console.log('HISTORY_PROBE_COMPLETE');
})().catch(e=>{console.error('HISTORY_PROBE_FAILED',e.status||e.code||e.name);process.exitCode=1;});
