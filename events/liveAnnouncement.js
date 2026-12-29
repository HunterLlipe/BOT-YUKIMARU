'use strict';
const norm = s => (s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
async function inspect(bot) {
  const g=bot.guilds.cache.find(x=>norm(x.name).includes('tavernahunter'));
  if (!g) throw Error('guild');
  const channels=await g.channels.fetch();
  const c=channels.find(x=>x && norm(x.name).includes('expedicaodalive') && norm(x.parent?.name).includes('boletimdataverna'));
  const roles=[...(await g.roles.fetch()).values()].filter(r=>/exped|viajante|desbravador|rover|administrador/.test(norm(r.name)));
  console.log('[live] config',JSON.stringify([g.id,c?.id,roles.map(r=>[r.name,r.id])]));
  if(!c) return;
  const m=(await c.messages.fetch({limit:100})).find(x=>/youtu/i.test(x.content)&&/twitch.tv\//i.test(x.content));
  if(m) console.log('[live] layout',JSON.stringify(m.content.replace(/^.*?(?=\n)/,'TITLE').replace(/https?:\/\/(?:www\.)?(?:youtu\.be|youtube\.com)\/[^\s)>]+/g,'VIDEO').slice(0,400)));
}
module.exports={name:'ready',once:true,execute(bot){inspect(bot).catch(e=>console.warn('[live] check',e.code||e.name));}};
