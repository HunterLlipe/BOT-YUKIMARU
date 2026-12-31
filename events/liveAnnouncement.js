'use strict';
const norm = s => (s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');

const channelId = 'UCV6HEWwdUu363Cf0juR85GQ';
const games = {
  genshinimpact: ['rotaviajante','hunterviajante','viajante'],
  honkaistarrail: ['hunterdesbravador','rotadesbravador','desbravador'],
  wutheringwaves: ['hunterrover'],
  arknightsendfield: ['hunteradministrador']
};

function splitTitle(title) {
  const suffix = /\s*(?:[|｜│•~—–-])\s*🔴?\uFE0F?\s*live\s+de\s+(.+?)\s*$/iu.exec(title);
  return {
    title: suffix ? title.slice(0,suffix.index).trim() : title.trim(),
    game: norm(suffix?.[1])
  };
}

async function youtube() {
  const response = await fetch('https://www.youtube.com/channel/'+channelId+'/live',{
    signal: AbortSignal.timeout(15000), headers: {'Accept-Language':'pt-BR'}
  });
  if (!response.ok) throw Error('youtube-http-'+response.status);
  const html = await response.text();
  const json = html.match(/ytInitialPlayerResponse\s*=\s*(\{.*?\})\s*;\s*(?:var |<\/script>|window\.|const )/s);
  if (!json) {
    if (/ytInitialData/.test(html) && !response.url.includes('watch?')) return null;
    throw Error('youtube-layout');
  }
  const p = JSON.parse(json[1]);
  const v = p.videoDetails;
  const live = p.microformat?.playerMicroformatRenderer?.liveBroadcastDetails;
  if (!v || v.channelId!==channelId || !/^[\w-]{11}$/.test(v.videoId) ||
      p.playabilityStatus?.status!=='OK' || live?.endTimestamp ||
      !(v.isLive===true || live?.isLiveNow===true)) return null;
  return v;
}

async function twitch(user) {
  const response = await fetch('https://decapi.me/twitch/uptime/'+user,{signal:AbortSignal.timeout(10000)});
  if (!response.ok) throw Error('twitch-http-'+response.status);
  const uptime = (await response.text()).trim();
  return /^(?:\d+ (?:days?|hours?|minutes?|seconds?)(?:,?\s+|$))+$/i.test(uptime);
}

async function history(c) {
  return [...(await c.messages.fetch({limit:100,cache:false})).values()];
}

function template(messages,g) {
  for (const m of messages) {
    if (m.author.id!==g.ownerId && !m.member?.permissions.has('ManageGuild')) continue;
    const t = m.content.match(/https:\/\/(?:www\.)?twitch\.tv\/(hunterl{1,2}ipe)\/?(?=[\s)>?#]|$)/i);
    if (!t || !/youtu(?:be\.com|\.be)\//i.test(m.content)) continue;
    const icons = [...m.content.matchAll(/<a?:\w+:\d+>/g)].map(x=>x[0]);
    const yt = icons.find(x=>/youtube|:yt:/i.test(x));
    const tw = icons.find(x=>/twitch|:ttv:/i.test(x));
    if (yt && tw) return {yt,tw,user:t[1].toLowerCase()};
  }
  throw Error('modelo-ausente');
}

function payload(v,model,roles) {
  const {title,game} = splitTitle(v.title);
  const select = names => {
    const matches = roles.filter(r=>names.includes(norm(r.name)) && !r.managed && !r.permissions.has('Administrator'));
    if (matches.length!==1) throw Error('cargo-'+names[0]);
    return matches[0].id;
  };
  const ids = [select(['expedicoes','expedicao'])];
  if (Object.hasOwn(games,game)) ids.push(select(games[game]));
  const content = [
    title || 'Ao vivo',
    model.yt+' [YouTube](https://www.youtube.com/watch?v='+v.videoId+')',
    model.tw+' [Twitch](https://www.twitch.tv/'+model.user+')',
    ids.map(id=>'<@&'+id+'>').join(' ')
  ].join('\n');
  return {content,allowedMentions:{parse:[],roles:ids},nonce:v.videoId,enforceNonce:true};
}

async function monitor(bot,readYT=youtube,readTW=twitch) {
  const guilds = bot.guilds.cache.filter(g=>norm(g.name).includes('tavernahunter'));
  if (guilds.size!==1) throw Error('servidor');
  const g = guilds.first();
  const liveChannelId = '825598440036630538';
  const c = await g.channels.fetch(liveChannelId);
  if (!c?.isTextBased() || typeof c.send !== 'function' || c.guildId !== g.id) throw Error('canal-id');
  let model;
  const upper = Date.parse('2026-11-02T00:00:00-03:00');
  let before = ((BigInt(upper)-1420070400000n)<<22n).toString();
  const cutoff = Date.parse('2026-09-01T00:00:00-03:00');
  for (;;) {
    const batch = [...(await c.messages.fetch({limit:100,cache:false,...(before?{before}:{})})).values()];
    if (!batch.length) break;
    try { model = template(batch.filter(m=>m.createdTimestamp>=cutoff && m.createdTimestamp<upper),g); break; } catch(e) { if(e.message!=='modelo-ausente') throw e; }
    before = batch[batch.length-1].id;
    if(batch.length<100 || batch[batch.length-1].createdTimestamp<cutoff) break;
  }
  if(!model) throw Error('modelo-ausente-historico-ampliado');
  let last;
  console.log('[live] modelo localizado');
  return async () => {
    const v = await readYT();
    if (!v || last===v.videoId || !await readTW(model.user)) return;
    const data = payload(v,model,[...(await g.roles.fetch()).values()]);
    const exists = (await history(c)).some(m=>m.content.includes(v.videoId) &&
      (m.author.id===bot.user.id || m.author.id===g.ownerId || m.member?.permissions.has('ManageGuild')));
    if (!exists) await c.send(data);
    last = v.videoId;
    console.log('[live]',exists?'já anunciado':'publicado',last);
  };
}

module.exports = {name:'ready',once:true,execute(bot) {
  let check;
  async function poll() {
    try {
      check ??= await monitor(bot);
      await check();
    } catch(e) {
      console.warn('[live]',e.code || e.message?.slice(0,60));
    } finally {
      setTimeout(poll,check?60000:300000).unref();
    }
  }
  poll();
}};
