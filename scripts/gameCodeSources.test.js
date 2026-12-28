'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createAnnouncementSource}=require('../core/gameCodeSources');
for(const [game,count] of Object.entries({genshin:3,honkai:3,zzz:1})){
 test(game+' matches version and prefers Portuguese artwork',async()=>{
 const sourceUrl='https://www.hoyolab.com/article/123';
 const a={game,version:'5.2',sourceUrl,expiresAt:Math.floor(Date.now()/1000)+3600,codes:Array.from({length:count},(_,i)=>({code:'TEST'+i,rewards:'Recompensa fictícia'}))};
 const art=(version,language)=>({game,version,language,sourceUrl,url:'https://upload-os-bbs.hoyolab.com/'+language+'.png'});
 const source=createAnnouncementSource({findCodes:async()=>[a],findArtwork:async(g,v)=>{assert.equal(g,game);assert.equal(v,'5.2');return [art('5.1','pt-BR'),art('5.2','en'),art('5.2','none'),art('5.2','pt-BR')];}});
 const result=await source(game);
 assert.equal(result.length,1);assert.equal(result[0].codes.length,count);assert.equal(result[0].imageLanguage,'pt-BR');
 });
}
test('no matching artwork means no announcement',async()=>{
 const game='zzz',sourceUrl='https://www.hoyolab.com/article/123';
 const source=createAnnouncementSource({findCodes:async()=>[{game,version:'5.2',sourceUrl,expiresAt:Math.floor(Date.now()/1000)+3600,codes:[{code:'TEST',rewards:'Teste'}]}],findArtwork:async()=>[]});
 assert.deepEqual(await source(game),[]);
});
