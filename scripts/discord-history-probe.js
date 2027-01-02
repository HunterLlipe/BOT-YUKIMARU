'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
async function detail(id,lang="pt-pt"){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
 const j=await res.json();if(!j.data?.post?.post)throw Error('detail '+j.retcode);
 return j.data.post;
}
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;
const d=await detail('46159967');

const target='982374337107595294';
const read=id=>rest.get(Routes.channelMessage(target,id));
const sets=[
['Prova Escarlate','Ao desencadear uma Reação de Redemoinho Estelar, aumenta a Taxa CRIT do portador em **16%** e o Dano da Reação de Redemoinho Estelar causada por ele em **40%** por **10s**.'],
['Coração Forjado','Nos **12s** após o portador desencadear Brilho Estelar ou causar Dano de Brilho Estelar, aumenta o ATQ em **12%** e o Dano de Brilho Estelar de todos os membros próximos da equipe em **50%**.\n\nEsse efeito pode ser desencadeado mesmo quando o portador não for o personagem ativo. O efeito de bônus de Dano de conjuntos de Artefatos iguais não acumula.']];
const fields=sets.map(([name,four],i)=>({name:'◆  __'+name+'__',value:'`2 peças`  ATQ **+18%**.\n\n`4 peças`  '+four+(i===0?'\n\n━━━━━━━━━━━━━━━━━━━━':''),inline:false}));
const embed={title:d.post.subject,color:16172079,fields,image:{url:d.image_list[0].url},footer:{text:'Taverna Hunter',icon_url:(await read('1588885609962020925')).embeds[0].footer.icon_url}};
if(!embed.title.includes('7.0')||!embed.image.url.includes('b5858d1e'))throw Error('fonte');
const banner=(await read('1588885608128843909')).attachments[0];
const r=await fetch(banner.url);if(!r.ok)throw Error('banner');
const send=(suffix,body,files)=>rest.post(Routes.channelMessages(target),{body:{...body,allowed_mentions:{parse:[]},nonce:'art7046159967'+suffix,enforce_nonce:true},files});
const b=await send('b',{},[{name:banner.filename,data:Buffer.from(await r.arrayBuffer())}]);
const n=await send('e',{embeds:[embed]});
const result=await read(n.id),v=result.embeds[0];
console.log('TEST70 verified',b.id,n.id,v.title,v.fields.length,v.fields.every((f,i)=>f.value===fields[i].value&&f.name===fields[i].name),!!v.image,!v.url,result.attachments.length,v.footer.text)
})().catch(e=>console.log('TEST70 error',e.message));