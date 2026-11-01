import {lookup} from 'node:dns/promises';
import {request as httpRequest,type ClientRequest,type IncomingMessage,type RequestOptions} from 'node:http';
import {request as httpsRequest} from 'node:https';
import {isIP} from 'node:net';

/** A conservative IPv4-only public address policy for arbitrary web pages. */
export function isPublicIPv4(address:string):boolean{
 if(isIP(address)!==4)return false;
 const [a,b,c]=address.split('.').map(Number);
 if(a===0||a===10||a===127||a>=224)return false;
 if(a===100&&b>=64&&b<=127||a===169&&b===254||a===172&&b>=16&&b<=31||a===192&&b===168)return false;
 if(a===192&&(b===0&&(c===0||c===2)||b===88&&c===99)||a===198&&(b===18||b===19||b===51&&c===100)||a===203&&b===0&&c===113)return false;
 return true;
}
type Address={address:string;family:number};
type Resolve=(hostname:string)=>Promise<Address[]>;
type Open=(url:URL,options:RequestOptions,callback:(response:IncomingMessage)=>void)=>ClientRequest;
const resolve:Resolve=hostname=>lookup(hostname,{all:true,family:4,verbatim:true});
const open:Open=(url,options,callback)=>(url.protocol==='https:'?httpsRequest:httpRequest)(url,options,callback);
/** Most redirects a page read follows (http to https, a moved article, a shortened link). */
export const MAX_REDIRECTS=3;
/** Resolve once, validate the entire IPv4 answer, and make this one connection use the chosen address.
 * The original URL hostname remains in the request for Host, SNI and certificate verification.
 * Redirects are followed up to MAX_REDIRECTS times; every hop gets the same checks as the first address (public,
 * http(s), no written-in login), and a secure page may not redirect to an insecure one.
 * IPv6-only sites are deliberately unavailable until IPv6 ranges have an equivalent reviewed policy.
 */
export async function readPublicPage(url:string,signal:AbortSignal,maxBytes:number,dependencies:{resolve?:Resolve;open?:Open}={}):Promise<string>{
 if(!Number.isSafeInteger(maxBytes)||maxBytes<1)throw new Error('Invalid page request');
 const combined=AbortSignal.any([signal,AbortSignal.timeout(7000)]);
 let target=new URL(url);
 for(let hop=0;;hop++){
  const page=await fetchOnce(target,combined,maxBytes,dependencies);
  if(page.kind==='page')return page.body;
  if(hop>=MAX_REDIRECTS)throw new Error('Too many redirects');
  let next:URL;try{next=new URL(page.location,target);}catch{throw new Error('Invalid redirect');}
  if(target.protocol==='https:'&&next.protocol!=='https:')throw new Error('Redirect to an insecure page');
  next.hash='';target=next;
 }
}
type Fetched={kind:'page';body:string}|{kind:'redirect';location:string};
async function fetchOnce(target:URL,combined:AbortSignal,maxBytes:number,dependencies:{resolve?:Resolve;open?:Open}):Promise<Fetched>{
 if(!['http:','https:'].includes(target.protocol)||target.username||target.password)throw new Error('Invalid page request');
 combined.throwIfAborted();
 const host=target.hostname;
 let selected:string;
 if(isIP(host)===4){if(!isPublicIPv4(host))throw new Error('Address is not public');selected=host;}
 else{
  if(isIP(host.replace(/^\[|\]$/g,''))||host.toLowerCase().replace(/\.$/,'')==='localhost'||host.toLowerCase().replace(/\.$/,'').endsWith('.localhost')||!host.includes('.'))throw new Error('Address is not public');
  let abort!:()=>void;
  const cancelled=new Promise<never>((_,reject)=>{abort=()=>reject(new Error('Page request cancelled'));combined.addEventListener('abort',abort,{once:true});});
  cancelled.catch(()=>{});
  let addresses:Address[];
  try{addresses=await Promise.race([(dependencies.resolve??resolve)(host),cancelled]);}finally{combined.removeEventListener('abort',abort);}
  combined.throwIfAborted();
  if(!Array.isArray(addresses)||addresses.length===0||addresses.length>64||addresses.some(item=>item.family!==4||!isPublicIPv4(item.address)))throw new Error('Address is not public');
  selected=addresses[0].address;
 }
 combined.throwIfAborted();
 return new Promise<Fetched>((resolveResult,reject)=>{
  let complete=false;const done=(error:Error|null,value?:Fetched)=>{if(complete)return;complete=true;error?reject(error):resolveResult(value!);};
  const options:RequestOptions={method:'GET',agent:false,family:4,signal:combined,
   headers:{'User-Agent':'HARMONY/0.1 (private desktop assistant; personal use)','Accept':'text/html,application/json,application/xml'},
   // No fallback or second DNS lookup: this callback returns only the vetted address.
   lookup:((_hostname:any,_options:any,callback:any)=>callback(null,selected,4)) as RequestOptions['lookup']};
  const req=(dependencies.open??open)(target,options,response=>{
   const status=response.statusCode??0,location=response.headers?.location;
   if([301,302,303,307,308].includes(status)&&typeof location==='string'&&location.length>0&&location.length<=2048){response.resume();done(null,{kind:'redirect',location});return;}
   if(status<200||status>=300){response.resume();done(new Error('Page response unavailable'));return;}
   const chunks:Buffer[]=[];let total=0;
   response.on('data',(chunk:Buffer)=>{total+=chunk.length;if(total>maxBytes){response.destroy();done(new Error('Page too large'));}else chunks.push(chunk);});
   response.on('end',()=>done(null,{kind:'page',body:Buffer.concat(chunks).toString('utf8')}));
   response.on('aborted',()=>done(new Error('Page response interrupted')));
   response.on('error',()=>done(new Error('Page response interrupted')));
  });
  req.on('error',()=>done(new Error('Page connection failed')));req.end();
 });
}
