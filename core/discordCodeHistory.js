'use strict';
const {games,TEST_CHANNEL}=require('./gameCodes');
function extractCodes(message,game){
 const out=new Set();
 const host=new URL(games[game].redeem).hostname;
 const texts=[message.content,...(message.embeds||[]).flatMap(e=>[e.description,...(e.fields||[]).map(f=>f.value)])];
 for(const text of texts){
  for(const match of (text||'').matchAll(/https:\/\/[^\s<>)\]]+/gi)){
   try{
    const u=new URL(match[0]);const code=u.searchParams.get('code');
    if(u.hostname===host&&code&&/^[A-Za-z0-9]+$/.test(code))out.add(code.toUpperCase());
   }catch{}
  }
 }
 return out;
}
async function readHistory(bot,game,production=false){
 if(!Object.hasOwn(games,game))throw new Error('Jogo inválido');
 const channel=await bot.channels.fetch(production?games[game].channel:TEST_CHANNEL);
 if(!channel?.messages?.fetch)throw new Error('Histórico indisponível');
 const codes=new Set();
 let before;
 for(;;){
  const page=await channel.messages.fetch({limit:100,...(before?{before}:{}),cache:false});
  for(const msg of page.values()){
   if(msg.author?.id!==bot.user.id)continue;
   for(const code of extractCodes(msg,game))codes.add(code);
  }
  if(page.size<100)break;
  const next=page.last().id;
  if(next===before)throw new Error('Paginação inválida');
  before=next;
 }
 return codes;
}
module.exports={extractCodes,readHistory};
