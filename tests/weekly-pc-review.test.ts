import {expect,it} from 'vitest';
import {openDatabase} from '../core/storage.ts';
import {WeeklyPcReview,WeeklyPcReviewScheduler,compareWindowsEvidence} from '../core/weekly-pc-review.ts';
import type {WindowsEvidence} from '../core/windows-security-evidence.ts';

const data=():WindowsEvidence=>({protection:[{antivirus:true,realtime:true,quickScan:null}],detections:[{id:'old',actionSucceeded:true,time:'2022-01-01T00:00:00Z'}],startup:[{location:'Run',name:'Music',fingerprint:'a'.repeat(64)}],applications:[{location:'Apps',key:'one',name:'App',publisher:'Publisher',version:'1'}]});
const at='2026-10-28T12:00:00Z';
it('establishes a baseline, then reports changes without calling them malware',()=>{
 const first=compareWindowsEvidence(data(),{},at);expect(first.record.changes).toEqual([]);expect(first.record.first).toHaveLength(4);expect(first.record.warnings).toEqual([]);
 const next=data();next.startup![0].fingerprint='b'.repeat(64);next.applications!.push({location:'Apps',key:'two',name:'New app',publisher:'',version:''});
 const result=compareWindowsEvidence(next,first.baseline,at);
 expect(result.record.changes).toEqual([{section:'startup',name:'Music',kind:'changed'},{section:'applications',name:'New app',kind:'added'}]);
});
it('does not overwrite a good baseline with unavailable or duplicate records',()=>{
 const first=compareWindowsEvidence(data(),{},at),partial=data();partial.startup=null;partial.applications!.push({...partial.applications![0]});
 const result=compareWindowsEvidence(partial,first.baseline,at);expect(result.record.incomplete).toEqual(['startup','applications']);
 expect(result.baseline.startup).toEqual(first.baseline.startup);expect(result.baseline.applications).toEqual(first.baseline.applications);
});
it('does not mistake handled historic detections for an active infection',()=>{
 const sample=data();expect(compareWindowsEvidence(sample,{},at).record.warnings).toEqual([]);
 sample.detections![0].actionSucceeded=false;sample.protection![0].realtime=false;
 const warnings=compareWindowsEvidence(sample,{},at).record.warnings.join(' ');
 expect(warnings).toContain('without confirmed successful action');expect(warnings).toContain('active provider');expect(warnings).not.toContain('infected');
});
it('persists review history and only a fully available review moves the due date',async()=>{
 const db=openDatabase(':memory:');let sample=data(),clock=new Date(at);
 const review=new WeeklyPcReview(db,async()=>sample,()=>clock);expect(review.due()).toBe(true);
 sample.startup=null;await review.run();expect(review.due()).toBe(true);
 sample=data();await review.run();expect(review.due()).toBe(false);
 const restored=new WeeklyPcReview(db,async()=>sample,()=>clock);expect(restored.history()).toHaveLength(2);expect(restored.due()).toBe(false);
 clock=new Date('2026-11-04T12:00:00Z');expect(restored.due()).toBe(true);db.close();
});
it('STOP prevents a late result from being saved even if the collector ignores cancellation',async()=>{
 const db=openDatabase(':memory:');let finish!:(value:WindowsEvidence)=>void;
 const review=new WeeklyPcReview(db,()=>new Promise(resolve=>{finish=resolve;}),()=>new Date(at));
 const work=review.run();review.stop();finish(data());expect(await work).toBeNull();expect(review.history()).toEqual([]);expect(review.due()).toBe(true);db.close();
});
it('schedules only while allowed and retries incomplete reviews after a backoff',async()=>{
 const db=openDatabase(':memory:');let clock=Date.parse(at),allowed=false,calls=0,notices=0;
 const review=new WeeklyPcReview(db,async()=>{calls++;const e=data();e.startup=null;return e;},()=>new Date(clock));
 const scheduler=new WeeklyPcReviewScheduler(review,()=>allowed,()=>{notices++;},()=>clock);
 await scheduler.tick();expect(calls).toBe(0);allowed=true;await scheduler.tick();expect(calls).toBe(1);expect(notices).toBe(1);
 await scheduler.tick();expect(calls).toBe(1);clock+=6*60*60*1000;await scheduler.tick();expect(calls).toBe(2);db.close();
});
