import type {WebSource} from './web.ts';

/** Canonicalize only actual YouTube video addresses; search output must never choose another host. */
export function youtubeVideoUrl(value:string):string|null{
 try{
  const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port)return null;
  const host=u.hostname.toLowerCase();let id:string|null=null;
  if(host==='youtu.be')id=u.pathname.slice(1);
  else if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(host)){
   if(u.pathname==='/watch')id=u.searchParams.get('v');
   else id=u.pathname.match(/^\/(?:shorts|embed)\/([^/]+)\/?$/)?.[1]??null;
  }
  return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?'https://www.youtube.com/watch?v='+id:null;
 }catch{return null;}
}

/** Select the highest-ranked YouTube result containing all requested words, excluding unrequested alternate versions. */
export function matchingYoutubeVideo(query:string,sources:readonly WebSource[]):string|null{
 const parts=query.split(/\s+by\s+/i);if(parts.length>2)return null;
 const words=(s:string)=>s.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
 const title=words(parts[0]),artist=parts.length===2?words(parts[1]):[];
 if(!title.length||(parts.length===2&&!artist.length)||(parts.length===1&&title.length<3))return null;
 const requested=new Set([...title,...artist]);
 const variants=['cover','karaoke','instrumental','live','remix','remastered','slowed','sped'];
 for(const source of sources){
  const url=youtubeVideoUrl(source.url);if(!url)continue;
  const actual=new Set(words(source.title));
  if([...requested].every(w=>actual.has(w))&&!variants.some(w=>actual.has(w)&&!requested.has(w)))return url;
 }
 return null;
}
export function youtubeSearchUrl(query:string):string{
 return 'https://www.youtube.com/results?search_query='+encodeURIComponent(query).replace(/'/g,'%27');
}
/** Only explicit YouTube requests are intercepted; ordinary play/pause commands remain unchanged. */
export function youtubeIntent(text:string):string|null{
 const t=text.trim().replace(/^(?:hey|okay|ok)\s+/i,'').replace(/^harmony[,.!]?\s*/i,'').replace(/[.!?]+$/,'').trim();
 const m=t.match(/^(?:please\s+)?(?:play|open|find|search for)\s+(.+?)\s+(?:on|in)\s+youtube$/i)
  ??t.match(/^(?:please\s+)?(?:play|open|find)\s+(https:\/\/(?:www\.|m\.|music\.)?(?:youtube\.com|youtu\.be)\/\S+)$/i);
 const target=m?.[1]?.trim().replace(/^the (?:song|video)\s+/i,'');return target&&target.length>=2&&target.length<=160?target:null;
}
