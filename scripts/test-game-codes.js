'use strict';
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { GAMES, TEST_CHANNEL_ID, EMOJI } = require('../core/gameCodes/config');
const { parseRewards } = require('../core/gameCodes/rewards');
const { parseCodes, parseOfficialCodes, fetchCodes, fetchNews, fetchCurrentVersion, selectArt, expiry } = require('../core/gameCodes/sources');
const { buildMessage, TEST_PREFIX } = require('../core/gameCodes/embed');
const { createMonitor, loadState } = require('../core/gameCodes/monitor');

const officialImage = 'https://upload-os-bbs.hoyolab.com/example-test.png';
const article = 'https://www.hoyolab.com/article/123456';
const now = Date.now();
const news = [{
  title: 'Programa Especial da Versão 5.2: Destaques',
  banner: officialImage,
  created_at: Math.floor(now / 1000) - 60,
  description: 'Código de resgate: TESTCODE1',
  url: article, language: 'pt-pt'
}];
const rewardText = {
  genshin: ['Primogems x100', 'Mora x50,000', 'Mystic Enhancement Ore ×10', "Hero’s Wit x5", 'Sweet Madame x2'],
  starrail: ['Stellar Jade x100', 'Credits x50,000', "Traveler's Guide x5", 'Refined Aether x4', 'Fuel x1'],
  zenless: ['Polychrome x100', 'Dennies x50,000', 'Senior Investigator Log x5', 'W-Engine Power Supply x4', 'Boopon x2']
};
function feed(game, codes = ['TESTCODE1','TESTCODE2','TESTCODE3','OLDTESTCODE']) {
  return parseCodes(game, codes.map(code => ({ code, rewards: rewardText[game] })));
}

test('IDs de canais separados e filtro/reutilização de emojis para os três jogos', () => {
  assert.equal(new Set([TEST_CHANNEL_ID, ...Object.values(GAMES).map(g=>g.officialChannel)]).size, 4);
  for (const game of Object.keys(GAMES)) {
    const rewards = parseRewards(game, rewardText[game]);
    assert.equal(rewards.length, 4);
    assert.equal(rewards[1].count, 50000);
  }
  assert.equal(parseRewards('zenless', rewardText.zenless)[1].emoji, EMOJI.mora);
  assert.equal(parseRewards('zenless', rewardText.zenless)[2].emoji, EMOJI.hero);
  assert.equal(parseRewards('zenless', rewardText.zenless)[3].emoji, EMOJI.ore);
  assert.equal(parseRewards('genshin', ['100 x Primogems'])[0].count, 100);
  assert.equal(parseRewards('genshin', ['Mora x2.5']).length, 0);
});
test('códigos ativos, variantes, região, recompensa e prazo; nunca fabrica prazo', () => {
  const parsed = parseCodes('genshin', { active: [
    { code:'AbCd1234', variants:['OTHER123'], rewards: rewardText.genshin },
    { code:'abcd1234', rewards: rewardText.genshin },
    { code:'REGIONCODE', region:'Asia', rewards: rewardText.genshin },
    { code:'EXPIRED1', expires_at: 1, rewards: rewardText.genshin },
    { code:'ONLYFOOD', rewards: ['Sweet Madame x2'] },
    { code:'INVALID ', rewards: rewardText.genshin },
    { code:'UNKNOWN1', rewards: [] }
  ], inactive: [{ code:'INACTIVE1', rewards: rewardText.genshin }] }, now);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].code, 'AbCd1234');
  assert.deepEqual(parsed[0].keys, ['ABCD1234','OTHER123']);
  assert.equal(parsed[0].expires, null);
  assert.equal(expiry('2026-12-31'), null);
  assert.equal(expiry('2026-12-31T23:59:00-03:00'), 1798772340);
});
test('fonte de códigos: endpoint ativo e fallback; notícias só em português', async () => {
  const urls = [];
  const fetcher = async url => {
    urls.push(url);
    if (url.includes('guide/material')) return { ok: true, json:async()=>({retcode:0,data:{modules:[]}}) };
    if (url.includes('/mihoyo/') && url.endsWith('/codes')) return { ok: false, status: 503 };
    return { ok: true, json: async () => url.includes('/news/') ? news : [{ code:'TESTCODE1', rewards: rewardText.genshin }] };
  };
  assert.equal((await fetchCodes('genshin', fetcher)).length, 1);
  assert.equal((await fetchNews('genshin', fetcher)).length, 3);
  assert(urls.filter(url=>url.includes('/news/')).every(url=>url.endsWith('lang=pt-pt')));
  assert(urls.includes('https://api.ennead.cc/codes/genshin'));
});
test('arte obrigatória, notícia localizada, sem fontes/imagens inglesas ou antigas', () => {
  assert.equal(selectArt('genshin', news, 'TESTCODE1', now).version, '5.2');
  assert.equal(selectArt('genshin', news, 'TESTCODE1', now).mentionsCode, true);
  assert.equal(selectArt('genshin', [{...news[0], title:'Version 5.2 Special Program', language:'en-us'}], 'TESTCODE1', now), null);
  assert.equal(selectArt('genshin', [{...news[0], banner:'https://example.com/fake.png'}], 'TESTCODE1', now), null);
  assert.equal(selectArt('genshin', [{...news[0], created_at:1}], 'TESTCODE1', now), null);
  assert.throws(()=>buildMessage('genshin', feed('genshin').slice(0,1), null), /Arte oficial/);
});
test('embed reproduz campos, link, imagem, assinatura, contagem e sem menções', () => {
  for (const game of Object.keys(GAMES)) {
    const codes = feed(game).slice(0,3);
    const art = selectArt(game, news, codes[0].code, now);
    const msg = buildMessage(game, codes, art);
    assert.equal(msg.content, TEST_PREFIX + GAMES[game].name);
    assert.equal(msg.embeds[0].fields.length, 4);
    assert.equal(msg.embeds[0].fields[0].name, '[Código 1]');
    assert(msg.embeds[0].fields[0].value.includes('code=TESTCODE1'));
    assert(msg.embeds[0].fields[0].value.includes('50.000'));
    assert.equal(msg.embeds[0].fields[3].value, 'Prazo não informado pela fonte.');
    assert.equal(msg.embeds[0].footer.text, 'Taverna Hunter');
    assert.equal(msg.embeds[0].image.url, officialImage);
    assert.deepEqual(msg.allowedMentions.parse, []);
    const announcement = buildMessage(game, codes.slice(0,1), {...art, confirmedCodes:['TESTCODE1']});
    assert.equal(announcement.embeds[0].title, 'Novos Códigos: Anúncio da Versão 5.2');
  }
});

