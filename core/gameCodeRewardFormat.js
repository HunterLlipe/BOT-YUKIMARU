'use strict';
const emojis=require('./gameCodeEmojis');
const names={
 genshin:{primogems:'primogem',primogem:'primogem',mora:'mora',"hero's wit":'characterXp','mystic enhancement ore':'weaponXp'},
 honkai:{'stellar jade':'jade',credits:'credits',"traveler's guide":'characterXp','refined aether':'weaponXp',fuel:'fuel'},
 zzz:{polychrome:'polychrome',dennies:'dennies','master tape':'masterTape','boopon':'boopon','senior investigator log':'characterXp','w-engine energy module':'weaponXp','hamster cage pass':'hamster','tuning calibrator':'calibrator','ether battery':'battery'}
};
const labels={
 genshin:{primogem:'Gema Essencial',mora:'Mora',characterXp:'EXP do Herói',weaponXp:'Minério de Refinamento Místico',
 "adventurer's experience":'EXP do Aventureiro','fine enhancement ore':'Minério de Refinamento Fino',
 'grace of everwinter':'Graça do Inverno Eterno','order of the morning':'Ordem da Manhã','energy-replenishing meal':'Refeição Reabastecedora de Energia','hoarfrost soup':'Sopa da Geada','iridescent aria':'Ária Iridescente'},
 honkai:{jade:'Jade Estelar',credits:'Crédito',characterXp:'Guia do Viajante',weaponXp:'Éter Refinado',fuel:'Combustível','lost crystal':'Cristal Perdido'},
 zzz:{polychrome:'Policromo',dennies:'Denny',masterTape:'Gravação Original',boopon:'Boopon',characterXp:'Registro de Investigador Sênior',weaponXp:'Módulo de Energia de Motor-W',hamster:'Passe de Gaiola de Hamster',calibrator:'Calibrador de Afinação',battery:'Bateria de Éter','encrypted master tape':'Gravação Original Criptografada'}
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
 if(!Number.isSafeInteger(n)||n<=0)return p;
 const rawKey=name.toLowerCase().replace(/^["“]|["”]$/g,'').trim();
 const key=[rawKey,rawKey.replace(/s$/,'')].find(k=>Object.hasOwn(aliases,k)||Object.hasOwn(labels[game],k));
 const id=key && (aliases[key]||key);
 const emoji=id && emojis[game][id];
 const label=id ? labels[game][id] : name;
 return (emoji?emoji+' ':'')+label+' x'+n.toLocaleString('pt-BR');
 }).join(' · ');
}
module.exports={formatRewards};
