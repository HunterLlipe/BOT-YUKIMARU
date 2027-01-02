async function detail(id,lang="pt-pt"){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
 const j=await res.json();if(!j.data?.post?.post)throw Error('detail '+j.retcode);
 return j.data.post;
}
async function recognize(images,fn){
 const {createWorker,OEM}=require('tesseract.js');
 const {langPath}=require('@tesseract.js-data/por');
 const {createCanvas,loadImage}=require('canvas');
 const worker=await createWorker('por',OEM.LSTM_ONLY,{langPath,cacheMethod:'none'});
 try{
 for(const item of images){
 const u=new URL(item.url);if(u.protocol!=='https:'||!u.hostname.endsWith('.hoyolab.com'))throw Error('image host');
 const r=await fetch(u,{signal:AbortSignal.timeout(15000),redirect:'error'});if(!r.ok)throw Error('image');
 const img=await loadImage(Buffer.from(await r.arrayBuffer()));
 if(img.width*img.height>6000000)throw Error('dimensions');
 const cv=createCanvas(img.width*2,img.height*2),ctx=cv.getContext('2d');ctx.drawImage(img,0,0,cv.width,cv.height);
 const {data}=await worker.recognize(cv.toBuffer(),{},{text:true,blocks:true});
 await fn(data,img);
 }
 }finally{await worker.terminate()}
}
(async()=>{for(const id of ['47722989','46159967']){const d=await detail(id);await recognize(d.image_list.filter(i=>i.height>i.width*1.6),async data=>console.log('TVSCAN',id,data.confidence,JSON.stringify(data.text.slice(0,1050))))}})().catch(e=>console.log('TVSCAN error',e.message))