const logger = { log(){}, warn(){} };
function fakeBot() {
  const sent = [];
  const requested = [];
  const channel = {
    id: TEST_CHANNEL_ID,
    messages: { fetch: async () => new Map([...sent].reverse().map(m=>[m.id,m])) },
    send: async msg => { sent.push({ ...msg, author:{id:'bot'}, id:String(sent.length+1) }); return sent.at(-1); }
  };
  const bot = { user:{id:'bot'}, channels:{ fetch:async id=>{requested.push(id); return channel;} } };
  return { bot, channel, sent, requested };
}

test('publica automaticamente amostra só no canal de testes e deduplica ciclos/reinício', async t => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'game-codes-'));
  t.after(() => fs.rm(root,{recursive:true,force:true}));
  const filename = path.join(root, 'state.json');
  const { bot, sent, requested } = fakeBot();
  let codes = ['TESTCODE1','TESTCODE2','TESTCODE3','OLDTESTCODE'];
  const options = { filename, logger, env:{GAME_CODES_MODE:'test'}, fetchCodes:async game=>feed(game,codes), fetchNews:async()=>news, fetchCurrentVersion:async()=> '5.2' };
  const monitor = createMonitor(bot,options);
  assert.deepEqual(await monitor.tick(), {genshin:3,starrail:3,zenless:3});
  assert.equal(sent.length,3);
  assert.deepEqual(requested,[TEST_CHANNEL_ID]);
  assert.deepEqual(await monitor.tick(), {genshin:0,starrail:0,zenless:0});
  codes = [...codes,'NEWCODE123'];
  const restarted = createMonitor(bot,options);
  assert.deepEqual(await restarted.tick(), {genshin:1,starrail:1,zenless:1});
  assert.equal(sent.length,6);
  assert(requested.every(id=>id===TEST_CHANNEL_ID));
  assert((await loadState(filename)).games.zenless.seen.includes('NEWCODE123'));
});
test('modo desativado e modo oficial não acessam nenhum canal', async () => {
  const {bot, requested} = fakeBot();
  for (const mode of [undefined,'production','official','off']) {
    await createMonitor(bot,{env:{GAME_CODES_MODE:mode},logger}).tick();
  }
  assert.deepEqual(requested,[]);
});
test('sem imagem não publica; falha de envio não marca código como enviado', async t => {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'game-codes-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const {bot,channel,sent}=fakeBot();
  const filename=path.join(root,'test.json');
  const options={filename,logger,env:{GAME_CODES_MODE:'test'},fetchCodes:async game=>feed(game),fetchCurrentVersion:async()=> '5.2'};
  assert.deepEqual(await createMonitor(bot,{...options,fetchNews:async()=>[]}).tick(),{genshin:0,starrail:0,zenless:0});
  assert.equal(sent.length,0);
  channel.send=async()=>{throw Error('sem permissão')};
  assert.deepEqual(await createMonitor(bot,{...options,fetchNews:async()=>news}).tick(),{genshin:null,starrail:null,zenless:null});
  assert.equal((await loadState(filename)).games.genshin.seen.length,0);
});
test('fonte oficial do HoYoLAB usa somente resgates abertos e recompensas identificadas', () => {
  const bonus = {exchange_code:'OFFICIAL123',code_status:'ON',expires_at: Math.floor(now/1000)+3600,
    icon_bonuses:[{icon_url:'https://upload-os-bbs.hoyolab.com/150a941de99e21fc96dce97cde2dae22_1631694835879620915.png',bonus_num:'100'}]};
  const rows = parseOfficialCodes('genshin',{retcode:0,data:{modules:[{exchange_group:{title:'Programa Especial da Versão 5.2',
    bonuses:[bonus,{...bonus,exchange_code:'OTHER456',code_status:'OFF'}]}}]}},now);
  assert.equal(rows.length,1);
  assert.equal(rows[0].version,'5.2');
  assert.equal(rows[0].rewards[0].count,100);
  assert.equal(rows[0].expires,bonus.expires_at);
});
test('o calendário separa a versão atual de uma prévia futura; anúncio confirmado prevalece', async () => {
  const futureArt = {...news[0],title:'Programa Especial da Versão 5.3',description:'Código FUTURE123',banner:'https://upload-os-bbs.hoyolab.com/future.png'};
  const currentArt = {...news[0],title:'Atualização da Versão 5.2',description:''};
  const rows = [futureArt,currentArt];
  assert.equal(selectArt('genshin',rows,'OLD123',now,'5.2').version,'5.2');
  assert.equal(selectArt('genshin',rows,'FUTURE123',now,'5.2').version,'5.3');
  assert.equal(selectArt('genshin',rows,'OLD123',now,'5.1'),null);
  const otherPreview = {...futureArt,title:'Prévia da Versão 5.3',description:''};
  assert.equal(selectArt('genshin',[otherPreview,currentArt],'OLD123',now).version,'5.2');
  assert.equal(selectArt('genshin',[otherPreview],'OLD123',now),null);
  const f=async()=>({ok:true,json:async()=>({banners:[{version:'5.2',start_time:now/1000-100,end_time:now/1000+100},{version:'5.3',start_time:now/1000+100,end_time:now/1000+200}]})});
  assert.equal(await fetchCurrentVersion('genshin',f,now),'5.2');
});
test('perda do arquivo local recupera a linha de base pelo histórico sem reenviar códigos antigos', async t => {
  const root=await fs.mkdtemp(path.join(os.tmpdir(),'game-codes-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const {bot,sent}=fakeBot();
  const filename=path.join(root,'state.json');
  const options={filename,logger,env:{GAME_CODES_MODE:'test'},fetchCodes:async game=>feed(game),fetchNews:async()=>news,fetchCurrentVersion:async()=> '5.2'};
  await createMonitor(bot,options).tick();
  assert.equal(sent.length,3);
  await fs.unlink(filename);
  assert.deepEqual(await createMonitor(bot,options).tick(),{genshin:0,starrail:0,zenless:0});
  assert.equal(sent.length,3);
});
