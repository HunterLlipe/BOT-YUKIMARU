'use strict';
const norm = s => (s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');

const channelId = 'UCV6HEWwdUu363Cf0juR85GQ';
const games = {
  genshinimpact: ['hunterviajante'],
  honkaistarrail: ['hunterdesbravador','rotadesbravador','desbravador'],
  wutheringwaves: ['hunterrover'],
  arknightsendfield: ['hunterendministrador','hunterendministador']
};

const patterns = {
  genshinimpact: /\bgenshin(?:\s*impact)?\b/i,
  honkaistarrail: /\b(?:hsrr?|(?:honkai\s*)?star\s*rail)\b/i,
  wutheringwaves: /\b(?:wuwa|wuthering\s*waves)\b/i,
  arknightsendfield: /\b(?:ark\s*end(?:e|field)?|(?:arknights\s*)?endfield)\b/i
};

function matchedGames(title) {
  const words = title.replace(/[^a-z0-9]+/gi,' ');
  return Object.keys(patterns).filter(key=>patterns[key].test(words));
}

// Self-contained PNG author icons, no external emoji permissions required.
const icons = {
  youtube: 'iVBORw0KGgoAAAANSUhEUgAAADAAAAAwAgMAAAAqbBEUAAAACVBMVEUAAAD/AAD///9nGWQeAAAAAXRSTlMAQObYZgAAAntJREFUeAEBcAKP/QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFVVVVVVVVVVUAAAABVVVVVVVVVVVVVAAABVVVVVVVVVVVVVUAABVVVVVVVVVVVVVVQABVVVVVVVVVVVVVVVAAVVVVVVVVVVVVVVVQAFVVVVVVVVVVVVVVUAFVVVVVVVVVVVVVVVQBVVVVVVVVVVVVVVVUAVVVVVVVVVVVVVVVVAFVVVVVVpVVVVVVVVQBVVVVVVapVVVVVVVUAVVVVVVWqlVVVVVVVAFVVVVVVqqlVVVVVVQBVVVVVVaqqlVVVVVUAVVVVVVWqqqVVVVVVAFVVVVVVqqqqVVVVVQBVVVVVVaqqqlVVVVUAVVVVVVWqqqVVVVVVAFVVVVVVqqqVVVVVVQBVVVVVVaqpVVVVVVUAVVVVVVWqlVVVVVVVAFVVVVVVqlVVVVVVVQBVVVVVVaVVVVVVVVUAVVVVVVVVVVVVVVVVAFVVVVVVVVVVVVVVVQBVVVVVVVVVVVVVVVUAFVVVVVVVVVVVVVVUABVVVVVVVVVVVVVVVAAVVVVVVVVVVVVVVVQABVVVVVVVVVVVVVVQAAFVVVVVVVVVVVVVQAAAVVVVVVVVVVVVVQAAAAFVVVVVVVVVVUAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAM/QionkWn5GAAAAAElFTkSuQmCC',
  twitch: 'iVBORw0KGgoAAAANSUhEUgAAADAAAAAwAgMAAAAqbBEUAAAACVBMVEUAAACRRv////9cUaEsAAAAAXRSTlMAQObYZgAAAntJREFUeAEBcAKP/QAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABVVVVVVVVVVVVUAAABVVVVVVVVVVVVVAAABVVVVVVVVVVVVVQAABVVVVVVVVVVVVVUAABVVWqqqqqqqqqpVAABVVVqqqqqqqqqqVQAAVVVaqqqqqqqqqlUAAFVVWqqqqqqqqqpVAABVVVqqqqqqqqqqVQAAVVVaqqqqqqqqqlUAAFVVWqqqVaqlWqpVAABVVVqqqlWqpVqqVQAAVVVaqqpVqqVaqlUAAFVVWqqqVaqlWqpVAABVVVqqqlWqpVqqVQAAVVVaqqpVqqVaqlUAAFVVWqqqVaqlWqpVAABVVVqqqlWqpVqqVQAAVVVaqqpVqqVaqlUAAFVVWqqqVaqlWqpVAABVVVqqqlWqpVqqVQAAVVVaqqpVqqVaqlUAAFVVWqqqqqqqqqlUAABVVVqqqqqqqqqlUAAAVVVaqqqqqqqqlUAAAFVVWqqqqqqqqlUAAABVVVqqqqqqqqlUAAAAVVVaqqqqqqqlUAAAAFVVVVVaqVVVVUAAAABVVVVVWqVVVVUAAAAAVVVVVVqVVVVUAAAAAFVVVVVaVVVVUAAAAAAAAAVVWUAAAAAAAAAAAAAFVVUAAAAAAAAAAAAABVVUAAAAAAAAAAAAAAVVUAAAAAAAAAAAAAAFVUAAAAAAAAAAAAAABVUAAAAAAAAAAAAAAAVUAAAAAAAAAAAAAAAFUAAAAAAAAAAAAAAABUAAAAAAAAAAAAAAAAUAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAy5rIcPFD5qAAAAAElFTkSuQmCC'
};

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
  if (/\boffline\b|not (?:currently )?(?:live|streaming)/i.test(uptime)) return null;
  const units = {day:86400,hour:3600,minute:60,second:1};
  let seconds=0, count=0;
  const extra=uptime.replace(/(\d+)\s*(day|hour|minute|second)s?/gi,(_,n,u)=>{
    seconds+=Number(n)*units[u.toLowerCase()]; count++; return '';
  }).replace(/\band\b|[\s,]/gi,'');
  if (!count || extra) throw Error('twitch-uptime-formato');
  return {start:Date.now()-seconds*1000};
}

