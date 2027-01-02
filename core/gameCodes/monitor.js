'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const { GAMES, TEST_CHANNEL_ID } = require('./config');
const { fetchCodes, fetchNews, fetchCurrentVersion, selectArt } = require('./sources');
const { buildMessage, TEST_PREFIX } = require('./embed');

const INTERVAL_MS = 5 * 60 * 1000;
const MAX_HISTORY_PAGES = 10;
const MAX_CODES_PER_MESSAGE = 3;
const activeMonitors = new WeakSet();

function freshState() {
  return { version: 1, games: Object.fromEntries(Object.keys(GAMES)
    .map(game => [game, { initialized: false, seen: [] }])) };
}

async function loadState(filename) {
  try {
    const data = JSON.parse(await fs.readFile(filename, 'utf8'));
    if (data.version !== 1 || !data.games) throw new Error('Versão de estado inválida');
    for (const game of Object.keys(GAMES)) {
      const saved = data.games[game];
      if (typeof saved?.initialized !== 'boolean' || !Array.isArray(saved.seen) ||
          saved.seen.some(code => typeof code !== 'string')) throw new Error('Estado de códigos inválido');
    }
    return data;
  } catch (error) {
    if (error.code === 'ENOENT') return freshState();
    // Não voltar silenciosamente ao estado inicial após corrupção.
    throw error;
  }
}

async function saveState(filename, state) {
  await fs.mkdir(path.dirname(filename), { recursive: true });
  const temporary = filename + '.tmp';
  await fs.writeFile(temporary, JSON.stringify(state, null, 2), { mode: 0o600 });
  await fs.rename(temporary, filename);
}

function readSentCodes(message, game, botId) {
  if (message.author?.id !== botId || message.content !== TEST_PREFIX + GAMES[game].name) return [];
  const codes = [];
  for (const embed of message.embeds ?? []) {
    for (const field of embed.fields ?? embed.data?.fields ?? []) {
      if (!/^\[Código \d+\]$/.test(field.name)) continue;
      const code = String(field.value).split('\n')[0];
      if (/^[A-Za-z0-9_-]{4,64}$/.test(code)) codes.push(code.toUpperCase());
    }
  }
  return codes;
}

async function recoverHistory(channel, botId, state) {
  let before;
  for (let page = 0; page < MAX_HISTORY_PAGES; page++) {
    const messages = await channel.messages.fetch({ limit: 100, ...(before ? { before } : {}) });
    if (!messages.size) break;
    for (const message of messages.values()) {
      for (const game of Object.keys(GAMES)) {
        const recovered = readSentCodes(message, game, botId);
        if (recovered.length) {
          state.games[game].initialized = true;
          state.games[game].seen = [...new Set([...state.games[game].seen, ...recovered])];
        }
      }
      before = message.id;
    }
    if (messages.size < 100) break;
  }
}

function statePath(env = process.env) {
  const root = env.RAILWAY_VOLUME_MOUNT_PATH || process.cwd();
  return env.GAME_CODES_STATE_FILE || path.join(root, '.yukimaru-game-codes', 'test-state.json');
}

