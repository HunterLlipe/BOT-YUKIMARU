'use strict';
const { GAMES } = require('./config');
const { parseRewards, normalize } = require('./rewards');

const API = 'https://api.ennead.cc';
const CODE = /^[A-Za-z0-9_-]{4,64}$/;
// Fonte complementar oficial de códigos temporários divulgados no HoYoLAB.
// IDs de itens identificados pelo CDN oficial; são dados públicos e não segredos.
const OFFICIAL_GAMES = { genshin: 2, starrail: 6, zenless: 8 };
const OFFICIAL_REWARD_IDS = {
  genshin: {
    '150a941de99e21fc96dce97cde2dae22_1631694835879620915': 'Primogem',
    '46de1e881b5dff638969aed85850e388_7373589751062039567': "Hero's Wit",
    '503abf5f2f2c8b2013dde0f2197fc9ac_3214074117670348863': 'Mora',
    'd3eb1267f27bead29907cb279d4365ab_4473305467748929436': 'Mystic Enhancement Ore'
  },
  starrail: {
    '77cb5426637574ba524ac458fa963da0_6409817950389238658': 'Stellar Jade',
    '7cb0e487e051f177d3f41de8d4bbc521_2556290033227986328': 'Refined Aether',
    '508229a94e4fa459651f64c1cd02687a_6307505132287490837': "Traveler's Guide",
    '0b12bdf76fa4abc6b4d1fdfc0fb4d6f5_4521150989210768295': 'Credit'
  },
  zenless: {
    'cd6682dd2d871dc93dfa28c3f281d527_6175554878133394960': 'Dennies',
    '8609070fe148c0e0e367cda25fdae632_208324374592932270': 'Polychrome',
    '6ef3e419022c871257a936b1857ac9d1_411767156105350865': 'W-Engine Energy Module',
    '86e1f7a5ff283d527bbc019475847174_5751095862610622324': 'Senior Investigator Log'
  }
};
function expiry(raw) {
  // Nunca calcular um vencimento a partir da data de publicação.
  if (raw == null || raw === '') return null;
  const numeric = typeof raw === 'number' || /^\d+$/.test(String(raw));
  // Uma data sem fuso/horário não permite afirmar a hora de término.
  if (!numeric && !/T.*(?:Z|[+-]\d\d:\d\d)$/i.test(String(raw))) return null;
  const n = numeric ? Number(raw) * (Number(raw) < 1e12 ? 1000 : 1) : Date.parse(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n / 1000) : null;
}

function parseCodes(game, data, now = Date.now()) {
  const rows = Array.isArray(data) ? data : data?.active;
  if (!Array.isArray(rows)) throw new Error('Formato inesperado da API de códigos');
  const unique = new Map();
  for (const row of rows) {
    if (!row || typeof row.code !== 'string' || !CODE.test(row.code)) continue;
    // O endpoint já exclui os códigos regionais conhecidos; rejeitar qualquer
    // restrição explícita a regiões diferentes da América/global.
    const region = normalize(row.region ?? row.server ?? '');
    if (region && !/^(?:global|all|america|americas|us|na)$/.test(region)) continue;
    if (row.active === false || /expired|invalid|inactive/i.test(String(row.status ?? ''))) continue;
    const expires = expiry(row.expires_at ?? row.expiration ?? row.expiry ?? row.end_time);
    if (expires && expires <= Math.floor(now / 1000)) continue;
    const rewards = parseRewards(game, row.rewards ?? row.reward);
    if (!rewards.length) continue;
    const variants = Array.isArray(row.variants) ? row.variants.filter(v => typeof v === 'string' && CODE.test(v)) : [];
    const keys = [...new Set([row.code, ...variants].map(v => v.toUpperCase()))];
    const key = keys[0];
    if (!unique.has(key)) unique.set(key, { code: row.code, keys, rewards, expires });
  }
  return [...unique.values()];
}

