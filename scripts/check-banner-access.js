'use strict';
const {REST,Routes,PermissionFlagsBits:P}=require('discord.js');
const {games}=require('../core/gameCodes');
const guild='825292359960887317';
const api=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
async function run(){
 if(process.env.RAILWAY_ENVIRONMENT_ID!=='194b560f-3201-4077-b23f-502fb1628f7e')throw Error('environment');
 const me=await api.get(Routes.user('@me'));
 const member=await api.get(Routes.guildMember(guild,me.id));
 const roles=await api.get(Routes.guildRoles(guild));
 const channels=await api.get(Routes.guildChannels(guild));
 const ids=new Set([guild,...member.roles]);
 const base=roles.filter(r=>ids.has(r.id)).reduce((p,r)=>p|BigInt(r.permissions),0n);
 const clean=s=>s.toLowerCase().replace(/[^a-z]/g,'');
 for(const role of roles)if(/hunter(viajante|desbravador|proxy)/.test(clean(role.name)))console.log('ROLE',role.name,role.id,role.mentionable);
 for(const c of channels){
  const codes=Object.values(games).some(g=>g.channel===c.id);
  if(!codes&&!/banner/.test(clean(c.name))||![0,5,15].includes(c.type))continue;
  let p=base;
  const ow=c.permission_overwrites||[];
  for(const list of [ow.filter(o=>o.id===guild),ow.filter(o=>o.type===0&&o.id!==guild&&ids.has(o.id)),ow.filter(o=>o.type===1&&o.id===me.id)]){
   for(const o of list)p&=~BigInt(o.deny);
   for(const o of list)p|=BigInt(o.allow);
  }
  const can=b=>Boolean(base&P.Administrator||p&b);
  const view=can(P.ViewChannel);
  let read='untested';
  if(!codes&&view&&can(P.ReadMessageHistory)&&c.type!==15){
   try{const page=await api.get(Routes.channelMessages(c.id),{query:new URLSearchParams({limit:'1'})});read=page.length?'ok':'empty';}catch(e){read=e.status||e.name;}
  }
  console.log('ACCESS',c.name,c.id,JSON.stringify({view,history:view&&can(P.ReadMessageHistory),read,send:view&&can(P.SendMessages),embed:view&&can(P.EmbedLinks),attach:view&&can(P.AttachFiles),mention:view&&can(P.MentionEveryone)}));
 }
 console.log('ACCESS_COMPLETE');
}
run().catch(e=>{console.error('ACCESS_ERROR',e.status||e.code||e.name);process.exitCode=1;});