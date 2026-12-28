'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createAnnouncementSource}=require('../core/gameCodeSources');
for(const [game,count] of Object.entries({genshin:3,honkai:3,zzz:1})){
 test(game+' accepts codes without artwork',async()=>{
 const a={game,version:'5.2',sourceUrl:'https://www.hoyolab.com/article/123',expiresAt:Math.floor(Date.now()/1000)+3600,codes:Array.from({length:count},(_,i)=>({code:'TEST'+i,rewards:'Recompensa fictícia'}))};
 const result=await createAnnouncementSource({findCodes:async()=>[a]})(game);
 assert.equal(result.length,1);assert.equal(result[0].codes.length,count);assert.equal(result[0].image,undefined);
 });
}
test('rejects expired announcements',async()=>{
 const source=createAnnouncementSource({findCodes:async()=>[{game:'zzz',sourceUrl:'https://www.hoyolab.com/article/123',expiresAt:1}]});
 assert.deepEqual(await source('zzz'),[]);
});
