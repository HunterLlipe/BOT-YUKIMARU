'use strict';
const { GAMES } = require('./config');
const { formatRewards } = require('./rewards');
const { officialURL } = require('./sources');

const TEST_PREFIX = '🧪 TESTE AUTOMÁTICO — ';
function redeemLink(game, code) {
  const url = new URL(GAMES[game].redeem);
  url.searchParams.set('code', code);
  return url.href;
}
function httpsURL(raw) {
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' && !url.username && !url.password) return url.href;
  } catch {}
  return undefined;
}

function buildMessage(game, codes, art, options = {}) {
  const config = GAMES[game];
  if (!config || !codes.length || codes.length > 3) throw new Error('Lote de códigos inválido');
  if (!art?.version || !officialURL(art.image)) throw new Error('Arte oficial da versão obrigatória');
  const confirmedAnnouncement = codes.every(code => art.confirmedCodes?.includes(code.code));
  const title = confirmedAnnouncement
    ? `Novos Códigos: Anúncio da Versão ${art.version}`
    : `Novos Códigos de Resgate — Versão ${art.version}`;
  const fields = codes.map((code, index) => ({
    name: `[Código ${index + 1}]`,
    value: `${code.code}\n[Resgate Aqui](${redeemLink(game, code.code)})\n${formatRewards(code.rewards)}`,
    inline: false
  }));
  const deadlines = new Set(codes.map(c => c.expires ?? null));
  fields.push({
    name: '[Fim do Resgate]',
    value: deadlines.size === 1
      ? (codes[0].expires ? `<t:${codes[0].expires}:R>` : 'Prazo não informado pela fonte.')
      : codes.map((c, i) => `Código ${i + 1}: ${c.expires ? `<t:${c.expires}:R>` : 'não informado'}`).join('\n'),
    inline: false
  });
  const footerIcon = httpsURL(options.footerIcon);
  const embed = {
    title,
    color: config.color,
    ...(confirmedAnnouncement ? {} : { description: `Versão da arte: ${art.version}. Códigos ativos divulgados pela fonte.` }),
    image: { url: art.image },
    footer: { text: 'Taverna Hunter', ...(footerIcon ? { icon_url: footerIcon } : {}) },
    fields
  };
  const banner = httpsURL(options.banner);
  const embeds = banner ? [{ image: { url: banner } }, embed] : [embed];
  return {
    content: TEST_PREFIX + config.name,
    embeds,
    allowedMentions: { parse: [], repliedUser: false }
  };
}

module.exports = { buildMessage, redeemLink, TEST_PREFIX };
