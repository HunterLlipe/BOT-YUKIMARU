'use strict';
const games = Object.freeze({
  genshin: { channel: '995700347098107964', redeem: 'https://genshin.hoyoverse.com/pt/gift?code=' },
  honkai: { channel: '894272943117439059', redeem: 'https://hsr.hoyoverse.com/gift?code=' },
  zzz: { channel: '1275281825006223360', redeem: 'https://zenless.hoyoverse.com/redemption?code=' }
});
const notifications = {
  genshin: ['839061096001568808','Genshin Impact'],
  honkai: ['994057479711367268','Honkai: Star Rail'],
  zzz: ['1195407734263267471','Zenless Zone Zero']
};
const TEST_CHANNEL = '982374337107595294';
function guildIcon(guild) {
  if (!guild?.id || !guild?.icon) throw new Error('Ícone do servidor indisponível');
  return 'https://cdn.discordapp.com/icons/'+guild.id+'/'+guild.icon+'.png?size=128';
}
function buildEmbed(game, announcement, iconUrl) {
  if (!Object.hasOwn(games, game)) throw new Error('Jogo inválido');
  const {version, codes, expiresAt} = announcement;
  if (version != null && !/^\d+\.\d+$/.test(version)) throw new Error('Versão inválida');
  if (!Array.isArray(codes) || !codes.length || codes.length > 24) throw new Error('Códigos inválidos');
  const seen = new Set();
  const fields = codes.map(({code, rewards}, i) => {
    if (!/^[A-Za-z0-9]+$/.test(code) || seen.has(code.toUpperCase()) || typeof rewards !== 'string' || !rewards.trim()) throw new Error('Código ou recompensa inválida');
    seen.add(code.toUpperCase());
    return {name: '[Código ' + (i+1) + ']', value: code + '\n[Resgate Aqui](' + games[game].redeem + encodeURIComponent(code) + ')\n' + rewards, inline: i === 2};
  });
  if (expiresAt != null) {
    if (!Number.isSafeInteger(expiresAt) || expiresAt <= Math.floor(Date.now()/1000)) throw new Error('Prazo inválido ou expirado');
    fields.push({name:'[Fim do Resgate]', value:'<t:' + expiresAt + ':R>', inline:false});
  }
  return {title:version == null ? 'Novos Códigos' : 'Novos Códigos: Anúncio da Versão ' + version, color:4532885, footer:{text:'Taverna Hunter', ...(iconUrl ? {icon_url:iconUrl} : {})}, fields};
}
const banners = {
  genshin:['1129174644029661184','1235115396013752441','1235115395724349440'],
  honkai:['1235116439782821931','1235127329001308170','1235127328791597067'],
  zzz:['1052944268559392829','1265204108705665054','1265204108441419786']
};
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function broadcast(message){
  for(let attempt=0;attempt<3;attempt++){
    if(message.flags.has(1))return; // CROSSPOSTED
    try { await message.crosspost(); return; }
    catch(err){
      if(attempt===2 && (await message.fetch(true)).flags.has(1))return;
      if(attempt===2)throw err;
      await pause(2000*(attempt+1));
      message=await message.fetch(true);
    }
  }
}
async function postBanner(bot,channel,game,key){
  const [sourceId,messageId,attachmentId]=banners[game];
  const filename='banner-'+key+'.png';
  const recent=await channel.messages.fetch({limit:50,cache:false});
  let banner=recent.find(m=>m.author.id===bot.user.id && m.attachments.some(a=>a.name===filename));
  if(!banner){
    const source=await bot.channels.fetch(sourceId);
    const original=await source.messages.fetch({message:messageId,force:true,cache:false});
    const image=original.attachments.get(attachmentId);
    if(image?.contentType!=='image/png')throw Error('Banner indisponível: '+game);
    banner=await channel.send({files:[{attachment:image.url,name:filename}],allowedMentions:{parse:[]},nonce:'b'+key,enforceNonce:true});
  }
  await broadcast(banner);
  await pause(4000);
}
async function publish(bot, game, announcement, production=false) {
  if (!Object.hasOwn(games,game)) throw new Error('Jogo inválido');
  const channel = await bot.channels.fetch(production ? games[game].channel : TEST_CHANNEL);
  if (!channel?.isTextBased() || typeof channel.send !== 'function') throw new Error('Canal de testes indisponível');
  const guild = await channel.guild.fetch();
  const embed = buildEmbed(game, announcement, guildIcon(guild));
  const payload={embeds:[embed], allowedMentions:{parse:[]}};
  if(!production)return channel.send(payload);
  if(channel.type!==5)throw Error('Canal de anúncios necessário');
  const key=require('node:crypto').createHash('sha256').update(game+':'+announcement.codes.map(c=>c.code.toUpperCase()).join(',')).digest('hex').slice(0,20);
  await postBanner(bot,channel,game,key);
  const message=await channel.send({...payload,nonce:'e'+key,enforceNonce:true});
  await broadcast(message);
  const [role,title]=notifications[game];
  const object=announcement.codes.length===1?'um novo código':'os novos códigos';
  await channel.send({
    content:'<@&'+role+'>, não se esqueçam de resgatar '+object+' de '+title+'!',
    allowedMentions:{parse:[],roles:[role]},nonce:'r'+key,enforceNonce:true
  });
  return message;
}
const publishTest=(bot,game,announcement)=>publish(bot,game,announcement,false);
module.exports = {games, TEST_CHANNEL, buildEmbed, publishTest, publish, guildIcon};
