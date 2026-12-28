'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {games, TEST_CHANNEL, buildEmbed, publishTest} = require('../core/gameCodes');
const fixture = () => ({version:'7.2', image:'https://example.invalid/art.png', imageLanguage:'none', codes:[{code:'TEST123', rewards:'Recompensa fictícia'}], expiresAt:Math.floor(Date.now()/1000)+3600});
for (const game of Object.keys(games)) {
  test(game + ': formato e destino de teste', async () => {
    let sent = 0;
    const bot = {channels:{fetch:async id => {
      assert.equal(id, TEST_CHANNEL);
      assert.notEqual(id, games[game].channel);
      return {guild:{fetch:async()=>({id:'123',icon:'abc'})},isTextBased:()=>true, send:async payload => {
        sent++;
        assert.equal(payload.embeds[0].color,4532885);
        assert.equal(payload.embeds[0].footer.icon_url,'https://cdn.discordapp.com/icons/123/abc.png?size=128');
        assert.match(payload.embeds[0].title,/7\.2/);
        assert.ok(payload.embeds[0].fields[0].value.includes(games[game].redeem+'TEST123'));
        assert.match(payload.embeds[0].fields[1].value,/^<t:\d+:R>$/);
        assert.deepEqual(payload.allowedMentions,{parse:[]});
      }};
    }}};
    await publishTest(bot,game,fixture());
    assert.equal(sent,1);
  });
}
test('rejeita duplicatas e prazo vencido',()=>{
  const a=fixture();
  assert.throws(()=>buildEmbed('genshin',{...a,codes:[a.codes[0],a.codes[0]]}));
  assert.equal(buildEmbed('genshin',{...a,imageLanguage:'en'}).image,undefined);
  assert.throws(()=>buildEmbed('genshin',{...a,expiresAt:1}));
});