function createMonitor(bot, options = {}) {
  const env = options.env ?? process.env;
  const filename = options.filename ?? statePath(env);
  const codeSource = options.fetchCodes ?? fetchCodes;
  const newsSource = options.fetchNews ?? fetchNews;
  const versionSource = options.fetchCurrentVersion ?? fetchCurrentVersion;
  const logger = options.logger ?? console;
  let state;
  let channel;
  let busy = false;
  const restoredWithoutState = new Set();
  const log = (...args) => logger.log('[game-codes]', ...args);
  const warn = (...args) => logger.warn('[game-codes]', ...args);

  async function ensureReady() {
    if (state && channel) return;
    const destination = await bot.channels.fetch(TEST_CHANNEL_ID);
    if (!destination || destination.id !== TEST_CHANNEL_ID ||
        typeof destination.send !== 'function' || typeof destination.messages?.fetch !== 'function') {
      throw new Error('Canal exclusivo de testes indisponível');
    }
    const loaded = await loadState(filename);
    // Historial do Discord também recupera envio bem-sucedido seguido de falha
    // de gravação local/reinício. Se não puder ler, não arriscar duplicatas.
    const initial = Object.fromEntries(Object.keys(GAMES).map(game=>[game,loaded.games[game].initialized]));
    await recoverHistory(destination, bot.user.id, loaded);
    for (const game of Object.keys(GAMES)) {
      if (!initial[game] && loaded.games[game].initialized) restoredWithoutState.add(game);
    }
    await saveState(filename, loaded);
    state = loaded;
    channel = destination;
  }

  async function pollGame(game) {
    const current = state.games[game];
    const seen = new Set(current.seen);
    const all = await codeSource(game);
    if (restoredWithoutState.has(game) && all.length) {
      // Perda do arquivo local em um novo deploy: o histórico confirma que o
      // teste já ocorreu. Recriar a linha de base sem reenviar a lista antiga.
      all.forEach(code => code.keys.forEach(k => seen.add(k)));
      current.seen = [...seen];
      await saveState(filename, state);
      restoredWithoutState.delete(game);
      return 0;
    }
    const pending = all.filter(c => !c.keys.some(k => seen.has(k)));
    if (!pending.length) return 0;
    const news = await newsSource(game);
    let version = null;
    try { version = await versionSource(game); }
    catch (error) { warn(game, 'versão atual indisponível:', error.message); }
    const byArt = new Map();
    for (const code of pending) {
      const art = selectArt(game, news, code, Date.now(), version);
      if (!art) continue; // Sem imagem confirmada, aguardar próxima consulta.
      const group = byArt.get(art.image) ?? { art: { ...art, confirmedCodes: [] }, codes: [] };
      group.codes.push(code);
      if (art.mentionsCode) group.art.confirmedCodes.push(code.code);
      byArt.set(art.image, group);
    }
    if (!byArt.size) {
      warn(game, 'sem anúncio oficial localizado com imagem em português; publicação adiada');
      return 0;
    }
    // No primeiro teste, apenas uma amostra de até três códigos por jogo.
    // Os demais já existentes formam a linha de base; não inundar o canal.
    const initial = !current.initialized;
    let sent = 0;
    for (const { art, codes } of byArt.values()) {
      const unique = [];
      const queued = new Set();
      for (const code of codes) {
        if (code.keys.some(key => seen.has(key) || queued.has(key))) continue;
        unique.push(code);
        code.keys.forEach(key => queued.add(key));
      }
      while (unique.length) {
        const batch = unique.splice(0, MAX_CODES_PER_MESSAGE);
        const footerIcon = env.GAME_CODES_FOOTER_ICON_URL || channel.guild?.iconURL?.();
        const payload = buildMessage(game, batch, art, {
          footerIcon, banner: env[GAMES[game].bannerEnv]
        });
        if (channel.id !== TEST_CHANNEL_ID) throw new Error('Bloqueio de segurança: destino incorreto');
        await channel.send(payload);
        for (const code of batch) code.keys.forEach(key => seen.add(key));
        if (initial) all.forEach(code => code.keys.forEach(key => seen.add(key)));
        current.initialized = true;
        current.seen = [...seen];
        await saveState(filename, state);
        sent += batch.length;
        if (initial) return sent;
      }
    }
    return sent;
  }

  async function tick() {
    // Nesta versão NÃO existe modo oficial. O único modo aceito é test.
    if (env.GAME_CODES_MODE !== 'test' || busy) return {};
    busy = true;
    const result = {};
    try {
      await ensureReady();
      for (const game of Object.keys(GAMES)) {
        try {
          result[game] = await pollGame(game);
          log(game, `${result[game]} código(s) enviado(s)`);
        } catch (error) {
          warn(game, error.message);
          result[game] = null;
        }
      }
      return result;
    } catch (error) {
      warn('monitor parado neste ciclo:', error.message);
      return result;
    } finally {
      busy = false;
    }
  }
  return { tick };
}

function start(bot, env = process.env) {
  if (env.GAME_CODES_MODE !== 'test' || activeMonitors.has(bot)) return;
  activeMonitors.add(bot);
  const monitor = createMonitor(bot, { env });
  void monitor.tick();
  setInterval(() => void monitor.tick(), INTERVAL_MS).unref();
}

module.exports = { start, createMonitor, loadState, saveState, freshState, readSentCodes, statePath };
