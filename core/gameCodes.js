'use strict';
const games = Object.freeze({
  genshin: { channel: '995700347098107964', redeem: 'https://genshin.hoyoverse.com/pt/gift?code=' },
  honkai: { channel: '894272943117439059', redeem: 'https://hsr.hoyoverse.com/gift?code=' },
  zzz: { channel: '1275281825006223360', redeem: 'https://zenless.hoyoverse.com/redemption?code=' }
});
const TEST_CHANNEL = '982374337107595294';
function buildEmbed(game, announcement) {
  if (!Object.hasOwn(games, game)) throw new Error('Jogo inválido');
  const {version, image, imageLanguage, codes, expiresAt} = announcement;
  if (!/^\d+\.\d+$/.test(version)) throw new Error('Versão inválida');
  if (!['pt-BR', 'none'].includes(imageLanguage) || new URL(image).protocol !== 'https:') throw new Error('Imagem oficial em português ou sem texto obrigatória');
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
  return {title:'Novos Códigos: Anúncio da Versão ' + version, color:4532885, image:{url:image}, footer:{text:'Taverna Hunter'}, fields};
}
async function publishTest(bot, game, announcement) {
  const embed = buildEmbed(game, announcement);
  const channel = await bot.channels.fetch(TEST_CHANNEL);
  if (!channel?.isTextBased() || typeof channel.send !== 'function') throw new Error('Canal de testes indisponível');
  return channel.send({embeds:[embed], allowedMentions:{parse:[]}});
}
module.exports = {games, TEST_CHANNEL, buildEmbed, publishTest};
