import {describe,expect,it} from 'vitest';
import {REVIEW_SECTIONS,reviewEvidence,reviewSummary,weeklyReviewDue,type ReviewFinding,type ReviewObservation} from '../core/pc-security-review.ts';

const at='2026-10-28T12:00:00Z';
const finding=(state:ReviewFinding['state']):ReviewFinding=>({id:'defender:1',section:'detections',name:'Example',state,evidence:'Recorded by Windows Security'});
const observations=(f:ReviewFinding[]=[]):ReviewObservation[]=>REVIEW_SECTIONS.map(section=>({section,complete:true,findings:section==='detections'?f:[]}));

describe('weekly PC review evidence',()=>{
 it('makes the first complete review a baseline without declaring every existing item new',()=>{
  const report=reviewEvidence(at,observations([finding('handled')]));
  expect(report).toMatchObject({complete:true,baseline:false,newFindings:[]});
  expect(reviewSummary(report)).toContain('not a guarantee');
 });
 it('reports a state change while distinguishing already-handled detections',()=>{
  const before=reviewEvidence(at,observations([finding('handled')]));
  const after=reviewEvidence(at,observations([finding('active')]),before);
  expect(after.newFindings).toEqual([finding('active')]);
  expect(reviewSummary(after)).toContain('not proof of malware');
 });
 it('keeps partial findings visible without treating an incomplete report as a baseline',()=>{
  const partial=reviewEvidence(at,[{section:'detections',complete:true,findings:[finding('unknown')]}]);
  expect(partial.complete).toBe(false);expect(partial.incomplete).toContain('startup');
  expect(reviewSummary(partial)).toContain('Review incomplete');
  expect(reviewEvidence(at,observations([finding('unknown')]),partial).baseline).toBe(false);
 });
 it('rejects malformed or duplicate evidence',()=>{
  expect(()=>reviewEvidence(at,[...observations(),observations()[0]])).toThrow();
  expect(()=>reviewEvidence(at,observations([finding('active'),finding('handled')]))).toThrow();
  expect(()=>reviewEvidence(at,[{section:'startup',complete:true,findings:[finding('active')]}])).toThrow();
 });
 it('catches up after seven days, a restart, or an invalid future timestamp',()=>{
  const now=new Date(at);
  expect(weeklyReviewDue(null,now)).toBe(true);
  expect(weeklyReviewDue('2026-10-21T12:00:01Z',now)).toBe(false);
  expect(weeklyReviewDue('2026-10-21T12:00:00Z',now)).toBe(true);
  expect(weeklyReviewDue('2026-10-29T12:00:00Z',now)).toBe(true);
 });
});
