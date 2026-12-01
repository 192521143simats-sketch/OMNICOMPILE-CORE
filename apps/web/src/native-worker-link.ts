/** A user click invokes the OS handler; this is not an installed-app inventory. */
export function nativeWorkerLink(platform:'WINDOWS'|'ANDROID',value:string):string {
  const url=new URL(value);
  if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||value.length>2000||!/^\/(?:join|join-network-[a-z]+)\/[A-Za-z0-9_-]{20,200}\/?$/i.test(url.pathname))throw new Error('Invalid native worker invitation');
  const encoded=encodeURIComponent(url.href);
  if(platform==='WINDOWS')return `omnicompile-worker://join?url=${encoded}`;
  const fallback=new URL(url.href);fallback.pathname=fallback.pathname.replace(/\/$/,'')+'/android';
  return `intent://join?url=${encoded}#Intent;scheme=omnicompile-worker;package=org.omnicompile.worker;S.browser_fallback_url=${encodeURIComponent(fallback.href)};end`;
}
