export interface GuideItem {category:string;title:string;example:string;note:string;}
/** Examples describe existing features; setup-dependent features are labeled. */
export const guideItems:readonly GuideItem[]=Object.freeze([
 {category:'Start talking',title:'Have a conversation',example:'Talk to HARMONY',note:'Use the button to start; speech models and the local brain must be set up first.'},
 {category:'Start talking',title:'Hands-free wake word',example:'Harmony, what time is it?',note:'Start Hands-free first; the microphone stays on while the mode is active.'},
 {category:'Start talking',title:'Interrupt a reply',example:'Wait',note:'While she speaks, say wait, stop or Harmony to cut in. The STOP button also stops work.'},
 {category:'Reminders',title:'Set a reminder',example:'Remind me to call the plumber at 4:30',note:'Check the confirmation to make sure the time and message are right.'},
 {category:'Reminders',title:'Start a timer',example:'Set a timer for ten minutes',note:'Timers are kept on this PC.'},
 {category:'Reminders',title:'See reminders',example:'What reminders do I have?',note:'You can also use the reminder controls in the window.'},
 {category:'Memory',title:'Remember a fact',example:'Remember that Sam has soccer on Tuesdays',note:'Explicitly ask her to remember; manage saved facts in the Memory panel.'},
 {category:'Memory',title:'Find a memory',example:'What did I say about the plumber?',note:'Meaning-based search is optional and may need its separate setup.'},
 {category:'Memory',title:'Forget a fact',example:'Forget what I told you about the plumber',note:'Forgetting everything is done from the Memory panel.'},
 {category:'Web and weather',title:'Check the weather',example:'What is the weather in Madison, Wisconsin?',note:'Uses an online weather service and sends the place name.'},
 {category:'Web and weather',title:'Read the news',example:'What is the news?',note:'Online headlines are shown with sources when available.'},
 {category:'Web and weather',title:'Search the web',example:'Look up the history of Madison',note:'The search query goes to online search providers.'},
 {category:'Your computer',title:'Open a website',example:'Open YouTube',note:'Opens a site in your browser; desktop controls may require setup or approval.'},
 {category:'Your computer',title:'Open an app',example:'Open Calculator',note:'Uses the apps installed on your PC; desktop controls may require setup or approval.'},
 {category:'Your computer',title:'Ask about your screen',example:'What is on my screen?',note:'Screen reading is on request and may require setup or approval.'},
 {category:'Your computer',title:'Switch windows',example:'Switch to Chrome',note:'Requires a matching open window and the desktop-control worker.'},
 {category:'Projects and work',title:'Pick up where you left off',example:'Where was I?',note:'Uses the work and project information you have saved.'},
 {category:'Projects and work',title:'Create a work task',example:'Add a task',note:'Include the task details when you ask.'},
 {category:'Projects and work',title:'Record a decision',example:'We decided to replace the faucet',note:'Check the work log afterward to confirm the right details were saved.'},
 {category:'Optional connections',title:'Check your inbox and day',example:'What needs me today?',note:'Requires connecting Google; email and calendar access is read-only.'},
 {category:'Optional connections',title:'Explore the world',example:'Open God’s Eye',note:'God’s Eye needs its separate setup; live data needs a connection.'},
 {category:'Optional connections',title:'Queue deeper research',example:'Spiral Time',note:'Uses a separate research workflow; see the project’s Spiral Time guide.'},
 {category:'Controls',title:'Check HARMONY',example:'/status',note:'Type this in the Local command bar to open the system view.'},
 {category:'Controls',title:'Stop work',example:'STOP',note:'Use the STOP button or Escape. Resume when you are ready to allow work again.'},
 {category:'Controls',title:'Float on the desktop',example:'Float on desktop',note:'Use the button at the top of the chamber to open the draggable companion.'},
]);
export function searchGuide(query:string):GuideItem[]{
 const words=query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
 return guideItems.filter(item=>{const text=[item.category,item.title,item.example,item.note].join(' ').toLocaleLowerCase();return words.every(word=>text.includes(word));});
}
