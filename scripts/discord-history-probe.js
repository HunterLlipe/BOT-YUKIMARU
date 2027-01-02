async function detail(id,lang="pt-pt"){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
 const j=await res.json();if(!j.data?.post?.post)throw Error('detail '+j.retcode);
 return j.data.post;
}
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

const d=await detail('46208157');
const body=d.post.content.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const [,y,m,day,h,min]=body.match(/(\d{4})\/(\d\d)\/(\d\d) (\d\d):(\d\d) \(UTC\+8\)/);
const stamp=Date.UTC(+y,+m-1,+day,h-8,+min)/1000;
const [,pc,mobile]=body.match(/PC:\s*(\d+)\s*GB\s*Móvel:\s*(\d+)\s*GB/i);
const matchingImage=d.image_list.find(i=>i.width===1080&&i.height===390).url;
if(d.post.subject!=='Aviso de Manutenção da Versão 7.0'||!body.includes('Inverno Sem Piedade'))throw Error('fonte');
const embed=maintenancePreview({version:'7.0',stamp,pc,mobile,matchingImage,icon:(await read(target,'1588888875785257066')).embeds[0].footer.icon_url});
embed.description='**TESTE • Aviso histórico da versão 7.0**\n\nCaro(a) Viajante,\nA equipe de desenvolvimento programou uma manutenção de **5 horas** para a chegada da versão 7.0, “Inverno Sem Piedade”.\n\nO pré-download permitia baixar parte dos recursos antes da atualização para entrar no jogo mais rapidamente após a manutenção.';
const banner=(await read(target,'1588888874074247168')).attachments[0];
const r=await fetch(banner.url);if(!r.ok)throw Error('banner');
const send=(suffix,body,files)=>rest.post(Routes.channelMessages(target),{body:{...body,allowed_mentions:{parse:[]},nonce:'maint7046208157'+suffix,enforce_nonce:true},files});
const b=await send('b',{},[{name:banner.filename,data:Buffer.from(await r.arrayBuffer())}]);
const n=await send('e',{embeds:[embed]});
const v=(await read(target,n.id)).embeds[0];console.log('MTEST70',b.id,n.id,v.title,v.fields[0].value,v.fields[1].value===embed.fields[1].value,!!v.image)
})().catch(e=>console.log('MTEST70 error',e.message));