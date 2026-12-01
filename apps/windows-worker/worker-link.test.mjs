import {test} from 'node:test';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),{parseWorkerLink}=require('./worker-link.cjs');
const invite='https://omnicompile-core-platform.vercel.app/join-network-a/'+'a'.repeat(43);
test('extracts a network invitation without enrolling or carrying credentials',()=>{assert.equal(parseWorkerLink('omnicompile-worker://join?url='+encodeURIComponent(invite)),invite);});
test('rejects malformed and ambiguous native invocations',()=>{for(const input of ['https://x.test','omnicompile-worker://join?url='+encodeURIComponent('file:///C:/secret'),'omnicompile-worker://join?url='+encodeURIComponent(invite)+'&url=x','omnicompile-worker://user@join?url='+encodeURIComponent(invite)])assert.throws(()=>parseWorkerLink(input));});
