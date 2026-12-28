'use strict';
const e=(name,id)=>'<:'+name+':'+id+'>';
const gi={primogem:e('TH_GI_Primogem','1529349598479384656'),mora:e('TH_GI_Mora','1529349789093986366'),characterXp:e('TH_GI_XpRoxa','1529349849466535937'),weaponXp:e('TH_GI_Cristal2','1529349766289559692')};
const hsr={jade:e('TH_HSR_Jade','1529709227780603914'),credits:e('TH_HSR_Creditos','1529360328545271831'),characterXp:e('TH_HSR_GuiaXp','1529360103130660894'),weaponXp:e('TH_HSR_TerXp','1529350771215302676'),fuel:e('TH_HSR_Combustvel','1529360779139223703')};
const zzz={polychrome:e('TH_ZZZ_Policromo','1529709634963902525'),masterTape:e('TH_ZZZ_GravacaoOriginal','1529709081206722660'),boopon:e('TH_ZZZ_Boopon','1529709717344096256'),hamster:e('TH_ZZZ_Hamster','1529709618043814008'),calibrator:e('TH_ZZZ_Calibrador','1529709656644128768'),battery:e('TH_ZZZ_Bateria','1529709674285502605'),dennies:gi.mora,characterXp:gi.characterXp,weaponXp:gi.weaponXp};
module.exports={genshin:gi,honkai:hsr,zzz};
