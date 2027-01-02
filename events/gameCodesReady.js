'use strict';

// O carregador original registra eventos "ready" adicionais automaticamente.
// Não altera events/ready.js, /repetir ou outros comandos.
const { start } = require('../core/gameCodes/monitor');

module.exports = {
  name: 'ready',
  once: true,
  execute(bot) {
    start(bot);
  }
};
