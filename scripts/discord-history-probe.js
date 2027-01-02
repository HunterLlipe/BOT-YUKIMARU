'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const source='825305660144615444';
const read=(c,id)=>rest.get(Routes.channelMessage(c,id));
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;
const channels=await rest.get(Routes.guildChannels('825292359960887317'));
console.log('ARTREF channel',channels.filter(c=>c.name.includes('teste-comandos')).map(c=>c.id).join(','));
const m=await read(source,'1580055473888166030');

const target='982374337107595294';
if(!channels.some(c=>c.id===target&&c.name.includes('teste-comandos')))throw Error('target');

const id='1588885609962020925',old=await read(target,id),e=m.embeds[0];
if(old.embeds[0].title!==e.title)throw Error('titulo');
const fields=e.fields.map(({name,value},i)=>{
const parts=value.split(/\*\*Conjunto de [24] Peças:\*\*\s*/);
if(parts.length!==3)throw Error('estrutura');
const four=parts[2].trim().replace(/\. (?=Ao possuir|Quando o portador for|Depois que)/g,'.\n\n');
return {name:'◆  __'+name+'__',value:'`2 peças`  '+parts[1].trim()+'\n\n`4 peças`  '+four+(i===0?'\n\n━━━━━━━━━━━━━━━━━━━━':''),inline:false};
});
const embed={title:e.title,color:e.color,fields,image:{url:e.image.url},footer:{text:e.footer.text,icon_url:e.footer.icon_url}};
await rest.patch(Routes.channelMessage(target,id),{body:{embeds:[embed],allowed_mentions:{parse:[]}}});
const v=(await read(target,id)).embeds[0];
console.log('ARTREFINE',id,v.fields.length,v.fields.every((f,i)=>f.name===fields[i].name&&f.value===fields[i].value),!!v.image,!v.url,v.footer.text)
})().catch(e=>console.log('ARTREFINE error',e.message));