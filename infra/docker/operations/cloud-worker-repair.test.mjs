import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawn} from 'node:child_process';

for(const disabled of [false,true])test(`retired cloud provisioning cannot create workers or alter saved identities (disabled network: ${disabled})`,async()=>{
 const directory=await mkdtemp(join(tmpdir(),'omnicompile-managed-'));
 let requests=0;
 const server=createServer((_req,res)=>{requests++;res.statusCode=500;res.end();});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const address=`http://127.0.0.1:${server.address().port}`;
 const script=resolve('infra/docker/operations/Provision-Cloud-Workers.mjs');
 const saved=join(directory,'.runtime/docker/cloud-workers');await mkdir(saved,{recursive:true});
 const files={'enrollment.json':JSON.stringify({networkId:'managed-network',status:disabled?'DISABLED':'ACTIVE',enrollments:{c:'old-c',python:'old-python',java:'old-java'}}),...Object.fromEntries(['c','python','java'].map(language=>[`${language}.credential`,'revoked-fixture']))};
 for(const [file,value] of Object.entries(files))await writeFile(join(saved,file),value);
 const run=repair=>new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,[script],{cwd:directory,windowsHide:true,env:{...process.env,OMNICOMPILE_PROVISION_API:address,OMNICOMPILE_REPAIR_MANAGED_WORKERS:repair?'1':''},stdio:['ignore','pipe','pipe']});
  let output='';child.stdout.on('data',chunk=>output+=chunk);child.stderr.on('data',chunk=>output+=chunk);child.on('error',reject);child.on('close',code=>resolve({code,output}));
 });
 try{
  for(const repair of [false,true]){
   const result=await run(repair);assert.notEqual(result.code,0);assert.match(result.output,/Cloud worker provisioning is retired/);
   assert.equal(requests,0,'Retired entrypoint must not authenticate or provision records');
   for(const [file,value] of Object.entries(files))assert.equal(await readFile(join(saved,file),'utf8'),value);
  }
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await rm(directory,{recursive:true,force:true});}
});
