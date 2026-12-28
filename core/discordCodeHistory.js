'use strict';
const {games,TEST_CHANNEL}=require('./gameCodes');
function extractCodes(message,game){
 const out=new Set();
 for(const embed of message.embeds||[]){
  for(const field of embed.fields||[]){
   if(!/^\[Código \d+\]$/i.test(field.name))continue;
   const code=field.value.split('\n')[0].trim();
   if(/^[A-Za-z0-9]+$/.test(code)&&field.value.includes(games[game].redeem+encodeURIComponent(code)))out.add(code.toUpperCase());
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
