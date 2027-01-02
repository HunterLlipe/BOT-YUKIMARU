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
// Application emoji IDs are scoped to Yukimaru. Match whole names within each game.
const catalog = [
  ["TH_GI_elemento_cryo","1588717748228325477","Cryo|Gelo"],
  ["TH_GI_elemento_anemo","1588717751134986418","Anemo|Vento"],
  ["TH_GI_elemento_geo","1588717754779967519","Geo"],
  ["TH_GI_elemento_dendro","1588717757669707817","Dendro"],
  ["TH_GI_Elixir","1588717760320381050","Elixir Santificador|Sanctifying Elixir|Elixir"],
  ["TH_GI_GeodoDaRecriacao","1588717762392498210","Geodo da Recriação|Geode of Replication|Recreation Geode|Geode of Recreation"],
  ["TH_HSR_SelfModeling_Resin","1588717765391556770","Resina Automodeladora|Self-Modeling Resin|Self-Modelling Resin"],
  ["TH_ZZZ_Atributo_Lumen","1588717767593558141","Lúmen|Lumen"],
  ["TH_ZZZ_Especialidade_Armorer","1588717770504151061","Armorer"],
  ["TH_HSR_Restos","1588717773293355178","Restos de Relíquia|Relic Remains|Restos"],
  ["TH_HSR_LagrimasDosSonhos","1588717776040886477","Lágrimas dos Sonhos|Tears of Dreams|Lágrima dos Sonhos"],
  ["TH_ZZZ_RankS","1588717778573987930","Rank S|S Rank|Agente Rank S|S-Rank Agent"],
  ["TH_ZZZ_Atributo_Vento","1588717780839039029","Vento|Wind"],
  ["TH_ZZZ_Atributo_Raio","1588717783578054927","Raio|Electric|Elétrico"],
  ["TH_ZZZ_Atributo_Eter","1588717787855982653","Éter|Ether"],
  ["TH_ZZZ_Atributo_Fisico","1588717790351720603","Físico|Physical"],
  ["TH_ZZZ_Atributo_Gelo","1588717792922829011","Gelo|Ice"],
  ["TH_ZZZ_Atributo_Fogo","1588717795405992106","Fogo|Fire"],
  ["TH_ZZZ_Especialidade_Assistencia","1588717797775642638","Assistência|Support|Suporte"],
  ["TH_ZZZ_Especialidade_Anomalia","1588717801080758282","Anomalia|Anomaly"],
  ["TH_ZZZ_Especialidade_Ataque","1588717803563651102","Ataque|Attack"],
  ["TH_ZZZ_Especialidade_Atordoador","1588717806038556824","Atordoador|Stun|Atordoamento"],
  ["TH_ZZZ_Especialidade_Defensor","1588717808324182198","Defensor|Defense|Defesa"],
  ["TH_ZZZ_Especialidade_Destruidor","1588717812137070602","Destruidor|Rupture|Ruptura"],
  ["TH_ZZZ_RankA","1588717815349772390","Rank A|A Rank|Agente Rank A|A-Rank Agent"],
  ["TH_ZZZ_ArmaRankB","1588717817887330417","Arma Rank B|B-Rank W-Engine|W-Engine Rank B|Motor-W Rank B|Amplificador Rank B"],
  ["TH_ZZZ_ArmaRankA","1588717820651372866","Arma Rank A|A-Rank W-Engine|W-Engine Rank A|Motor-W Rank A|Amplificador Rank A"],
  ["TH_ZZZ_ArmaRankS","1588717823352508567","Arma Rank S|S-Rank W-Engine|W-Engine Rank S|Motor-W Rank S|Amplificador Rank S"],
  ["TH_HSR_Lost_Crystal","1588717825755717682","Cristal Perdido|Lost Crystal"],
  ["TH_GI_elemento_pyro","1588717828175831192","Pyro|Fogo"],
  ["TH_GI_elemento_electro","1588717831154040852","Electro|Raio"],
  ["TH_GI_elemento_hydro","1588717833607708763","Hydro|Água"],
  ["TH_HSR_Fragmentos","1588717836367298640","Fragmentos|Fragmento|Fragment|Fragments"],
  ["TH_GI_Resina","1588717838493941956","Resina Frágil|Fragile Resin|Resina|Resin"],
  ["TH_GI_MoedaSorte","1588717841631154207","Moeda da Sorte|Lucky Coin|Moeda Sorte"],
  ["TH_GI_Coroa","1588717844890128404","Coroa da Sabedoria|Crown of Insight|Coroa"],
  ["TH_GI_XpArtefato","1588717847574749389","EXP de Artefato|Artifact EXP|Artifact XP|XP de Artefato|Essência Santificadora|Sanctifying Essence|Unção Santificadora|Sanctifying Unction"],
  ["TH_HSR_Elemento_Fogo","1588717850070220863","Fogo|Fire"],
  ["TH_HSR_A_Abundancia","1588717852423356552","A Abundância|Abundance"],
  ["TH_HSR_A_Caca","1588717855321358418","A Caça|Hunt"],
  ["TH_HSR_A_Harmonia","1588717857800462598","A Harmonia|Harmony"],
  ["TH_HSR_A_Erudicao","1588717859960258772","A Erudição|Erudition"],
  ["TH_HSR_A_Inexistencia","1588717862716051507","A Inexistência|Nihility"],
  ["TH_HSR_A_Preservacao","1588717865480101888","A Preservação|Preservation"],
  ["TH_HSR_A_Destruicao","1588717868634079254","A Destruição|Destruction"],
  ["TH_HSR_Elemento_Gelo","1588717871398133780","Gelo|Ice"],
  ["TH_HSR_Elemento_Raio","1588717873709453473","Raio|Lightning"],
  ["TH_HSR_Elemento_Imaginacao","1588717876171514100","Imaginário|Imaginary|Imaginação"],
  ["TH_HSR_Elemento_Quantico","1588717878754943169","Quântico|Quantum"],
  ["TH_HSR_Elemento_Vento","1588717881103880313","Vento|Wind"],
  ["TH_HSR_Elemento_Fisico","1588717883934904532","Físico|Physical"],
  ["TH_HSR_GuiaXp2","1588717888225808464","Guia de EXP 2|Guia XP 2"],
  ["TH_HSR_Rastros","1588717890520227993","Rastros|Rastro|Trace|Traces|Material de Rastros|Trace Material"],
  ["TH_HSR_A_Recordacao","1588717893301051422","A Recordação|Remembrance"],
  ["TH_HSR_A_Euforia","1588717895934943343","A Euforia|Elation"],
  ["TH_GI_ArmaEspada","1588717898229223640","Espada|Sword"],
  ["TH_GI_ArmaCatalisador","1588717900984877212","Catalisador|Catalyst"],
  ["TH_GI_XpVermelha","1588717903547605155","EXP do Aventureiro|Adventurer’s Experience|XP Vermelha"],
  ["TH_GI_BofetadaRoxa","1588717906781409351","Bofetada Roxa"],
  ["TH_GI_ArmaLanca","1588717909361041572","Lança|Polearm"],
  ["TH_GI_ArmaArco","1588717912208838846","Arco|Bow"],
  ["TH_GI_ArmaEspadao","1588717914213843036","Espadão|Claymore"]
];
const compact = value => normalize(value).replace(/[^a-z0-9]/g,'');
const byGame = {genshin:new Map(),honkai:new Map(),zzz:new Map()};
function register(game,alias,icon,label){
 const key=compact(alias);
 if(key) byGame[game].set(key,{icon,label});
}
for(const [game,table] of Object.entries(names)){
 for(const [alias,id] of Object.entries(table)){
  for(const term of [alias,labels[game][id]]) register(game,term,emojis[game][id],labels[game][id]);
 }
}
for(const [name,id,terms] of catalog){
 const [,prefix,...suffix]=name.split('_');
 const game={GI:'genshin',HSR:'honkai',ZZZ:'zzz'}[prefix];
 const icon='<:'+name+':'+id+'>';
 const aliases=terms.split('|');
 for(const term of [name,suffix.join(' '),...aliases]){
  register(game,term,icon,aliases[0]);
  if(suffix[0]==='A') for(const p of ['The ','Caminho ','Path of ']) register(game,p+term,icon,aliases[0]);
  if(/^(elemento|atributo|especialidade)$/i.test(suffix[0])) register(game,suffix[0]+term,icon,aliases[0]);
 }
}
function lookup(game,term){
 const k=compact(term), map=byGame[game];
 return map.get(k) || (k.endsWith('s') && map.get(k.slice(0,-1)));
}
const dishes=new Set(['grace of everwinter','order of the morning','energy-replenishing meal','hoarfrost soup','iridescent aria','sweet madame','adeptus\' temptation','universal peace','come and get it','almond tofu','mondstadt hash brown','pile em up','satisfying salad','delicious sweet madame','frango assado com mel','tentacao de adeptus']);
for(const dish of [...dishes])if(labels.genshin[dish])dishes.add(normalize(labels.genshin[dish]));
function materialEmoji(pattern,fallback){
 const found=emojis.materials.find(e=>pattern.test(normalize(e.name.slice(6)).replace(/_/g,'')));
 return found ? '<:'+found.name+':'+found.id+'>' : fallback;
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
 return parts.map(part=>{
 const p=part.trim().replace(/[’]/g,"'");
 const m=p.match(/^(.+?)\s*\*\s*([\d,]+)$/)||p.match(/^([\d,.]+k?|one|two|three|four|five|six|seven|eight|nine|ten)\s+(.+)$/i);
 if(!m){
  const hit=lookup(game,p);
  if(hit)return hit.icon+' '+hit.label;
  if(game==='genshin' && genshinIcon(normalize(p))==='🍲')return '🍲 '+p;
  return p;
 }
 const star=p.includes('*'), name=m[star?1:2].trim(), q=m[star?2:1].toLowerCase();
 const n=words[q]??(q.endsWith('k')?Number(q.slice(0,-1))*1000:Number(q.replace(/,/g,'')));
 if(!Number.isSafeInteger(n)||n<=0)return p;
 const rawKey=name.toLowerCase().replace(/^["“]|["”]$/g,'').trim();
 const hit=lookup(game,rawKey);
 if(hit){
  const keep=/^(resina|resin|sanctifyingessence|sanctifyingunction|essenciasantificadora|uncaosantificadora|elixir)$/.test(compact(rawKey));
  return hit.icon+' '+(keep?name:hit.label)+' x'+n.toLocaleString('pt-BR');
 }
 const key=[rawKey,rawKey.replace(/s$/,'')].find(k=>Object.hasOwn(aliases,k)||Object.hasOwn(labels[game],k));
 const id=key && (aliases[key]||key);
 const emoji=(id && emojis[game][id]) || (game==='genshin' && genshinIcon(normalize(rawKey)));
 const label=id ? labels[game][id] : name;
 return (emoji?emoji+' ':'')+label+' x'+n.toLocaleString('pt-BR');
 }).join(' · ');
}
module.exports={formatRewards};
