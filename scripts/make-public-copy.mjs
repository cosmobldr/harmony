// Makes the public copy of HARMONY for GitHub: the committed files minus private notes, into a new folder with a
// fresh git history (one commit), after checking that nothing personal or secret is in it.
//
//   node scripts/make-public-copy.mjs --report              list what would be published and any problems
//   node scripts/make-public-copy.mjs <folder> [--email x]  write the copy and make its first commit (not pushed)
//   node scripts/make-public-copy.mjs --update <folder> --message "..." [--email x]
//                                                          refresh an existing public copy (a clone of the GitHub repo)
//                                                          and commit the changes on top of its history (not pushed)
//
// Personal words to look for are read from data/release-blocklist.txt (one regular expression per line). That file
// is in the ignored data folder on purpose: a list of your private words must not be published either.
import {execFileSync} from 'node:child_process';
import {copyFileSync,existsSync,mkdirSync,readdirSync,readFileSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';

const root=resolve(import.meta.dirname,'..');
const args=process.argv.slice(2),report=args.includes('--report'),update=args.includes('--update');
const option=name=>args.includes(name)?args[args.indexOf(name)+1]:undefined;
const email=option('--email')??'104474589+cosmobldr@users.noreply.github.com',message=option('--message'); // public identity, checked by hand
const target=args.find((a,i)=>!a.startsWith('--')&&!['--email','--message'].includes(args[i-1]));

/** Private notes, early plans and leftovers that stay on the PC. */
const EXCLUDE=[
 /^docs\/(MASTER-CODEX|MASTER-ROADMAP-UPDATE|HARMONY-REFERENCE|CLAUDE-HANDOFF|JARVIS-REFERENCE-AUDIT|JARVIS-SOURCE-MANIFEST|ALIGNMENT|VALIDATION|ROADMAP-PRIVATE|CHANGELOG|REQUIREMENT-UPDATES|MANUAL-ACCEPTANCE|BILLING-RECONCILIATION|MODEL-ROUTING|ORCHESTRATION|VOICE-ROUTING|LATENCY|HOUSEHOLD-IDENTITY|FILES|STATE|EVENTS|ACTION-JOURNAL|AGENTS-AND-MISSIONS|REASONING|SELF-IMPROVE|UI|DESKTOP-COMPANION|SPEED|ARCHITECTURE|BRAHMA-REFERENCE-AUDIT|OPEN-SOURCE-RESEARCH|FEATURE-IDEAS)\.(md|json)$/,
 /^docs\/[^/]+\.png$/,/^docs\/licenses\/Dix01-JARVIS-MIT\.txt$/,/^previews\//,/^memory\//,/^tools\/[^/]+\/\.gitkeep$/,
 /^Make Australian Voice\.cmd$/,/^build-verification/,/^onnx-(install|resolution)/,/^test-results\//,
];
/** Shapes of real secrets (fake test values are short or clearly fake). */
const SECRETS=[/sk-(?:proj|ant|live)?-?[A-Za-z0-9_-]{32,}/,/AIza[0-9A-Za-z_-]{35}/,/gh[pousr]_[A-Za-z0-9]{36,}/,/AKIA[A-Z0-9]{16}/,/-----BEGIN [A-Z ]*PRIVATE KEY-----/,/GOCSPX-[A-Za-z0-9_-]{24,}/,/xox[abp]-\d{6,}-/];
/** Public identities that are meant to be in the copy (the repository address and GitHub's no-reply email). They are
 * removed from a line before the personal-word check, so nothing else on that line slips through. The only lines skipped
 * entirely are the two in this script that define them, marked "public identity, checked by hand". */
const PUBLIC=[/github\.com\/(?:AlecPenn|cosmobldr)\/harmony(?:\.git)?\b/gi,/(?:104474589\+cosmobldr|AlecPenn)@users\.noreply\.github\.com/gi]; // public identity, checked by hand
const TEXT=/\.(ts|tsx|mjs|cjs|js|json|md|txt|py|ps1|cmd|css|html|yml|yaml|toml|cfg|ini|gitignore|gitattributes|example)$|^[^.]+$/i;

const files=execFileSync('git',['ls-files'],{cwd:root,encoding:'utf8'}).split('\n').filter(Boolean)
 .filter(f=>!EXCLUDE.some(re=>re.test(f))&&existsSync(join(root,f)));
const blockFile=join(root,'data','release-blocklist.txt');
const block=existsSync(blockFile)?readFileSync(blockFile,'utf8').split(/\r?\n/).map(l=>l.trim()).filter(l=>l&&!l.startsWith('#')).map(l=>new RegExp(l,'i')):[];
if(!block.length)console.warn('Warning: no data/release-blocklist.txt, so personal words are not being checked.');

const problems=[];
for(const f of files){
 for(const re of block)if(re.test(f))problems.push(`${f}: file name matches ${re}`);
 if(!TEXT.test(f.split('/').pop()))continue;
 const lines=readFileSync(join(root,f),'utf8').split('\n');
 lines.forEach((line,i)=>{
  const vetted=f==='scripts/make-public-copy.mjs'&&line.trimEnd().endsWith('// public identity, checked by hand');
  const own=PUBLIC.reduce((l,re)=>l.replace(re,''),line);
  if(!vetted)for(const re of block)if(re.test(own))problems.push(`${f}:${i+1}: personal (${re.source})`);
  for(const re of SECRETS)if(re.test(line))problems.push(`${f}:${i+1}: looks like a secret (${re.source.slice(0,24)})`);
 });
}
console.log(`${files.length} files to publish, ${problems.length} problem${problems.length===1?'':'s'}.`);
for(const p of problems.slice(0,200))console.log('  '+p);
if(report)process.exit(problems.length?1:0);
if(problems.length){console.error('Not written: fix the problems above first.');process.exit(1);}
if(!target){console.error('Say where to write the copy, e.g. node scripts/make-public-copy.mjs ..\\HARMONY-public');process.exit(1);}
const out=resolve(target);
const git=(...a)=>execFileSync('git',a,{cwd:out,stdio:'inherit'});
const author=['-c','user.name=cosmobldr','-c',`user.email=${email}`];
if(update){
 if(!existsSync(join(out,'.git'))){console.error(`${out} isn't a git copy; clone the public repository there first.`);process.exit(1);}
 if(!message){console.error('Say what changed: --message "..."');process.exit(1);}
 const keep=new Set(files);
 const old=execFileSync('git',['ls-files'],{cwd:out,encoding:'utf8'}).split('\n').filter(Boolean);
 const gone=old.filter(f=>!keep.has(f));
 for(let i=0;i<gone.length;i+=200)git('rm','-q','--',...gone.slice(i,i+200));
 for(const f of files){const to=join(out,f);mkdirSync(dirname(to),{recursive:true});copyFileSync(join(root,f),to);}
 for(let i=0;i<files.length;i+=200)git('add','-f','--',...files.slice(i,i+200));
 if(!execFileSync('git',['status','--porcelain'],{cwd:out,encoding:'utf8'}).trim()){console.log('The public copy is already up to date; nothing to commit.');process.exit(0);}
 git(...author,'commit','-q','-m',message);
 console.log(`Updated ${out}: ${gone.length} file${gone.length===1?'':'s'} removed, one new commit. Nothing was pushed.`);
 process.exit(0);
}
if(existsSync(out)&&readdirSync(out).length){console.error(`${out} isn't empty; choose a new folder (or use --update for an existing copy).`);process.exit(1);}
for(const f of files){const to=join(out,f);mkdirSync(dirname(to),{recursive:true});copyFileSync(join(root,f),to);}
git('init','-q','-b','main');git('add','-A','-f','.'); // -f: every copied file was chosen above, whatever .gitignore says
git(...author,'commit','-q','-m','HARMONY: first public release');
console.log(`Written to ${out} with one commit on "main". Nothing was pushed.`);
