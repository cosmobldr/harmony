import {test,expect,vi} from 'vitest';
import {EventEmitter} from 'node:events';
import {Readable} from 'node:stream';
import type {ClientRequest,IncomingMessage,RequestOptions} from 'node:http';
import {readPublicPage,isPublicIPv4} from '../core/public-page.ts';
/** A fake connection. Each request gets the next reply in turn: a status, an optional Location header and a body. */
function fakeOpen(status=200,body='<main>fixture</main>',replies?:{status:number;location?:string;body?:string}[]){
 let requested:URL|null=null,options:RequestOptions|null=null,chosen:string|null=null,calls=0;const urls:string[]=[];
 const open=(url:URL,opts:RequestOptions,callback:(response:IncomingMessage)=>void)=>{
  calls++;requested=url;urls.push(url.toString());options=opts;const request=new EventEmitter() as ClientRequest;
  const reply=replies?.[calls-1]??{status,body};
  request.end=(()=>{const lookup=opts.lookup as any;if(lookup)lookup(url.hostname,{family:4},(error:Error|null,address:string)=>{if(error)throw error;chosen=address;});
   const response=Readable.from([Buffer.from(reply.body??body)]) as IncomingMessage;response.statusCode=reply.status;response.headers=reply.location?{location:reply.location}:{};callback(response);return request;}) as typeof request.end;
  return request;
 };
 return {open,calls:()=>calls,requested:()=>requested,options:()=>options,chosen:()=>chosen,urls:()=>urls};
}
const signal=()=>new AbortController().signal;
test('connects using one vetted DNS answer without resolving again and preserves the hostname',async()=>{
 const f=fakeOpen(),dns=vi.fn(async()=>[{address:'8.8.8.8',family:4}]);
 expect(await readPublicPage('https://public.example/path?q=1',signal(),1000,{resolve:dns,open:f.open})).toContain('fixture');
 expect(dns).toHaveBeenCalledTimes(1);expect(f.chosen()).toBe('8.8.8.8');expect(f.requested()?.hostname).toBe('public.example');
 expect(f.options()).toMatchObject({agent:false,family:4,method:'GET'});
 // Even if called again, the connection lookup stays pinned to the original address.
 let second='';(f.options()!.lookup as any)('public.example',{},(_error:unknown,address:string)=>{second=address;});expect(second).toBe('8.8.8.8');expect(dns).toHaveBeenCalledTimes(1);
});
test('rejects private, mixed, malformed, empty and oversized DNS answers before connecting',async()=>{
 const cases=[[],[{address:'127.0.0.1',family:4}],[{address:'8.8.8.8',family:4},{address:'10.0.0.1',family:4}],
  [{address:'::1',family:6}],[{address:'invalid',family:4}],Array.from({length:65},()=>({address:'8.8.8.8',family:4}))];
 for(const addresses of cases){const f=fakeOpen();await expect(readPublicPage('https://public.example/',signal(),1000,{resolve:async()=>addresses,open:f.open})).rejects.toThrow();expect(f.calls()).toBe(0);}
});
test('does not connect after cancellation while DNS is pending',async()=>{
 let finish!:(addresses:{address:string;family:number}[])=>void;const f=fakeOpen(),abort=new AbortController();
 const pending=readPublicPage('https://public.example/',abort.signal,1000,{resolve:()=>new Promise(resolve=>{finish=resolve;}),open:f.open});
 abort.abort();await expect(pending).rejects.toThrow();finish([{address:'8.8.8.8',family:4}]);await Promise.resolve();expect(f.calls()).toBe(0);
});
test('rejects oversized responses and a redirect with no address',async()=>{
 const resolver=async()=>[{address:'8.8.8.8',family:4}];const redirect=fakeOpen(302);await expect(readPublicPage('http://public.example/',signal(),1000,{resolve:resolver,open:redirect.open})).rejects.toThrow();expect(redirect.calls()).toBe(1);
 const large=fakeOpen(200,'too long');await expect(readPublicPage('http://public.example/',signal(),3,{resolve:resolver,open:large.open})).rejects.toThrow();expect(large.calls()).toBe(1);
});
test('follows up to three redirects, checking every hop',async()=>{
 const resolver=vi.fn(async(host:string)=>[{address:host==='inside.example'?'10.0.0.5':'8.8.8.8',family:4}]);
 // http to https, then a relative move: both followed, and each host is resolved and vetted again.
 const ok=fakeOpen(200,'',[{status:301,location:'https://public.example/a'},{status:302,location:'/b#top'},{status:200,body:'<main>moved</main>'}]);
 expect(await readPublicPage('http://public.example/',signal(),1000,{resolve:resolver,open:ok.open})).toContain('moved');
 expect(ok.urls()).toEqual(['http://public.example/','https://public.example/a','https://public.example/b']);
 // A redirect into a private network is refused before connecting to it.
 const inside=fakeOpen(200,'',[{status:302,location:'https://inside.example/'}]);
 await expect(readPublicPage('https://public.example/',signal(),1000,{resolve:resolver,open:inside.open})).rejects.toThrow('not public');expect(inside.calls()).toBe(1);
 for(const location of ['http://127.0.0.1/','https://localhost/','file:///C:/secret.txt','https://user:pw@public.example/']){
  const f=fakeOpen(200,'',[{status:302,location}]);await expect(readPublicPage('https://public.example/',signal(),1000,{resolve:resolver,open:f.open})).rejects.toThrow();expect(f.calls()).toBe(1);
 }
 // A secure page may not send HARMONY to an insecure one.
 const down=fakeOpen(200,'',[{status:302,location:'http://public.example/'}]);
 await expect(readPublicPage('https://public.example/',signal(),1000,{resolve:resolver,open:down.open})).rejects.toThrow('insecure');
 // A fourth redirect is one too many.
 const loop=fakeOpen(200,'',Array.from({length:5},(_,i)=>({status:302,location:`/hop${i}`})));
 await expect(readPublicPage('https://public.example/',signal(),1000,{resolve:resolver,open:loop.open})).rejects.toThrow('Too many');expect(loop.calls()).toBe(4);
});
test('rejects non-public literal addresses and permits a vetted public literal without DNS',async()=>{
 expect(isPublicIPv4('100.64.0.1')).toBe(false);expect(isPublicIPv4('192.88.99.1')).toBe(false);expect(isPublicIPv4('8.8.8.8')).toBe(true);
 const f=fakeOpen(),resolver=vi.fn(async()=>{throw new Error('must not resolve');});
 await expect(readPublicPage('http://127.0.0.1/',signal(),1000,{resolve:resolver,open:f.open})).rejects.toThrow();
 expect(await readPublicPage('http://8.8.8.8/',signal(),1000,{resolve:resolver,open:f.open})).toContain('fixture');expect(resolver).not.toHaveBeenCalled();
});
