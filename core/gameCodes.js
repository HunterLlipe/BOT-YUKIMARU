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
async function publish(bot, game, announcement, production=false) {
  if (!Object.hasOwn(games,game)) throw new Error('Jogo inválido');
  const channel = await bot.channels.fetch(production ? games[game].channel : TEST_CHANNEL);
  if (!channel?.isTextBased() || typeof channel.send !== 'function') throw new Error('Canal de testes indisponível');
  const guild = await channel.guild.fetch();
  const embed = buildEmbed(game, announcement, guildIcon(guild));
  const payload={embeds:[embed], allowedMentions:{parse:[]}};
  if(production){
    const [role,title]=notifications[game];
    payload.content='<@&'+role+'>, não se esqueçam de resgatar o novo código de '+title+'!';
    payload.allowedMentions.roles=[role];
  }
  return channel.send(payload);
}
const publishTest=(bot,game,announcement)=>publish(bot,game,announcement,false);
module.exports = {games, TEST_CHANNEL, buildEmbed, publishTest, publish, guildIcon};
