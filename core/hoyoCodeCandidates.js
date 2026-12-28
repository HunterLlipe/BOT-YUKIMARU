'use strict';
const {discover}=require('./hoyoCodeDiscovery');
const slugs={genshin:'genshin',honkai:'hkrpg',zzz:'nap'};
async function candidates(game,fetcher=fetch){
 const result=await discover(game,fetcher);
 const r=result.secondary;
 if(r.status!=='fulfilled') throw r.reason;
 if(!Array.isArray(r.value.codes)) throw new Error('Formato inesperado');
 const seen=new Set();
 return r.value.codes.filter(x=>x.game===slugs[game]&&x.status==='OK'&&typeof x.code==='string'&&/^[A-Za-z0-9]+$/.test(x.code)&&!seen.has(x.code.toUpperCase())&&seen.add(x.code.toUpperCase())).map(x=>({game,code:x.code,rewardsRaw:x.rewards||null,version:null,expiresAt:null,sourceUrl:result.secondaryUrl,verified:false}));
}
module.exports={candidates};
