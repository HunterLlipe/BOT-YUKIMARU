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

const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const dishes=new Set(['grace of everwinter','order of the morning','energy-replenishing meal','hoarfrost soup','iridescent aria','sweet madame','adeptus\' temptation','universal peace','come and get it','almond tofu','mondstadt hash brown','pile em up','satisfying salad','delicious sweet madame','frango assado com mel','tentacao de adeptus']);
for(const dish of [...dishes])if(labels.genshin[dish])dishes.add(normalize(labels.genshin[dish]));
function materialEmoji(pattern,fallback){
 const cache=global.bot?.guilds?.cache?.get('825292359960887317')?.emojis?.cache;
 const found=cache?.find(e=>{
  if(e.available===false || !/^t[wh]_gi_/i.test(e.name))return false;
  return pattern.test(normalize(e.name.slice(6)).replace(/_/g,''));
 });
 return found ? found.toString() : fallback;
}
function genshinIcon(k){
 if(/^(?:adventurer's experience|wanderer's advice|exp do (?:heroi|aventureiro))$/.test(k))return emojis.genshin.characterXp;
 if(/enhancement ore|minerio de refinamento/.test(k))return emojis.genshin.weaponXp;
 if(/teachings of|guide to|philosophies of|talent (?:book|level-up|material)|ensinamentos de|guia de|filosofias de|livro de talento|material de talento/.test(k))
  return materialEmoji(/^(?:livro(?:de)?talentos?|talentos?|talentbook|livro)$/,'📖');
 if(/weapon ascension|weapon material|material (?:de (?:ascensao )?(?:de )?)?armas?|decarabian|boreal wolf|dandelion gladiator|guyun|mist veiled|aerosiderite|distant sea|narukami|kijin|forest dew|oasis garden|scorching might|ancient chord|sacred dewdrop|pure sacred|blazing sacrificial|delirious|night.wind/.test(k))
  return materialEmoji(/^(?:mat(?:erial)?(?:de)?armas?|ascensao(?:de)?arma|armas?|weaponmaterial)$/,'⚔️');
 if(/(?:agnidus|varunada|vajrada|vayuda|nagadus|shivada|prithiva|prithvi)|^(?:elemental )?fragments?$|^fragmento(?:s)?(?: elemental| de (?:agata|topazio|jade|ametista|turquesa|lazurita|esmeralda))?$/.test(k))
  return materialEmoji(/^fragmentos?$/,'💎');
 if(dishes.has(k)||/\b(?:food|dish|soup|stew|pizza|pancakes?|noodles|salad|sandwich|skewers?|steak|fried rice|burger|cake|dumplings?|sushi|ramen|toast|pudding|omelette|meat rolls?|sopa|prato|comida|ensopado|salada|bolinho|refeicao|bife|sanduiche|macarrao)\b/.test(k))return '🍲';
}
const words={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10};
function formatRewards(game,raw){
 if(!names[game]||typeof raw!=='string'||!raw.trim())return null;
 const aliases={...names[game]};
 if(game==='zzz')aliases.denny='dennies';
 if(game==='honkai')aliases["traveler's guides"]='characterXp';
 const parts=raw.includes('*')?raw.split(';'):raw.replace(/,?\s+and\s+/gi,', ').split(/,\s+/);
 const meals=[];
 const formatted=parts.map(part=>{
 const p=part.trim().replace(/[’]/g,"'");
 const m=p.match(/^(.+?)\s*\*\s*([\d,]+)$/)||p.match(/^([\d,.]+k?|one|two|three|four|five|six|seven|eight|nine|ten)\s+(.+)$/i);
 if(!m){
  if(game==='genshin' && genshinIcon(normalize(p))==='🍲'){meals.push(p);return null;}
  return p;
 }
 const star=p.includes('*'), name=m[star?1:2].trim(), q=m[star?2:1].toLowerCase();
 const n=words[q]??(q.endsWith('k')?Number(q.slice(0,-1))*1000:Number(q.replace(/,/g,'')));
 if(!Number.isSafeInteger(n)||n<=0)return p;
 const rawKey=name.toLowerCase().replace(/^["“]|["”]$/g,'').trim();
 const key=[rawKey,rawKey.replace(/s$/,'')].find(k=>Object.hasOwn(aliases,k)||Object.hasOwn(labels[game],k));
 const id=key && (aliases[key]||key);
 const emoji=(id && emojis[game][id]) || (game==='genshin' && genshinIcon(normalize(rawKey)));
 const label=id ? labels[game][id] : name;
 if(emoji==='🍲'){
  meals.push(label+' x'+n.toLocaleString('pt-BR'));
  return null;
 }
 return (emoji?emoji+' ':'')+label+' x'+n.toLocaleString('pt-BR');
 }).filter(item=>item!==null);
 if(meals.length)formatted.push('🍲 '+meals.join(' · '));
 return formatted.join(' · ');
}
module.exports={formatRewards};
