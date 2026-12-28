'use strict';
const emojis=require('./gameCodeEmojis');
const names={
 genshin:{primogems:'primogem',primogem:'primogem',mora:'mora',"hero's wit":'characterXp','mystic enhancement ore':'weaponXp'},
 honkai:{'stellar jade':'jade',credits:'credits',"traveler's guide":'characterXp','refined aether':'weaponXp',fuel:'fuel'},
 zzz:{polychrome:'polychrome',dennies:'dennies','master tape':'masterTape','boopon':'boopon','senior investigator log':'characterXp','w-engine energy module':'weaponXp','hamster cage pass':'hamster','tuning calibrator':'calibrator','ether battery':'battery'}
};
function formatRewards(game,raw){
 if(!names[game]||typeof raw!=='string'||!raw.trim())return null;
 return raw.replace(/\b(?:[\w'-]+(?: [\w'-]+)*?)\b/g,word=>emojis[game][names[game][word.toLowerCase()]]||word);
}
module.exports={formatRewards};
