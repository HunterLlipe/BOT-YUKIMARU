'use strict';
const assert=require('node:assert/strict');
const {REST,Routes}=require('discord.js');
const {games,TEST_CHANNEL,buildEmbed,guildIcon}=require('../core/gameCodes');
const {extractCodes}=require('../core/discordCodeHistory');
const {standaloneAnnouncements}=require('../core/standaloneCodeSource');
async function main(){
  assert.equal(process.env.RAILWAY_ENVIRONMENT_ID,'194b560f-3201-4077-b23f-502fb1628f7e');
  const id=games.genshin.channel;
  assert.equal(id,'995700347098107964');
  const api=new REST({version:'10',retries:0}).setToken(process.env.DISCORD_TOKEN);
  const me=await api.get(Routes.user('@me'));
  const dest=await api.get(Routes.channel(id));
  const source=await api.get(Routes.channel(TEST_CHANNEL));
  assert(me.bot && dest.guild_id && dest.guild_id===source.guild_id);
  const prefix='YUKIMARU_BASELINE_V1:genshin:';
  const record=(await api.get(Routes.channelMessages(TEST_CHANNEL),{query:new URLSearchParams({limit:'100'})})).find(m=>m.author.id===me.id&&m.content.startsWith(prefix));
  assert(record,'Missing saved baseline');
  const saved=JSON.parse(record.content.slice(prefix.length));
  const matches=saved.filter(c=>/^HAPPYNEWYEAR(?:2027)?$/i.test(c));
  console.log('BASELINE_MATCH',matches.join(','),saved.length);
  assert.equal(matches.length,1);
  const code=matches[0].toUpperCase();
  const rows=await standaloneAnnouncements('genshin');
  const items=rows.flatMap(a=>a.codes).filter(x=>x.code.toUpperCase()===code);
  assert.equal(items.length,1);
  console.log('MATCH',code,items[0].rewards);
  const guild=await api.get(Routes.guild(dest.guild_id));
  const embed=buildEmbed('genshin',{codes:items},guildIcon(guild));
  const route=Routes.channelMessages(id);
  let before;
  for(;;){
    const query=new URLSearchParams({limit:'100'});
    if(before)query.set('before',before);
    const page=await api.get(route,{query});
    for(const m of page){
      if(extractCodes(m,'genshin').has(code)||[m.content,...m.embeds.flatMap(e=>[e.title,e.description,...(e.fields||[]).map(f=>f.value)])].join(' ').toUpperCase().split(/[^A-Z0-9]+/).includes(code)){
        console.log('EXISTING',code,m.id);return;
      }
    }
    if(page.length<100)break;
    assert.notEqual(before,page.at(-1).id);before=page.at(-1).id;
  }
  if(process.argv[2]!=='--send-once')return;
  const m=await api.post(route,{body:{embeds:[embed],allowed_mentions:{parse:[]},nonce:'gi-hny-20261228',enforce_nonce:true}});
  console.log('SENT',m.id);
  const check=await api.get(Routes.channelMessage(id,m.id));
  assert(check.author.id===me.id&&check.channel_id===id&&extractCodes(check,'genshin').has(code));
  const after=await api.get(Routes.channelMessage(TEST_CHANNEL,record.id));
  assert.equal(after.content,record.content);
  console.log('CONFIRMED',code,dest.guild_id,id,m.id,'BASELINE_UNCHANGED');
}
main().catch(e=>{console.error('ONCE_ERROR',e.code||e.name,e.message.slice(0,120));process.exitCode=1;});
