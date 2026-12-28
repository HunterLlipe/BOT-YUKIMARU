'use strict';
const {buildEmbed}=require('./gameCodes');
function official(url) {
  try { const u=new URL(url); return u.protocol==='https:' && ['hoyoverse.com','hoyolab.com','mihoyo.com'].some(d=>u.hostname===d||u.hostname.endsWith('.'+d)); } catch {return false;}
}
function createAnnouncementSource({findCodes,findArtwork}) {
  if(typeof findCodes!=='function'||typeof findArtwork!=='function') throw new Error('Dois provedores obrigatórios');
  return async game=>{
    const output=[];
    for(const a of await findCodes(game)){
      if(a.game!==game||!official(a.sourceUrl)||!Number.isSafeInteger(a.expiresAt)||a.expiresAt<=Date.now()/1000) continue;
      const candidates=await findArtwork(game,a.version);
      const eligible=candidates.filter(x=>x.game===game&&x.version===a.version&&official(x.sourceUrl)&&official(x.url)&&['pt-BR','none'].includes(x.language));
      const art=eligible.find(x=>x.language==='pt-BR')||eligible.find(x=>x.language==='none');
      if(!art) continue;
      const result={...a,image:art.url,imageLanguage:art.language};
      buildEmbed(game,result);
      output.push(result);
    }
    return output;
  };
}
module.exports={createAnnouncementSource,official};
