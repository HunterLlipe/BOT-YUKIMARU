'use strict';
const {candidates}=require('./hoyoCodeCandidates');
const {buildEmbed}=require('./gameCodes');
async function standaloneAnnouncements(game,fetcher=fetch){
 const entries=await candidates(game,fetcher);
 return entries.filter(x=>typeof x.rewardsRaw==='string'&&x.rewardsRaw.trim()).map(x=>{
 const a={game,version:null,expiresAt:null,sourceUrl:x.sourceUrl,verified:false,codes:[{code:x.code,rewards:x.rewardsRaw.trim()}]};
 buildEmbed(game,a);
 return a;
 });
}
module.exports={standaloneAnnouncements};
