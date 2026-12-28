'use strict';
const {discover}=require('../core/hoyoCodeDiscovery');
(async()=>{
 let failed=false;
 for(const game of ['genshin','honkai','zzz']){
  const result=await discover(game);
  for(const source of ['official','secondary']){
   const r=result[source];
   if(r.status==='rejected'){failed=true;console.error(game,source,String(r.reason));continue;}
   console.log(game,source,JSON.stringify(r.value).slice(0,12000));
  }
 }
 if(failed)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
