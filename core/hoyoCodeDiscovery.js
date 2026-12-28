'use strict';
const ids={genshin:2,honkai:6,zzz:8};
const slugs={genshin:'genshin',honkai:'hkrpg',zzz:'nap'};
async function getJson(url,fetcher=fetch){
 const r=await fetcher(url,{headers:{Accept:'application/json','x-rpc-language':'pt-br'},signal:AbortSignal.timeout(15000)});
 if(!r.ok) throw new Error('HTTP '+r.status);
 return r.json();
}
async function discover(game,fetcher=fetch){
 if(!Object.hasOwn(ids,game)) throw new Error('Jogo inválido');
 const officialUrl='https://bbs-api-os.hoyolab.com/community/painter/wapi/circle/channel/guide/material?game_id='+ids[game];
 const secondaryUrl='https://hoyo-codes.seria.moe/codes?game='+slugs[game];
 const [official,secondary]=await Promise.allSettled([getJson(officialUrl,fetcher),getJson(secondaryUrl,fetcher)]);
 return {game,officialUrl,secondaryUrl,official,secondary};
}
module.exports={discover};
