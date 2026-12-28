'use strict';

// IDs enviados pelo Lipe. Apenas TEST_CHANNEL_ID é utilizado nesta fase.
const TEST_CHANNEL_ID = '982374337107595294';
const GAMES = {
  genshin: {
    name: 'Genshin Impact', officialChannel: '995700347098107964',
    color: 4532885, redeem: 'https://genshin.hoyoverse.com/pt/gift',
    bannerEnv: 'GAME_CODES_GI_BANNER_URL'
  },
  starrail: {
    name: 'Honkai: Star Rail', officialChannel: '894272943117439059',
    color: 4532885, redeem: 'https://hsr.hoyoverse.com/gift?lang=pt-pt',
    bannerEnv: 'GAME_CODES_HSR_BANNER_URL'
  },
  zenless: {
    name: 'Zenless Zone Zero', officialChannel: '1275281825006223360',
    color: 4532885, redeem: 'https://zenless.hoyoverse.com/redemption?lang=pt-pt',
    bannerEnv: 'GAME_CODES_ZZZ_BANNER_URL'
  }
};
const EMOJI = {
  primogem: '<:TH_GI_Primogem:1529349598479384656>',
  mora: '<:TH_GI_Mora:1529349789093986366>',
  hero: '<:TH_GI_XpRoxa:1529349849466535937>',
  adventurer: '<:TH_GI_XpVermelha:1529349812800065586>',
  ore: '<:TH_GI_Cristal2:1529349766289559692>',
  jade: '<:TH_HSR_Jade:1529709227780603914>',
  credit: '<:TH_HSR_Creditos:1529360328545271831>',
  guide: '<:TH_HSR_GuiaXp:1529360103130660894>',
  log: '<:TH_HSR_GuiaXp2:1529360068213211146>',
  aether: '<:TH_HSR_TerXp:1529350771215302676>',
  polychrome: '<:TH_ZZZ_Policromo:1529709634963902525>'
};
module.exports = { TEST_CHANNEL_ID, GAMES, EMOJI };
