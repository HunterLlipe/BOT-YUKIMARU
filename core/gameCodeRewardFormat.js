'use strict';
const emojis=require('./gameCodeEmojis');
const names={
 genshin:{primogems:'primogem',primogem:'primogem',mora:'mora',"hero's wit":'characterXp','mystic enhancement ore':'weaponXp'},
 honkai:{'stellar jade':'jade',credits:'credits',"traveler's guide":'characterXp','refined aether':'weaponXp',fuel:'fuel'},
 zzz:{polychrome:'polychrome',dennies:'dennies','master tape':'masterTape','boopon':'boopon','senior investigator log':'characterXp','w-engine energy module':'weaponXp','hamster cage pass':'hamster','tuning calibrator':'calibrator','ether battery':'battery'}
};
const words={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
function formatRewards(game,raw){
 if(!names[game]||typeof raw!=='string'||!raw.trim())return null;
 const aliases={...names[game]};
 if(game==='zzz')aliases.denny='dennies';
 if(game==='honkai')aliases["traveler's guides"]='characterXp';
 const parts=raw.includes('*')?raw.split(';'):raw.replace(/,?\s+and\s+/gi,', ').split(/,\s+/);
 return parts.map(part=>{
 const p=part.trim().replace(/[’]/g,"'");
 const m=p.match(/^(.+?)\s*\*\s*([\d,]+)$/)||p.match(/^([\d,.]+k?|one|two|three|four|five|six|seven|eight|nine|ten)\s+(.+)$/i);
 if(!m)return p;
 const star=p.includes('*'), name=m[star?1:2].trim(), q=m[star?2:1].toLowerCase();
 const n=words[q]??(q.endsWith('k')?Number(q.slice(0,-1))*1000:Number(q.replace(/,/g,'')));
 const emoji=emojis[game][aliases[name.toLowerCase()]];
 if(!emoji||!Number.isSafeInteger(n)||n<=0)return p;
 return emoji+' x'+n.toLocaleString('pt-BR');
 }).join(' · ');
}
module.exports={formatRewards};
