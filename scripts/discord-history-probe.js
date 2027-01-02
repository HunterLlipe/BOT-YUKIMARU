async function detail(id,lang="pt-pt"){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
 const j=await res.json();if(!j.data?.post?.post)throw Error('detail '+j.retcode);
 return j.data.post;
}
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;
const uid=(await detail('47725768')).post.uid;
let last='';
for(let i=0;i<35;i++){
const r=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/userPost?size=50&uid='+uid+'&offset='+(last||'0')+'&last_id='+last,{headers:{'x-rpc-language':'pt-pt'}});
const j=await r.json(),rows=j.data?.list;
if(!rows?.length){console.log('MH70 stop',j.retcode,j.message);break}
for(const {post:p} of rows){
if(!/manuten|pré-download|aviso.*atualiza/i.test(p.subject))continue;
console.log('MH70 found',p.post_id,p.subject);
if(!p.subject.includes('7.0'))continue;
const d=await detail(p.post_id);
console.log('MH70 text',d.post.content.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,4300));
for(const im of d.image_list)console.log('MH70 image',im.url,im.width,im.height);
continue;
}
if(!i)console.log("MH70 keys",Object.keys(j.data).join(","),j.data.offset,rows.length);let next=j.data.offset||j.data.last_id||rows.at(-1).post.post_id;if(i%5===0)console.log('MH70 page',i,next,rows.at(-1).post.subject);if(last===next||Number(rows.at(-1).post.post_id)<45000000)break;last=next;
}
console.log('MH70 end',uid,last)
})().catch(e=>console.log('MH70 error',e.message))