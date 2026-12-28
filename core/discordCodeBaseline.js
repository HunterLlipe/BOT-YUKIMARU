'use strict';
const {TEST_CHANNEL}=require('./gameCodes');
const cache=new Map();
async function baseline(bot,game,announcements){
 if(cache.has(game))return cache.get(game);
 const channel=await bot.channels.fetch(TEST_CHANNEL);
 if(!channel?.messages?.fetch||!channel.send)throw Error('Baseline channel unavailable');
 const prefix='YUKIMARU_BASELINE_V1:'+game+':';
 let before;
 for(;;){
  const page=await channel.messages.fetch({limit:100,...(before?{before}:{}),cache:false});
  for(const m of page.values()){
   if(m.author.id!==bot.user.id||!m.content.startsWith(prefix))continue;
   const codes=JSON.parse(m.content.slice(prefix.length));
   if(!Array.isArray(codes)||!codes.every(c=>typeof c==='string'&&/^[A-Z0-9]+$/.test(c)))throw Error('Invalid baseline');
   cache.set(game,codes);return codes;
  }
  if(page.size<100)break;
  before=page.last().id;
 }
 const codes=[...new Set(announcements.flatMap(a=>a.codes.map(c=>c.code.toUpperCase())))];
 if(!codes.length)throw Error('Empty initial source');
 const content=prefix+JSON.stringify(codes);
 if(content.length>2000)throw Error('Baseline too large');
 await channel.send({content,allowedMentions:{parse:[]}});
 cache.set(game,codes);return codes;
}
module.exports={baseline};