async function twitchTitle(user) {
  try {
    const res=await fetch('https://decapi.me/twitch/title/'+user,{signal:AbortSignal.timeout(7000)});
    const t=(await res.text()).trim();
    if(res.ok && t && t.length<=180 && !/offline|error|^</i.test(t)) return t;
  } catch {}
  console.warn('[live] Twitch sem título');
  return 'Hunter Llipe ao vivo na Twitch';
}

async function history(c) {
  return [...(await c.messages.fetch({limit:100,cache:false})).values()];
}

function template(messages,g) {
  for (const m of messages) {
    if (m.author.id!==g.ownerId && !m.member?.permissions.has('ManageGuild')) continue;
    const t = m.content.match(/https:\/\/(?:www\.)?twitch\.tv\/(hunterl{1,2}ipe)\/?(?=[\s)>?#]|$)/i);
    if (!t || !/youtu(?:be\.com|\.be)\//i.test(m.content)) continue;
    return {user:t[1].toLowerCase()};
  }
  throw Error('modelo-ausente');
}

function payload(v,model,roles) {
  const title = v.title.trim();
  const select = names => {
    const matches = roles.filter(r=>names.includes(norm(r.name)) && !r.managed && !r.permissions.has('Administrator'));
    if (matches.length!==1) throw Error('cargo-'+names[0]);
    return matches[0].id;
  };
  const ids = [select(['expedicoes','expedicao'])];
  for (const key of matchedGames(title)) {
    try { ids.push(select(games[key])); }
    catch (e) { console.warn('[live]',e.message); }
  }
  const content = [title || 'Ao vivo',ids.map(id=>'<@&'+id+'>').join(' ')].join('\n');
  const links = [
    ['youtube','YouTube','https://www.youtube.com/watch?v='+v.videoId,0xff0000],
    ['twitch','Twitch','https://www.twitch.tv/'+model.user,0x9146ff]
  ];
  const active = links.filter(([key])=>key==='youtube'?v.videoId:v.tw);
  const files = active.map(([key])=>({name:key+'.png',attachment:Buffer.from(icons[key],'base64')}));
  const embeds = active.map(([key,name,url,color])=>({
    color,...(key==='twitch'?{timestamp:new Date(v.tw.start).toISOString()}:{}),author:{name,url,icon_url:'attachment://'+key+'.png'}
  }));
  return {content,files,embeds,allowedMentions:{parse:[],roles:ids},nonce:v.videoId || "tw"+Math.round(v.tw.start/60000),enforceNonce:true};
}

async function monitor(bot,readYT=youtube,readTW=twitch) {
  const guilds = bot.guilds.cache.filter(g=>norm(g.name).includes('tavernahunter'));
  if (guilds.size!==1) throw Error('servidor');
  const g = guilds.first();
  const liveChannelId = '825598440036630538';
  const c = await g.channels.fetch(liveChannelId);
  if (!c?.isTextBased() || typeof c.send !== 'function' || c.guildId !== g.id) throw Error('canal-id');
  const referenceMessageId = '1532890518999269466';
  let model={user:'hunterllipe'};
  try {
    model=template([await c.messages.fetch({message:referenceMessageId,force:true,cache:false})],g);
  } catch { console.warn('[live] modelo indisponível, usando hunterllipe'); }
  const availableRoles = [...(await g.roles.fetch()).values()];
  const expected = ['expedicoes', ...Object.values(games).flat()];
  const relevant = availableRoles.filter(r=>expected.includes(norm(r.name)) && !r.managed && !r.permissions.has('Administrator'));
  console.log('[live] candidatos Endfield: '+availableRoles.filter(r=>/end|ministr/i.test(norm(r.name))).map(r=>JSON.stringify({name:r.name,id:r.id,managed:r.managed,administrator:r.permissions.has('Administrator')})).join(', '));
  console.log('[live] cargos encontrados: '+relevant.map(r=>r.name).join(', '));
  console.log('[live] cargos específicos ausentes: '+Object.entries(games).filter(([k,names])=>!relevant.some(r=>names.includes(norm(r.name)))).map(([k])=>k).join(', '));
  let current, previous='', lastLog=0;
  const same=(a,b)=>a && b && Math.abs(a.start-b.start)<90000;
  return async () => {
    const results=await Promise.allSettled([readYT(),readTW(model.user)]);
    const status=results.map((r,i)=>(i?'Twitch':'YouTube')+'='+
      (r.status==='rejected'?'erro '+String(r.reason?.message).slice(0,60):r.value?'online':'offline')).join(' ');
    if(status!==previous || Date.now()-lastLog>=900000) {
      console.log('[live]',status); previous=status; lastLog=Date.now();
    }
    const [yt,tw]=results.map(r=>r.value);
    if(!yt && !tw) return;
    const id=yt?.videoId;
    if(current && ((id && current.id && id!==current.id) ||
        (tw && current.tw && !same(tw,current.tw) && !(id && current.id===id)))) current=null;
    if(current && !((id && id===current.id) || same(tw,current.tw))) current=null;
    if(!current) {
      const messages=await history(c);
      for(const m of messages) {
        const own=m.author.id===bot.user.id;
        const links=m.embeds||[];
        const y=links.find(e=>e.author?.name==='YouTube')?.author.url?.split('watch?v=')[1];
        const t=links.find(e=>e.author?.url==='https://www.twitch.tv/'+model.user);
        const saved=t?.timestamp?{start:Date.parse(t.timestamp)}:null;
        const hit=id && (m.content.includes(id)||y===id);
        if(hit && !own && (m.author.id===g.ownerId || m.member?.permissions.has('ManageGuild'))) {
          current={id,tw,manual:true};return;
        }
        if(own && (hit || (same(tw,saved) && !(id && y && id!==y)))) {
          current={id:y||(hit?id:null),tw:saved,msg:m,title:m.content.split('\n<@&')[0]};
          break;
        }
      }
    }
    if(current?.manual) return;
    if(current && (!id || current.id===id) && (!tw || same(tw,current.tw))) return;
    const v={videoId:id||current?.id,tw:tw||current?.tw,
      title:yt?.title||current?.title||await twitchTitle(model.user)};
    const data=payload(v,model,[...(await g.roles.fetch()).values()]);
    let msg;
    if(current) {
      const {nonce,enforceNonce,...edit}=data;
      msg=await current.msg.edit({...edit,attachments:[]});
    } else msg=await c.send(data);
    console.log('[live]',current?'atualizado':'publicado',msg.id);
    current={id:v.videoId,tw:v.tw,title:v.title,msg};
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
