import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,existsSync} from 'node:fs';
const base=new URL('../',import.meta.url), load=p=>readFileSync(new URL(p,base),'utf8');
const window={addEventListener(){},scrollTo(){},matchMedia:()=>({matches:false}),ATLAS_THEME:{current:()=>"dark"}};
const root={innerHTML:'',querySelector:()=>null,querySelectorAll:()=>[]};const listeners={};const location={hash:'#/'};const state={};
const document={querySelector:s=>s==='#app'?root:null,addEventListener:(event,fn)=>listeners[event]=fn};
const localStorage={getItem:k=>state[k]??null,setItem:(k,v)=>state[k]=v};
window.addEventListener=(event,fn)=>listeners[event]=fn;
const context=vm.createContext({window,document,location,localStorage,console,setTimeout});
for(const m of load('index.html').matchAll(/<script defer src="\.\/([^"?]+)(?:\?[^"]*)?"><\/script>/g))new vm.Script(load(m[1]),{filename:m[1]}).runInContext(context);
const {ATLAS_DATA:D,ATLAS_LEVELS:L}=window;const names=['junior','middle','senior','god'];
const go=hash=>{location.hash=hash;listeners.hashchange();return root.innerHTML};
const extract=html=>[...html.matchAll(/class="lesson-row" href="([^"]+)"/g)].map(m=>m[1]);
const resume=html=>html.match(/data-route-resume href="([^"]+)"/)[1];
let html=go('#/');assert.equal((html.match(/class="course-card atlas-course-card"/g)||[]).length,11);assert.equal((html.match(/atlas-status-guided/g)||[]).length,3);assert(html.includes('Практические статьи'));assert(html.includes('aria-label="Разделы атласа"'));assert(!html.includes('4</strong><span>уровня обучения'));
assert(!html.includes('Преподавателям'));assert(!html.includes('#/teaching'));
let routes=0;for(const c of D.courses){let prev=[];for(const [n,key] of names.entries()){html=go(`#/course/${c.id}/${key}`);const links=extract(html);assert(links.length);assert(html.includes('aria-current="page"'));assert(!html.includes("NaN мин"),c.id+" "+key);assert.equal(new Set(links).size,links.length);assert.equal(resume(html),links[0]);assert(prev.every(id=>links.map(x=>x.split('/')[2]).includes(id)));if(n===3)assert(html.includes('исследовательский трек в разработке'));prev=links.map(x=>x.split('/')[2]);routes++;}}
// Change progress through the actual app handler; no private data or browser state.
html=go('#/course/linux/junior');const [first,second]=extract(html);const lesson=first.split('/')[2];go(first);listeners.click({target:{closest:s=>s==='[data-complete]'?{dataset:{complete:lesson,readingLevel:'0'}}:null}});html=go('#/course/linux/junior');assert.equal(resume(html),second);assert(html.includes('Продолжить маршрут'));assert.equal(resume(go('#/')),second);
html=go('#/course/linux/middle');assert.equal(resume(html),extract(html)[0]);
// Every explicitly linked term targets an existing lesson, with the appropriate minimum level.
const texts=D.lessons.flatMap(l=>[l.body,L.junior[l.id]?.body||"",L.advanced[l.id]||""]);let crosslinks=0;
for(const body of texts)for(const m of body.matchAll(/\[([^\]]+)\]\(atlas:([a-z0-9-]+)\)/g)){assert(D.lessons.some(l=>l.id===m[2]),m[2]);crosslinks++;}assert(crosslinks>=5);
html=go('#/lesson/docker-isolation/middle');assert(html.includes('class="atlas-term-link" href="#/lesson/linux-cgroups/'));assert(html.includes('href="#/lesson/linux-seccomp-landlock/senior"'));
html=go('#/lesson/linux-seccomp-landlock/senior');assert(html.includes('href="#/lesson/linux-tracing/senior"'));
html=go('#/lesson/linux-tracing/senior');assert(html.includes('class="atlas-illustration"'));assert(html.includes('assets/illustrations/linux-ebpf-path.svg'));assert(html.includes('href="#/lesson/linux-elf/'));assert(html.includes('Verifier'));
for(const level of ['junior','middle']){html=go('#/lesson/docker-networking/'+level);assert(html.includes('docker-network-route.svg'));assert(html.includes('href="#/lesson/linux-sockets/'));assert(html.includes('127.0.0.1:5432'));}
for(const level of ['junior','middle']){html=go('#/lesson/docker-volumes/'+level);assert(html.includes('docker-storage-lifecycle.svg'));assert(html.includes('href="#/lesson/linux-mount-overlay/'));assert(html.includes('restore_volume'));}
for(const level of ['junior','middle']){html=go('#/lesson/docker-diagnostics/'+level);assert(html.includes('docker-diagnostic-path.svg'));assert(html.includes('href="#/lesson/linux-signals/'));assert(!html.includes('--name atlas-failure'));}
for(const level of ['junior','middle']){html=go('#/lesson/docker-compose/'+level);assert(html.includes('docker-compose-readiness.svg'));assert(html.includes('http://web:8080/'));assert(html.includes('href="#/lesson/docker-health/'));assert(!html.includes('example/api:1.0'));}
for(const level of ['junior','middle']){html=go('#/lesson/docker-health/'+level);assert(html.includes('docker-health-signals.svg'));assert(html.includes('href="#/lesson/docker-compose/'));assert(html.includes('starting healthy healthy healthy healthy healthy healthy unhealthy healthy'));}
html=go('#/lesson/devops-slo/middle');assert(html.includes('devops-slo-budget.svg'));assert(html.includes('href="#/lesson/devops-observability/'));assert(html.includes('99.827% 1.727 -8 false'));html=go('#/lesson/devops-observability/junior');assert(html.includes('href="#/lesson/devops-slo/middle"'));
for(const level of ['junior','middle']){html=go('#/lesson/devops-observability/'+level);assert(html.includes('devops-observability-trace.svg'));assert(html.includes('Trace ID'));}html=go('#/lesson/devops-observability/middle');assert(html.includes('global p95: 20'));assert(html.includes('href="#/lesson/devops-slo/'));
for(const level of ['junior','middle']){html=go('#/lesson/devops-cicd/'+level);assert(html.includes('devops-cicd-artifact.svg'));assert(html.includes('modified artifact: HASH MISMATCH'));assert(html.includes('href="#/lesson/docker-health/'));}
for(const body of texts)for(const m of body.matchAll(/^!\[[^\]]+\]\(\.\/assets\/illustrations\/([a-z0-9-]+\.svg)\)$/gm)){assert(existsSync(new URL('assets/illustrations/'+m[1],base)),m[1]);}
for(const level of ['junior','middle']){html=go('#/lesson/ai-multiagent/'+level);assert(html.includes('ai-multiagent-worktrees.svg'));assert(html.includes('href="#/lesson/git-worktree-lab/'));assert(html.includes('INTEGRATION: PASS'));}
for(const level of ['junior','middle']){html=go('#/lesson/ai-quality/'+level);assert(html.includes('ai-quality-gates.svg'));assert(html.includes('detected known defects: 3/3'));assert(html.includes('href="#/lesson/ai-instructions/'));}
for(const level of ['junior','middle']){html=go('#/lesson/asm-binary/'+level);assert(html.includes('asm-bits-endian.svg'));assert(html.includes('255+1: 00 CF=1 OF=0'));assert(!html.includes('/tmp/atlas-bytes.bin'));}html=go('#/lesson/asm-binary/middle');assert(html.includes('href="#/lesson/asm-functions/'));
for(const level of ['junior','middle']){html=go('#/lesson/asm-first/'+level);assert(html.includes('asm-register-instruction.svg'));assert(html.includes('exit=42'));assert(html.includes('href="#/lesson/asm-binary/'));}
for(const level of ['junior','middle']){html=go('#/lesson/asm-functions/'+level);assert(html.includes('asm-call-stack.svg'));assert(html.includes('PASS: 3 nested calls'));assert(html.includes('href="#/lesson/asm-first/'));}html=go('#/lesson/asm-stack/middle');assert(html.includes('href="#/lesson/asm-functions/'));
for(const level of ['junior','middle']){html=go('#/lesson/asm-bitwise/'+level);assert(html.includes('asm-bit-fields.svg'));assert(html.includes('PASS: 2048 updates, 258 rejections, 256 shifts'));assert(html.includes('href="#/lesson/asm-control-flow/'));}
for(const level of ['junior','middle']){html=go('#/lesson/asm-addressing/'+level);assert(html.includes('asm-array-address.svg'));assert(html.includes('PASS: 9 cases'));assert(html.includes('href="#/lesson/asm-functions/'));}
for(const level of ['junior','middle']){html=go('#/lesson/asm-control-flow/'+level);assert(html.includes('asm-branch-loop.svg'));assert(html.includes('PASS: 65536 comparisons'));assert(html.includes('href="#/lesson/asm-binary/'));}
// The TOC is built from rendered headings, not headings inside fenced examples.
const fixture=D.lessons.find(l=>l.id==='docker-networking'),original=fixture.body;
fixture.body='## Повтор\n\n```bash\n## Комментарий в коде\n```\n\n### Повтор\n\n  ## Вложенный заголовок\n\n## Повтор-2\n\n## Повтор';
html=go('#/lesson/docker-networking/middle');
const tocTargets=[...html.matchAll(/data-toc="([^"]+)"/g)].map(m=>m[1]);
const uniqueTargets=[...new Set(tocTargets)];
assert.equal(uniqueTargets.length,5);assert.equal(tocTargets.length,10);
assert(!tocTargets.some(id=>id.includes('комментарий')));
for(const id of uniqueTargets)assert.equal(html.split('id="'+id+'"').length-1,1,id);
assert(html.includes('class="current" aria-current="page"'));
assert(html.includes('class="toc-depth-3"'));
fixture.body=original;
console.log(`PASS: ${routes} real course-level routes, home, subject navigation, progress and level separation (VM, not browser)`);

