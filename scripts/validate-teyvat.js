'use strict';
// This test never starts the scheduler or writes to Discord.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const code=fs.readFileSync(path.resolve(__dirname,'../core/teyvatNews.js'),'utf8');
const {inspect:t}=require('../core/teyvatNews');
const img='https://upload-os-bbs.hoyolab.com/example.png';
const footer='https://cdn.discordapp.com/icons/1/test.png';
const es=[{name:'TH_GI_elemento_cryo',id:'1580000000000000001'},{name:'TH_GI_elemento_pyro',id:'1580000000000000002'}];
function offline(){
 for(const label of ['Visão','Gnosis','Brilho Estelar','Eixo Estelar','Nova Fonte de Poder']){
   const body='Texto oficial.\n◆ Nome: Personagem\n◆ Título: Título de teste\n◆ Cargo oficial\n◆ '+label+': Cryo\n◆ Constelação: Exemplo';
   assert.equal(t.classify('Título oficial',body),'drip');
   const e=t.render('drip','Título oficial',body,img,es,footer);
   assert.equal(e.title,'Título oficial');
   assert.equal(e.fields[0].name,'['+label+']');
   assert.match(e.fields[0].value,/1580000000000000001/);
   assert.ok(e.description.includes('Personagem')&&e.description.includes('Cargo oficial'));
   assert.equal(t.render('drip','Título oficial',body,img,[],footer),undefined);
   t.validateEmbed(e);
 }
 assert.equal(t.classify('Descrição da Missão de Personagem "Exemplo"'),'quest');
 assert.equal(t.classify('Descrição da Missão do Mundo "Exemplo"'),'quest');
 assert.equal(t.classify('Descrição dos Novos Artefatos da Versão 7.0'),'gear');
 assert.equal(t.classify('Prévia de Armas da Versão 7.3'),'gear');
 assert.equal(t.classify('Teaser de Personagem'),'video');
 assert.equal(t.classify('Aviso de Manutenção da Versão 7.0'),'maintenance');
 assert.equal(t.classify('Cinemática da missão'),undefined);
 const quest=t.render('quest','Descrição da Missão do Mundo','Descrição.\n〓Disponibilidade da Missão〓\nApós atualização\n〓Requisitos para o Desbloqueio da Missão〓\nRank 18\n※ Observação oficial.',img,es,footer);
 assert.deepEqual(quest.fields.map(f=>f.name),['[Elegibilidade]','[Início]','[Observações]']);
 assert.match(quest.fields[0].value,/✦ Rank 18/);t.validateEmbed(quest);
 const stamp=t.maintenanceTimestamp('A manutenção começa em 2026/08/12 06:00 (UTC+8).');
 assert.equal(stamp,1786485600);
 assert.equal(t.maintenanceTimestamp('Início da manutenção: 11/11/2026 às 10:30:00 (UTC-3)'),Date.parse('2026-11-11T13:30:00Z')/1000);
 assert.equal(t.maintenanceTimestamp('A manutenção começa em 2026/11/12 00:15 (UTC+05:30)'),Date.parse('2026-11-11T18:45:00Z')/1000);
 assert.equal(t.maintenanceTimestamp('A manutenção começa em 2026/02/31 06:00 (UTC+8)'),null);
 assert.equal(t.maintenanceTimestamp('A manutenção começa em 2026/08/12 06:00'),null);
 assert.equal(t.maintenanceTimestamp('Resgate a compensação da manutenção até 2026/08/12 06:00 (UTC+8)'),null);
 const official='Caro(a) Viajante:\nA manutenção começa em 2026/08/12 06:00 (UTC+8).\n〓Informações de Atualização e Manutenção〓\nDuração de 5 horas.\nCompensação: Gemas Essenciais x300.\n〓Descrição do Pré-Downloa〓\nPC: 8GB\nMóvel: 3GB\nO pacote de voz afeta o tamanho.';
 const m=t.maintenanceEmbed('Aviso de Manutenção da Versão 7.0',official,img,footer);
 t.validateEmbed(m);
 assert.equal(m.fields[0].value,'<t:1786485600:F> • <t:1786485600:R>');
 assert.ok(m.fields.some(f=>f.name==='[Descrição do Pré-Download]'&&f.value.includes('PC: 8GB')&&f.value.includes('Móvel: 3GB')));
 assert.ok(m.fields.some(f=>f.value.includes('Gemas Essenciais x300')));
 const missing=t.maintenanceEmbed('Aviso de Manutenção','Manutenção prevista, horário e tamanho não informados.',img,footer);
 assert.equal(missing.fields.length,0);assert.ok(!JSON.stringify(missing).includes('GB'));
 assert.equal(t.maintenanceImage([{url:img,width:1200,height:675}]),undefined);
 assert.equal(t.maintenanceImage([{url:img,width:1080,height:390}]),img);
 const receipt={embeds:[{title:'Nome - Título antigo'}]};
 assert.equal(t.findMatch([receipt],'drip',{title:'Título oficial'},['Nome - Título antigo']),receipt);
 assert.equal(t.findMatch([{embeds:[{title:'Outro título'}]}],'gear',{title:'Título oficial'}),undefined);
 assert.equal(t.findMatch([{content:'https://www.youtube.com/watch?v=abcdefghijk'}],'video','https://www.youtube.com/watch?v=abcdefghijk')?.content.includes('abcdefghijk'),true);
 assert.throws(()=>t.validateEmbed({...m,url:'https://hoyolab.com'}));
 assert.throws(()=>t.validateEmbed({...m,fields:[{name:'X',value:'a'.repeat(1025)}]}));
 assert.match(code,/allowed_mentions:\{parse:\[\],users:\[\],roles:\[\],replied_user:false\}/);
 assert.ok(!code.includes('roles:[traveler]'));
 console.log('TEYVAT_OFFLINE_OK categories, embeds, dates, no invented sizes, emojis, duplicate matching, no pings');
}
async function checkImage(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(15000)});
 assert.ok(r.ok&&r.headers.get('content-type')?.startsWith('image/'),'image HTTP '+r.status);
 await r.body?.cancel();
}
async function official(){
 await t.preflight();
 const emojis=await t.emojis();
 assert.equal(emojis.length,7);
 const ids=[['47351623','drip'],['48002343','video'],['47989075','video'],['47788141','quest'],['46159967','gear'],['47725768','gear'],['46208157','maintenance'],['47283828','maintenance'],['47787792','maintenance']];
 for(const [id,kind] of ids){
 const d=await t.detail(id);
 const pairs=[await t.prepare(id,d.post,emojis)].flat();
 assert.equal(pairs.length,1,'expected one publication '+id);
 const x=pairs[0];assert.equal(x.kind,kind,id);
 assert.ok(x.banner?.filename&&x.banner?.url,id+' banner');
 const expected=kind==='maintenance'?'Manutencao':kind==='drip'||kind==='gear'?'Previa':'Noticias_Gerais';
 assert.ok(x.banner.filename.includes(expected),id+' wrong banner');
 await checkImage(x.banner.url);
 if(kind==='video'){assert.ok(x.payload.includes('Inglês')&&x.payload.includes('Japonês'));console.log('TEYVAT_OFFICIAL_OK',id,kind,'video links',x.banner.filename);continue;}
 const e=t.validateEmbed(x.payload,x.files);
 assert.equal(e.title,d.post.subject,id+' official title');
 await checkImage(e.image.url);
 if(kind==='drip'){assert.ok(e.fields.some(f=>emojis.some(a=>f.value.includes(a.id))));assert.ok(!x.notification);}
 if(kind==='gear'){assert.equal(e.fields.length,2);assert.ok(e.fields.every(f=>f.value.includes('`2 peças`')&&f.value.includes('`4 peças`')));}
 if(kind==='maintenance'){assert.ok(e.fields.some(f=>/<t:\d+:F> • <t:\d+:R>/.test(f.value)),id+' timestamp');}
 console.log('TEYVAT_OFFICIAL_OK',id,kind,e.fields.map(f=>f.name).join('|'),e.image.url.includes('99f9c7235fc4754ba50560467adbb166')?'reference image':'official image',x.banner.filename);
 }
 console.log('TEYVAT_INTEGRATION_OK no Discord writes');
}
offline();
if(process.argv.includes('--official'))official().catch(e=>{console.error('TEYVAT_INTEGRATION_FAIL',e.stack);process.exitCode=1;});
