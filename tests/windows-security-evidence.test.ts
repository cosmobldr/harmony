import {expect,it} from 'vitest';
import {collectWindowsEvidence,parseWindowsEvidence} from '../core/windows-security-evidence.ts';

const fixture=()=>({version:1,sections:{
 protection:{ok:true,items:[{antivirus:true,realtime:false,quickScan:null}]},
 detections:{ok:true,items:[{id:'42',actionSucceeded:true,time:'2026-10-27T12:00:00Z'}]},
 startup:{ok:true,items:[{location:'HKCU: Run',name:'Example',fingerprint:'a'.repeat(64),command:'private command'}]},
 applications:{ok:true,items:[{location:'HKLM: Uninstall',key:'key',name:'App',publisher:'Company',version:'1',uninstall:'private command'}]}
}});
it('keeps evidence while stripping unexpected command lines',()=>{
 const result=parseWindowsEvidence(fixture());
 expect(result.protection?.[0].realtime).toBe(false);
 expect(result.detections?.[0].actionSucceeded).toBe(true);
 expect(result.startup?.[0]).not.toHaveProperty('command');
 expect(result.applications?.[0]).not.toHaveProperty('uninstall');
});
it('marks failed, malformed, or truncated sections unavailable, not empty',()=>{
 const data=fixture();data.sections.protection.ok=false;data.sections.startup.items[0].fingerprint='invalid';
 data.sections.detections.items=Array.from({length:501},()=>data.sections.detections.items[0]);
 const result=parseWindowsEvidence(data);
 expect(result.protection).toBeNull();expect(result.startup).toBeNull();expect(result.detections).toBeNull();expect(result.applications).toHaveLength(1);
 expect(parseWindowsEvidence({}).applications).toBeNull();
});
it('does not run on other platforms or after cancellation',async()=>{
 await expect(collectWindowsEvidence('unused',new AbortController().signal,'linux')).rejects.toThrow('only available on Windows');
 const controller=new AbortController();controller.abort();
 await expect(collectWindowsEvidence('unused',controller.signal,'win32')).rejects.toThrow('stopped');
});
