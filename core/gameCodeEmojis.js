'use strict';
const e=(name,id)=>'<:'+name+':'+id+'>';
const gi={primogem:e('TH_GI_Primogem','1588716701254422708'),mora:e('TH_GI_Mora','1588716704194887851'),characterXp:e('TH_GI_XpRoxa','1588716706950414356'),weaponXp:e('TH_GI_Cristal2','1588716709479719027')};
const hsr={jade:e('TH_HSR_Jade','1588716712469995534'),credits:e('TH_HSR_Creditos','1588716715246755962'),characterXp:e('TH_HSR_GuiaXp','1588716718350532822'),weaponXp:e('TH_HSR_TerXp','1588716721315909742'),fuel:e('TH_HSR_Combustvel','1588716723605995733')};
const zzz={polychrome:e('TH_ZZZ_Policromo','1588716726634418196'),masterTape:e('TH_ZZZ_GravacaoOriginal','1588716729276694578'),boopon:e('TH_ZZZ_Boopon','1588716732833472594'),hamster:e('TH_ZZZ_Hamster','1588716735635263518'),calibrator:e('TH_ZZZ_Calibrador','1588716738210697430'),battery:e('TH_ZZZ_Bateria','1588716744170668265'),dennies:gi.mora,characterXp:gi.characterXp,weaponXp:gi.weaponXp};
const materials=[{"name":"TH_GI_Fragmento","id":"1588716752764670175"},{"name":"TH_GI_MaterialDeArma","id":"1588716749929586819"},{"name":"TH_GI_Talento","id":"1588716746922000384"}];
module.exports={materials,genshin:gi,honkai:hsr,zzz};
