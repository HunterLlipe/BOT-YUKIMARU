'use strict';
const {REST,Routes}=require('discord.js');
const rest=new REST({version:'10'}).setToken(process.env.DISCORD_TOKEN);
const refs=['1568115647676940371','1585719998859575477','1588885609962020925','1567028407408140390'];
const chans=['982374337107595294','825305660144615444','1129174644029661184'];
const banners=['1235115349712699393','1235115364359209011','1235115474325340160'];
async function getRef(id,channels){
 for(const c of channels)try{
 const m=await rest.get(Routes.channelMessage(c,id));
 const embeds=m.embeds.map(e=>({title:e.title,description:e.description,fields:e.fields,color:e.color,image:e.image?{width:e.image.width,height:e.image.height,host:new URL(e.image.url).hostname,url:e.image.url}:null,footer:e.footer?.text,url:e.url}));
 console.log('REF',id,c,JSON.stringify({content:m.content,embeds,attachments:m.attachments.map(a=>({filename:a.filename,width:a.width,height:a.height,contentType:a.content_type}))}));return;
 }catch(e){console.log('REFMISS',id,c,e.code||e.status);}
}
async function detail(id){const r=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':'pt-pt','x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});const j=await r.json();if(j.data?.post?.post){const d=j.data.post;console.log('OFFICIAL',id,JSON.stringify({title:d.post.subject,content:d.post.content?.slice(0,4500),images:d.image_list?.map(i=>({w:i.width,h:i.height}))}));}else console.log('OFFICIALMISS',id,j.retcode);}
(async()=>{
 for(const id of refs)await getRef(id,chans);
 for(const id of banners)await getRef(id,[chans[2]]);
 const me=await rest.get(Routes.user('@me'));const {items}=await rest.get('/applications/'+me.id+'/emojis');console.log('EMOJIS',items.map(e=>e.name).join(','));
 for(const id of ['47351623','48002343','47989075','47788141','46159967','47725768'])await detail(id);
 console.log('PROBE_DONE');
})().catch(e=>{console.log('PROBE_FAIL',e.message);process.exitCode=1;});
