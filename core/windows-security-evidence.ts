import {execFile} from 'node:child_process';
import {join} from 'node:path';
import type {ReviewSection} from './pc-security-review.ts';

/** Restricted inventory, not a malware scan. Raw startup commands and uninstall commands are not returned. */
export interface WindowsEvidence {
  protection:{antivirus:boolean;realtime:boolean;quickScan:string|null}[]|null;
  detections:{id:string;actionSucceeded:boolean|null;time:string|null}[]|null;
  startup:{location:string;name:string;fingerprint:string}[]|null;
  applications:{location:string;key:string;name:string;publisher:string;version:string}[]|null;
}
const object=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const text=(v:unknown,max=512):v is string=>typeof v==='string'&&v.length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
const timestamp=(v:unknown):v is string|null=>v===null||(text(v,80)&&Number.isFinite(Date.parse(v)));
const isItem:Record<ReviewSection,(v:unknown)=>boolean>={
 protection:v=>object(v)&&typeof v.antivirus==='boolean'&&typeof v.realtime==='boolean'&&timestamp(v.quickScan),
 detections:v=>object(v)&&text(v.id,80)&&!!v.id&&(typeof v.actionSucceeded==='boolean'||v.actionSucceeded===null)&&timestamp(v.time),
 startup:v=>object(v)&&text(v.location)&&text(v.name)&&text(v.fingerprint,64)&&/^[0-9a-f]{64}$/.test(v.fingerprint),
 applications:v=>object(v)&&text(v.location)&&text(v.key)&&text(v.name)&&!!v.name&&text(v.publisher)&&text(v.version),
};

/** Invalid, unavailable or over-limit sections are unavailable, never silently accepted as empty. */
export function parseWindowsEvidence(raw:unknown):WindowsEvidence {
 const result:WindowsEvidence={protection:null,detections:null,startup:null,applications:null};
 if(!object(raw)||raw.version!==1||!object(raw.sections))return result;
 for(const section of Object.keys(result) as ReviewSection[]){
  const part=raw.sections[section];
  if(!object(part)||part.ok!==true||!Array.isArray(part.items)||part.items.length>(section==='detections'?500:5000)||!part.items.every(isItem[section]))continue;
  if(section==='protection'&&part.items.length!==1)continue;
  // Copy only approved fields, so malformed or unexpected helper output cannot carry extra data onward.
  if(section==='protection')result.protection=part.items.map(v=>({antivirus:v.antivirus,realtime:v.realtime,quickScan:v.quickScan}));
  if(section==='detections')result.detections=part.items.map(v=>({id:v.id,actionSucceeded:v.actionSucceeded,time:v.time}));
  if(section==='startup')result.startup=part.items.map(v=>({location:v.location,name:v.name,fingerprint:v.fingerprint}));
  if(section==='applications')result.applications=part.items.map(v=>({location:v.location,key:v.key,name:v.name,publisher:v.publisher,version:v.version}));
 }
 return result;
}

/** The fixed local helper is the only executable input. Cancellation kills it; errors do not produce a clean result. */
export async function collectWindowsEvidence(root:string,signal:AbortSignal,platform=process.platform):Promise<WindowsEvidence> {
 if(platform!=='win32')throw new Error('Windows security review is only available on Windows.');
 if(signal.aborted)throw new Error('Security review stopped.');
 const executable=join(process.env.SystemRoot??'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe');
 const args=['-NoLogo','-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',join(root,'workers','security','pc-review.ps1')];
 const stdout=await new Promise<string>((resolve,reject)=>{
  execFile(executable,args,{windowsHide:true,encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024,signal},(error,out)=>{
   if(error){reject(new Error(signal.aborted?'Security review stopped.':'Windows security evidence could not be collected.'));return;}
   resolve(out);
  });
 });
 let data:unknown;try{data=JSON.parse(stdout);}catch{throw new Error('Windows security evidence was unreadable.');}
 return parseWindowsEvidence(data);
}
