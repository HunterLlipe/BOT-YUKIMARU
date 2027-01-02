'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const source='825305660144615444';
const read=(c,id)=>rest.get(Routes.channelMessage(c,id));
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;
const {PermissionsBitField:P}=require('discord.js'),g='825292359960887317',me=await rest.get(Routes.user('@me')),member=await rest.get(Routes.guildMember(g,me.id)),roles=await rest.get(Routes.guildRoles(g)),ch=await rest.get(Routes.channel(source));
let ids=[g,...member.roles],p=new P(roles.filter(r=>ids.includes(r.id)).map(r=>BigInt(r.permissions)));
if(!p.has('Administrator'))for(const group of [[g],member.roles,[me.id]]){const os=ch.permission_overwrites.filter(o=>group.includes(o.id));p.remove(os.map(o=>BigInt(o.deny)));p.add(os.map(o=>BigInt(o.allow)))}
console.log('TVPERM',ch.name,p.has('MentionEveryone'),p.has('SendMessages'),p.has('AttachFiles'));
const d=await (async function detail(id,lang="pt-pt"){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
 const j=await res.json();if(!j.data?.post?.post)throw Error('detail '+j.retcode);
 return j.data.post;
})('47722989');console.log('TVPERM images',d.image_list.map(i=>i.width+'x'+i.height).join(','));
})().catch(e=>console.log('TVPERM error',e.message));