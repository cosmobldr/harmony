import type {PcReviewRecord} from '../../../core/weekly-pc-review.ts';

export function PcReviewPanel({history}:{history?:PcReviewRecord[]}){
 const latest=history?.[0];
 return <section className="drills-panel"><p className="eyebrow">WEEKLY PC REVIEW</p><h3>Changes worth a look</h3>
  <p className="panel-intro">While HARMONY is open, she checks Windows Security records and selected startup and installed-app lists weekly. She catches up after reopening. This is read-only: she does not run an antivirus scan or remove anything.</p>
  {!history?<p className="panel-intro">The review is unavailable or hidden while HARMONY is locked.</p>:!latest?<p className="panel-intro">The first review is waiting to run.</p>:<>
   <p className="panel-intro">Last review: {new Date(latest.at).toLocaleString()}. {latest.incomplete.length?'Incomplete: '+latest.incomplete.join(', ')+' unavailable.':'Selected sources checked.'}</p>
   {!!latest.first.length&&<p className="panel-intro">First comparison baseline saved for: {latest.first.join(', ')}.</p>}
   {latest.warnings.map((warning,i)=><p className="panel-intro" key={i}>{warning}</p>)}
   <p className="panel-intro">{latest.changeCount} changes since the previous available checks. A change alone does not mean an app is unsafe.</p>
   {!!latest.changes.length&&<details><summary>See changes{latest.changeCount>latest.changes.length?' (first 100)':''}</summary><ul>{latest.changes.map((change,i)=><li key={i}>{change.section}: {change.name} — {change.kind}</li>)}</ul></details>}
   {history!.length>1&&<details><summary>Earlier reviews</summary><ul>{history!.slice(1).map((r,i)=><li key={i}>{new Date(r.at).toLocaleString()}: {r.incomplete.length?'incomplete; ':''}{r.changeCount} changes, {r.warnings.length} warnings</li>)}</ul></details>}
  </>}
  <p className="panel-intro">Coverage is limited; scheduled tasks, services, other security products and apps without uninstall records are not included. This cannot guarantee the PC is clean.</p>
 </section>;
}
