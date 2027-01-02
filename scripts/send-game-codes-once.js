'use strict';
// Envio real exclusivo do ambiente/canal de teste. Não abre gateway Discord.
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { TEST_CHANNEL_ID, GAMES } = require('../core/gameCodes/config');
const { createMonitor } = require('../core/gameCodes/monitor');

const TEST_ENVIRONMENT_ID = '194b560f-3201-4077-b23f-502fb1628f7e';
const API = 'https://discord.com/api/v10';

async function createDiscordRestBot(token, fetchImpl = fetch) {
  if (!token || token.startsWith('${{')) throw Error('DISCORD_TOKEN não configurado no serviço de teste.');
  async function request(route, body) {
    const response = await fetchImpl(API + route, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Bot ' + token, 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
      redirect: 'error',
      signal: AbortSignal.timeout(20000)
    });
    if (!response.ok) throw Error('Discord HTTP ' + response.status + ' em ' + route.split('?')[0]);
    return response.json();
  }
  const user = await request('/users/@me');
  if (!user.bot || !user.id) throw Error('Credencial não pertence a um bot Discord.');
  const route = '/channels/' + TEST_CHANNEL_ID;
  const info = await request(route);
  if (info.id !== TEST_CHANNEL_ID || !info.guild_id || ![0,5].includes(info.type)) {
    throw Error('Canal de teste inválido; nenhum envio realizado.');
  }
  let guild;
  try {
    const data = await request('/guilds/' + info.guild_id);
    if (data.icon) guild = { iconURL: () => 'https://cdn.discordapp.com/icons/' + data.id + '/' + data.icon + '.png' };
  } catch {
    console.warn('Ícone da Taverna indisponível; rodapé de texto mantido.');
  }
  const channel = {
    id: TEST_CHANNEL_ID,
    guild,
    messages: { fetch: async ({limit, before}) => {
      const qs = new URLSearchParams({limit:String(limit), ...(before ? {before} : {})});
      const messages = await request(route + '/messages?' + qs);
      if (!Array.isArray(messages)) throw Error('Histórico Discord inválido.');
      return new Map(messages.map(message => [message.id, message]));
    }},
    send: async payload => {
      const { content, embeds } = payload;
      const nonce = crypto.createHash('sha256').update(JSON.stringify({content,embeds})).digest('hex').slice(0,25);
      const sent = await request(route + '/messages', {
        content, embeds, allowed_mentions: {parse: [], replied_user: false},
        nonce, enforce_nonce: true
      });
      if (!sent.id || sent.channel_id !== TEST_CHANNEL_ID || sent.author?.id !== user.id)
        throw Error('Resposta de entrega inválida.');
      console.log('Embed entregue no canal de teste: ' + sent.id + ' (' + content + ')');
      return sent;
    }
  };
  return { user, channels: { fetch: async id => {
    if (id !== TEST_CHANNEL_ID) throw Error('Destino bloqueado.');
    return channel;
  }}};
}

async function main() {
  if (process.env.RAILWAY_ENVIRONMENT_ID !== TEST_ENVIRONMENT_ID)
    throw Error('Execução bloqueada: ambiente Railway não é Yukimaru teste.');
  const bot = await createDiscordRestBot(process.env.DISCORD_TOKEN);
  const directory = await fs.mkdtemp(path.join(os.tmpdir(),'yukimaru-rest-test-'));
  try {
    const monitor = createMonitor(bot, {
      env: {...process.env, GAME_CODES_MODE:'test'},
      filename: path.join(directory,'state.json')
    });
    const result = await monitor.tick();
    if (Object.keys(GAMES).some(game=>!Number.isInteger(result[game])))
      throw Error('Consulta/envio incompleto; confira os logs por jogo.');
    const second = await monitor.tick();
    if (Object.keys(GAMES).some(game=>second[game]!==0))
      throw Error('Ciclo de verificação encontrou envio adicional ou erro.');
    console.log('RESULTADO TESTE REAL:', JSON.stringify(result));
    console.log('Ciclo seguinte: sem duplicatas. Serviço de teste encerrado.');
  } finally {
    await fs.rm(directory,{recursive:true,force:true});
  }
}
if (require.main === module) main().catch(error=>{console.error(error.message);process.exitCode=1});
module.exports = { createDiscordRestBot };