html=go('#/lesson/arch-testing/junior');assert(html.includes('arch-junior-test.svg'));assert(html.includes('href="#/lesson/arch-contracts/'));

html=go('#/lesson/arch-monolith/junior');assert(html.includes('arch-junior-monolith.svg'));assert(html.includes('href="#/lesson/arch-testing/'));

for(const level of ['junior','middle']){
  html=go('#/lesson/python-flow-functions/'+level);
  assert(html.includes('python-function-defaults.svg'));
  assert(html.includes('Мини-опыт: почему новый дневник вдруг содержит старые записи'));
  assert(html.includes('href="#/lesson/python-values/'));
  assert(html.includes('href="#/lesson/arch-testing/'));
  assert(html.includes('def add_note(title, notes=None):'));
}

for(const level of ['junior','middle']){
  html=go('#/lesson/python-values/'+level);
  assert(html.includes('python-sorting-keys.svg'));
  assert(html.includes('Мини-опыт: список результатов школьного конкурса'));
  assert(html.includes('href="#/lesson/python-flow-functions/'));
  assert(html.includes('href="#/lesson/arch-indexes/'));
  assert(html.includes('def rank_key(row):'));
}

for(const level of ['junior','middle']){
  html=go('#/lesson/shell-functions/'+level);
  assert(html.includes('shell-three-statuses.svg'));
  assert(html.includes('Мини-опыт: три результата поиска в каталоге'));
  assert(html.includes('href="#/lesson/shell-model/'));
  assert(html.includes('href="#/lesson/shell-io/'));
  assert(html.includes('lookup()'));
}

