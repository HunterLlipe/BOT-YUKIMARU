'use strict';
const { EMOJI } = require('./config');

const normalize = value => String(value).normalize('NFD').replace(/\p{Diacritic}/gu, '')
  .replace(/[’‘]/g, "'").replace(/[-‐‑–—]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

const makeRules = entries => new Map(entries.flatMap(([label, emoji, aliases]) =>
  [label, ...aliases].map(alias => [normalize(alias), { label, emoji }])));

// Somente gemas, moeda comum e XP de personagem/arma, não comida,
// materiais de ascensão, talento, resina, artefatos, Bangboos etc.
const RULES = {
  genshin: makeRules([
    ['Gemas Essenciais', EMOJI.primogem, ['Primogem', 'Primogems', 'Gema Essencial']],
    ['Mora', EMOJI.mora, ['Moras']],
    ['EXP do Herói', EMOJI.hero, ["Hero's Wit", 'Heros Wit']],
    ['EXP do Aventureiro', EMOJI.adventurer, ["Adventurer's Experience", 'Adventurers Experience']],
    ['Conselho do Andarilho', null, ["Wanderer's Advice", 'Wanderers Advice']],
    ['Minério de Refinamento Místico', EMOJI.ore, ['Mystic Enhancement Ore', 'Mystic Enhancement Ores']],
    ['Minério de Refinamento Fino', EMOJI.ore, ['Fine Enhancement Ore', 'Fine Enhancement Ores']],
    ['Minério de Refinamento', EMOJI.ore, ['Enhancement Ore', 'Enhancement Ores']]
  ]),
  starrail: makeRules([
    ['Jade Estelar', EMOJI.jade, ['Stellar Jade', 'Stellar Jades', 'Jades Estelares']],
    ['Créditos', EMOJI.credit, ['Credit', 'Credits', 'Crédito']],
    ['Guia do Viajante', EMOJI.guide, ["Traveler's Guide", "Traveller's Guide", 'Travelers Guide']],
    ['Registro de Aventura', EMOJI.log, ['Adventure Log', 'Adventure Logs']],
    ['Encontros de Viagem', null, ['Travel Encounters', 'Travel Encounter']],
    ['Éter Refinado', EMOJI.aether, ['Refined Aether', 'Refined Aethers']],
    ['Éter Condensado', EMOJI.aether, ['Condensed Aether']],
    ['Éter Esparso', EMOJI.aether, ['Sparse Aether', 'Thin Aether']]
  ]),
  zenless: makeRules([
    ['Policromo', EMOJI.polychrome, ['Polychrome', 'Polychromes', 'Policromos']],
    ['Dennies', EMOJI.mora, ['Denny', 'Denni']],
    ['Registro de Investigador Trainee', EMOJI.adventurer, ['Trainee Investigator Log']],
    ['Registro de Investigador Oficial', EMOJI.adventurer, ['Official Investigator Log', 'Official Investigator Logs']],
    ['Registro de Investigador Sênior', EMOJI.hero, ['Senior Investigator Log', 'Senior Investigator Logs']],
    ['Bateria de Motor W', EMOJI.ore, ['W-Engine Battery', 'W-Engine Batteries']],
    ['Fonte de Energia de Motor W', EMOJI.ore, ['W-Engine Power Supply', 'W-Engine Power Supplies']],
    ['Módulo de Energia de Motor W', EMOJI.ore, ['W-Engine Energy Module', 'W-Engine Energy Modules']]
  ])
};

function parseReward(game, input) {
  let name, rawCount;
  if (input && typeof input === 'object') {
    name = input.name ?? input.item;
    rawCount = input.count ?? input.amount ?? input.quantity;
  } else if (typeof input === 'string') {
    const suffix = input.match(/^(.+?)\s*[x×]\s*([\d.,\s]+)$/i);
    const prefix = input.match(/^([\d.,\s]+)\s*[x×]?\s+(.+)$/i);
    if (suffix) [, name, rawCount] = suffix;
    else if (prefix) [, rawCount, name] = prefix;
  }
  if (typeof name !== 'string' || rawCount == null) return null;
  const countText = String(rawCount).trim();
  if (!/^(?:\d+|\d{1,3}(?:[,. ]\d{3})+)$/.test(countText)) return null;
  const count = Number(countText.replace(/[,. ]/g, ''));
  if (!Number.isSafeInteger(count) || count <= 0) return null;
  const rule = RULES[game]?.get(normalize(name));
  return rule ? { ...rule, count } : null;
}

function parseRewards(game, raw) {
  const inputs = Array.isArray(raw) ? raw : typeof raw === 'string'
    ? raw.split(/;|\n|,(?!\d)/) : [];
  const unique = new Map();
  for (const input of inputs) {
    const reward = parseReward(game, input);
    if (reward) unique.set(reward.label, reward);
  }
  return [...unique.values()];
}

function formatRewards(rewards) {
  // Nome preservado para distinguir raridades que reutilizam o mesmo emoji.
  return rewards.map(({ label, emoji, count }) =>
    `${emoji ? emoji + ' ' : ''}x${count.toLocaleString('pt-BR')} ${label}`).join(' • ');
}

module.exports = { parseReward, parseRewards, formatRewards, normalize };
