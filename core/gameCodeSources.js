'use strict';
const {buildEmbed}=require('./gameCodes');
function official(url) {
  try { const u=new URL(url); return u.protocol==='https:' && ['hoyoverse.com','hoyolab.com','mihoyo.com'].some(d=>u.hostname===d||u.hostname.endsWith('.'+d)); } catch {return false;}
}
function createAnnouncementSource({findCodes}) {
  if(typeof findCodes!=='function') throw new Error('Provedor de códigos obrigatório');
  return async game=>{
    const output=[];
    for(const a of await findCodes(game)){
      if(a.game!==game||!official(a.sourceUrl)||(a.expiresAt!=null&&(!Number.isSafeInteger(a.expiresAt)||a.expiresAt<=Date.now()/1000))) continue;
      const {image,imageLanguage,...result}=a;
      buildEmbed(game,result);
      output.push(result);
    }
    return output;
  };
}
module.exports={createAnnouncementSource,official};
