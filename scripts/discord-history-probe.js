'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const test='982374337107595294', source='825305660144615444';
const read=(c,id)=>rest.get(Routes.channelMessage(c,id));
(async()=>{
 const ch=await rest.get(Routes.channel(test));
 console.log('TARGET',ch.name,ch.guild_id);
 const refs=[];
 for(const id of ['1587572237249290303','1585719998859575477','1568115647676940371']){
 const m=await read(source,id);
 refs.push(m);
 console.log('FORMAT',id,JSON.stringify([m.content,m.embeds.filter(e=>e.type==='rich'),m.attachments.map(a=>a.filename)]).replace(/https?:[^" ]+/g,'URL').slice(0,1600));
 }
 const banner=await read('1129174644029661184','1235115364359209011');
 const img=banner.attachments.find(a=>a.id==='1235115363994435634');
 if(!img||!/^teste[-_]?comandos$/i.test(ch.name))return;
 const m=refs[2], label='**[TESTE • Prévia de personagem]**';
 const recent=await rest.get(Routes.channelMessages(test),{query:new URLSearchParams({limit:'100'})});
 const send=async(content,files,embeds,n)=>{
 if(recent.some(x=>x.content.startsWith(content.split('\n')[0])&&x.content.includes(label)))return;
 const uploads=await Promise.all(files.map(async a=>{const res=await fetch(a.url);if(!res.ok)throw Error();return {data:Buffer.from(await res.arrayBuffer()),name:a.filename}}));
 const sent=await rest.post(Routes.channelMessages(test),{files:uploads,body:{content,embeds,allowed_mentions:{parse:[]},nonce:'tydrip20270102'+n,enforce_nonce:true}});
 console.log('SENT',sent.id);
 };
 await send(label+' • Banner',[img],[],1);
 await send(label+' • Exemplo histórico\n'+m.content.replace(/<@[^>]+>/g,'').trim(),m.attachments,m.embeds.filter(e=>e.type==='rich'),2);
})().catch(e=>{console.log('TEST_FAIL',e.status,e.code,e.name);process.exitCode=1});
