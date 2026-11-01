/** Evidence handling for the planned weekly PC review. This module does not scan or modify the PC. */
export type ReviewSection = 'protection'|'detections'|'startup'|'applications';
export const REVIEW_SECTIONS:readonly ReviewSection[] = ['protection','detections','startup','applications'];
export type EvidenceState = 'active'|'handled'|'unknown';
export interface ReviewFinding {
  /** Stable, source-qualified identifier; never use the displayed name as proof of malware. */
  id:string;
  section:ReviewSection;
  name:string;
  state:EvidenceState;
  evidence:string;
}
export interface ReviewObservation { section:ReviewSection; complete:boolean; findings:ReviewFinding[]; }
export interface ReviewReport {
  at:string;
  complete:boolean;
  incomplete:ReviewSection[];
  findings:ReviewFinding[];
  newFindings:ReviewFinding[];
  baseline:boolean;
}

/** Partial results remain visible, but cannot establish or replace a comparison baseline. */
export function reviewEvidence(at:string,observations:readonly ReviewObservation[],previous?:ReviewReport):ReviewReport {
  if(!Number.isFinite(Date.parse(at)))throw new Error('Invalid review time');
  const seen=new Set<ReviewSection>();
  for(const observation of observations){
    if(!REVIEW_SECTIONS.includes(observation.section)||seen.has(observation.section))throw new Error('Invalid or duplicate review section');
    seen.add(observation.section);
    if(observation.findings.some(f=>f.section!==observation.section||!f.id||!f.name||!f.evidence||!['active','handled','unknown'].includes(f.state)))throw new Error('Invalid review evidence');
  }
  const findings=observations.flatMap(o=>o.findings);
  if(new Set(findings.map(f=>f.id)).size!==findings.length)throw new Error('Duplicate finding identifier');
  const incomplete=REVIEW_SECTIONS.filter(s=>!observations.some(o=>o.section===s&&o.complete));
  const baseline=!!previous?.complete;
  const old=new Set(baseline?previous!.findings.map(f=>`${f.id}\0${f.state}`):[]);
  return {at,complete:incomplete.length===0,incomplete,findings,newFindings:baseline?findings.filter(f=>!old.has(`${f.id}\0${f.state}`)):[],baseline};
}

/** Only a completed review counts toward the next weekly check; invalid or future dates are due. */
export function weeklyReviewDue(lastCompleted:string|null,now:Date):boolean {
  const time=now.getTime(),last=lastCompleted===null?NaN:Date.parse(lastCompleted);
  return !Number.isFinite(time)||!Number.isFinite(last)||last>time||time-last>=7*24*60*60*1000;
}

export function reviewSummary(report:ReviewReport):string {
  const attention=report.findings.filter(f=>f.state!=='handled').length;
  const status=report.complete?'Review finished.':`Review incomplete: ${report.incomplete.join(', ')} could not be checked.`;
  const result=attention?`${attention} item(s) need review; a finding is not proof of malware.`:'No items needing review were reported by the available checks.';
  return `${status} ${result} This is not a guarantee that the PC is clean.`;
}
