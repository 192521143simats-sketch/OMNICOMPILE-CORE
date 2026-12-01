const {parseInvitation}=require('./settings.cjs');
function parseWorkerLink(value){
  if(typeof value!=='string'||value.length>8192)throw new Error('Invalid worker link');
  const url=new URL(value);
  if(url.protocol!=='omnicompile-worker:'||url.hostname!=='join'||url.pathname!==''||url.port||url.username||url.password||url.hash||[...url.searchParams.keys()].join(',')!=='url')throw new Error('Invalid worker link');
  const invitation=url.searchParams.get('url');parseInvitation(invitation);
  if(new URL(invitation).protocol!=='https:')throw new Error('App links require HTTPS');
  return new URL(invitation).href;
}
module.exports={parseWorkerLink};
