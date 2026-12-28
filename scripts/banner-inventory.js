'use strict';
const {REST,Routes}=require('discord.js');
const api=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
(async()=>{
 for(const id of ['995700347098107964','894272943117439059','1275281825006223360']){
 const ch=await api.get(Routes.channel(id));console.log('CHANNEL_TYPE',id,ch.type);
 }
 for(const [g,id] of Object.entries({genshin:'1129174644029661184',honkai:'1235116439782821931',zzz:'1052944268559392829'})){
 let before,count=0;
 for(;;){
 const query=new URLSearchParams({limit:'100'});if(before)query.set('before',before);
 const page=await api.get(Routes.channelMessages(id),{query});
 for(const m of page)for(const a of m.attachments){
 count++;
 const label=[a.filename,a.description,m.content].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 console.log('BANNER',g,m.id,a.id,a.filename,a.content_type,a.size,a.width,a.height,JSON.stringify([a.description,m.content].map(x=>x?.slice(0,80))));
 }
 if(page.length<100)break;
 before=page.at(-1).id;
 }
 console.log('SCANNED',g,count);
 }
})().catch(e=>{console.error('SCAN_ERROR',e.code||e.name);process.exitCode=1;});