for(const level of ['junior','middle']){
  html=go('#/lesson/shell-model/'+level);
  assert(html.includes('shell-array-arguments.svg'));
  assert(html.includes('Мини-опыт: собираем команду из отдельных карточек'));
  assert(html.includes('href="#/lesson/python-values/'));
  assert(html.includes('href="#/lesson/shell-functions/'));
  assert(html.includes('receipt()'));
}

for(const level of ['junior','middle']){
  html=go('#/lesson/git-origins/'+level);
  assert(html.includes('git-empty-folders.svg'));
  assert(html.includes('Мини-опыт: почему Git не сохраняет пустую папку'));
  assert(html.includes('href="#/lesson/git-index/'));
  assert(html.includes('href="#/lesson/git-ignore-attributes/'));
  assert(html.includes('atlas-git-folders-'));
}

for(const level of ['junior','middle']){
  html=go('#/lesson/git-diff-status/'+level);
  assert(html.includes('git-rename-snapshots.svg'));
  assert(html.includes('Мини-опыт: переименование файла'));
  assert(html.includes('href="#/lesson/git-index/'));
  assert(html.includes('href="#/lesson/git-history-reading/'));
  assert(html.includes('atlas-git-rename-'));
}

for(const level of ['junior','middle']){
  html=go('#/lesson/git-ignore-attributes/'+level);
  assert(html.includes('git-ignore-parent.svg'));
  assert(html.includes('Мини-опыт: исключаем папку сборки'));
  assert(html.includes('href="#/lesson/git-index/'));
  assert(html.includes('href="#/lesson/git-origins/'));
  assert(html.includes('atlas-ignore-parent-'));
}

for(const level of ['junior','middle']){
  html=go('#/lesson/python-packages/'+level);
  assert(html.includes('python-json-contract.svg'));
  assert(html.includes('Мини-опыт: читаем JSON с помощью стандартной библиотеки'));
  assert(html.includes('href="#/lesson/python-values/'));
  assert(html.includes('href="#/lesson/python-flow-functions/'));
  assert(html.includes('def read_result(text):'));
}

for(const level of ['junior','middle']){
  html=go('#/lesson/arch-testing/'+level);
  assert(html.includes('arch-boundary-days.svg'));
  assert(html.includes('Мини-опыт: тестируем границы'));
  assert(html.includes('href="#/lesson/python-packages/'));
  assert(html.includes('href="#/lesson/python-flow-functions/'));
  assert(html.includes('LoanBoundaryTests'));
}
