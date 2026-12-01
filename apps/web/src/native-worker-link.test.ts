import {it,expect} from 'vitest';
import {nativeWorkerLink} from './native-worker-link.js';
const link='https://omnicompile-core-platform.vercel.app/join-network-a/'+'a'.repeat(43);
it('hands the master link to the selected native app and keeps Android fallback on enrollment',()=>{
 const win=new URL(nativeWorkerLink('WINDOWS',link));expect(win.protocol).toBe('omnicompile-worker:');expect(win.searchParams.get('url')).toBe(link);
 const android=nativeWorkerLink('ANDROID',link);expect(android).toContain('package=org.omnicompile.worker;');expect(android).toContain('S.browser_fallback_url=');expect(android).toContain(encodeURIComponent(link));
});
it('rejects command schemes, credentials and malformed invitation destinations',()=>{for(const bad of ['javascript:alert(1)','https://x.test/api/admin','https://u:p@x.test/join/'+'a'.repeat(43)])expect(()=>nativeWorkerLink('WINDOWS',bad)).toThrow();});
