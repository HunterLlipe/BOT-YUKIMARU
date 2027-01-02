'use strict';
const {spawnSync}=require('node:child_process');
for(const args of [['scripts/validate-deploy.js'],['scripts/validate-teyvat.js','--official']]){
 const run=spawnSync(process.execPath,args,{stdio:'inherit',env:process.env});
 if(run.status!==0){process.exitCode=run.status||1;break;}
}
