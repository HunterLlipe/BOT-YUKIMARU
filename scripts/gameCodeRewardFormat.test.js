'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {formatRewards}=require('../core/gameCodeRewardFormat');
const e=require('../core/gameCodeEmojis');
test('Genshin feed',()=>assert.equal(formatRewards('genshin',"Primogem*40;Mora*20000;Hero's Wit*3"),[e.genshin.primogem+' x40',e.genshin.mora+' x20.000',e.genshin.characterXp+' x3'].join(' · ')));
test('Honkai feed',()=>assert.equal(formatRewards('honkai','60 stellar jade and one fuel'),e.honkai.jade+' x60 · '+e.honkai.fuel+' x1'));
test('Zenless feed',()=>assert.equal(formatRewards('zzz','W-Engine Energy Module*1;Denny*20,000'),e.zzz.weaponXp+' x1 · '+e.zzz.dennies+' x20.000'));
test('unknown reward preserved',()=>assert.equal(formatRewards('genshin','Mint Jelly*2'),'Mint Jelly*2'));
