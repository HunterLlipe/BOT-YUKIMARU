const { ActivityType } = require('discord.js');

module.exports = {
  name: "ready",
  once: true,
  execute(bot) {
    console.log(`Servidor online e bot respondendo como ${bot.user.tag}.`);

    if (process.env.GAME_CODES_MODE === 'production') {
      const {startDiscordMonitor} = require('../core/discordCodeMonitor');
      const {standaloneAnnouncements} = require('../core/standaloneCodeSource');
      const {baseline} = require('../core/discordCodeBaseline');
      const {readHistory} = require('../core/discordCodeHistory');
      const {publish} = require('../core/gameCodes');
      startDiscordMonitor(bot, {
        production: true,
        fetchAnnouncements: standaloneAnnouncements,
        history: async (client, game) => {
          const seen = await readHistory(client, game, true);
          console.log('[game-codes] history', game, seen.size);
          return seen;
        },
        baseline: async (client, game, rows) => {
          const saved = await baseline(client, game, rows);
          if (!saved.length) throw Error('Empty baseline');
          console.log('[game-codes] baseline', game, saved.length, 'source', rows.length);
          return saved;
        },
        send: async (client, game, announcement) => {
          const message = await publish(client, game, announcement, true);
          console.log('[game-codes] sent', game, message.id);
        },
        onError: e => console.error('[game-codes] failed', e.code || e.name, e.message?.slice(0,100))
      });
      console.log('[game-codes] production 300000');
    }

    const yukimaruActivities = [
      {
        activities: [
          {
            name: "Lives do Hunter Llipe",
            type: ActivityType.Streaming,
            url: "https://twitch.tv/hunterllipe",
          },
        ],
        status: "online",
      },
      {
        activities: [
          {
            name: "Hunter Llipe no YouTube",
            type: ActivityType.Watching,
            url: "https://www.youtube.com/hunterllipe",
          },
        ],
        status: "dnd",
      },
      {
        activities: [
          {
            name: "Genshin Impact",
            type: ActivityType.Playing,
          },
        ],
        status: "online",
      }
    ];

    let index = 0;
    setInterval(() => {
      if (index === yukimaruActivities.length) index = 0;

      const presence = yukimaruActivities[index];
			bot.user.setPresence(presence);

      index++;
    }, 18000000);
  }
};