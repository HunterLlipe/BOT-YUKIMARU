function maintenancePreview({version,stamp,pc,mobile,matchingImage,icon}){
 const fields=[];
 if(Number.isSafeInteger(stamp)&&stamp>0)fields.push({name:'Início da manutenção',value:'<t:'+stamp+':F> • <t:'+stamp+':R>',inline:false});
 const sizes=[['PC',pc],['Dispositivos móveis',mobile]].filter(([,v])=>/^\d+(?:[.,]\d+)?$/.test(String(v))&&Number(String(v).replace(',','.'))>0).map(([k,v])=>'**'+k+'** — '+String(v).replace('.',',')+' GB');
 if(sizes.length)fields.push({name:'[Descrição do pré-download]',value:'Espaço estimado para o pré-download\n'+sizes.join('\n'),inline:false});
 return {title:'Aviso de Manutenção da Versão '+version,description:'Caro(a) Viajante,\nA equipe de desenvolvimento realizará uma manutenção para atualizar o jogo para a versão '+version+'.'+(sizes.length?'\n\nVocê pode baixar parte dos recursos com antecedência para entrar no jogo mais rapidamente após a manutenção.':''),fields,color:15695665,image:{url:matchingImage||'https://upload-os-bbs.hoyolab.com/upload/2026/06/26/0/99f9c7235fc4754ba50560467adbb166_3114265298582189115.jpeg'},footer:{text:'Taverna Hunter',icon_url:icon}};
}
'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const source='825305660144615444';
const read=(c,id)=>rest.get(Routes.channelMessage(c,id));
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;

const target='982374337107595294';
const ref=(await read(source,'1567028407408140390')).embeds[0];
const stamp=Math.floor(Date.now()/1000)+3600;
const embed=maintenancePreview({version:'7.2',stamp,pc:8,mobile:3,icon:ref.footer.icon_url});
embed.description='**TESTE • Horário simulado**\n\n'+embed.description;
const banner=(await read('1129174644029661184','1235115474325340160')).attachments[0];
const r=await fetch(banner.url);if(!r.ok)throw Error('banner');
const send=(suffix,body,files)=>rest.post(Routes.channelMessages(target),{body:{...body,allowed_mentions:{parse:[]},nonce:'maint1567028407408140'+suffix,enforce_nonce:true},files});
const b=await send('b',{},[{name:banner.filename,data:Buffer.from(await r.arrayBuffer())}]);
const n=await send('e',{embeds:[embed]});
const v=(await read(target,n.id)).embeds[0];console.log('MTEST72',b.id,n.id,v.title,v.fields[0].value,v.fields[1].value===embed.fields[1].value,!!v.image)
})().catch(e=>console.log('MTEST72 error',e.message));