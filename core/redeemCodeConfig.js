'use strict';
const games = Object.freeze({
  genshin: { name: 'Genshin Impact', channel: '995700347098107964', redeem: 'https://genshin.hoyoverse.com/pt/gift?code=', rewards: { premium: '<:TH_GI_Primogem:1529349598479384656>', money: '<:TH_GI_Mora:1529349789093986366>', characterXp: '<:TH_GI_XpRoxa:1529349849466535937>', weaponXp: '<:TH_GI_Cristal2:1529349766289559692>' } },
  honkai: { name: 'Honkai: Star Rail', channel: '894272943117439059', redeem: 'https://hsr.hoyoverse.com/gift?code=', rewards: { premium: '<:TH_HSR_Jade:1529709227780603914>', money: '<:TH_HSR_Creditos:1529360328545271831>' } },
  zenless: { name: 'Zenless Zone Zero', channel: '1275281825006223360', redeem: 'https://zenless.hoyoverse.com/redemption?code=', rewards: { premium: '<:TH_ZZZ_Policromo:1529709634963902525>', money: '<:TH_GI_Mora:1529349789093986366>', characterXp: '<:TH_GI_XpRoxa:1529349849466535937>', weaponXp: '<:TH_GI_Cristal2:1529349766289559692>' } }
});
const testChannel = '982374337107595294';
function destination(game) {
  if (!Object.hasOwn(games, game)) throw new Error('Unknown game');
  return testChannel;
}
module.exports = { games, testChannel, destination };
