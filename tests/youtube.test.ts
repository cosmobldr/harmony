import {expect,it} from 'vitest';
import {youtubeIntent,youtubeVideoUrl,matchingYoutubeVideo,youtubeSearchUrl} from '../core/youtube.ts';
const source=(title:string,url:string)=>({title,url,site:'youtube.com'});
it('recognizes explicit YouTube requests and leaves ordinary media commands alone',()=>{
 expect(youtubeIntent('Harmony, play the song Everlong by Foo Fighters on YouTube')).toBe('Everlong by Foo Fighters');
 expect(youtubeIntent('play https://youtu.be/abcdefghijk')).toBe('https://youtu.be/abcdefghijk');
 expect(youtubeIntent('play the next song')).toBeNull();
});
it('accepts only canonicalizable YouTube videos, never spoofed hosts or invalid IDs',()=>{
 expect(youtubeVideoUrl('https://youtu.be/abcdefghijk?t=5')).toBe('https://www.youtube.com/watch?v=abcdefghijk');
 expect(youtubeVideoUrl('https://www.youtube.com/watch?v=abcdefghijk&list=other')).toBe('https://www.youtube.com/watch?v=abcdefghijk');
 for(const u of ['https://youtube.com.evil.example/watch?v=abcdefghijk','https://user@youtube.com/watch?v=abcdefghijk','http://youtube.com/watch?v=abcdefghijk','https://youtube.com/watch?v=bad'])expect(youtubeVideoUrl(u)).toBeNull();
});
it('requires matching title and artist words, prefers ranked results and skips unwanted alternate versions',()=>{
 const valid=source('Foo Fighters - Everlong (Official Video)','https://www.youtube.com/watch?v=abcdefghijk');
 expect(matchingYoutubeVideo('Everlong by Foo Fighters',[valid])).toBe('https://www.youtube.com/watch?v=abcdefghijk');
 expect(matchingYoutubeVideo('good day nappy roots',[source('Nappy Roots - Good Day','https://youtu.be/abcdefghijk')])).toBe('https://www.youtube.com/watch?v=abcdefghijk');
 expect(matchingYoutubeVideo('Everlong by Other Artist',[valid])).toBeNull();
 expect(matchingYoutubeVideo('Everlong',[valid])).toBeNull();
 expect(matchingYoutubeVideo('Everlong by Foo Fighters',[source('Foo Fighters Everlong live','https://youtu.be/12345678901'),valid])).toBe('https://www.youtube.com/watch?v=abcdefghijk');
 expect(matchingYoutubeVideo('Everlong by Foo Fighters',[source('Foo Fighters Everlong live','https://youtu.be/12345678901')])).toBeNull();
 expect(youtubeSearchUrl('Everlong by Foo Fighters')).toBe('https://www.youtube.com/results?search_query=Everlong%20by%20Foo%20Fighters');
 expect(youtubeSearchUrl("don't stop")).toBe('https://www.youtube.com/results?search_query=don%27t%20stop');
});
