'use strict';
// Consulta real das fontes, sem login no Discord e sem envio real.
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { TEST_CHANNEL_ID } = require('../core/gameCodes/config');
const { createMonitor } = require('../core/gameCodes/monitor');

async function main() {
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'yukimaru-preview-'));
  const messages = [];
  try {
    const channel = {
      id: TEST_CHANNEL_ID,
      messages: {fetch: async () => new Map()},
      send: async payload => { messages.push(payload); return { id: 'preview' }; }
    };
    const bot = { user: { id: 'preview' }, channels: { fetch: async id => {
      if(id!==TEST_CHANNEL_ID) throw Error('Destino inesperado');
      return channel;
    }}};
    const monitor = createMonitor(bot, {
      env: { GAME_CODES_MODE: 'test' },
      filename: path.join(folder, 'state.json')
    });
    const counts = await monitor.tick();
    for (const message of messages) {
      const embed=message.embeds.at(-1);
      const response = await fetch(embed.image.url, {method:'HEAD', signal:AbortSignal.timeout(15000)});
      if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
        throw Error('Arte inacessível: ' + embed.image.url);
      }
      console.log(JSON.stringify({ game:message.content, imageStatus:response.status, embed },null,2));
    }
    if (Object.values(counts).filter(n=>n>0).length !== 3) throw Error('Não houve amostra para todos os jogos');
    const repeated=await monitor.tick();
    if(Object.values(repeated).some(n=>n!==0)) throw Error('Duplicidade ou erro no ciclo seguinte');
    console.log('Prévia das fontes reais concluída; nenhuma mensagem enviada ao Discord.');
  } finally { await fs.rm(folder,{recursive:true,force:true}); }
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
