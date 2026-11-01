import {createHash} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import type {WindowsEvidence} from './windows-security-evidence.ts';
import {weeklyReviewDue,type ReviewSection,REVIEW_SECTIONS} from './pc-security-review.ts';

type Entry={key:string;name:string;value:string};
type Baselines=Partial<Record<ReviewSection,Entry[]>>;
export interface PcChange {section:ReviewSection;name:string;kind:'added'|'changed'|'removed';}
export interface PcReviewRecord {at:string;incomplete:ReviewSection[];changes:PcChange[];changeCount:number;warnings:string[];first:ReviewSection[];}
type Saved={v:1;baseline:Baselines;lastCompleted:string|null;history:PcReviewRecord[]};
const key='weekly_pc_review_v1';
const hash=(...parts:string[])=>createHash('sha256').update(JSON.stringify(parts)).digest('hex');
const clean=(s:string)=>s.replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,160);
const EMPTY=():Saved=>({v:1,baseline:{},lastCompleted:null,history:[]});

/** Comparisons describe inventory changes, not maliciousness. Partial sources keep their last good baseline. */
export function compareWindowsEvidence(e:WindowsEvidence,baseline:Baselines,at:string):{record:PcReviewRecord;baseline:Baselines} {
 const current:Record<ReviewSection,Entry[]|null>={
  protection:e.protection?.map(v=>({key:'defender',name:'Windows Security',value:hash(String(v.antivirus),String(v.realtime))}))??null,
  detections:e.detections?.map(v=>({key:hash(v.id,v.time??''),name:`Windows Security detection ${clean(v.id)}`,value:String(v.actionSucceeded)}))??null,
  startup:e.startup?.map(v=>({key:hash(v.location.toLowerCase(),v.name.toLowerCase()),name:clean(v.name)||'(unnamed startup entry)',value:v.fingerprint}))??null,
  applications:e.applications?.map(v=>({key:hash(v.location.toLowerCase(),v.key.toLowerCase()),name:clean(v.name),value:hash(v.name,v.publisher,v.version)}))??null,
 };
 const incomplete:ReviewSection[]=[],changes:PcChange[]=[],first:ReviewSection[]=[],next:Baselines={...baseline};
 for(const section of REVIEW_SECTIONS){
  const entries=current[section];
  // Duplicate keys make comparison ambiguous: don't replace the previous baseline.
  if(!entries||new Set(entries.map(x=>x.key)).size!==entries.length){incomplete.push(section);continue;}
  const old=baseline[section];
  if(!old)first.push(section);
  else {
   const prior=new Map(old.map(x=>[x.key,x])),present=new Map(entries.map(x=>[x.key,x]));
   for(const entry of entries){const before=prior.get(entry.key);if(!before)changes.push({section,name:entry.name,kind:'added'});else if(before.value!==entry.value)changes.push({section,name:entry.name,kind:'changed'});}
   for(const entry of old)if(!present.has(entry.key))changes.push({section,name:entry.name,kind:'removed'});
  }
  next[section]=entries;
 }
 const warnings:string[]=[];
 if(e.protection?.[0]&&!e.protection[0].antivirus)warnings.push('Microsoft Defender reports antivirus protection is off; another security product may be providing protection.');
 if(e.protection?.[0]&&!e.protection[0].realtime)warnings.push('Microsoft Defender reports real-time protection is off; check Windows Security for the active provider.');
 if(e.detections?.some(d=>d.actionSucceeded!==true))warnings.push('Windows Security has detection records without confirmed successful action. Check their current status in Windows Security.');
 return {record:{at,incomplete,changes:changes.slice(0,100),changeCount:changes.length,warnings,first},baseline:next};
}

/** Persists local review history. It neither collects data automatically nor enables a schedule by itself. */
export class WeeklyPcReview {
 #saved:Saved;#controller:AbortController|null=null;#pending:Promise<PcReviewRecord|null>|null=null;
 constructor(private db:DatabaseSync,private collect:(signal:AbortSignal)=>Promise<WindowsEvidence>,private now:()=>Date=()=>new Date()){
  const row=db.prepare('SELECT value FROM memory_settings WHERE key=?').get(key) as {value:string}|undefined;
  if(!row){this.#saved=EMPTY();return;}
  try{const v=JSON.parse(row.value);if(v.v!==1||!v.baseline||!Array.isArray(v.history))throw new Error();this.#saved=v;}
  catch{throw new Error('Saved PC review history could not be read.');}
 }
 history(){return structuredClone(this.#saved.history);}
 due(){return weeklyReviewDue(this.#saved.lastCompleted,this.now());}
 run():Promise<PcReviewRecord|null>{
  if(this.#pending)return this.#pending;
  const controller=new AbortController();this.#controller=controller;
  this.#pending=(async()=>{
   const evidence=await this.collect(controller.signal);if(controller.signal.aborted)return null;
   const {record,baseline}=compareWindowsEvidence(evidence,this.#saved.baseline,this.now().toISOString());
   const saved:Saved={v:1,baseline,lastCompleted:record.incomplete.length?this.#saved.lastCompleted:record.at,history:[record,...this.#saved.history].slice(0,20)};
   if(controller.signal.aborted)return null;
   this.db.prepare('INSERT INTO memory_settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(key,JSON.stringify(saved));
   this.#saved=saved;return structuredClone(record);
  })().finally(()=>{this.#controller=null;this.#pending=null;});
  return this.#pending;
 }
 async stop(){this.#controller?.abort();await this.#pending?.catch(()=>null);}
}

/** Call tick periodically while HARMONY is open. Failed or incomplete attempts retry with a six-hour backoff. */
export class WeeklyPcReviewScheduler {
 #lastAttempt=0;#running=false;
 constructor(private review:WeeklyPcReview,private allowed:()=>boolean,private notify:(record:PcReviewRecord|null)=>void,private now:()=>number=Date.now){}
 async tick():Promise<void>{
  const time=this.now(),latest=this.review.history()[0];
  if(this.#running||!this.allowed()||!this.review.due())return;
  const last=Math.max(this.#lastAttempt,latest?.incomplete.length?Date.parse(latest.at)||0:0);
  if(last&&time-last<6*60*60*1000)return;
  this.#lastAttempt=time;this.#running=true;
  try{const record=await this.review.run();if(record&&this.allowed())this.notify(record);}
  catch{if(this.allowed())this.notify(null);}
  finally{this.#running=false;}
 }
 stop(){this.#lastAttempt=0;return this.review.stop();}
}
