async function detail(id,lang="pt-pt"){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
 const j=await res.json();if(!j.data?.post?.post)throw Error('detail '+j.retcode);
 return j.data.post;
}
(async()=>{
if(process.env.RAILWAY_SERVICE_ID!=='399c663a-b74e-47cb-9534-3ea769342f02')return;
const d=await detail('46159967');
const {createCanvas,loadImage}=require('canvas');
for(const [i,item] of d.image_list.entries()){
if(item.height<1000)continue;
const img=await loadImage(Buffer.from(await (await fetch(item.url)).arrayBuffer()));
const cv=createCanvas(600,Math.round(img.height*600/img.width));cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);
const data=cv.toBuffer('image/jpeg',{quality:0.78}).toString('base64');
for(let k=0;k<data.length;k+=4000)console.log('PIC70',i,k,data.slice(k,k+4000));
}
})().catch(e=>console.log('PIC70 error',e.message));