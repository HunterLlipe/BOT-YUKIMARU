'use strict';
const {Client, Events, GatewayIntentBits}=require('discord.js');
const {games, TEST_CHANNEL, publishTest}=require('../core/gameCodes');
const {readHistory,extractCodes}=require('../core/discordCodeHistory');
const {startDiscordMonitor}=require('../core/discordCodeMonitor');
const {standaloneAnnouncements}=require('../core/standaloneCodeSource');
const {baseline}=require('../core/discordCodeBaseline');
const assert=require('node:assert/strict');
const client=new Client({intents:[GatewayIntentBits.Guilds]});
const keys=Object.keys(games);
const marker=g=>'TEST'+g.toUpperCase()+'281226A';

async function main(){
  assert.equal(process.env.RAILWAY_ENVIRONMENT_ID,'194b560f-3201-4077-b23f-502fb1628f7e');
  assert.equal(TEST_CHANNEL,'982374337107595294');
  const channel=await client.channels.fetch(TEST_CHANNEL);
  assert.equal(channel.id,TEST_CHANNEL);
  const bot={user:client.user,channels:{fetch:async id=>{assert.equal(id,TEST_CHANNEL);return channel;}}};
  let phase=0;
  const errors=[],checked=new Set(),sent=new Set();
  const probe=startDiscordMonitor(bot,{
    production:false,intervalMs:900000,
    history:async(_,g)=>{
      if(!phase)return new Set();
      const seen=await readHistory(bot,g,false);
      if(phase===2){assert(seen.has(marker(g)));checked.add(g);}
      return seen;
    },
    fetchAnnouncements:async g=>phase?[{codes:[{code:marker(g),rewards:'TESTE — código fictício, sem valor de resgate.'}]}]:[],
    send:async(_,g,a)=>{
      assert.equal(phase,1,'Duplicate delivery attempted');
      assert(!sent.has(g));
      const msg=await publishTest(bot,g,a);
      assert.equal(msg.channelId,TEST_CHANNEL);
      assert(extractCodes(msg,g).has(marker(g)));
      sent.add(g);
      console.log('TEST_SENT',g,msg.id);
    },
    onError:e=>errors.push(e)
  });
  try{
    // Let the automatic empty startup tick finish before driving two awaited passes.
    await new Promise(resolve=>setImmediate(resolve));
    for(phase=1;phase<=2;phase++){
      await probe.tick();
      if(errors.length)throw errors[0];
    }
    assert.equal(checked.size,keys.length);
    console.log('REPLAY_OK', [...checked].join(','),'sent',sent.size,'duplicates',0);
  }finally{probe.stop();}
  const initial=new Map();
  startDiscordMonitor(bot,{
    production:false,intervalMs:300000,
    fetchAnnouncements:async g=>{
      const rows=await standaloneAnnouncements(g);
      console.log('SOURCE_OK',g,rows.length);
      return rows;
    },
    baseline:async(_,g,rows)=>{
      const saved=await baseline(bot,g,rows);
      if(!initial.has(g))initial.set(g,rows.flatMap(a=>a.codes.map(c=>c.code.toUpperCase())));
      console.log('BASELINE_OK',g,saved.length);
      return [...saved,...initial.get(g)];
    },
    send:async(_,g,a)=>{
      const msg=await publishTest(bot,g,a);
      console.log('TEST_SOURCE_SENT',g,msg.id);
    },
    onError:e=>console.error('MONITOR_ERROR',e.code||e.name,e.message?.slice(0,100))
  });
  console.log('TEST_MONITOR_STARTED',300000);
}
function fail(e){console.error('PROBE_FAILED',e.code||e.name,e.message?.slice(0,100));client.destroy();process.exitCode=1;}
client.once(Events.ClientReady,()=>main().catch(fail));
client.login(process.env.DISCORD_TOKEN).catch(fail);
