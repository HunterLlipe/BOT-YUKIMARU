'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {candidates}=require('../core/hoyoCodeCandidates');
for(const [game,slug] of Object.entries({genshin:'genshin',honkai:'hkrpg',zzz:'nap'})){
 test(game+' filters invalid and duplicate candidates',async()=>{
 const fetcher=async url=>({ok:true,json:async()=>url.includes('hoyo-codes.seria.moe')?{codes:[{game:slug,status:'OK',code:'TEST123',rewards:'100'},{game:slug,status:'OK',code:'test123'},{game:slug,status:'EXPIRED',code:'OLD'},{game:'other',status:'OK',code:'OTHER'}]}:{data:{modules:[]}}});
 const result=await candidates(game,fetcher);
 assert.equal(result.length,1);
 assert.equal(result[0].code,'TEST123');
 assert.equal(result[0].verified,false);
 assert.equal(result[0].version,null);
 assert.equal(result[0].expiresAt,null);
 });
}
