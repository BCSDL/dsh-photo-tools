import test from 'node:test';import assert from 'node:assert/strict';import {registerPhotoTools} from '../lib/photo-tools.js';
test('real DSH schema compiles and only the photo tool is registered',()=>{const tools=[];registerPhotoTools({effect:f=>f(),tools:{register:d=>{tools.push(d);return ()=>{};}}},{});assert.deepEqual(tools.map(x=>x.name),['photo_catalog']);});

import {resolve} from 'node:path';
test('uses the current session directory and refuses local path resolution on remote hosts',async()=>{
 let tool,remote=false,seen=[];const session={header:{cwd:resolve('old')}};
 const wd={get:s=>{assert.equal(s,session);return resolve('new');},host:()=>remote?{id:'remote'}:undefined};
 registerPhotoTools({effect:f=>f(),get:name=>name==='workingDirectory'?wd:undefined,tools:{register:d=>{tool=d;return ()=>{};}}},{call:async(op,args)=>{seen.push(args.path);return {pages:[]};}});
 const args={operation:'scan',path:'fixture'},exec={agent:{session},signal:new AbortController().signal};
 await tool.execute(args,exec);remote=true;
 await assert.rejects(tool.execute(args,exec),/Remote workspace/);assert.deepEqual(seen,[resolve('new','fixture')]);
});
