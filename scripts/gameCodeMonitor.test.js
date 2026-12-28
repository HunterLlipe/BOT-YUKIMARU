'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {startMonitor}=require('../core/gameCodeMonitor');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
test('baseline then new code once across polls and restart',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'codes-'));
 const statePath=path.join(dir,'state.json');
 const sent=[],errors=[];
 let codes=['OLD'],stop;
 const bot={channels:{fetch:async()=>({guild:{fetch:async()=>({id:'123',icon:'abc'})},isTextBased:()=>true,send:async p=>sent.push(p)})}};
 const options={statePath,intervalMs:25,onError:e=>errors.push(e),fetchAnnouncements:async game=>game==='genshin'?[{codes:codes.map(code=>({code,rewards:'x1'}))}]:[]};
 async function until(fn){for(let i=0;i<100;i++){if(await fn())return;await wait(20);}throw Error('timeout');}
 try{
 stop=startMonitor(bot,options);
 await until(async()=>{try{return JSON.parse(await fs.readFile(statePath,'utf8'))['initialized:zzz'];}catch{return false;}});
 assert.equal(sent.length,0);
 codes=['OLD','NEW'];
 await until(()=>sent.length===1);
 await wait(100);assert.equal(sent.length,1);
 assert.match(sent[0].embeds[0].fields[0].value,/^NEW\n/);
 stop();await wait(50);stop=startMonitor(bot,options);await wait(100);
 assert.equal(sent.length,1);assert.deepEqual(errors,[]);
 }finally{stop?.();await wait(50);await fs.rm(dir,{recursive:true,force:true});}
});
