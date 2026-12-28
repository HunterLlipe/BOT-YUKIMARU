'use strict';
const fs=require('node:fs/promises');
const {Client,GatewayIntentBits}=require('discord.js');
const {publishTest}=require('../core/gameCodes');
require('dotenv').config();
(async()=>{
 const game=process.argv[2], file=process.argv[3];
 if(!file||!['genshin','honkai','zzz'].includes(game)) throw new Error('Uso: node scripts/send-game-code-test.js <jogo> <arquivo.json>');
 const announcement=JSON.parse(await fs.readFile(file,'utf8'));
 if(!process.env.DISCORD_TOKEN) throw new Error('DISCORD_TOKEN ausente');
 const bot=new Client({intents:[GatewayIntentBits.Guilds]});
 try{
 const ready=new Promise(resolve=>bot.once('ready',resolve));
 await bot.login(process.env.DISCORD_TOKEN);
 await ready;
 const message=await publishTest(bot,game,announcement);
 console.log('Teste enviado:',message.id);
 }finally{bot.destroy();}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
