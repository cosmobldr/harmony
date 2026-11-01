import {useState} from 'react';
import {searchGuide} from './guide-catalog.ts';
export function GuidePanel(){
 const [query,setQuery]=useState('');const items=searchGuide(query);
 const groups=[...new Set(items.map(item=>item.category))];
 return <section className="guide-panel"><h3>What can I ask?</h3>
  <p className="panel-intro">Pick an idea and say it in your own words. Some features need setup, an internet connection or your approval.</p>
  <label>Find something<input type="search" aria-label="Search HARMONY guide" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Try timer, memory or screen"/></label>
  <p role="status" className="panel-intro">{items.length} {items.length===1?'idea':'ideas'} found</p>
  {groups.map(group=><section key={group}><h4>{group}</h4><ul>{items.filter(item=>item.category===group).map(item=><li key={item.title}><strong>{item.title}</strong><p>“{item.example}”</p><small>{item.note}</small></li>)}</ul></section>)}
  {!items.length&&<p>No matches yet. Try a shorter word, such as “weather”.</p>}
 </section>;
}
