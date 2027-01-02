'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {games}=require('../core/gameCodes');
const {extractCodes}=require('../core/discordCodeHistory');
const {startDiscordMonitor}=require('../core/discordCodeMonitor');
test('extract only matching game codes',()=>{
 const msg={embeds:[{fields:[{name:'[Código 1]',value:'ABC123\n[Resgate Aqui]('+games.genshin.redeem+'ABC123)'}]}]};
 assert.deepEqual([...extractCodes(msg,'genshin')],['ABC123']);
 assert.equal(extractCodes(msg,'honkai').size,0);
});
test('skip published codes across restart and stop on history error',async()=>{
 const seen=new Set(['OLD']);const sent=[];const errors=[];
 const options={intervalMs:60000,history:async(_,g)=>{if(g==='honkai')throw Error('history unavailable');return new Set(seen);},fetchAnnouncements:async g=>g==='genshin'?[{version:null,codes:[{code:'OLD',rewards:'x1'},{code:'NEW',rewards:'x2'}]}]:[],send:async(_,g,a)=>{for(const c of a.codes){sent.push(c.code);seen.add(c.code);}},onError:e=>errors.push(e)};
 for(let i=0;i<2;i++){const m=startDiscordMonitor({},options);await new Promise(r=>setTimeout(r,30));m.stop();}
 assert.deepEqual(sent,['NEW']);assert.equal(errors.length,2);
});