async function getJSON(url, fetcher = fetch, extraHeaders = {}) {
  const response = await fetcher(url, {
    signal: AbortSignal.timeout(15000),
    headers: { accept: 'application/json', 'user-agent': 'Yukimaru-CodeMonitor/1.0', ...extraHeaders },
    redirect: 'error'
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

function parseOfficialCodes(game, data, now = Date.now()) {
  if (data?.retcode !== 0 || !Array.isArray(data?.data?.modules)) throw new Error('Formato inesperado do HoYoLAB');
  const result = [];
  for (const module of data.data.modules) {
    const group = module.exchange_group;
    if (!Array.isArray(group?.bonuses)) continue;
    for (const bonus of group.bonuses) {
      if (bonus.code_status !== 'ON' || !Array.isArray(bonus.icon_bonuses)) continue;
      const rewards = bonus.icon_bonuses.flatMap(item => {
        const hash = Object.keys(OFFICIAL_REWARD_IDS[game]).find(id => String(item.icon_url).includes(id));
        return hash ? [{ name: OFFICIAL_REWARD_IDS[game][hash], amount: item.bonus_num }] : [];
      });
      const parsed = parseCodes(game, [{ code: bonus.exchange_code, rewards,
        expires_at: bonus.expires_at ?? bonus.expire_time ?? bonus.end_time }], now);
      // Uma versão só é atribuída se aparecer no título textual do próprio grupo.
      const version = getVersion(group.title ?? module.title ?? '');
      for (const code of parsed) result.push({ ...code, official: true, version });
    }
  }
  return result;
}

async function fetchCodes(game, fetcher = fetch) {
  let official = [], community = [], successes = 0;
  try {
    const url = 'https://bbs-api-os.hoyolab.com/community/painter/wapi/circle/channel/guide/material?game_id=' + OFFICIAL_GAMES[game];
    official = parseOfficialCodes(game, await getJSON(url, fetcher, {
      'x-rpc-app_version': '2.42.0', 'x-rpc-client_type': '4', 'x-rpc-language': 'pt-pt'
    }));
    successes++;
  } catch (error) { console.warn('[game-codes] HoYoLAB', game, error.message); }
  // A consulta comunitária cobre também campanhas, brindes e códigos fora da transmissão.
  try {
    community = parseCodes(game, await getJSON(`${API}/mihoyo/${game}/codes`, fetcher));
    successes++;
  } catch {
    try {
      community = parseCodes(game, await getJSON(`${API}/codes/${game}`, fetcher));
      successes++;
    } catch (error) { console.warn('[game-codes] Ennead', game, error.message); }
  }
  if (!successes) throw new Error('Todas as fontes de códigos falharam');
  // Preferir dados da fonte oficial para o mesmo código. Manter variantes
  // agrupadas pela API comunitária; jamais publicar duas variantes como brindes distintos.
  const merged = [];
  const used = new Set();
  for (const code of official) {
    const sibling = community.find(item => item.keys.some(key => code.keys.includes(key)));
    const keys = [...new Set([...code.keys, ...(sibling?.keys ?? [])])];
    if (keys.some(key => used.has(key))) continue;
    keys.forEach(key => used.add(key));
    merged.push({ ...code, keys, expires: code.expires ?? sibling?.expires ?? null });
  }
  for (const code of community) {
    if (code.keys.some(key => used.has(key))) continue;
    code.keys.forEach(key => used.add(key));
    merged.push(code);
  }
  return merged;
}

function officialURL(value, article = false) {
  if (typeof value !== 'string') return false;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
    const host = url.hostname;
    if (article) return host === 'www.hoyolab.com' && /^\/article\/\d+\/?$/.test(url.pathname)
      || host.endsWith('.hoyoverse.com') && /\/news\//.test(url.pathname);
    return /(?:^|\.)(?:hoyolab\.com|hoyoverse\.com|mihoyo\.com)$/.test(host);
  } catch { return false; }
}

function getVersion(title) {
  // Inclui numeração convencional e títulos oficiais do tipo "Luna III".
  const match = String(title).match(/\bvers[aã]o\s+((?:\d+\.\d+(?:\.\d+)?)|(?:Luna\s+[IVXLCDM]+))\b/i);
  return match?.[1] ?? null;
}

function selectArt(game, rows, code, now = Date.now(), currentVersion = null) {
  const value = typeof code === 'string' ? code : code?.code;
  const explicitVersion = typeof code === 'object' ? code.version : null;
  if (!Array.isArray(rows)) return null;
  const candidates = rows.flatMap(row => {
    if (!row || typeof row.title !== 'string') return [];
    const title = row.title.normalize('NFC');
    const version = getVersion(title);
    const normalized = normalize(title);
    // Só a localização portuguesa; nenhum fallback para a lista em inglês.
    // O título precisa identificar explicitamente uma versão e o anúncio geral.
    // Evitar capa de concurso, evento pontual ou manutenção genérica.
    const promotional = /^(?:[^:]{0,35}: )?(?:previa (?:do programa especial )?da versao|programa especial da versao|transmissao especial da versao|destaques da versao|visao geral da versao|trailer da versao)/.test(normalized);
    const update = /^(?:descricao de |anuncio de |detalhes da )?atualizacao da versao/.test(normalized);
    const editorial = promotional || update;
    const region = normalize(row.lang ?? row.language ?? 'pt-pt');
    if (!version || !editorial || !['pt pt', 'pt br', 'pt'].includes(region) ||
        !officialURL(row.banner) || !officialURL(row.url, true)) return [];
    const published = Number(row.created_at);
    const millis = published < 1e12 ? published * 1000 : published;
    if (!Number.isFinite(millis) || millis > now || now - millis > 75 * 86400000) return [];
    const description = String(row.description ?? '');
    const mentionsCode = Boolean((value && description.toUpperCase().split(/[^A-Z0-9_-]+/).includes(value.toUpperCase())) || explicitVersion === version);
    return [{ version, image: row.banner, article: row.url, millis, mentionsCode, title, promotional, update }];
  });
  const confirmed = candidates.filter(item => item.mentionsCode);
  // Códigos avulsos usam a arte da versão JÁ disponível, não da próxima prévia.
  // Em uma transmissão, a versão explícita ou o próprio código na notícia
  // prevalecem sobre a versão atual.
  const eligible = confirmed.length ? confirmed : currentVersion
    ? candidates.filter(item => normalize(item.version) === normalize(currentVersion))
    : candidates.filter(item => item.update);
  if (!eligible.length) return null;
  // Dentro da mesma versão, preferir a arte promocional ao aviso técnico.
  const latest = eligible.sort((a,b)=>b.millis-a.millis)[0];
  return eligible.filter(item => item.version === latest.version)
    .sort((a,b)=>Number(b.promotional)-Number(a.promotional)||b.millis-a.millis)[0];
}
async function fetchCurrentVersion(game, fetcher = fetch, now = Date.now()) {
  const data = await getJSON(`${API}/mihoyo/${game}/calendar?lang=pt-pt`, fetcher);
  if (!Array.isArray(data?.banners)) return null;
  const time = Math.floor(now/1000);
  const active = data.banners.filter(b=>typeof b.version==='string' && b.start_time <= time &&
    Number.isFinite(b.end_time) && b.end_time > time && !b.state?.includes('NOT_START'));
  return active.sort((a,b)=>b.start_time-a.start_time)[0]?.version?.split('~')[0] ?? null;
}

async function fetchNews(game, fetcher = fetch) {
  if (!GAMES[game]) throw new Error('Jogo desconhecido');
  // A API documenta "pt-pt" como o identificador da localização portuguesa HoYoLAB.
  // Nenhuma consulta em inglês. Fontes oficiais fornecem a arte via banner.
  const results = [];
  for (const type of ['info', 'notices', 'events']) {
    try {
      const rows = await getJSON(`${API}/mihoyo/${game}/news/${type}?lang=pt-pt`, fetcher);
      if (Array.isArray(rows)) results.push(...rows);
    } catch (error) {
      console.warn(`[game-codes] notícia ${game}/${type}: ${error.message}`);
    }
  }
  return results;
}

module.exports = { parseCodes, parseOfficialCodes, fetchCodes, fetchNews, fetchCurrentVersion, selectArt, getVersion, officialURL, expiry };
