import {expect,test} from 'vitest';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

// Check brain.cmd and Check God's Eye.cmd run TypeScript straight through Node's type stripping, which refuses
// constructor parameter properties, enums and namespaces. Load what they import the same way (December 4: a parameter
// property in core/web.ts stopped the brain check on the PC).
test('the scripts run straight from Node can load their modules with type stripping',()=>{
 // What scripts/brain-check.ts imports (importing the script itself would run it).
 for(const file of ['core/assistant-actions.ts','core/local-model.ts','packages/reasoning/local-chat.ts']){
  const url=pathToFileURL(resolve(import.meta.dirname,'..',file)).href;
  const r=spawnSync(process.execPath,['--experimental-strip-types','--no-warnings','--input-type=module','-e',`await import(${JSON.stringify(url)})`],{encoding:'utf8',timeout:60000});
  expect(r.stderr,file).not.toMatch(/not supported in strip-only mode|ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX/);
  expect(r.status,`${file}: ${r.stderr.slice(0,300)}`).toBe(0);
 }
},120000);
