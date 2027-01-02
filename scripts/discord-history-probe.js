async function detail(id,lang="pt-pt"){
 const res=await fetch('https://bbs-api-os.hoyolab.com/community/post/wapi/getPostFull?post_id='+id,{headers:{'x-rpc-language':lang,'x-rpc-client_type':'4'},signal:AbortSignal.timeout(15000)});
 const j=await res.json();if(!j.data?.post?.post)throw Error('detail '+j.retcode);
 return j.data.post;
}async function recognize(images,fn){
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
 const clip=createCanvas(700,200);clip.getContext('2d').drawImage(img,0,-265);const raw=clip.toBuffer('image/jpeg').toString('base64');for(let k=0;k<raw.length;k+=4000)console.log('TVCLIP',k,raw.slice(k,k+4000));const data={};
 await fn(data,img,worker,cv);
 }
 }finally{await worker.terminate()}
}

async function artifact(worker,cv){
 const ctx=cv.getContext('2d'),w=cv.width,im=ctx.getImageData(0,0,w,cv.height);
 for(let i=0;i<im.data.length;i+=4){
 const v=im.data[i+1]<(i/4/w<.42?145:198)&&!(i/4%w<w*.415&&((i/4/w>w*.44&&i/4/w<w*.491)||(i/4/w>w*.558&&i/4/w<w*.599)))?0:255;
 im.data[i]=im.data[i+1]=im.data[i+2]=v;
 }
 ctx.putImageData(im,0,0);
 const png=cv.toBuffer();
 async function region(x,y,width,height,mode){
 await worker.setParameters({tessedit_pageseg_mode:mode});
 const r=await worker.recognize(png,{rectangle:{left:Math.round(x*w),top:Math.round(y*w),width:Math.round(width*w),height:Math.round(height*w)}});
 return r.data.text.trim().replace(/\s+/g,' ');
 }
 const name=await region(.07,.25,.86,.115,'7');
 let two=await region(.416,.438,.57,.092,'7');
 if(!/\d/.test(two))two=await region(.08,.427,.88,.117,'6');
 const four=await region(.08,.537,.85,Math.max(.14,cv.height/w-1.79),'6');
 return cleanArtifact(name,two,four);
}
function cleanArtifact(name,two,four){
 name=name.replace(/^(?:[a-z]{1,2}|[A-Z]) (?=[A-ZÀ-Ú])/,'').replace(/ (?:[a-z]|[A-Z]{1,2}\.?)$/,'');
 two=two.replace(/^[^\p{L}]+/u,'').replace(/ATQ\+/,'ATQ +').replace(/%,$/,'%.');
 four=four.replace(/^.{1,28}?\s(?=(?:Nos \d+s|Ao desencadear|Quando o portador lançar|O Dano causado)\b)/,'').replace(/Britho/g,'Brilho').replace(/Estreta/g,'Estrela');
 return {name,two,four:four.replace('após após','após').replace('aumenta à Taxa','aumenta a Taxa').replace('Ão possuir','Ao possuir').replace('1] acúmulo','1 acúmulo')};
}
(async()=>{for(const id of ['47725768']){const d=await detail(id);await recognize(d.image_list.filter(i=>i.height===1441),async(data,img,w,cv)=>console.log('TVEXTRA',id,JSON.stringify(await artifact(w,cv))))}})().catch(e=>console.log('TVCLEAN error',e.message))