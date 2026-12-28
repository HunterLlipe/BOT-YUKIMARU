'use strict';
const fs = require('node:fs/promises');
const {createHash} = require('node:crypto');
const {games, publish, buildEmbed} = require('./gameCodes');
function startMonitor(bot, {fetchAnnouncements, statePath, intervalMs=300000, bootstrap=true, production=false, onError=console.error}) {
  if (typeof fetchAnnouncements !== 'function' || !statePath) throw new Error('Fonte e armazenamento persistente obrigatórios');
  let busy=false, stopped=false;
  async function tick() {
    if (busy || stopped) return;
    busy=true;
    try {
      let state;
      try { state=JSON.parse(await fs.readFile(statePath,'utf8')); }
      catch(e) { if(e.code!=='ENOENT') throw e; state={}; }
      for(const game of Object.keys(games)) {
        try {
          const announcements=await fetchAnnouncements(game);
          const marker='initialized:'+game;
          if(bootstrap&&!state[marker]) {
            for(const a of announcements) { buildEmbed(game,a); for(const c of a.codes) state[createHash('sha256').update(game+':'+c.code.toUpperCase()).digest('hex')]='baseline'; }
            state[marker]=true;
            await fs.writeFile(statePath+'.tmp',JSON.stringify(state));
            await fs.rename(statePath+'.tmp',statePath);
            continue;
          }
          for(const a of announcements) {
            buildEmbed(game,a);
            const keys=a.codes.map(c=>createHash('sha256').update(game+':'+c.code.toUpperCase()).digest('hex'));
            const codes=a.codes.filter((c,i)=>!state[keys[i]]);
            if(!codes.length) continue;
            // Reserve before sending: uncertain deliveries require manual reconciliation.
            const freshKeys=keys.filter(k=>!state[k]);
            for(const k of freshKeys) state[k]='pending';
            await fs.writeFile(statePath+'.tmp',JSON.stringify(state));
            await fs.rename(statePath+'.tmp',statePath);
            await publish(bot,game,{...a,codes},production);
            for(const k of freshKeys) state[k]='sent';
            await fs.writeFile(statePath+'.tmp',JSON.stringify(state));
            await fs.rename(statePath+'.tmp',statePath);
          }
        } catch(e) { onError(e); }
      }
    } catch(e) { onError(e); } finally {busy=false;}
  }
  const timer=setInterval(tick,intervalMs);
  void tick();
  return ()=>{stopped=true;clearInterval(timer);};
}
module.exports={startMonitor};
