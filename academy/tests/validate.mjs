import {verifyDockerCompose} from './docker-compose.mjs';
import {verifyDockerVolumes} from './docker-volumes.mjs';
import {verifyDockerDiagnostics} from './docker-diagnostics.mjs';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import {spawnSync} from 'node:child_process';

const root = new URL('../', import.meta.url);
const subjects = ['linux', 'git', 'docker', 'devops', 'architecture', 'assembly', 'internet', 'cryptography', 'commands', 'deepening'];
const load = path => readFileSync(new URL(path, root), 'utf8');
const win = {};
for (const path of ['content.js', ...subjects.map(name => 'subjects/' + name + '.js')]) {
  const source = load(path);
  new vm.Script(source, { filename: path }).runInNewContext({ window: win }, { timeout: 3000 });
}
new vm.Script(load('assets/app.js'), { filename: 'assets/app.js' });
new vm.Script(load('assets/theme.js'), { filename: 'assets/theme.js' });
new vm.Script(load('assets/labs.js'), {filename:'assets/labs.js'}).runInNewContext({window:win});
const labs=win.ATLAS_LABS;
assert.equal(Array.from(labs.mmuModel('0x41234567').indices).join(','),'0,1,9,52');assert.equal(labs.mmuModel('0x41234567').offset,0x567);assert.equal(labs.mmuModel('0x800000000000'),null);assert.equal(labs.mmuModel('xyz'),null);
let cow=labs.cowInitial();cow=labs.cowStep(cow,'fork');assert.equal(cow.child,'A');cow=labs.cowStep(cow,'write');assert.equal(cow.a,7);assert.equal(cow.b,9);assert.equal(cow.child,'B');assert.equal(labs.cowStep(cow,'reset').child,null);
assert(!labs.unitModel(false,true,false).included);assert(labs.unitModel(true,true,false).ordered);assert(!labs.unitModel(true,false,false).ordered);assert(labs.unitModel(false,true,true).ordered);
assert.equal(labs.subnet('192.0.2.130',26).network,'192.0.2.128');
assert.equal(labs.subnet('192.0.2.130',26).last,'192.0.2.191');
assert.equal(labs.subnet('0.0.0.0',0).size,4294967296);
assert.equal(labs.subnet('192.0.2.4',31).hostCount,2);
assert.equal(labs.subnet('192.0.2.4',32).hostCount,1);
assert.equal(labs.subnet('300.0.0.1',24),null);
assert.equal(labs.subnet('1.2.3.4',33),null);
let model=labs.gitInitial(); for(const action of ['edit','add','edit','commit'])model=labs.gitStep(model,action);
assert.equal(model.head,'V1');assert.equal(model.work,'V2');assert.equal(labs.gitStatus(model),' M');
let tcp=labs.tcpStep({},'reset');tcp=labs.tcpStep(tcp,'next');tcp=labs.tcpStep(tcp,'drop');assert(tcp.lost);tcp=labs.tcpStep(tcp,'next');assert.equal(tcp.step,1);assert(!tcp.lost);for(let i=0;i<6;i++)tcp=labs.tcpStep(tcp,'next');assert.equal(tcp.step,7);
for (const path of ['editorial.js', 'reference.js', 'levels.js', 'figures.js']) new vm.Script(load(path), {filename:path}).runInNewContext({window:win});
for(const path of ['subjects/programming.js','subjects/linux-admin.js','subjects/linux-memory.js','subjects/linux-boot.js','subjects/linux-security.js','subjects/linux-kernel.js','subjects/linux-projects.js','subjects/linux-review.js','subjects/git-foundations.js','subjects/git-internals.js','subjects/git-branching.js','subjects/git-recovery.js','subjects/git-remotes-lab.js','subjects/git-team.js','subjects/git-teaching-pilot.js','subjects/git-teaching-start.js','subjects/git-teaching-history.js','subjects/git-teaching-branches.js','subjects/git-teaching-merge.js','subjects/git-teaching-remotes.js','subjects/git-teaching-safety.js','subjects/git-teaching-reset.js','subjects/git-junior-project.js','subjects/git-teaching-objects.js','subjects/git-teaching-index.js','subjects/git-teaching-rewrite.js','subjects/git-teaching-diagnostics.js','subjects/git-teaching-release.js','subjects/git-teaching-dependencies.js','subjects/git-middle-project.js','subjects/git-teaching-review.js','subjects/git-teaching-storage.js','subjects/git-teaching-worktrees.js','subjects/git-teaching-transport.js','subjects/git-teaching-maintenance.js','subjects/git-senior-project.js','subjects/git-teaching-audit.js','subjects/git-empty-folders-explained.js','subjects/git-rename-explained.js','subjects/git-ignore-exception-explained.js','subjects/linux-teaching-start.js','subjects/linux-memory-junior.js','subjects/linux-timers-junior.js','subjects/linux-search-junior.js','subjects/linux-processes-junior.js','subjects/linux-signals-junior.js','subjects/linux-journal-junior.js','subjects/linux-vfs-junior.js','subjects/linux-packages-junior.js','subjects/linux-monitoring-junior.js','subjects/linux-disks-junior.js','subjects/linux-tracing-explained.js','subjects/docker-teaching-start.js','subjects/docker-teaching.js','subjects/docker-networking-explained.js','subjects/docker-persistence-explained.js','subjects/docker-diagnostics-explained.js','subjects/docker-compose-explained.js','subjects/docker-health-explained.js','subjects/devops-slo-explained.js','subjects/devops-observability-explained.js','subjects/devops-cicd-explained.js','subjects/devops-history-explained.js','subjects/devops-k8s-explained.js','subjects/devops-iac-explained.js','subjects/devops-backups-explained.js','subjects/devops-proxy-explained.js','subjects/devops-secrets-explained.js','subjects/devops-ssh-explained.js','subjects/ai-task-explained.js','subjects/ai-instructions-explained.js','subjects/ai-multiagent-explained.js','subjects/ai-quality-explained.js','subjects/asm-binary-explained.js','subjects/asm-first-explained.js','subjects/asm-functions-explained.js','subjects/asm-control-flow-explained.js','subjects/asm-addressing-explained.js','subjects/asm-bitwise-explained.js','subjects/asm-stack-explained.js','subjects/asm-performance-explained.js','subjects/asm-instructions-explained.js','subjects/asm-history-explained.js','subjects/arch-contracts-explained.js','subjects/arch-ddd-explained.js','subjects/arch-purpose-explained.js','subjects/arch-distributed-explained.js','subjects/arch-monolith-explained.js','subjects/arch-monolith-junior.js','subjects/arch-performance-explained.js','subjects/arch-transactions-explained.js','subjects/arch-transactions-junior.js','subjects/arch-testing-explained.js','subjects/arch-testing-junior.js','subjects/arch-boundary-testing-explained.js','subjects/arch-indexes-explained.js','subjects/arch-indexes-junior.js','subjects/arch-auth-explained.js','subjects/internet-network-explained.js','subjects/internet-network-junior.js','subjects/internet-dns-explained.js','subjects/internet-dns-junior.js','subjects/internet-cidr-explained.js','subjects/internet-tcp-explained.js','subjects/internet-tcp-junior.js','subjects/internet-http-explained.js','subjects/internet-http-junior.js','subjects/internet-tls-explained.js','subjects/internet-certificates-explained.js','subjects/internet-http3-explained.js','subjects/internet-local-network-explained.js','subjects/internet-dnssec-explained.js','subjects/crypto-foundations-explained.js','subjects/crypto-rsa-dh-explained.js','subjects/crypto-aes-explained.js','subjects/crypto-signatures-explained.js','subjects/crypto-math-explained.js','subjects/internet-governance-explained.js','subjects/internet-rirs-explained.js','subjects/internet-history-explained.js','subjects/python-start-explained.js','subjects/python-values-explained.js','subjects/python-flow-explained.js','subjects/python-packages-explained.js','subjects/shell-model-explained.js','subjects/shell-io-explained.js','subjects/shell-functions-explained.js','subjects/zsh-config-explained.js','subjects/php-start-explained.js','subjects/php-types-explained.js','subjects/php-composer-explained.js','subjects/php-oop-explained.js','articles.js'])new vm.Script(load(path),{filename:path}).runInNewContext({window:win});
new vm.Script(load('assets/teaching.js'),{filename:'assets/teaching.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-start.js'),{filename:'assets/teaching-start.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-history.js'),{filename:'assets/teaching-history.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-branches.js'),{filename:'assets/teaching-branches.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-merge.js'),{filename:'assets/teaching-merge.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-remotes.js'),{filename:'assets/teaching-remotes.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-safety.js'),{filename:'assets/teaching-safety.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-reset.js'),{filename:'assets/teaching-reset.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-capstone.js'),{filename:'assets/teaching-capstone.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-objects.js'),{filename:'assets/teaching-objects.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-index.js'),{filename:'assets/teaching-index.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-rewrite.js'),{filename:'assets/teaching-rewrite.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-diagnostics.js'),{filename:'assets/teaching-diagnostics.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-release.js'),{filename:'assets/teaching-release.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-dependencies.js'),{filename:'assets/teaching-dependencies.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-pro.js'),{filename:'assets/teaching-pro.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-review.js'),{filename:'assets/teaching-review.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-storage.js'),{filename:'assets/teaching-storage.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-worktrees.js'),{filename:'assets/teaching-worktrees.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-transport.js'),{filename:'assets/teaching-transport.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-maintenance.js'),{filename:'assets/teaching-maintenance.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-enterprise.js'),{filename:'assets/teaching-enterprise.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-audit.js'),{filename:'assets/teaching-audit.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-linux-start.js'),{filename:'assets/teaching-linux-start.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-docker-start.js'),{filename:'assets/teaching-docker-start.js'}).runInNewContext({window:win});
new vm.Script(load('assets/teaching-docker.js'),{filename:'assets/teaching-docker.js'}).runInNewContext({window:win});
const dockerTeachingKeys = [
  'docker-origin-route','docker-origin-choice','docker-origin-check','docker-origin-quiz',
  'docker-isolation-boundaries','docker-isolation-choice','docker-isolation-check',
  'docker-images-cache','docker-images-choice','docker-images-check',
  'dockerfile-build-flow','dockerfile-cmd-choice','dockerfile-check',
  'docker-runtime-lifecycle','docker-runtime-choice','docker-runtime-check','docker-runtime-quiz',
  'docker-network-route','docker-network-choice','docker-network-check',
  'docker-volume-lifecycle','docker-volume-choice','docker-volume-check',
  'docker-compose-flow','docker-compose-choice','docker-compose-check',
  'docker-health-flow','docker-health-choice','docker-health-check',
  'docker-diagnostics-flow','docker-diagnostics-choice','docker-diagnostics-check',
  'docker-command-map','docker-command-choice','docker-command-check'
];
for (const key of dockerTeachingKeys) {
  assert(win.ATLAS_TEACHING.render(key).includes('data-teach="' + key + '"'), 'Docker teaching block renders: ' + key);
}
assert(win.ATLAS_TEACHING.render('docker-origin-check').includes('data-docker-task="0"'), 'Docker origin checklist must retain checklist controls');
assert(win.ATLAS_TEACHING.render('docker-origin-quiz').includes('data-docker-next="0"'), 'Docker origin quiz must retain its interactive choices');
assert(win.ATLAS_TEACHING.render('docker-runtime-check').includes('data-docker-task="0"'), 'Docker runtime checklist must retain checklist controls');
assert(win.ATLAS_TEACHING.render('docker-runtime-quiz').includes('data-docker-next="0"'), 'Docker runtime quiz must retain its interactive choices');
const dockerGuidedIds = win.ATLAS_GUIDED_IDS.filter(id => id.startsWith('docker-'));
assert.equal(new Set(dockerGuidedIds).size, dockerGuidedIds.length, 'Docker guided chapter IDs must be unique');
assert.equal(new Set(win.ATLAS_TEACHING.keys).size, win.ATLAS_TEACHING.keys.length, 'Teaching block keys must be unique');
assert.match(win.ATLAS_LEVELS.junior['docker-origin'].body, /два контейнера из одного собственного образа/i, 'Guided Docker introduction must retain its verified lab');
assert.match(win.ATLAS_LEVELS.junior['docker-runtime'].body, /PASS: writable layer isolation, restart and graceful SIGTERM/, 'Guided Docker lifecycle must retain its verified lab');
const d = win.ATLAS_DATA;
const atlasLessonIds=new Set(d.lessons.map(l=>l.id));
for(const lesson of d.lessons)for(const body of [lesson.body,win.ATLAS_LEVELS.junior[lesson.id]?.body||"",win.ATLAS_LEVELS.advanced[lesson.id]||""]){
  for(const match of body.matchAll(/\[([^\]]+)\]\(atlas:([a-z0-9-]+)\)/g))assert(atlasLessonIds.has(match[2]),`Article link ${lesson.id}: ${match[2]}`);
  for(const match of body.matchAll(/^!\[[^\]]+\]\(\.\/assets\/illustrations\/([a-z0-9-]+\.svg)\)$/gm))assert(existsSync(new URL('assets/illustrations/'+match[1],root)),`Illustration ${lesson.id}: ${match[1]}`);
}
assert(d.lessons.find(l=>l.id==='linux-tracing').body.includes('linux-ebpf-path.svg'));

for(const id of win.ATLAS_GUIDED_IDS){const l=d.lessons.find(x=>x.id===id);for(const body of [l.body,...(win.ATLAS_LEVELS.minimum[id]===0?[win.ATLAS_LEVELS.junior[id].body]:[])]){
 const markers=[...body.matchAll(/^:::learn ([a-z0-9-]+)$/gm)].map(m=>m[1]);assert(markers.length>=3&&markers.every(k=>win.ATLAS_TEACHING.keys.includes(k)),'Guided lesson '+id);
}}
for(const body of [d.lessons.find(l=>l.id==='git-index').body,win.ATLAS_LEVELS.junior['git-index'].body]){
 assert(body.split(/\s+/).length>=600,'Teaching pilot depth');
 const markers=[...body.matchAll(/^:::learn ([a-z0-9-]+)$/gm)].map(m=>m[1]);
 assert(markers.length>=5&&markers.every(k=>win.ATLAS_TEACHING.keys.includes(k)),'Missing teaching blocks');
}
assert(win.ATLAS_ARTICLES.length>=8);const articleIds=new Set();for(const a of win.ATLAS_ARTICLES){assert(!articleIds.has(a.id));articleIds.add(a.id);assert(a.title&&a.summary&&a.category&&a.body.split(/\s+/).length>=300);assert(a.diagram.steps.length>=2);assert(a.sources.every(s=>s.title&&s.url.startsWith('https://')));assert((a.body.match(/~~~/g)||[]).length%2===0);}
assert(d && Array.isArray(d.courses) && Array.isArray(d.lessons), 'Data model not initialized');
assert.equal(d.courses.length, 11, 'All eleven directions must be available');
assert(d.lessons.length >= 189, 'Unexpectedly low number of published chapters');
const ids = new Set();
const levels=win.ATLAS_LEVELS;
assert.deepEqual(Array.from(levels.names),['Junior','Middle','Senior','God']);
assert(Object.keys(levels.junior).length>=88);
assert(Object.keys(levels.advanced).length>=7);
for(const c of d.courses){
 const ls=d.lessons.filter(l=>l.course===c.id);
 assert.equal(levels.order[c.id].length,ls.length,'Incomplete order '+c.id);
 assert.equal(new Set(levels.order[c.id]).size,ls.length,'Duplicate order '+c.id);
 assert(ls.every(l=>levels.order[c.id].includes(l.id)),'Missing order '+c.id);
 assert(levels.courses[c.id].future.length>=3);
 for(let n=0;n<4;n++)assert(ls.some(l=>levels.minimum[l.id]<=n),'Empty route '+c.id);
}
assert(d.lessons.filter(l=>l.course==='linux').length>=63);
assert.deepEqual(Array.from(win.ATLAS_GUIDED_IDS.filter(id=>id.startsWith('linux-'))),['linux-history','linux-lab-start','linux-shell','linux-vfs','linux-search-text','linux-bash-scripts','linux-permissions','linux-accounts','linux-processes','linux-network-admin','linux-signals','linux-monitoring','linux-systemd','linux-journal','linux-timers','linux-disks','linux-packages','linux-security-basics','linux-boot','linux-memory','linux-service-dependencies','linux-recovery','linux-cli-atlas','linux-capstone','linux-package-trust','linux-ssh-admin','linux-elf','linux-syscalls','linux-ipc','linux-special-fs','linux-ext4','linux-cow-filesystems','linux-lvm-raid','linux-encryption','linux-storage-lab','linux-cgroups','linux-netns','linux-sockets','linux-event-io','linux-netfilter','linux-packet-diagnostics','linux-capabilities','linux-lsm','linux-seccomp-landlock','linux-mmap-cow','linux-mmu','linux-reclaim','linux-scheduler','linux-mount-overlay','linux-io-uring','linux-firmware','linux-initramfs','linux-block-io','linux-kbuild','linux-modules','linux-driver-model','linux-irq-dma','linux-locking','linux-futex-rcu','linux-tracing','linux-upstream','linux-middle-project','linux-senior-project']);
assert.equal(levels.minimum['linux-systemd'],0);
for(const id of ['linux-accounts','linux-network-admin','linux-monitoring','linux-ipc','linux-scheduler','linux-cgroups','linux-journal','linux-ext4','linux-cow-filesystems','linux-lvm-raid','linux-encryption','linux-block-io','linux-mmu','linux-mmap-cow','linux-reclaim','linux-syscalls','linux-event-io','linux-io-uring']){const chapter=d.lessons.find(l=>l.id===id);assert(chapter&&chapter.body.split(/\s+/).length>=430&&/## (?:Практика и )?[Сс]амостоятельная работа/.test(chapter.body),'Linux editorial depth: '+id);}
for(const id of ['linux-signals','linux-capstone']){const chapter=d.lessons.find(l=>l.id===id);assert(chapter&&chapter.body.split(/\s+/).length>=430&&levels.minimum[id]===0,'Linux practice: '+id);}
for(const id of ['linux-firmware','linux-initramfs','linux-service-dependencies','linux-timers','linux-package-trust','linux-recovery']){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=340&&l.body.includes('## Самостоятельная работа'),'Linux boot and maintenance: '+id);}
assert.equal(levels.minimum['linux-boot'],0);
for(const id of ['linux-netns','linux-sockets','linux-netfilter','linux-ssh-admin','linux-capabilities','linux-lsm','linux-seccomp-landlock','linux-security-basics']){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=330&&l.body.includes('## Самостоятельная работа'),'Linux networking and security: '+id);}
for(const id of ['linux-kbuild','linux-modules','linux-driver-model','linux-irq-dma','linux-locking','linux-futex-rcu','linux-tracing','linux-upstream']){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=360&&l.body.includes('## Самостоятельная работа')&&levels.minimum[id]===2,'Linux kernel mechanisms: '+id);}
for(const id of ['linux-storage-lab','linux-middle-project','linux-senior-project']){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=450&&l.body.includes('## Самостоятельная работа'),'Linux capstone depth: '+id);}
for(const id of ['linux-elf','linux-special-fs','linux-mount-overlay','linux-packet-diagnostics']){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=310&&l.body.includes('## Самостоятельная работа'),'Linux review: '+id);}
const order=levels.order.linux;
for(const [before,after] of [['linux-vfs','linux-search-text'],['linux-encryption','linux-storage-lab'],['linux-processes','linux-syscalls'],['linux-network-admin','linux-signals'],['linux-signals','linux-monitoring'],['linux-memory','linux-mmap-cow'],['linux-cgroups','linux-netns'],['linux-systemd','linux-service-dependencies'],['linux-systemd','linux-journal'],['linux-journal','linux-timers'],['linux-syscalls','linux-io-uring'],['linux-capstone','linux-middle-project'],['linux-middle-project','linux-senior-project']])assert(order.indexOf(before)<order.indexOf(after),'Prerequisite order '+before+' / '+after);
for(const id of order.filter(id=>levels.minimum[id]===0))assert(levels.junior[id].body.split(/\s+/).length>=200,'Junior review depth '+id);
assert.equal(order.filter(id=>levels.minimum[id]===0).length,23);
assert.equal(order.length,63,'Linux curriculum count');
assert.equal(new Set(win.ATLAS_GUIDED_IDS.filter(id=>id.startsWith('linux-'))).size,63,'63 distinct guided Linux chapters');
assert(order.every(id=>win.ATLAS_GUIDED_IDS.includes(id)),'Every Linux chapter must have a guided edition');
assert(order.filter(id=>levels.minimum[id]===0).every(id=>win.ATLAS_GUIDED_IDS.includes(id)),'All Linux Junior chapters must have guided editions');
const linuxReference=win.ATLAS_REFERENCE.find(x=>x.id==='linux').groups.flatMap(g=>g.entries);
assert.equal(new Set(linuxReference.map(e=>e.name)).size,linuxReference.length,'Duplicate Linux reference names');
assert(linuxReference.filter(e=>e.options?.length).length>=94);
for(const e of linuxReference)for(const option of e.options||[])assert(option.length===2&&option.every(Boolean),'Malformed option '+e.name);
for(const id of ['git-lab-config','git-diff-status','git-commit-quality','git-history-reading']){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=320&&l.body.includes('## Самостоятельная работа')&&levels.minimum[id]===0&&levels.junior[id].body.split(/\s+/).length>=170,'Git fundamentals: '+id);}
assert.equal(levels.order.git.length,51);
assert.equal(levels.minimum['git-senior-project'],2);
const seniorGit=Array.from(levels.seniorOrder.git);
assert.equal(seniorGit.length,51);
assert.equal(new Set(seniorGit).size,51);
assert.deepEqual([...seniorGit].sort(),Array.from(levels.order.git).sort());
assert.deepEqual(seniorGit.slice(0,43),Array.from(levels.middleOrder.git));
assert.equal(seniorGit.at(-1),'git-senior-project');
assert.equal(levels.minimum['git-middle-project'],1);
assert.equal(levels.order.git.filter(id=>levels.minimum[id]<=1).at(-1),'git-middle-project');
const middleGit=Array.from(levels.middleOrder.git);
assert.equal(middleGit.length,43);
assert.equal(new Set(middleGit).size,43);
assert.deepEqual([...middleGit].sort(),Array.from(levels.order.git).filter(id=>levels.minimum[id]<=1).sort());
assert.deepEqual(middleGit.slice(0,21),Array.from(levels.juniorOrder.git));
assert.equal(middleGit.at(-2),'git-command-atlas');
assert.equal(middleGit.at(-1),'git-middle-project');
assert(middleGit.every(id=>win.ATLAS_GUIDED_IDS.includes(id)),'All Middle Git chapters have guided editions');
assert(levels.order.git.every(id=>win.ATLAS_GUIDED_IDS.includes(id)),'Every existing Git chapter has a guided edition');
const juniorGit=Array.from(levels.juniorOrder.git);
assert.equal(juniorGit.length,21);
assert.equal(juniorGit.at(-1),'git-junior-project');
assert.equal(new Set(juniorGit).size,21);
assert.deepEqual([...juniorGit].sort(),Array.from(levels.order.git).filter(id=>levels.minimum[id]===0).sort());
assert(juniorGit.every(id=>win.ATLAS_GUIDED_IDS.includes(id)),'All Junior Git chapters have guided editions');
assert(juniorGit.indexOf('git-team-review')<juniorGit.indexOf('git-revert-lab')&&juniorGit.indexOf('git-revert-lab')<juniorGit.indexOf('git-stash-lab'),'Continuous project prerequisites');
for(const [id,min] of [["git-hooks-lab",1],["git-signatures-lab",1],["git-dependencies-lab",1],["git-attributes-lab",1],["git-maintenance-lab",2],["git-repository-security",0],["git-team-review",0]]){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=320&&l.body.includes('## Самостоятельная работа')&&levels.minimum[id]===min,'Git team: '+id);if(min===0)assert(levels.junior[id].body.split(/\s+/).length>=170,'Git Junior: '+id);}
for(const [before,after] of [["git-tags-mirror","git-hooks-lab"],["git-hooks-lab","git-signatures-lab"],["git-signatures-lab","git-dependencies-lab"],["git-dependencies-lab","git-attributes-lab"],["git-attributes-lab","git-maintenance-lab"],["git-maintenance-lab","git-repository-security"],["git-repository-security","git-team-review"]])assert(levels.order.git.indexOf(before)<levels.order.git.indexOf(after),'Git prerequisite '+before+' / '+after);
for(const [id,min] of [["git-fetch-push-lab",0],["git-refspec-lab",1],["git-push-lease",1],["git-transport-v2",2],["git-shallow-partial",2],["git-tags-mirror",1]]){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=320&&l.body.includes('## Самостоятельная работа')&&levels.minimum[id]===min,'Git remotes: '+id);if(min===0)assert(levels.junior[id].body.split(/\s+/).length>=170,'Git Junior: '+id);}
for(const [before,after] of [["git-remotes","git-fetch-push-lab"],["git-fetch-push-lab","git-refspec-lab"],["git-refspec-lab","git-push-lease"],["git-push-lease","git-transport-v2"],["git-transport-v2","git-shallow-partial"],["git-shallow-partial","git-tags-mirror"]])assert(levels.order.git.indexOf(before)<levels.order.git.indexOf(after),'Git prerequisite '+before+' / '+after);
for(const [id,min] of [["git-restore-reset-lab",0],["git-revert-lab",0],["git-stash-lab",0],["git-reflog-recovery",1],["git-revision-ranges",1],["git-bisect-lab",1],["git-worktree-lab",2]]){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=320&&l.body.includes('## Самостоятельная работа')&&levels.minimum[id]===min,'Git recovery: '+id);if(min===0)assert(levels.junior[id].body.split(/\s+/).length>=170,'Git Junior: '+id);}
for(const [before,after] of [["git-rerere-lab","git-restore-reset-lab"],["git-restore-reset-lab","git-revert-lab"],["git-revert-lab","git-stash-lab"],["git-stash-lab","git-reflog-recovery"],["git-reflog-recovery","git-revision-ranges"],["git-revision-ranges","git-bisect-lab"],["git-bisect-lab","git-worktree-lab"]])assert(levels.order.git.indexOf(before)<levels.order.git.indexOf(after),'Git prerequisite '+before+' / '+after);
for(const [id,min] of [["git-branch-lab",0],["git-merge-lab",0],["git-conflict-index-lab",1],["git-rebase-lab",1],["git-interactive-rebase",1],["git-cherry-pick-lab",1],["git-rerere-lab",2]]){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=320&&l.body.includes('## Самостоятельная работа')&&levels.minimum[id]===min,'Git branching: '+id);if(min===0)assert(levels.junior[id].body.split(/\s+/).length>=170,'Git Junior: '+id);}
for(const [before,after] of [["git-undo","git-branch-lab"],["git-merge","git-merge-lab"],["git-conflicts","git-conflict-index-lab"],["git-conflict-index-lab","git-rebase-lab"],["git-rebase-lab","git-interactive-rebase"],["git-interactive-rebase","git-cherry-pick-lab"],["git-cherry-pick-lab","git-rerere-lab"]])assert(levels.order.git.indexOf(before)<levels.order.git.indexOf(after),'Git prerequisite '+before+' / '+after);
for(const [id,min] of [["git-object-bytes",1],["git-ref-model",1],["git-index-format",1],["git-pack-storage",2],["git-plumbing-commit",2]]){const l=d.lessons.find(x=>x.id===id);assert(l&&l.body.split(/\s+/).length>=320&&l.body.includes('## Самостоятельная работа')&&levels.minimum[id]===min,'Git internals: '+id);}
for(const [before,after] of [["git-objects","git-object-bytes"],["git-object-bytes","git-ref-model"],["git-history-reading","git-index-format"],["git-ref-model","git-pack-storage"],["git-index-format","git-plumbing-commit"]])assert(levels.order.git.indexOf(before)<levels.order.git.indexOf(after),'Git prerequisite '+before+' / '+after);
const editorial=win.ATLAS_EDITORIAL;
assert(editorial && win.ATLAS_REFERENCE, 'Editorial and reference data missing');
assert.equal(Object.keys(editorial).length,d.lessons.length,'Editorial coverage must match published chapters');
const refCount=win.ATLAS_REFERENCE.flatMap(r=>r.groups.flatMap(g=>g.entries)).length;
assert(refCount>=450,'Command reference lost entries');
const courseIds = new Set(d.courses.map(c => c.id));
assert.equal(courseIds.size, d.courses.length, 'Duplicate course ids');
for (const course of d.courses) {
  assert(course.title && course.longDescription, 'Missing course info');
  assert(course.roadmap.length > 0, 'Missing roadmap: ' + course.id);
  assert(d.lessons.some(l => l.course === course.id), 'No lessons for: ' + course.id);
}
let words = 0;
for (const lesson of d.lessons) {
  assert(!ids.has(lesson.id), 'Duplicate lesson id: ' + lesson.id);
  ids.add(lesson.id);
  assert(courseIds.has(lesson.course), 'Unknown course: ' + lesson.id);
  assert(lesson.title && lesson.summary && lesson.body, 'Incomplete lesson: ' + lesson.id);
  const min=levels.minimum[lesson.id];
  assert(Number.isInteger(min)&&min>=0&&min<=2,'Missing minimum '+lesson.id);
  if(min===0){const j=levels.junior[lesson.id];assert(j?.title&&j.body.includes('## '),'Missing junior text '+lesson.id);assert(j.body.split(/\s+/).length>=100,'Short junior variant '+lesson.id);assert((j.body.match(/~~~/g)||[]).length%2===0,'Unclosed junior code fence '+lesson.id);assert(levels.juniorTerms[lesson.id]?.length>=3,'Missing beginner glossary '+lesson.id);}
  if(min===0){assert(levels.juniorDiagrams[lesson.id]?.steps.length>=2,'Missing junior diagram '+lesson.id);assert(levels.juniorQuestions[lesson.id]?.length===2,'Missing junior question '+lesson.id);}
  if(levels.advanced[lesson.id])assert(levels.advancedDiagrams[lesson.id]?.steps.length>=2,'Missing senior diagram '+lesson.id);
  const e=editorial[lesson.id];
  assert(e && e.intro && e.terms.length>=3 && e.diagram.steps.length>=2 && e.questions.length,'Missing learning apparatus: '+lesson.id);
  for(const [term,meaning] of e.terms)assert(term&&meaning,'Empty glossary definition: '+lesson.id);
  for(const [title,description] of e.diagram.steps)assert(title&&description,'Invalid diagram: '+lesson.id);
  assert(lesson.body.includes('## '), 'No structure: ' + lesson.id);
  assert((lesson.body.match(/~~~/g) || []).length % 2 === 0, 'Unclosed code fence: ' + lesson.id);
  const count = lesson.body.trim().split(/\s+/).length;
  assert(count >= 180, 'Chapter is too shallow: ' + lesson.id + ' (' + count + ' words)');
  words += count;
  for (const ref of lesson.sources) {
    assert(d.sources[ref], 'Broken source reference: ' + lesson.id + ' / ' + ref);
  }
}
for (const [key, source] of Object.entries(d.sources)) {
  assert(/^https:\/\//.test(source.url), 'Non-HTTPS source: ' + key);
  assert(source.title && source.description, 'Incomplete source: ' + key);
}
const html = load('index.html');
assert(html.includes('./subjects/docker-teaching.js'), 'Docker teaching data is not loaded');
assert(html.includes('./assets/teaching-docker.js'), 'Docker teaching interactions are not loaded');
for (const subject of subjects) {
  assert(html.includes('./subjects/' + subject + '.js'), 'Subject is not loaded: ' + subject);
}
assert(html.includes('src="./assets/theme.js"'),'Early theme initialization missing');
assert(!load('assets/app.js').includes('closest("[data-theme]")'),'Theme toggle must not match the document root');
assert(html.indexOf('src="./assets/theme.js"')<html.indexOf('rel="stylesheet"'),'Theme must initialize before CSS');
assert(html.indexOf('src="./content.js') < html.indexOf('src="./subjects/linux.js"'), 'Invalid script load order');
assert(html.indexOf('src="./subjects/cryptography.js"') < html.indexOf('src="./assets/app.js'), 'App runs before lesson data');
assert(Object.keys(win.ATLAS_FIGURES).length>=15,'Missing vector diagrams');
for(const id of Object.keys(win.ATLAS_FIGURES))assert(ids.has(id.replace(/^junior-/,'')),'Orphan SVG '+id);
console.log('Learning levels: %d Junior editions, %d Senior expansions; %d SVG diagrams.',Object.keys(levels.junior).length,Object.keys(levels.advanced).length,Object.keys(win.ATLAS_FIGURES).length);
const roadmapTopics = d.courses.reduce((n, c) => n + c.roadmap.reduce((k, g) => k + g.topics.length, 0), 0);
assert(roadmapTopics >= 300, 'Lost roadmap topics');
console.log('Editorial: %d chapters; command index: %d entries.',Object.keys(editorial).length,refCount);
console.log('Atlas validated: %d courses, %d lessons, %d words, %d roadmap topics, %d sources.', d.courses.length, d.lessons.length, words, roadmapTopics, Object.keys(d.sources).length);

verifyDockerDiagnostics(win.ATLAS_DATA.lessons.find(l => l.id === 'docker-diagnostics').body);

verifyDockerVolumes(win.ATLAS_DATA.lessons.find(l => l.id === 'docker-volumes').body);

verifyDockerCompose(win.ATLAS_DATA.lessons.find(l => l.id === 'docker-compose').body);

const health=win.ATLAS_DATA.lessons.find(l=>l.id==='docker-health').body;
const healthExample=health.match(/~~~javascript\n([\s\S]+?)\n~~~/)?.[1];
assert(healthExample);
const probe=spawnSync(process.execPath,['-e',healthExample],{encoding:'utf8',timeout:3000});
assert.equal(probe.status,0,probe.stderr);
assert.equal(probe.stdout.trim(),'starting healthy healthy healthy healthy healthy healthy unhealthy healthy');
console.log('PASS: published health state example runs in Node, no Engine');

const slo=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-slo').body;
const sloExample=slo.match(/~~~javascript\n([\s\S]+?)\n~~~/)?.[1];
assert(sloExample);
const sloRun=spawnSync(process.execPath,['-e',sloExample],{encoding:'utf8',timeout:3000});
assert.equal(sloRun.status,0,sloRun.stderr);
assert.equal(sloRun.stdout.trim(),'99.827% 1.727 -8 false\nNO DATA\ntrue false');
console.log('PASS: published SLO example, weighted counts, no-data and target boundary');

const observability=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-observability').body;
const obsExample=observability.match(/~~~javascript\n([\s\S]+?)\n~~~/)?.[1];
assert(obsExample);
const obsRun=spawnSync(process.execPath,['-e',obsExample],{encoding:'utf8',timeout:3000});
assert.equal(obsRun.status,0,obsRun.stderr);
assert.equal(obsRun.stdout.trim(),'p95 A/B: 20 900\nwrong average: 460\nglobal p95: 20\nlargest selected span: pool wait 700');
console.log('PASS: published observability example, quantiles and trace selection');
const counterExample=observability.match(/## Мини-опыт: счётчик обнулился после перезапуска[\s\S]*?~~~js\n([\s\S]+?)\n~~~/)?.[1];
assert(counterExample);
const counterRun=spawnSync(process.execPath,['-e',counterExample],{encoding:'utf8',timeout:3000});
assert.equal(counterRun.status,0,counterRun.stderr);
assert.equal(counterRun.stdout.trim(),'rate A/B: 0.5 6.5\nrate then sum: 7\nsum then rate: 2\nno data != zero: PASS');
for(const [from,to] of [['value >= prev[1] ? value - prev[1] : value','value - prev[1]'],['assert.equal(rateA + rateB, 7);','assert.equal(visibleRate(sumFirst), 7);']]){
  const altered=counterExample.replace(from,to);assert.notEqual(altered,counterExample);
  const bad=spawnSync(process.execPath,['-e',altered],{encoding:'utf8',timeout:3000});
  assert.equal(bad.status,1,bad.stderr);
  assert.match(bad.stderr,/AssertionError/);
}
console.log('PASS: counter reset per-series model, no-data/zero, invalid samples and two mutations; not PromQL runtime');


const cicd=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-cicd').body;
const cicdExample=cicd.match(/~~~javascript\n([\s\S]+?)\n~~~/)?.[1];
assert(cicdExample);
const cicdRun=spawnSync(process.execPath,['-e',cicdExample],{encoding:'utf8',timeout:15000});
assert.equal(cicdRun.status,0,cicdRun.stderr);
assert.equal(cicdRun.stdout.trim(),'same artifact: ACCEPT\nmodified artifact: HASH MISMATCH\nknown bad fixture: SMOKE FAIL');
console.log('PASS: published CI/CD example, real SHA-256 and child process verification');

const aiTask=win.ATLAS_DATA.lessons.find(l=>l.id==='ai-task').body;
const aiTaskExample=aiTask.match(/~~~javascript\n([\s\S]+?)\n~~~/)?.[1];
assert(aiTaskExample);
const aiTaskRun=spawnSync(process.execPath,['-e',aiTaskExample],{encoding:'utf8',timeout:3000});
assert.equal(aiTaskRun.status,0,aiTaskRun.stderr);
assert.equal(aiTaskRun.stdout.trim(),['incomplete own open: FAIL','incomplete own closed: PASS','incomplete empty: FAIL','incomplete invalid status: FAIL','incomplete: 1/4','corrected own open: PASS','corrected own closed: PASS','corrected empty: PASS','corrected invalid status: PASS','corrected: 4/4'].join('\n'));
console.log('PASS: published AI task exercise detects incomplete behavior without an AI account');
const goalExample=aiTask.match(/~~~js\n([\s\S]+?)\n~~~/)?.[1];
assert(goalExample);
const goalRun=spawnSync(process.execPath,['-e',goalExample],{encoding:'utf8',timeout:3000});
assert.equal(goalRun.status,0,goalRun.stderr);
assert.equal(goalRun.stdout.trim(),'scan: PASS, reads=15, REJECT\nlast: FAIL, reads=4, REJECT\nfirst: PASS, reads=4, ACCEPT');
const relaxedGoal=spawnSync(process.execPath,['-e',goalExample.replace('const budget = 4;', 'const budget = 15;')],{encoding:'utf8',timeout:3000});
assert.equal(relaxedGoal.status,0,relaxedGoal.stderr);
assert.equal(relaxedGoal.stdout.trim(),'scan: PASS, reads=15, ACCEPT\nlast: FAIL, reads=4, REJECT\nfirst: PASS, reads=4, ACCEPT');
console.log('PASS: goal lab separates deterministic budget and correctness, detects fast wrong result');
const reproduceExample=aiTask.split('## Как объяснить ошибку без личных данных')[1]?.match(/~~~js\n([\s\S]+?)\n~~~/)?.[1];
assert(reproduceExample);
const reproduceRun=spawnSync(process.execPath,['-e',reproduceExample],{encoding:'utf8',timeout:3000});
assert.equal(reproduceRun.status,0,reproduceRun.stderr);
assert.equal(reproduceRun.stdout.trim(),'Number(empty) = 0\nbefore: empty, spaces, exponent, hex, wrong type\nafter: PASS 10/10');
const emptyMutation=reproduceExample.replace('[0-9]+','[0-9]*');
assert.notEqual(emptyMutation,reproduceExample);
const emptyRun=spawnSync(process.execPath,['-e',emptyMutation],{encoding:'utf8',timeout:3000});
assert.equal(emptyRun.status,0,emptyRun.stderr);
assert.match(emptyRun.stdout,/after: FAIL/);
const looseMutation=reproduceExample.replace('  if (!/^[0-9]+$/.test(clean)) return null;','');
assert.notEqual(looseMutation,reproduceExample);
const looseRun=spawnSync(process.execPath,['-e',looseMutation],{encoding:'utf8',timeout:3000});
assert.equal(looseRun.status,0,looseRun.stderr);
assert.match(looseRun.stdout,/after: FAIL/);
console.log('PASS: local synthetic MRE, 10 cases and two defects; no data transfer');



const aiInstructions=win.ATLAS_DATA.lessons.find(l=>l.id==='ai-instructions').body;
const aiScopeExample=aiInstructions.match(/~~~javascript\n([\s\S]+?)\n~~~/)?.[1];
assert(aiScopeExample);
const aiScopeRun=spawnSync(process.execPath,['-e',aiScopeExample],{encoding:'utf8',timeout:15000});
assert.equal(aiScopeRun.status,0,aiScopeRun.stderr);
assert.equal(aiScopeRun.stdout.trim(),'ACCEPT SCOPE\nREVIEW: config/extra settings.json');
console.log('PASS: published AI scope example checks actual staged Git paths in a disposable repository');
const handoffExample=aiInstructions.match(/~~~js\n([\s\S]+?)\n~~~/)?.[1];
assert(handoffExample);
const handoffRun=spawnSync(process.execPath,['-e',handoffExample],{encoding:'utf8',timeout:15000});
assert.equal(handoffRun.status,0,handoffRun.stderr);
assert.equal(handoffRun.stdout.trim(),'initial: PASS recorded\nchanged file: DIRTY: RETEST\nnew commit: STALE: RETEST\nnew test: FAIL recorded');
const staleMutation=handoffExample.replace("  if (git(['rev-parse', 'HEAD']) !== evidence.sha) return 'STALE: RETEST';", '');
assert.notEqual(staleMutation,handoffExample);
const staleRun=spawnSync(process.execPath,['-e',staleMutation],{encoding:'utf8',timeout:15000});
assert.equal(staleRun.status,0,staleRun.stderr);
assert.match(staleRun.stdout,/new commit: PASS recorded/);
console.log('PASS: real Git handoff checkpoint detects dirty tree, stale commit and failing test; mutation detected');


const aiMultiagent=win.ATLAS_DATA.lessons.find(l=>l.id==='ai-multiagent').body;
const worktreeExample=aiMultiagent.match(/~~~js\n([\s\S]+?)\n~~~/)?.[1];
assert(worktreeExample);
const worktreeRun=spawnSync(process.execPath,['-e',worktreeExample],{encoding:'utf8',timeout:15000});
assert.equal(worktreeRun.status,0,worktreeRun.stderr);
assert.equal(worktreeRun.stdout.trim(),'BASE + TEST: FAIL (expected)\nMAIN: unchanged\nINTEGRATION: PASS');
console.log('PASS: published AI worktree lab uses real independent commits and an integration test');

const aiQuality=win.ATLAS_DATA.lessons.find(l=>l.id==='ai-quality').body;
const qualityExample=aiQuality.match(/~~~js\n([\s\S]+?)\n~~~/)?.[1];
assert(qualityExample);
const qualityRun=spawnSync(process.execPath,['-e',qualityExample],{encoding:'utf8',timeout:3000});
assert.equal(qualityRun.status,0,qualityRun.stderr);
assert.equal(qualityRun.stdout.trim(),['correct: basic PASS; independent PASS','no_owner_check: basic PASS; independent FAIL (foreign, order)','drafts_visible: basic PASS; independent FAIL (draft, wrong type)','loose_status: basic PASS; independent FAIL (wrong type)','detected known defects: 3/3'].join('\n'));
console.log('PASS: published AI quality example detects three known defects missed by a weak test');
const reviewExample=aiQuality.match(/~~~javascript\n([\s\S]+?)\n~~~/)?.[1];
assert(reviewExample);
const reviewRun=spawnSync(process.execPath,['-e',reviewExample],{encoding:'utf8',timeout:15000});
assert.equal(reviewRun.status,0,reviewRun.stderr);
assert.equal(reviewRun.stdout.trim(),'baseline: PASS\nmodified test: PASS\nchanged: fee.cjs, tests.cjs\nindependent test: FAIL\nfixed: PASS');
const noAlteredTest=reviewExample.replace("baselineTests.replace('fee(5000), 0', 'fee(5000), 300')","baselineTests");
assert.notEqual(noAlteredTest,reviewExample);
const unchangedRun=spawnSync(process.execPath,['-e',noAlteredTest],{encoding:'utf8',timeout:15000});
assert.equal(unchangedRun.status,0,unchangedRun.stderr);
assert.equal(unchangedRun.stdout.trim(),'baseline: PASS\nmodified test: FAIL\nchanged: fee.cjs\nindependent test: FAIL\nfixed: PASS');
console.log('PASS: real Git review, trusted baseline detects defect hidden by altered test');


const asmBinary=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-binary').body;
const binaryExample=asmBinary.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
const flagsExample=asmBinary.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(binaryExample && flagsExample);
const expectFlags=['255+1: 00 CF=1 OF=0','127+1: 80 CF=0 OF=1','128+128: 00 CF=1 OF=1','1+2: 03 CF=0 OF=0'].join('\n');
const binaryRun=spawnSync('python3',['-c',binaryExample],{encoding:'utf8',timeout:3000});
assert.equal(binaryRun.status,0,binaryRun.stderr);
assert.equal(binaryRun.stdout.trim(),'78 56 34 12 12 34 56 78\n0x78563412\n255 -1\n'+expectFlags);
console.log('PASS: Python bytes, endianness and 8-bit flag model');
const flagsSyntax=spawnSync('bash',['-n'],{input:flagsExample,encoding:'utf8',timeout:3000});
assert.equal(flagsSyntax.status,0,flagsSyntax.stderr);
if(process.platform==='linux' && process.arch==='x64' && spawnSync('cc',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const flagsRun=spawnSync('bash',['-c',flagsExample],{encoding:'utf8',timeout:15000});
  assert.equal(flagsRun.status,0,flagsRun.stderr);
  assert.equal(flagsRun.stdout.trim(),expectFlags);
  console.log('PASS: native x86-64 ADD/SETC/SETO flags match model');
}else{
  console.log('SKIP: native x86-64 flag exercise requires Linux x86-64 and C compiler');
}

const asmFirst=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-first').body;
const elfExample=asmFirst.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(elfExample);
assert.equal(spawnSync('bash',['-n'],{input:elfExample,encoding:'utf8',timeout:3000}).status,0);
if(process.platform==='linux' && process.arch==='x64' && ['as','ld','objdump','readelf'].every(cmd=>spawnSync(cmd,['--version'],{encoding:'utf8',timeout:3000}).status===0)){
  const elfRun=spawnSync('bash',['-c',elfExample],{encoding:'utf8',timeout:15000});
  assert.equal(elfRun.status,0,elfRun.stderr);
  assert(elfRun.stdout.includes('ELF64'));
  assert(/b8 01 00 00 00\s+mov\s+eax,0x1/i.test(elfRun.stdout));
  assert(/0f 05\s+syscall/i.test(elfRun.stdout));
  assert(elfRun.stdout.includes('R_X86_64_PC32'));
  assert(elfRun.stdout.trim().endsWith('Atlas\nexit=42'));
  console.log('PASS: actual GNU as/ld ELF, instruction bytes, relocation, register alias and exit');
}else{
  console.log('SKIP: native ELF exercise requires Linux x86-64 and GNU binutils');
}

const asmFunctions=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-functions').body;
const nestedExample=asmFunctions.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(nestedExample);
assert.equal(spawnSync('bash',['-n'],{input:nestedExample,encoding:'utf8',timeout:3000}).status,0);
if(process.platform==='linux' && process.arch==='x64' && ['as','cc'].every(cmd=>spawnSync(cmd,['--version'],{encoding:'utf8',timeout:3000}).status===0)){
  const nested=spawnSync('bash',['-c',nestedExample],{encoding:'utf8',timeout:15000});
  assert.equal(nested.status,0,nested.stderr);
  assert.equal(nested.stdout.trim(),'10 + 20 + 1 = 31\n0 + 0 + 1 = 1\n40 + 1 + 1 = 42\nPASS: 3 nested calls');
  // Deliberate, balanced extra stack reservation: the inner check must fail.
  const bad=nestedExample.replace('    call increment','    sub rsp, 8\n    call increment\n    add rsp, 8');
  assert.notEqual(bad,nestedExample);
  const refused=spawnSync('bash',['-c',bad],{encoding:'utf8',timeout:15000});
  assert.equal(refused.status,1,refused.stderr);
  assert(refused.stderr.includes('FAIL: case 0'));
  console.log('PASS: actual C/asm nested calls and negative stack-alignment regression');
}else{
  console.log('SKIP: native function exercise requires Linux x86-64, GNU as and C compiler');
}

const asmControl=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-control-flow').body;
const branches=asmControl.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(branches);
assert.equal(spawnSync('bash',['-n'],{input:branches,encoding:'utf8',timeout:3000}).status,0);
if(process.platform==='linux' && process.arch==='x64' && ['as','cc'].every(cmd=>spawnSync(cmd,['--version'],{encoding:'utf8',timeout:3000}).status===0)){
  const run=spawnSync('bash',['-c',branches],{encoding:'utf8',timeout:15000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['FF < 01: signed=1 unsigned=0','80 < 7F: signed=1 unsigned=0','7F < FF: signed=0 unsigned=1','00 < 00: signed=0 unsigned=0','PASS: 65536 comparisons','sum(0) = 0','sum(1) = 1','sum(5) = 15','sum(1000) = 500500','sum(1001): rejected'].join('\n'));
  const wrong=branches.replace('    jge signed_done','    jae signed_done');
  assert.notEqual(wrong,branches);
  const failure=spawnSync('bash',['-c',wrong],{encoding:'utf8',timeout:15000});
  assert.equal(failure.status,1,failure.stderr);
  assert(failure.stderr.includes('FAIL:'));
  console.log('PASS: native signed/unsigned comparison exhaustive byte domain and bounded loops; wrong Jcc detected');
}else{
  console.log('SKIP: native branch exercise requires Linux x86-64, GNU as and C compiler');
}

const asmAddressing=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-addressing').body;
const addressExample=asmAddressing.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(addressExample);
assert.equal(spawnSync('bash',['-n'],{input:addressExample,encoding:'utf8',timeout:3000}).status,0);
if(process.platform==='linux' && process.arch==='x64' && ['as','cc'].every(cmd=>spawnSync(cmd,['--version'],{encoding:'utf8',timeout:3000}).status===0)){
  const run=spawnSync('bash',['-c',addressExample],{encoding:'utf8',timeout:15000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['case 0: 10','case 1: -7','case 2: 42','case 3: -2147483648','case 4: rejected','case 5: rejected','case 6: rejected','case 7: rejected','case 8: rejected','PASS: 9 cases'].join('\n'));
  const wrong=addressExample.replace('[rdi + rdx*4]','[rdi + rdx]');
  assert.notEqual(wrong,addressExample);
  const failure=spawnSync('bash',['-c',wrong],{encoding:'utf8',timeout:15000});
  assert.equal(failure.status,1,failure.stderr);
  assert(failure.stderr.includes('FAIL: case 1'));
  console.log('PASS: native addressing, signed extension, boundary cases and wrong scale regression');
}else{
  console.log('SKIP: native addressing exercise requires Linux x86-64, GNU as and C compiler');
}

const asmBitwise=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-bitwise').body;
const maskExample=asmBitwise.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(maskExample);
assert.equal(spawnSync('bash',['-n'],{input:maskExample,encoding:'utf8',timeout:3000}).status,0);
if(process.platform==='linux' && process.arch==='x64' && ['as','cc'].every(cmd=>spawnSync(cmd,['--version'],{encoding:'utf8',timeout:3000}).status===0)){
  const run=spawnSync('bash',['-c',maskExample],{encoding:'utf8',timeout:15000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['B6 mode=5 -> D6','B1: SHR=58 SAR=D8 ROR=D8','B0: SHR=58 SAR=D8 ROR=58','PASS: 2048 updates, 258 rejections, 256 shifts'].join('\n'));
  const wrong=maskExample.replace('and eax, 0x8f','and eax, 0x0f');
  assert.notEqual(wrong,maskExample);
  const failure=spawnSync('bash',['-c',wrong],{encoding:'utf8',timeout:15000});
  assert.equal(failure.status,1,failure.stderr);
  assert(failure.stderr.includes('FAIL: 128,0'));
  console.log('PASS: native bit-field update exhaustive domain, invalid inputs, shifts and wrong mask regression');
}else{
  console.log('SKIP: native bitwise exercise requires Linux x86-64, GNU as and C compiler');
}

const asmStack=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-stack').body;
const stackExample=asmStack.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(stackExample);
assert.equal(spawnSync('bash',['-n'],{input:stackExample,encoding:'utf8',timeout:3000}).status,0);
if(process.platform==='linux' && process.arch==='x64' && ['as','cc'].every(cmd=>spawnSync(cmd,['--version'],{encoding:'utf8',timeout:3000}).status===0)){
  const run=spawnSync('bash',['-c',stackExample],{encoding:'utf8',timeout:15000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['13 - 5 = 8','5 - 13 = -8','9 - 9 = 0','-4 - 3 = -7','PASS: 4 stack cases'].join('\n'));
  const wrong=stackExample.replace('pop rcx\n    pop rax','pop rax\n    pop rcx');
  assert.notEqual(wrong,stackExample);
  const failure=spawnSync('bash',['-c',wrong],{encoding:'utf8',timeout:15000});
  assert.equal(failure.status,1,failure.stderr);
  assert(failure.stderr.includes('FAIL: case 0'));
  console.log('PASS: native stack frame, local variables, LIFO and wrong order regression');
}else{
  console.log('SKIP: native stack exercise requires Linux x86-64, GNU as and C compiler');
}

const asmPerformance=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-performance').body;
const cacheExample=asmPerformance.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(cacheExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',cacheExample],{encoding:'utf8',timeout:5000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['rows: hits=192, misses=64, sum=32640','columns: hits=0, misses=256, sum=32640','PASS: identical workload, different locality'].join('\n'));
  const allFit=spawnSync('python3',['-c',cacheExample+'\nassert simulate(rows, slots=64)==(192,64,32640)\nassert simulate(cols, slots=64)==(192,64,32640)'],{encoding:'utf8',timeout:5000});
  assert.equal(allFit.status,0,allFit.stderr);
  console.log('PASS: cache-locality model, identical work and no-conflict capacity exercise (not hardware metrics)');
}else{
  console.log('SKIP: cache locality exercise requires Python 3');
}

const asmInstructions=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-instructions').body;
const wideExample=asmInstructions.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(wideExample);
assert.equal(spawnSync('bash',['-n'],{input:wideExample,encoding:'utf8',timeout:3000}).status,0);
if(process.platform==='linux' && process.arch==='x64' && ['as','cc'].every(cmd=>spawnSync(cmd,['--version'],{encoding:'utf8',timeout:3000}).status===0)){
  const run=spawnSync('bash',['-c',wideExample],{encoding:'utf8',timeout:15000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'PASS: 625 pairs, 1250 operations');
  for(const [old,replacement,error] of [['adc rsi, rcx','add rsi, rcx','FAIL: ADD/ADC'],['sbb rsi, rcx','sub rsi, rcx','FAIL: SUB/SBB']]){
    const wrong=wideExample.replace(old,replacement);
    assert.notEqual(wrong,wideExample);
    const failure=spawnSync('bash',['-c',wrong],{encoding:'utf8',timeout:15000});
    assert.equal(failure.status,1,failure.stderr);
    assert(failure.stderr.includes(error));
  }
  console.log('PASS: native wide arithmetic 625 pairs, carry and borrow, two mutations');
}else{
  console.log('SKIP: native wide arithmetic requires Linux x86-64, GNU as and C compiler');
}

const asmHistory=win.ATLAS_DATA.lessons.find(l=>l.id==='asm-history').body;
const toyExample=asmHistory.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(toyExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',toyExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['PASS: 65536 bit-adder pairs','A=80 CF=0 PC=5','A=00 CF=1 PC=5','PASS: 3 invalid programs rejected'].join('\n'));
  const wrong=toyExample.replace('carry = (x & y) | (half & carry)','carry = x & y');
  assert.notEqual(wrong,toyExample);
  const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
  assert.equal(fail.status,1,fail.stderr);
  assert(fail.stderr.includes('AssertionError'));
  console.log('PASS: 65536 bit-adder pairs, toy ISA execution/errors, lost carry mutation');
}else{
  console.log('SKIP: bit-adder exercise requires Python 3');
}

const archContracts=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-contracts').body;
const portExample=archContracts.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(portExample);
if(spawnSync('python3',['-c','import sqlite3'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',portExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['Memory: 9 contract cases passed','SQLite: 9 contract cases passed'].join('\n'));
  const wrong=portExample.replace("        if previous == user:\n            return 'already_reserved'\n","");
  assert.notEqual(wrong,portExample);
  const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
  assert.equal(fail.status,1,fail.stderr);
  assert(fail.stderr.includes("('robotics', 'anna', 'full', 'already_reserved')"));
  console.log('PASS: Memory and real SQLite contract adapters, invalid input and repeated reservation mutation');
  const migrationExample=archContracts.match(/## Мини-опыт: меняем схему БД, пока старая версия приложения ещё работает[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
  assert(migrationExample);
  const migrationRun=spawnSync('python3',['-c',migrationExample],{encoding:'utf8',timeout:10000});
  assert.equal(migrationRun.status,0,migrationRun.stderr);
  assert.equal(migrationRun.stdout.trim(),"fallback stale: Git\ncompatible: Git 2\nswitch refused: active old writer\nswitch: [(1, 'Git 2'), (2, 'Linux 2')]");
  for(const [from,to,error] of [
    ['SELECT title FROM books WHERE id = ?','SELECT COALESCE(display_name, title) FROM books WHERE id = ?','AssertionError'],
    ['UPDATE books SET display_name = title WHERE display_name IS NOT title','UPDATE books SET display_name = title WHERE display_name IS NULL','backfill incomplete']
  ]){
    const altered=migrationExample.replace(from,to);assert.notEqual(altered,migrationExample);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert(bad.stderr.includes(error));
  }
  console.log('PASS: actual SQLite expand/backfill compatibility, stale column, old writer gate and two mutations; no destructive DDL');

}else{
  console.log('SKIP: contract example requires Python 3 with sqlite3');
}

const archDDD=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-ddd').body;
const outboxExample=archDDD.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(outboxExample);
if(spawnSync('python3',['-c','import sqlite3'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',outboxExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['PASS: rejected and unknown orders unchanged','PASS: state and outbox rolled back','PASS: committed once, repeat unchanged','PASS: duplicate delivery, two distinct effects'].join('\n'));
  for(const [old,replacement,error] of [
    ["    if state == 'cancelled':\n        return 'rejected'","    if state == 'cancelled':\n        return 'paid'","cancelled must be rejected"],
    ["            db.execute('ROLLBACK')","            db.execute('COMMIT')","outage must roll back both records"],
  ]){
    const wrong=outboxExample.replace(old,replacement);
    assert.notEqual(wrong,outboxExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: real SQLite outbox atomicity, cancellation, repeat and two mutations');
}else{
  console.log('SKIP: outbox example requires Python 3 with sqlite3');
}

const archPurpose=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-purpose').body;
const decisionExample=archPurpose.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(decisionExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',decisionExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['A: 1/6 available in fixture','B: 3/6 available in fixture','PASS: unexpected error is not hidden'].join('\n'));
  for(const [old,replacement,error] of [
    ['0 <= age <= 60','0 <= age',"'B', 161"],
    ['0 <= age <= 60','0 <= age < 60',"'B', 160"],
    ['except TimeoutError:','except Exception:','unexpected error was swallowed'],
  ]){
    const wrong=decisionExample.replace(old,replacement);
    assert.notEqual(wrong,decisionExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: architectural decision fixture and bounded backup, three mutations');
}else{
  console.log('SKIP: architecture decision exercise requires Python 3');
}

const archDistributed=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-distributed').body;
const retryExample=archDistributed.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(retryExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',retryExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['lost response confirmed issued: 1','lost request confirmed issued: 1','exhausted unknown issued: 1','never received unknown issued: 0','PASS: owner scopes, repeat and conflict'].join('\n'));
  for(const [old,replacement,error] of [
    ['transport(server, owner, key, loss), attempts','transport(server, owner, key + str(attempts), loss), attempts',"'lost response'"],
    ['scoped_key = (owner, key)','scoped_key = key','owner collision'],
    ['losses[:limit]','losses',"'exhausted'"],
  ]){
    const wrong=retryExample.replace(old,replacement).replace(...(error==='owner collision' ? ["server.saved.get(('student-a', 'trip-01'))","server.saved.get('trip-01')"] : ['__never_matches__','']));
    assert.notEqual(wrong,retryExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: bounded retry, unknown result, scoped idempotency and three mutations');
}else{
  console.log('SKIP: distributed exercise requires Python 3');
}

const archMonolith=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-monolith').body;
const moduleExample=archMonolith.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(moduleExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',moduleExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['working: True False','private import rejected','reverse dependency rejected'].join('\n'));
  const loose=moduleExample.replace("'enrollment': {'catalog_api'},","'enrollment': {'catalog_api', 'catalog_storage'},");
  assert.notEqual(loose,moduleExample);
  const fail=spawnSync('python3',['-c',loose],{encoding:'utf8',timeout:10000});
  assert.equal(fail.status,1,fail.stderr);
  assert(fail.stderr.includes("AssertionError: private import escaped"));
  console.log('PASS: module behavior, static dependency boundaries and loose-rule regression');
}else{
  console.log('SKIP: modular architecture exercise requires Python 3');
}

const archPerformance=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-performance').body;
const queueExample=archPerformance.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(queueExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',queueExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['unbounded 12 0 6 3','bounded 10 2 4 2','extra capacity 12 0 3 1','no arrivals 0 0 0 None'].join('\n'));
  for(const [old,replacement,error] of [
    ['len(queue) >= limit','len(queue) > limit',"'bounded'"],
    ['tick - start + 1','1',"'unbounded'"],
    ['rejected += 1','rejected += 0','lost request']
  ]){
    const wrong=queueExample.replace(old,replacement);
    assert.notEqual(wrong,queueExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: bounded queue, rejected work, p95 and three mutations');
  const cacheExample=archPerformance.match(/## Мини-опыт: быстрый ответ из кэша бывает устаревшим[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
  assert(cacheExample);
  if(spawnSync('python3',['-c','import sqlite3'],{encoding:'utf8',timeout:3000}).status===0){
    const cacheRun=spawnSync('python3',['-c',cacheExample],{encoding:'utf8',timeout:10000});
    assert.equal(cacheRun.status,0,cacheRun.stderr);
    assert.equal(cacheRun.stdout.trim(),'hit: only 1 source read\nexpiry: refreshed at 10\nwrite: cache invalidated\nnot-found: not cached\ntotal source reads: 5');
    for(const [from,to] of [['now < hit[1]','now <= hit[1]'],['        self.cache.pop(book_id, None)','        pass']]){
      const altered=cacheExample.replace(from,to);assert.notEqual(altered,cacheExample);
      const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
      assert.equal(bad.status,1,bad.stderr);
      assert.match(bad.stderr,/AssertionError/);
    }
    console.log('PASS: actual SQLite cache-aside hit, expiry, invalidation, absence and two mutations; synthetic clock');
    const queryExample=archPerformance.match(/## Мини-опыт: один запрос для списка и ещё по одному на каждую строку[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
    assert(queryExample);
    const queryRun=spawnSync('python3',['-c',queryExample],{encoding:'utf8',timeout:10000});
    assert.equal(queryRun.status,0,queryRun.stderr);
    assert.equal(queryRun.stdout.trim(),"report: [('Linux', 2), ('Git', 1), ('Python', 0)]\nN+1: 4 SELECT\ngrouped: 1 SELECT");
    for(const [from,to] of [['LEFT JOIN lessons','JOIN lessons'],['COUNT(l.id)','COUNT(*)']]){
      const altered=queryExample.replace(from,to);assert.notEqual(altered,queryExample);
      const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
      assert.equal(bad.status,1,bad.stderr);
      assert.match(bad.stderr,/AssertionError/);
    }
    console.log('PASS: actual SQLite N+1 trace counts, left join and zero related rows, two detected mutations');

  } else console.log('SKIP: cache-aside example requires sqlite3');

}else{
  console.log('SKIP: queue exercise requires Python 3');
}

const archTransactions=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-transactions').body;
const transactionExample=archTransactions.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(transactionExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',transactionExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['stale 0 2 [True, True]','guarded 0 1 [True, False]','duplicate sale rolled back'].join('\n'));
  for(const [old,replacement,error] of [
    ["'UPDATE stock SET quantity = quantity - 1 '\n                        'WHERE quantity > 0'","'UPDATE stock SET quantity = 0'","last ticket invariant"],
    ["except IntegrityError:\n                db.execute('ROLLBACK')","except IntegrityError:\n                db.execute('COMMIT')","rollback stock"]
  ]){
    const wrong=transactionExample.replace(old,replacement);
    assert.notEqual(wrong,transactionExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: real SQLite connections, stale read, conditional update and atomic rollback');
}else{
  console.log('SKIP: transaction exercise requires Python 3');
}

const archTesting=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-testing').body;
const boundaryExample=archTesting.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(boundaryExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',boundaryExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['unit: 6 cases passed','broken issued [(1, 7), (99, 7)]','guarded unknown reader [(1, 7)]'].join('\n'));
  for(const [old,replacement,error] of [
    ["PRAGMA foreign_keys = ON","PRAGMA foreign_keys = OFF","storage contract"],
    ["days < 1","days < 0","unit rule"]
  ]){
    const wrong=boundaryExample.replace(old,replacement);
    assert.notEqual(wrong,boundaryExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: unit rule, real SQLite storage contract and negative mutations');
}else{
  console.log('SKIP: architecture testing exercise requires Python 3');
}

const archBoundsJunior=win.ATLAS_LEVELS.junior['arch-testing'].body;
const archBoundsLab=archTesting.match(/## Мини-опыт: тестируем границы, а не только обычные числа[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(archBoundsLab);
assert(archTesting.includes('arch-boundary-days.svg'));
assert(archBoundsJunior.includes('arch-boundary-days.svg'));
assert(archBoundsJunior.includes(archBoundsLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',archBoundsLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'PASS: 3 группы, 10 входов');
  assert.match(run.stderr,/Ran 3 tests/);
  assert.match(run.stderr,/\bOK\b/);
  for(const [from,to] of [['1 <= days <= 14','1 < days <= 14'],['1 <= days <= 14','1 <= days <= 15']]){
    const altered=archBoundsLab.replace(from,to);
    assert.notEqual(altered,archBoundsLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/FAILED/);
    assert.equal(bad.stdout.trim(),'');
  }
  console.log('PASS: Python unittest three test methods, ten boundary/type inputs and two detected mutations');
}else console.log('SKIP: Boundary unittest experiment requires Python 3');

const archIndexes=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-indexes').body;
const indexExample=archIndexes.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(indexExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',indexExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['before: table scan, 3 results','after: indexed search, same 3 results','duplicate key rejected'].join('\n'));
  for(const [old,replacement,error] of [
    ['CREATE UNIQUE INDEX','CREATE INDEX','unique constraint'],
    ["args = (17, 10, 12)","args = (17, 10, 11)","result contract"]
  ]){
    const wrong=indexExample.replace(old,replacement);
    assert.notEqual(wrong,indexExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: real SQLite scan/indexed result, uniqueness and two mutations');
  const pagingExample=archIndexes.match(/## Мини-опыт: почему таблица повторяет строки на следующей странице[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
  assert(pagingExample);
  const pagingRun=spawnSync('python3',['-c',pagingExample],{encoding:'utf8',timeout:10000});
  assert.equal(pagingRun.status,0,pagingRun.stderr);
  assert.equal(pagingRun.stdout.trim(),'first: [1, 2]\noffset after insert: [2, 3]\ncursor pages: [3, 4] [5]\ncursor result: [1, 2, 3, 4, 5]');
  for(const to of ['WHERE (score, id) >= (?, ?)','WHERE score > ? AND id > ?']){
    const altered=pagingExample.replace('WHERE (score, id) > (?, ?)',to);
    assert.notEqual(altered,pagingExample);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: actual SQLite keyset pagination, offset duplicate after insert, tied sort keys and two mutations');

}else{
  console.log('SKIP: index exercise requires Python 3');
}

const archAuth=win.ATLAS_DATA.lessons.find(l=>l.id==='arch-auth').body;
const authExample=archAuth.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(authExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',authExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'10 permission checks passed\nrevoked session denied');
  for(const [old,replacement,error] of [
    ['if tenant != owner:', 'if False:', 'session-a-editor: read journal-b'],
    ['permissions.get(role, set())', "permissions.get(role, {'read'})", 'session-unknown-role: read journal-a']
  ]){
    const wrong=authExample.replace(old,replacement);
    assert.notEqual(wrong,authExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: authorization matrix, session removal, and two policy mutations');
}else{
  console.log('SKIP: authorization exercise requires Python 3');
}

const internetNetwork=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-network').body;
const networkExample=internetNetwork.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(networkExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',networkExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['192.0.2.127 -> building','192.0.2.128 -> lab','192.0.2.200 -> host','198.51.100.7 -> default-v4','2001:db8:1:2::5 -> lab-v6','2001:db8:1:3::5 -> campus-v6','2001:db8:2::5 -> default-v6','no matching route','hop limit checked'].join('\n'));
  for(const [old,replacement,error] of [
    ['max(matches,','min(matches,','192.0.2.127'],
    ['return limit - 1 if limit > 1 else None','return limit - 1 if limit >= 1 else None','expired limit']
  ]){
    const wrong=networkExample.replace(old,replacement);
    assert.notEqual(wrong,networkExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: IPv4/IPv6 longest prefix, no route, hop limit and two mutations');
}else{
  console.log('SKIP: forwarding exercise requires Python 3');
}

const internetDns=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-dns').body;
const dnsExample=internetDns.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(dnsExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',dnsExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['positive TTL: old at 59, new at 60','negative TTL: NXDOMAIN at 80, OK at 81','SERVFAIL remains distinct from NXDOMAIN'].join('\n'));
  for(const [old,replacement,error] of [
    ['if now < expires:', 'if now <= expires:', 'TTL boundary'],
    ['if status in ("OK", "NXDOMAIN"):', 'if status == "OK":', 'negative cached'],
    ['return ("SERVFAIL", None, 0)', 'return ("NXDOMAIN", None, 20)', 'temporary failure']
  ]){
    const wrong=dnsExample.replace(old,replacement);
    assert.notEqual(wrong,dnsExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: DNS referrals, positive and negative TTL, failure recovery and three mutations');
}else{
  console.log('SKIP: DNS exercise requires Python 3');
}

const cidrLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-cidr-lab').body;
const cidrExample=cidrLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(cidrExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',cidrExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['192.0.2.0/26: 192.0.2.0 .. 192.0.2.63','192.0.2.64/26: 192.0.2.64 .. 192.0.2.127','192.0.2.128/26: 192.0.2.128 .. 192.0.2.191','192.0.2.192/26: 192.0.2.192 .. 192.0.2.255','noncanonical network rejected','IPv6 /48: 65536 /64 networks, 1208925819614629174706176 addresses'].join('\n'));
  for(const [old,replacement,error] of [
    ['left.overlaps(right)', 'left == right', 'overlap'],
    ['if any(not block.subnet_of(parent) for block in blocks):', 'if False:', 'outside'],
    ['ip_network("192.0.2.130/26")', 'ip_network("192.0.2.130/26", strict=False)', 'strict boundary']
  ]){
    const wrong=cidrExample.replace(old,replacement);
    assert.notEqual(wrong,cidrExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes('AssertionError'));
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: CIDR coverage, allocation boundaries, /31, /32, IPv6 arithmetic and three mutations');
}else{
  console.log('SKIP: CIDR exercise requires Python 3');
}

const tcpLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-tcp').body;
const tcpExample=tcpLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(tcpExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',tcpExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'all read boundaries: same 4 messages\ntruncated and oversized frames rejected');
  for(const [old,replacement,error] of [
    ['while len(buffer) >= 2:', 'if len(buffer) >= 2:', 'truncated'],
    ['if buffer:\n        raise ValueError("truncated")', 'if False:\n        raise ValueError("truncated")', 'missing error: truncated'],
    ['if size > 1024:', 'if size > 65535:', 'expected too long']
  ]){
    const wrong=tcpExample.replace(old,replacement);
    assert.notEqual(wrong,tcpExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: TCP application framing, split and merged reads, EOF, size limit and three mutations');
}else{
  console.log('SKIP: TCP framing exercise requires Python 3');
}

const httpLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-http').body;
const httpExample=httpLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(httpExample);
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',httpExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'200 -> 304 -> 200 for variant -> 200 after update');
  for(const [old,replacement,error] of [
    ['if previous_etag == etag:', 'if previous_etag is not None:', 'language variant'],
    ['return 304, etag, b""', 'return 304, etag, body', 'same representation'],
    ['hashlib.sha256(body)', 'hashlib.sha256(language.encode())', 'changed representation']
  ]){
    const wrong=httpExample.replace(old,replacement);
    assert.notEqual(wrong,httpExample);
    const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: HTTP conditional GET, representation variants, changed body and three mutations');
}else{
  console.log('SKIP: HTTP conditional GET exercise requires Python 3');
}

const tlsLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-tls').body;
const tlsExample=tlsLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(tlsExample);
if(spawnSync('python3',['-c','import ssl; assert ssl.HAS_TLSv1_3'],{encoding:'utf8',timeout:3000}).status===0 &&
   spawnSync('openssl',['version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',tlsExample],{encoding:'utf8',timeout:60000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'TLS 1.3: verified handshake and message\nrejected: other.example trusted CA\nrejected: school.example no trusted CA');
  console.log('PASS: actual TLS 1.3 MemoryBIO handshake, data, hostname mismatch and untrusted CA');
}else{
  console.log('SKIP: TLS exercise requires Python ssl TLS 1.3 and OpenSSL CLI');
}

const pkiLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-certificates').body;
const pkiExample=pkiLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pkiExample);
assert(win.ATLAS_LEVELS.junior['internet-certificates'].body.includes('internet-certificate-chain.svg'));
const opensslVersion=spawnSync('openssl',['version'],{encoding:'utf8',timeout:3000});
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0 &&
   opensslVersion.status===0 && /^OpenSSL 3\./.test(opensslVersion.stdout)){
  const run=spawnSync('python3',['-c',pkiExample],{encoding:'utf8',timeout:60000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['OK: full chain, name and purpose','REJECT: missing intermediate','REJECT: wrong name','REJECT: expired leaf','REJECT: wrong purpose'].join('\n'));
  console.log('PASS: actual OpenSSL PKI chain, four precise verification refusals, no system trust changes');
}else{
  console.log('SKIP: PKI exercise requires Python 3 and OpenSSL 3.x CLI');
}

const http3Lesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-http3').body;
const http3Example=http3Lesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(http3Example);
assert(win.ATLAS_LEVELS.junior['internet-http3'].body.includes('internet-quic-streams.svg'));
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',http3Example],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'missing A0: shared 0, independent B0 B1\n24 final arrival orders: same data, no gaps');
  const wrong=http3Example.replace('if fragment not in arrived:\n            break','if fragment not in arrived:\n            continue');
  assert.notEqual(wrong,http3Example);
  const fail=spawnSync('python3',['-c',wrong],{encoding:'utf8',timeout:10000});
  assert.equal(fail.status,1,fail.stderr);
  assert(fail.stderr.includes('shared first gap'));
  const crossBlocked=http3Example.replace('return tuple(prefix(stream, arrived) for stream in streams)','return tuple(prefix(stream, shared(arrived)) for stream in streams)');
  assert.notEqual(crossBlocked,http3Example);
  const blocked=spawnSync('python3',['-c',crossBlocked],{encoding:'utf8',timeout:10000});
  assert.equal(blocked.status,1,blocked.stderr);
  assert(blocked.stderr.includes('B progresses'));
  console.log('PASS: shared vs independent ordered toy streams, 24 arrival orders, two known defects; no QUIC runtime');
}else{
  console.log('SKIP: HTTP/3 stream-order exercise requires Python 3');
}

const neighborLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-local-network').body;
const neighborExample=neighborLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(neighborExample);
assert(win.ATLAS_LEVELS.junior['internet-local-network'].body.includes('internet-local-next-hop.svg'));
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',neighborExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'8 cases: route -> interface -> neighbor -> frame');
  for(const [old,replacement,error] of [
    ['str(ip_address(gateway)) if gateway else str(ip)', 'str(ip)', 'remote destination via gateway'],
    ['max(candidates, key=lambda route: route[0])','min(candidates, key=lambda route: route[0])','direct neighbor'],
    ['cache.get((interface, next_hop))','next((mac for (_, address), mac in cache.items() if address == next_hop), None)','scoped IPv6 next hop']
  ]){
    const changed=neighborExample.replace(old,replacement);
    assert.notEqual(changed,neighborExample);
    const fail=spawnSync('python3',['-c',changed],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: offline IPv4/IPv6 route and scoped neighbor plan, 8 cases and 3 mutations; no packet injection');
}else{
  console.log('SKIP: scoped neighbor plan exercise requires Python 3');
}

const dnssecLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-dnssec').body;
const dnssecExample=dnssecLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(dnssecExample);
assert(dnssecLesson.includes('internet-dnssec-chain.svg'));
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0 &&
   spawnSync('openssl',['version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',dnssecExample],{encoding:'utf8',timeout:60000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'SECURE: valid signed delegation and record\n6 rejected: parent, key, record, name, early, expired');
  for(const [old,replacement,error] of [
    ['if digest(key) != ds["digest"]:', 'if False:', 'wrong key'],
    ['if not verify(key, answer, signature):','if False:','record tampered'],
    ['if not answer["start"] <= now <= answer["end"]:','if False:','time bound']
  ]){
    const changed=dnssecExample.replace(old,replacement);
    assert.notEqual(changed,dnssecExample);
    const fail=spawnSync('python3',['-c',changed],{encoding:'utf8',timeout:60000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: actual ECDSA signatures in educational delegation model, six refusals and three mutations; not DNS wire validation');
}else{
  console.log('SKIP: DNSSEC exercise requires Python 3 and OpenSSL CLI');
}

const cryptoLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='crypto-foundations').body;
const cryptoExample=cryptoLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(cryptoExample);
assert(win.ATLAS_LEVELS.junior['crypto-foundations'].body.includes('crypto-five-tools.svg'));
if(spawnSync('python3',['-c','import hashlib; assert hasattr(hashlib,"scrypt")'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',cryptoExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['Base64 reversible; SHA-256 changes with message','HMAC known vector OK; changed message and wrong key rejected','scrypt: same password verified; wrong password and different salt differ'].join('\n'));
  for(const [old,replacement,error] of [
    ['tag(key, body), received','tag(key, message), received','changed message'],
    ['tag(key, body), received','tag(bytes.fromhex("0b" * 20), body), received','wrong key'],
    ['password, salt=salt,','password, salt=b"a" * 16,','different salt']
  ]){
    const changed=cryptoExample.replace(old,replacement);
    assert.notEqual(changed,cryptoExample);
    const fail=spawnSync('python3',['-c',changed],{encoding:'utf8',timeout:10000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: Base64, SHA-256, RFC 4231 HMAC vector, scrypt fixtures and three mutations');
}else{
  console.log('SKIP: hashing exercise requires Python 3 with scrypt');
}

const rsaLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='crypto-rsa-dh').body;
const rsaExample=rsaLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(rsaExample);
assert(rsaLesson.includes('crypto-key-agreement.svg'));
assert(!rsaLesson.includes('/tmp/atlas-rsa.pem'));
if(spawnSync('python3',['--version'],{encoding:'utf8',timeout:3000}).status===0 &&
   spawnSync('openssl',['version'],{encoding:'utf8',timeout:3000}).status===0){
  const run=spawnSync('python3',['-c',rsaExample],{encoding:'utf8',timeout:60000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),['X25519: same secret for correct peers; other peer differs','RSA-OAEP: randomized encryption, correct key restores message','RSA-OAEP: wrong key, corrupted data and 191-byte input rejected'].join('\n'));
  for(const [old,replacement,error] of [
    ['left = derive(a, B)','left = derive(a, C)','same shared secret'],
    ['decrypt(private, corrupted).returncode != 0','decrypt(private, first.stdout).returncode != 0','corrupted ciphertext']
  ]){
    const changed=rsaExample.replace(old,replacement);
    assert.notEqual(changed,rsaExample);
    const fail=spawnSync('python3',['-c',changed],{encoding:'utf8',timeout:60000});
    assert.equal(fail.status,1,fail.stderr);
    assert(fail.stderr.includes(error));
  }
  console.log('PASS: actual OpenSSL X25519 and RSA-OAEP, key/size/tamper rejection and two mutations');
}else{
  console.log('SKIP: X25519/RSA-OAEP exercise requires Python 3 and OpenSSL CLI');
}

const aesLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='crypto-aes').body;
const aesExample=aesLesson.match(/~~~js\n([\s\S]+?)\n~~~/)?.[1];
assert(aesExample);
assert(aesLesson.includes('crypto-aes-gcm-envelope.svg'));
const aesRun=spawnSync(process.execPath,['--input-type=commonjs','-e',aesExample],{encoding:'utf8',timeout:10000});
assert.equal(aesRun.status,0,aesRun.stderr);
assert.equal(aesRun.stdout.trim(),'AES-GCM known vector OK; valid plaintext restored\n5 rejected: ciphertext, tag, AAD, nonce, key');
for(const [old,replacement,error] of [
  ['algorithm(nonce, context), k, encrypted','algorithm(nonce, aad), k, encrypted','AAD'],
  ['algorithm(nonce, context), k, encrypted','algorithm(iv, context), k, encrypted','nonce'],
  ['algorithm(nonce, context), k, encrypted','algorithm(nonce, context), key, encrypted','key']
]){
  const changed=aesExample.replace(old,replacement);
  assert.notEqual(changed,aesExample);
  const fail=spawnSync(process.execPath,['--input-type=commonjs','-e',changed],{encoding:'utf8',timeout:10000});
  assert.equal(fail.status,1,fail.stderr);
  assert(fail.stderr.includes(error));
}
console.log('PASS: actual AES-GCM known vector, roundtrip, five refusals and three mutations');

const signatureLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='crypto-signatures').body;
const signatureExample=signatureLesson.match(/~~~js\n([\s\S]+?)\n~~~/)?.[1];
assert(signatureExample);
assert(signatureLesson.includes('crypto-signature-trust.svg'));
const signatureRun=spawnSync(process.execPath,['--input-type=commonjs','-e',signatureExample],{encoding:'utf8',timeout:10000});
assert.equal(signatureRun.status,0,signatureRun.stderr);
assert.equal(signatureRun.stdout.trim(),'Ed25519 valid; 4 refusals; untrusted self-verification and replay distinguished');
for(const [old,replacement,error] of [
  ['verify(null, document, key, proof)','verify(null, note, key, proof)','document'],
  ['verify(null, document, key, proof)','verify(null, document, key, signature)','signature'],
  ['verify(null, document, key, proof)','verify(null, document, trustedKey, proof)','wrong key']
]){
  const changed=signatureExample.replace(old,replacement);
  assert.notEqual(changed,signatureExample);
  const fail=spawnSync(process.execPath,['--input-type=commonjs','-e',changed],{encoding:'utf8',timeout:10000});
  assert.equal(fail.status,1,fail.stderr);
  assert(fail.stderr.includes(error));
}
console.log('PASS: actual Ed25519 verification, trust boundary, replay and three mutations');

const mathLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='crypto-math').body;
const mathExample=mathLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(mathExample);
assert(mathLesson.includes('crypto-modular-clock.svg'));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',mathExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'5168 modular powers OK; inverse 5; non-invertible value rejected');
  for(const [old,replacement,error] of [
    ['base = (base * base) % modulus','base = (base + base) % modulus','power mismatch'],
    ['if exponent & 1:','if exponent & 2:','clock example']
  ]){
    const changed=mathExample.replace(old,replacement);
    assert.notEqual(changed,mathExample);
    const bad=spawnSync('python3',['-c',changed],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert(bad.stderr.includes(error));
  }
  console.log('PASS: 5168 modular arithmetic values and two mistakes detected');
}else console.log('SKIP: modular arithmetic exercise requires Python 3');

const governance=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-governance').body;
assert(governance.includes('internet-governance-map.svg'));
for(const reference of ['iana.org/assignments/http-status-codes','ietf.org/process/process/','w3.org/standards/','html.spec.whatwg.org','icann.org/resources/pages/about-icann']){
  assert(governance.includes(reference),'Missing official source '+reference);
}
for(const id of ['internet-rirs','internet-dns','internet-tls','internet-http']){
  assert(governance.includes('atlas:'+id),'Missing governance learning link '+id);
}
console.log('PASS: governance lesson has official registry, map and four related lessons (editorial checks)');

const rirsLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-rirs').body;
const rirsExample=rirsLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(rirsExample);
assert(rirsLesson.includes('internet-rir-hierarchy.svg'));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',rirsExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'2001:db8:1234::/56\n2001:db8:1234:100::/56\nВсего /56: 256\nБлоков /64 в /56: 256');
  const bad=rirsExample.replace('assert not first.overlaps(second)','second = first\nassert not first.overlaps(second)');
  assert.notEqual(bad,rirsExample);
  assert.equal(spawnSync('python3',['-c',bad],{encoding:'utf8',timeout:10000}).status,1);
  const wider=rirsExample.replace('new_prefix=56','new_prefix=52').replace('56 - parent.prefixlen','52 - parent.prefixlen').replace('Всего /56:', 'Всего /52:').replace('Блоков /64 в /56:', 'Блоков /64 в /52:');
  const widerRun=spawnSync('python3',['-c',wider],{encoding:'utf8',timeout:10000});
  assert.equal(widerRun.status,0,widerRun.stderr);
  assert.equal(widerRun.stdout.trim(),'2001:db8:1234::/52\n2001:db8:1234:1000::/52\nВсего /52: 16\nБлоков /64 в /52: 4096');
  console.log('PASS: IPv6 allocation example, alternative /52 and overlapping allocation rejected');
}else console.log('SKIP: RIR exercise requires Python 3');

const internetHistory=win.ATLAS_DATA.lessons.find(l=>l.id==='internet-history').body;
const historyExample=internetHistory.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(historyExample);
assert(internetHistory.includes('internet-history-timeline.svg'));
assert(win.ATLAS_LEVELS.junior['internet-history'].body.includes('internet-history-timeline.svg'));
assert(win.ATLAS_LEVELS.junior['internet-history'].body.includes('ping -c 3 example.org'));
for(const link of ['internet-network','internet-tcp','internet-dns','internet-http','internet-governance']) assert(internetHistory.includes('atlas:'+link));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',historyExample],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'Резерв [4, 4]\nОбщий канал [0, 0]');
  const bad=historyExample.replace('tick >= 5','tick >= 4');
  assert.notEqual(bad,historyExample);
  const altered=spawnSync('python3',['-c',bad],{encoding:'utf8',timeout:10000});
  assert.equal(altered.status,0,altered.stderr);
  assert.notEqual(altered.stdout,run.stdout,'changed reservation must produce different result');
  console.log('PASS: packet versus reserved-slot toy timeline and changed-slot check');
}else console.log('SKIP: Internet history scheduling example requires Python 3');

const pythonStart=win.ATLAS_DATA.lessons.find(l=>l.id==='python-start').body;
const pythonStartLab=pythonStart.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pythonStartLab);
assert(pythonStart.includes('python-venv-path.svg'));
assert(win.ATLAS_LEVELS.junior['python-start'].body.includes('python-venv-path.svg'));
for(const link of ['linux-processes','python-values','python-packages']) assert(pythonStart.includes('atlas:'+link));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',pythonStartLab],{encoding:'utf8',timeout:30000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'red\nblue');
  const altered=pythonStartLab.replace('zip(paths, ("red", "blue"))','zip([paths[0], paths[0]], ("red", "blue"))');
  assert.notEqual(altered,pythonStartLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:30000});
  assert.equal(bad.status,1,bad.stderr);
  assert.match(bad.stderr,/AssertionError: \('blue', 'red'\)/);
  console.log('PASS: two real Python environments and wrong-interpreter mutation');
}else console.log('SKIP: virtual environment experiment requires Python 3');

const pythonValues=win.ATLAS_DATA.lessons.find(l=>l.id==='python-values').body;
const pythonValuesLab=pythonValues.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pythonValuesLab);
assert(pythonValues.includes('python-object-references.svg'));
assert(win.ATLAS_LEVELS.junior['python-values'].body.includes('python-object-references.svg'));
for(const link of ['arch-indexes','python-flow-functions']) assert(pythonValues.includes('atlas:'+link));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',pythonValuesLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),"Список не является ключом\nОбщее: ['Git', 'Python']\nЧерновик: ['Git', 'Docker']");
  for(const [from,to] of [['deepcopy(original)','original.copy()'],['shallow = original.copy()','shallow = original']]){
    const altered=pythonValuesLab.replace(from,to);
    assert.notEqual(altered,pythonValuesLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: Python references, shallow/deep copies, Unicode, unhashable key and two mutations');
}else console.log('SKIP: Python object experiment requires Python 3');

const pythonSortingJunior=win.ATLAS_LEVELS.junior['python-values'].body;
const pythonSortingLab=pythonValues.match(/## Мини-опыт: список результатов школьного конкурса[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pythonSortingLab);
assert(pythonSortingJunior.includes('python-sorting-keys.svg'));
assert(pythonValues.includes('python-sorting-keys.svg'));
assert(pythonSortingJunior.includes(pythonSortingLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',pythonSortingLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'По баллам: [4, 3, 2, 1]\nРейтинг: [4, 1, 2, 3]\nЖурнал: [3, 4, 2, 1]');
  for(const [from,to] of [['return (-row["score"],','return (row["score"],'],[', row["id"])',')']]){
    const altered=pythonSortingLab.replace(from,to);
    assert.notEqual(altered,pythonSortingLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: Python sorting stability, compound keys, unchanged input and two mutations');
}else console.log('SKIP: Python sorting experiment requires Python 3');

const pythonFlow=win.ATLAS_DATA.lessons.find(l=>l.id==='python-flow-functions').body;
const pythonFlowLab=pythonFlow.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pythonFlowLab);
assert(pythonFlow.includes('python-flow-check.svg'));
assert(win.ATLAS_LEVELS.junior['python-flow-functions'].body.includes('python-flow-check.svg'));
for(const link of ['python-values','arch-testing','python-packages']) assert(pythonFlow.includes('atlas:'+link));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',pythonFlowLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'Проверено: 10 случаев');
  for(const [from,to] of [['0 <= score <= 100','0 <= score < 100'],['sum(scores) / len(scores)','sum(scores)'],['return "Некорректный ввод"','return "Средний балл: 0.00"']]){
    const altered=pythonFlowLab.replace(from,to);
    assert.notEqual(altered,pythonFlowLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: Python parsing, ten score cases and three mutations');
}else console.log('SKIP: Python flow experiment requires Python 3');

const pythonArgumentsJunior=win.ATLAS_LEVELS.junior['python-flow-functions'].body;
const pythonArgumentsLab=pythonFlow.match(/## Мини-опыт: почему новый дневник вдруг содержит старые записи[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pythonArgumentsLab);
assert(pythonArgumentsJunior.includes('python-function-defaults.svg'));
assert(pythonFlow.includes('python-function-defaults.svg'));
assert(pythonArgumentsJunior.includes(pythonArgumentsLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',pythonArgumentsLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),"Общий: ['Git', 'Linux']\nОтдельные: ['Git'] ['Linux']\nПереданный: ['Python']");
  for(const [from,to] of [['def add_note(title, notes=None):','def add_note(title, notes=[]):'],['if notes is None:','if not notes:']]){
    const altered=pythonArgumentsLab.replace(from,to);
    assert.notEqual(altered,pythonArgumentsLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: Python mutable defaults, explicit empty argument, and two mutations');
  const resourceExample=pythonFlow.match(/## Мини-опыт: ресурс надо освободить, даже когда программа ошиблась[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
  assert(resourceExample);
  const resourceRun=spawnSync('python3',['-c',resourceExample],{encoding:'utf8',timeout:10000});
  assert.equal(resourceRun.status,0,resourceRun.stderr);
  assert.equal(resourceRun.stdout.trim(),'read_manual OK\nread_with OK\nПроверено: 6 сценариев');
  for(const [from,to] of [['        file.close()','        pass'],['    with file:','    if True:']]){
    const altered=resourceExample.replace(from,to);assert.notEqual(altered,resourceExample);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: Python actual temporary file closes on return and exception, six cases and two mutations');
  const generatorExample=pythonFlow.match(/## Мини-опыт: генератор не хранит весь результат заранее[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
  assert(generatorExample);
  const generatorRun=spawnSync('python3',['-c',generatorExample],{encoding:'utf8',timeout:10000});
  assert.equal(generatorRun.status,0,generatorRun.stderr);
  assert.equal(generatorRun.stdout.trim(),"До next: []\nПервый: Git строки [1]\nОстаток: ['Docker', 'Python'] строки [1, 2, 3, 4]\nПовтор: []\nКонец: StopIteration\nНовый файл и итератор: OK");
  for(const [from,to] of [['first = next(stream)','first = next(iter(list(stream)))'],['if name:','if True:']]){
    const altered=generatorExample.replace(from,to);assert.notEqual(altered,generatorExample);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: actual Python streaming iterator, lazy first read, exhaustion, fresh iterator and two mutations');


}else console.log('SKIP: Python argument experiment requires Python 3');

const pythonPackages=win.ATLAS_DATA.lessons.find(l=>l.id==='python-packages').body;
const pythonPackagesLab=pythonPackages.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pythonPackagesLab);
assert(pythonPackages.includes('python-package-layout.svg'));
assert(win.ATLAS_LEVELS.junior['python-packages'].body.includes('python-package-layout.svg'));
for(const link of ['python-flow-functions','python-start']) assert(pythonPackages.includes('atlas:'+link));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',pythonPackagesLab],{encoding:'utf8',timeout:30000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'Импорт: без вывода\nЗапуск пакета: 42\nОдин тест прошёл\nПрямой запуск: относительный импорт не найден');
  for(const [from,to] of [['return value * 2','return value * 3'],['from .mathutils import double','from .missing import double']]){
    const altered=pythonPackagesLab.replace(from,to);
    assert.notEqual(altered,pythonPackagesLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:30000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: Python temporary package import, module launch, unittest and two mutations, no installation');
}else console.log('SKIP: Python package experiment requires Python 3');

const pythonJsonJunior=win.ATLAS_LEVELS.junior['python-packages'].body;
const pythonJsonLab=pythonPackages.match(/## Мини-опыт: читаем JSON с помощью стандартной библиотеки[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pythonJsonLab);
assert(pythonPackages.includes('python-json-contract.svg'));
assert(pythonJsonJunior.includes('python-json-contract.svg'));
assert(pythonJsonJunior.includes(pythonJsonLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',pythonJsonLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'Проверено: 11\nJSON: {"name": "Ира", "score": 0}');
  for(const [from,to] of [['if score is None:','if not score:'],['type(score) is not int','not isinstance(score, int)']]){
    const altered=pythonJsonLab.replace(from,to);
    assert.notEqual(altered,pythonJsonLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: Python JSON decode, eleven application data cases, roundtrip and two mutations');
}else console.log('SKIP: Python JSON experiment requires Python 3');

const csvLab=pythonPackages.match(/## Мини-опыт: CSV — не просто строка с запятыми[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(csvLab);
assert(pythonJsonJunior.includes(csvLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',csvLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'Записей: 3\nМест: 15\nНаивный разбор: неверное число строк и полей');
  for(const [from,to] of [['decoded = list(csv.reader(file))','decoded = [line.rstrip().split(",") for line in file]'],['with path.open(encoding="utf-8", newline="") as file:', 'with path.open(encoding="utf-8") as file:']]){
    const altered=csvLab.replace(from,to);assert.notEqual(altered,csvLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: Python actual CSV disk roundtrip, commas, quotes, CRLF, empty field, zero, two mutations');
}

const gitEmptyFolders=win.ATLAS_DATA.lessons.find(l=>l.id==='git-origins').body;
const gitEmptyFoldersJunior=win.ATLAS_LEVELS.junior['git-origins'].body;
const gitEmptyFoldersLab=gitEmptyFolders.match(/## Мини-опыт: почему Git не сохраняет пустую папку[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(gitEmptyFoldersLab);
assert(gitEmptyFolders.includes('git-empty-folders.svg'));
assert(gitEmptyFoldersJunior.includes('git-empty-folders.svg'));
assert(gitEmptyFoldersJunior.includes(gitEmptyFoldersLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0 && spawnSync('git',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',gitEmptyFoldersLab],{encoding:'utf8',timeout:15000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'docs: есть пустой файл\nuploads: папки нет');
  for(const [from,to] of [['(repo / "uploads").mkdir()','(repo / "uploads").mkdir()\n    (repo / "uploads" / "note.txt").write_text("extra", encoding="utf-8")'],['write_bytes(b"")','write_bytes(b"not empty")']]){
    const altered=gitEmptyFoldersLab.replace(from,to);
    assert.notEqual(altered,gitEmptyFoldersLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:15000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: real Git snapshot omits empty directory, preserves empty marker, local clone and two mutations');
}else console.log('SKIP: Git empty folder experiment requires Python and Git');

const gitRename=win.ATLAS_DATA.lessons.find(l=>l.id==='git-diff-status').body;
const gitRenameJunior=win.ATLAS_LEVELS.junior['git-diff-status'].body;
const gitRenameLab=gitRename.match(/## Мини-опыт: переименование файла — не магическая запись[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(gitRenameLab);
assert(gitRename.includes('git-rename-snapshots.svg'));
assert(gitRenameJunior.includes('git-rename-snapshots.svg'));
assert(gitRenameJunior.includes(gitRenameLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0 && spawnSync('git',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',gitRenameLab],{encoding:'utf8',timeout:15000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'Один снимок изменений: R100 или D + A\nРабочая папка: удаление и новый файл\nПосле add: R100');
  for(const [from,to] of [['git("mv", "--", "draft.txt", "guide.txt")','git("mv", "--", "draft.txt", "guide.txt")\n    (repo / "guide.txt").write_text("different", encoding="utf-8")\n    git("add", "--", "guide.txt")'],['git("add", "--", "guide.txt", "tutorial.txt")','git("add", "--", "tutorial.txt")']]){
    const altered=gitRenameLab.replace(from,to);
    assert.notEqual(altered,gitRenameLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:15000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: real Git rename/no-rename diff, manual move staging, same blob and two mutations');
}else console.log('SKIP: Git rename experiment requires Python and Git');

const gitIgnoreParent=win.ATLAS_DATA.lessons.find(l=>l.id==='git-ignore-attributes').body;
const gitIgnoreParentJunior=win.ATLAS_LEVELS.junior['git-ignore-attributes'].body;
const gitIgnoreParentLab=gitIgnoreParent.match(/## Мини-опыт: исключаем папку сборки, но оставляем инструкцию[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(gitIgnoreParentLab);
assert(gitIgnoreParent.includes('git-ignore-parent.svg'));
assert(gitIgnoreParentJunior.includes('git-ignore-parent.svg'));
assert(gitIgnoreParentJunior.includes(gitIgnoreParentLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0 && spawnSync('git',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('python3',['-c',gitIgnoreParentLab],{encoding:'utf8',timeout:15000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'Родитель исключён: README скрыт\nИсключено содержимое: README доступен\nВ индексе: .gitignore, artifacts/README.txt, docs/build/example.txt');
  for(const [from,to] of [['"/build/\\n/artifacts/\\n','"build/\\n/artifacts/\\n'],['"/build/\\n/artifacts/*\\n','"/build/\\n/artifacts/\\n']]){
    const altered=gitIgnoreParentLab.replace(from,to);
    assert.notEqual(altered,gitIgnoreParentLab);
    const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:15000});
    assert.equal(bad.status,1,bad.stderr);
    assert.match(bad.stderr,/AssertionError/);
  }
  console.log('PASS: real Git root-anchored ignore, parent exclusion, re-inclusion and two mutations');
}else console.log('SKIP: Git ignore parent experiment requires Python and Git');

const shellModel=win.ATLAS_DATA.lessons.find(l=>l.id==='shell-model').body;
const shellModelLab=shellModel.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(shellModelLab);
assert(shellModel.includes('shell-command-arguments.svg'));
assert(win.ATLAS_LEVELS.junior['shell-model'].body.includes('shell-command-arguments.svg'));
for(const link of ['shell-io','linux-processes']) assert(shellModel.includes('atlas:'+link));
assert(shellModel.includes('ps -p "$$" -o comm='));
if(spawnSync('bash',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('bash',['--noprofile','--norc','-c',shellModelLab],{encoding:'utf8',timeout:10000,env:{PATH:process.env.PATH,LANG:'C.UTF-8'}});
  const expected='Аргументов: 2\n<Иван Зорин>\n<>\nАргументов: 2\n<Иван>\n<Зорин>\nДо export: не видно\nПосле export: local\nРодитель: local';
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),expected);
  for(const [from,to] of [['show "$name" ""','show $name ""'],['export ATLAS_SHELL_DEMO','ATLAS_SHELL_DEMO=local']]){
    const altered=shellModelLab.replace(from,to);
    assert.notEqual(altered,shellModelLab);
    const bad=spawnSync('bash',['--noprofile','--norc','-c',altered],{encoding:'utf8',timeout:10000,env:{PATH:process.env.PATH,LANG:'C.UTF-8'}});
    assert.notEqual(bad.stdout.trim(),expected);
  }
  console.log('PASS: Bash exact argument boundaries, export isolation and two mutations');
}else console.log('SKIP: shell-model requires Bash');

const shellArraysJunior=win.ATLAS_LEVELS.junior['shell-model'].body;
const shellArraysLab=shellModel.match(/## Мини-опыт: собираем команду из отдельных карточек[\s\S]*?~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(shellArraysLab);
assert(shellArraysJunior.includes('shell-array-arguments.svg'));
assert(shellModel.includes('shell-array-arguments.svg'));
assert(shellArraysJunior.includes(shellArraysLab));
if(spawnSync('bash',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('bash',['--noprofile','--norc','-c',shellArraysLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'Аргументов: 5\n<--title>\n<Мой проект>\n<--tag>\n<>\n<*.txt>');
  for(const [from,to] of [['--tag "$tag")','--tag $tag)'],['"${cmd[@]}"','${cmd[@]}']]){
    const altered=shellArraysLab.replace(from,to);
    assert.notEqual(altered,shellArraysLab);
    const bad=spawnSync('bash',['--noprofile','--norc','-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.equal(bad.stdout.trim(),'');
  }
  console.log('PASS: Bash indexed array preserves exact arguments, empty value and two quote mutations');
}else console.log('SKIP: Bash array experiment requires Bash');

const offsetLab=pythonValues.match(/## Мини-опыт: один момент времени, разные часы[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(offsetLab);
assert(win.ATLAS_LEVELS.junior['python-values'].body.includes(offsetLab));
if(spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
 const run=spawnSync('python3',['-c',offsetLab],{encoding:'utf8',timeout:10000});
 assert.equal(run.status,0,run.stderr);
 assert.equal(run.stdout.trim(),'Без смещения: отказ\nОдин момент: 2030-02-01T18:00:00+00:00\nГраница: 3 проверки');
 for(const [from,to] of [['return value.astimezone(utc)','return value.replace(tzinfo=utc)'],['< deadline','<= deadline']]){
  const altered=offsetLab.replace(from,to);assert.notEqual(altered,offsetLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
  assert.equal(bad.status,1,bad.stderr);assert.match(bad.stderr,/AssertionError/);
 }
 console.log('PASS: Python actual datetime offsets and date rollover, missing offset, deadline boundary and two mutations');
}

const pathLab=shellModel.match(/## Мини-опыт: имя файла может содержать перевод строки[\s\S]*?~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(pathLab);
assert(win.ATLAS_LEVELS.junior['shell-model'].body.includes(pathLab));
if(spawnSync('bash',['--version'],{encoding:'utf8'}).status===0){
 const run=source=>spawnSync('bash',['--noprofile','--norc','-c',source],{encoding:'utf8',timeout:10000,env:{PATH:process.env.PATH,LANG:'C.UTF-8'}});
 const good=run(pathLab);
 assert.equal(good.status,0,good.stderr);
 assert.equal(good.stdout.trim(),'Файлов: 3\nСумма: 10\nВсе имена сохранены');
 for(const [from,to] of [['-print0 >','-print >'],['cat -- "$path"','cat -- $path']]){
  const altered=pathLab.replace(from,to);assert.notEqual(altered,pathLab);
  const bad=run(altered);
  // A deliberately split filename must fail; cat's exact nonzero exit varies by implementation.
  assert(!bad.error && bad.signal === null && Number.isInteger(bad.status) && bad.status > 0,bad.stderr);
  if(from === '-print0 >') assert.equal(bad.status,1,bad.stderr);
  else assert.match(bad.stderr,/cat:/);
  assert(!bad.stdout.includes('Все имена сохранены'));
 }
 console.log('PASS: Bash actual filenames with spaces and embedded newline, NUL records, exact arguments and two mutations');
}

const shellIO=win.ATLAS_DATA.lessons.find(l=>l.id==='shell-io').body;
const shellIOLab=shellIO.match(/~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(shellIOLab);
assert(shellIO.includes('shell-redirection-order.svg'));
assert(win.ATLAS_LEVELS.junior['shell-io'].body.includes('shell-redirection-order.svg'));
assert(shellIO.includes('atlas:shell-model'));
assert(!shellIO.includes('mkdir -p atlas-io'));
if(spawnSync('bash',['--version'],{encoding:'utf8'}).status===0){
  const run=spawnSync('bash',['--noprofile','--norc','-c',shellIOLab],{encoding:'utf8',timeout:10000,env:{PATH:process.env.PATH,LANG:'C.UTF-8'}});
  const expected='Раздельно: output / error\nВместе: output,error\nОбратный порядок: output / error\nОбычный статус: 0\nСтатус с pipefail: 7';
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),expected);
  for(const [from,to] of [['emit >"$tmp/both" 2>&1','emit 2>&1 >"$tmp/both"'],['set -o pipefail','set +o pipefail']]){
    const altered=shellIOLab.replace(from,to);
    assert.notEqual(altered,shellIOLab);
    const bad=spawnSync('bash',['--noprofile','--norc','-c',altered],{encoding:'utf8',timeout:10000,env:{PATH:process.env.PATH,LANG:'C.UTF-8'}});
    assert.notEqual(bad.stdout.trim(),expected);
  }
  console.log('PASS: Bash real redirections, pipefail statuses and two mutations in a temporary directory');
  const readExample=shellIO.match(/## Мини-опыт: читаем строки без потери данных[\s\S]*?~~~bash\n([\s\S]+?)\n~~~/)?.[1];
  assert(readExample);
  const runRead=source=>spawnSync('bash',['--noprofile','--norc','-c',source],{encoding:'utf8',timeout:10000,env:{PATH:process.env.PATH,LANG:'C.UTF-8'}});
  const readRun=runRead(readExample);
  assert.equal(readRun.status,0,readRun.stderr);
  assert.equal(readRun.stdout.trim(),'После конвейера: 0\nПосле перенаправления: 4\n<  Git  >\n<C:\\docs>\n<>\n<Python>\nСтроки: PASS');
  for(const to of ['  while read line || [ -n "$line" ]; do','  while IFS= read -r line; do']){
    const altered=readExample.replace('  while IFS= read -r line || [ -n "$line" ]; do',to);
    assert.notEqual(altered,readExample);
    const bad=runRead(altered);
    assert.equal(bad.status,1,bad.stderr);
    assert(!bad.stdout.includes('Строки: PASS'));
  }
  console.log('PASS: actual Bash stream preserves spaces, backslash, empty line, unmatched final newline; subshell state and two mutations');

  const atomicLab=shellIO.match(/## Мини-опыт: готовый отчёт не должен исчезать при ошибке[\s\S]*?~~~bash\n([\s\S]+?)\n~~~/)?.[1];
  assert(atomicLab);
  assert(win.ATLAS_LEVELS.junior['shell-io'].body.includes(atomicLab));
  const atomicRun=runRead(atomicLab);
  assert.equal(atomicRun.status,0,atomicRun.stderr);
  assert.equal(atomicRun.stdout.trim(),'Сбой: прежняя версия цела\nУспех: новая версия цела');
  for(const [from,to] of [['generate "$1" > "$pending"','generate "$1" > "$report"'],['status=$?','status=0']]){
    const altered=atomicLab.replace(from,to);assert.notEqual(altered,atomicLab);
    const bad=runRead(altered); assert.equal(bad.status,1,bad.stderr);
    assert(!bad.stdout.includes('Успех: новая версия цела'));
  }
  console.log('PASS: Bash actual temporary report, previous bytes survive failure, success replaces, two mutations');

}else console.log('SKIP: shell-io requires Bash');

const shellFunctions=win.ATLAS_DATA.lessons.find(l=>l.id==='shell-functions').body;
const shellFunctionsLab=shellFunctions.match(/~~~sh\n([\s\S]+?)\n~~~/)?.[1];
assert(shellFunctionsLab);
assert(shellFunctions.includes('shell-script-lifecycle.svg'));
assert(win.ATLAS_LEVELS.junior['shell-functions'].body.includes('shell-script-lifecycle.svg'));
for(const link of ['shell-model','shell-io']) assert(shellFunctions.includes('atlas:'+link));
assert(!shellFunctions.includes('rm -rf'));
if(spawnSync('sh',['-n'],{input:shellFunctionsLab,encoding:'utf8'}).status===0){
  const {mkdtempSync,writeFileSync,readdirSync,rmSync} = await import('node:fs');
  const {tmpdir} = await import('node:os');
  const {join} = await import('node:path');
  const directory=mkdtempSync(join(tmpdir(),'atlas-shell-functions-'));
  try{
    const fixture='имя с пробелами.txt', dash='-blue.txt', empty='empty.txt';
    for(const name of [fixture,dash]) writeFileSync(join(directory,name),'red\nblue\nred\n');
    writeFileSync(join(directory,empty),'');
    const before=readdirSync(directory).sort();
    const env={PATH:process.env.PATH,LANG:'C.UTF-8',TMPDIR:directory};
    const run=(source,args)=>spawnSync('sh',['-s','--',...args],{cwd:directory,input:source,env,encoding:'utf8',timeout:10000});
    for(const name of [fixture,dash]){
      const r=run(shellFunctionsLab,[name]);
      assert.equal(r.status,0,r.stderr);
      assert.equal(r.stdout.trim(),'1 blue\n      2 red');
      assert.equal(r.stderr,'');
    }
    const e=run(shellFunctionsLab,[empty]);
    assert.equal(e.status,0,e.stderr);assert.equal(e.stdout,'');
    for(const [args,code] of [[[],2],[[fixture,dash],2],[['missing.txt'],1],[['.'],1]]){
      const r=run(shellFunctionsLab,args);
      assert.equal(r.status,code,r.stderr);assert.equal(r.stdout,'');assert.ok(r.stderr);
    }
    const wrong=shellFunctionsLab.replace('LC_ALL=C uniq -c --','LC_ALL=C cat --');
    assert.notEqual(wrong,shellFunctionsLab);
    assert.notEqual(run(wrong,[fixture]).stdout.trim(),'1 blue\n      2 red');
    const noCleanup=shellFunctionsLab.replace('trap cleanup 0','trap : 0');
    assert.notEqual(noCleanup,shellFunctionsLab);
    assert.deepEqual(readdirSync(directory).sort(),before);
    const bad=run(noCleanup,[fixture]);
    assert.equal(bad.status,0,bad.stderr);
    assert.notDeepEqual(readdirSync(directory).sort(),before);
    for(const name of [fixture,dash]) assert.equal(readFileSync(join(directory,name),'utf8'),'red\nblue\nred\n');
  } finally {rmSync(directory,{recursive:true,force:true})}
  console.log('PASS: sh real argument, input and status contract, cleanup and two mutations in isolated fixture');
}else throw new Error('Shell scenario has invalid syntax or sh unavailable');

const shellDecisionJunior=win.ATLAS_LEVELS.junior['shell-functions'].body;
const shellDecisionLab=shellFunctions.match(/## Мини-опыт: три результата поиска в каталоге[\s\S]*?~~~bash\n([\s\S]+?)\n~~~/)?.[1];
assert(shellDecisionLab);
assert(shellDecisionJunior.includes('shell-three-statuses.svg'));
assert(shellFunctions.includes('shell-three-statuses.svg'));
assert(shellDecisionJunior.includes(shellDecisionLab));
if(spawnSync('bash',['--version'],{encoding:'utf8'}).status===0 && spawnSync('grep',['--version'],{encoding:'utf8'}).stdout?.includes('GNU grep')){
  const run=spawnSync('bash',['--noprofile','--norc','-c',shellDecisionLab],{encoding:'utf8',timeout:10000});
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),'0: Найдено\n1: Не найдено\n2: Ошибка чтения\nДиагностика: есть');
  for(const [from,to] of [['grep -F -x --','grep -F --'],["printf 'Не найдено\\n'; return 1","printf 'Не найдено\\n'; return 0"]]){
    const altered=shellDecisionLab.replace(from,to);
    assert.notEqual(altered,shellDecisionLab);
    const bad=spawnSync('bash',['--noprofile','--norc','-c',altered],{encoding:'utf8',timeout:10000});
    assert.equal(bad.status,1,bad.stderr);
    assert.equal(bad.stdout.trim(),'0: Найдено');
  }
  console.log('PASS: Bash exact grep status distinctions, missing file diagnostics and two mutations');
}else console.log('SKIP: Bash decision experiment requires GNU grep');

const zshConfig=win.ATLAS_DATA.lessons.find(l=>l.id==='zsh-config').body;
const zshConfigLab=zshConfig.match(/~~~sh\n([\s\S]+?)\n~~~/)?.[1];
assert(zshConfigLab);
assert(zshConfig.includes('zsh-startup-paths.svg'));
assert(win.ATLAS_LEVELS.junior['zsh-config'].body.includes('zsh-startup-paths.svg'));
for(const link of ['shell-model','shell-functions']) assert(zshConfig.includes('atlas:'+link));
assert.equal(spawnSync('sh',['-n'],{input:zshConfigLab,encoding:'utf8'}).status,0);
if(spawnSync('zsh',['--version'],{encoding:'utf8'}).status===0){
  const env={PATH:process.env.PATH,LANG:'C.UTF-8'};
  const run=spawnSync('sh',['-c',zshConfigLab],{encoding:'utf8',timeout:15000,env});
  const expected='Обычный: env\nИнтерактивный: env:rc\nLogin: env:profile:login\nОба режима: env:profile:rc:login\nБез пользовательских rc: base';
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),expected);
  for(const [from,to] of [['demo -il','demo -i'],['demo -f','demo']]){
    const altered=zshConfigLab.replace(from,to);assert.notEqual(altered,zshConfigLab);
    const bad=spawnSync('sh',['-c',altered],{encoding:'utf8',timeout:15000,env});
    assert.notEqual(bad.stdout.trim(),expected);
  }
  console.log('PASS: actual Zsh five startup modes with temporary HOME/ZDOTDIR and two mutations');
}else console.log('SKIP: Zsh startup exercise requires installed Zsh');

const phpStart=win.ATLAS_DATA.lessons.find(l=>l.id==='php-start').body;
const phpStartFiles=[...phpStart.matchAll(/~~~php\n([\s\S]+?)\n~~~/g)].map(match=>match[1]);
assert.equal(phpStartFiles.length,3);
assert(phpStart.includes('php-sapi-boundary.svg'));
assert(win.ATLAS_LEVELS.junior['php-start'].body.includes('php-sapi-boundary.svg'));
for(const link of ['internet-http','arch-contracts','shell-io']) assert(phpStart.includes('atlas:'+link));
assert(phpStartFiles[0].includes('function greeting(mixed $name): array'));
assert(phpStartFiles[1].includes("require __DIR__ . '/greeting.php';"));
assert(phpStartFiles[2].includes("require __DIR__ . '/greeting.php';"));
if(spawnSync('php',['-v'],{encoding:'utf8'}).status===0){
  const {mkdtempSync,writeFileSync,rmSync} = await import('node:fs');
  const {tmpdir} = await import('node:os');
  const {join} = await import('node:path');
  const directory=mkdtempSync(join(tmpdir(),'atlas-php-start-'));
  try{
    const names=['greeting.php','cli.php','index.php'];
    names.forEach((name,index)=>writeFileSync(join(directory,name),phpStartFiles[index]));
    const run=(args)=>spawnSync('php',args,{cwd:directory,encoding:'utf8',timeout:10000});
    for(const name of names){const r=run(['-l',name]);assert.equal(r.status,0,r.stderr)}
    const good=run(['cli.php','Иван Зорин']);assert.equal(good.status,0,good.stderr);assert.equal(good.stdout.trim(),'Привет, Иван Зорин');assert.equal(good.stderr,'');
    for(const args of [[],['   ']]){const r=run(['cli.php',...args]);assert.equal(r.status,2,r.stderr);assert.equal(r.stdout,'');assert.equal(r.stderr.trim(),'Укажите имя')}
    const fixture=run(['-r','require "greeting.php"; echo json_encode(greeting(["test"]));']);assert.equal(fixture.status,0,fixture.stderr);assert.deepEqual(JSON.parse(fixture.stdout),[400,'Укажите имя']);
    const web=run(['-r','$_GET=["name"=>"A & B"]; require "index.php";']);assert.equal(web.status,0,web.stderr);assert.equal(web.stdout,'<p>Привет, A &amp; B</p>');
    writeFileSync(join(directory,'greeting.php'),phpStartFiles[0].replace('trim($name) === \'\'','false'));
    const bad=run(['cli.php','   ']);assert.notEqual(bad.status,2);
  } finally {rmSync(directory,{recursive:true,force:true})}
  console.log('PASS: PHP lint, CLI contract, local PHP web adapter body and one mutation; no HTTP server');
}else console.log('SKIP: PHP executable unavailable; example structure and links validated, runtime not tested');

const phpTypes=win.ATLAS_DATA.lessons.find(l=>l.id==='php-types').body;
const phpTypesLab=phpTypes.match(/~~~php\n([\s\S]+?)\n~~~/)?.[1];
assert(phpTypesLab);
assert(phpTypes.includes('php-price-contract.svg'));
assert(win.ATLAS_LEVELS.junior['php-types'].body.includes('php-price-contract.svg'));
for(const link of ['php-start','python-values']) assert(phpTypes.includes('atlas:'+link));
assert(phpTypesLab.includes('PHP_INT_MAX - $sum'));
if(spawnSync('php',['-v'],{encoding:'utf8'}).status===0){
  const run=spawnSync('php',[],{input:phpTypesLab,encoding:'utf8',timeout:10000});
  const expected='Сумма: 370\n0, пустой список и граница: OK\nНекорректные цены: 4 отказа\nПереполнение: отказ\nКлючи, null и сравнение: OK';
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),expected);
  for(const [from,to] of [['!is_int($price) || $price < 0','$price < 0'],['$price > PHP_INT_MAX - $sum','false']]){
    const altered=phpTypesLab.replace(from,to);assert.notEqual(altered,phpTypesLab);
    const bad=spawnSync('php',[],{input:altered,encoding:'utf8',timeout:10000});
    assert.notEqual(bad.status,0,bad.stderr);
    assert.notEqual(bad.stdout.trim(),expected);
  }
  console.log('PASS: PHP integer totals, overflow, strict input values, ordered array and two mutations');
}else console.log('SKIP: PHP executable unavailable; example structure and bounds validated, runtime not tested');

const phpComposer=win.ATLAS_DATA.lessons.find(l=>l.id==='php-composer').body;
const composerJson=phpComposer.match(/~~~json\n([\s\S]+?)\n~~~/)?.[1];
const composerFiles=[...phpComposer.matchAll(/~~~php\n([\s\S]+?)\n~~~/g)].slice(0,2).map(m=>m[1]);
assert.equal(JSON.parse(composerJson).autoload['psr-4']['Atlas\\'],'src/');
assert.equal(composerFiles.length,2);
assert(phpComposer.includes('php-composer-autoload.svg'));
assert(win.ATLAS_LEVELS.junior['php-composer'].body.includes('php-composer-autoload.svg'));
if(spawnSync('php',['-v'],{encoding:'utf8'}).status===0 && spawnSync('composer',['--version'],{encoding:'utf8'}).status===0){
  const {mkdtempSync,mkdirSync,writeFileSync,rmSync} = await import('node:fs');
  const {tmpdir} = await import('node:os');
  const {join} = await import('node:path');
  const dir=mkdtempSync(join(tmpdir(),'atlas-composer-'));
  try{
    mkdirSync(join(dir,'src','School'),{recursive:true});
    writeFileSync(join(dir,'composer.json'),composerJson);
    writeFileSync(join(dir,'src','School','Greeter.php'),composerFiles[0]);
    writeFileSync(join(dir,'main.php'),composerFiles[1]);
    const env={PATH:process.env.PATH,HOME:dir,COMPOSER_HOME:join(dir,'composer-home'),COMPOSER_CACHE_DIR:join(dir,'cache'),COMPOSER_DISABLE_NETWORK:'1'};
    const run=(cmd,args)=>spawnSync(cmd,args,{cwd:dir,env,encoding:'utf8',timeout:20000});
    const generated=run('composer',['--no-plugins','--no-scripts','--no-interaction','dump-autoload']);assert.equal(generated.status,0,generated.stderr);
    const good=run('php',['main.php']);assert.equal(good.status,0,good.stderr);assert.equal(good.stdout.trim(),'Привет, Маша');
    writeFileSync(join(dir,'src','School','Greeter.php'),composerFiles[0].replace('namespace Atlas\\School;','namespace Atlas\\Library;'));
    const bad=run('php',['main.php']);assert.notEqual(bad.status,0);assert.match(bad.stderr,/Class.*not found/);
    writeFileSync(join(dir,'src','School','Greeter.php'),composerFiles[0]);
    const restored=run('php',['main.php']);assert.equal(restored.status,0,restored.stderr);assert.equal(restored.stdout,good.stdout);
  }finally{rmSync(dir,{recursive:true,force:true})}
  console.log('PASS: Composer PSR-4 local autoload, namespace mismatch and restore; no external dependencies installed');
}else console.log('SKIP: PHP or Composer executable unavailable; example structure validated, runtime not tested');

const phpOop=win.ATLAS_DATA.lessons.find(l=>l.id==='php-oop').body;
const phpOopLab=phpOop.match(/~~~php\n([\s\S]+?)\n~~~/)?.[1];
assert(phpOopLab);
assert(phpOop.includes('php-oop-composition.svg'));
assert(win.ATLAS_LEVELS.junior['php-oop'].body.includes('php-oop-composition.svg'));
for(const link of ['php-types','php-composer','arch-ddd','arch-contracts'])assert(phpOop.includes('atlas:'+link));
assert(phpOopLab.includes('private readonly DiscountPolicy $policy'));
if(spawnSync('php',['-v'],{encoding:'utf8'}).status===0){
  const run=spawnSync('php',[],{input:phpOopLab,encoding:'utf8',timeout:10000});
  const expected='Обычная цена: 3000\nШкольная цена: 2700\nГраницы заказа: OK\nНекорректная скидка: отказ';
  assert.equal(run.status,0,run.stderr);
  assert.equal(run.stdout.trim(),expected);
  for(const [from,to] of [['return intdiv($subtotal, 10);','return 0;'],['$discount < 0 || $discount > $subtotal','false'],['$pages < 1 || $pages > 500','false']]){
    const altered=phpOopLab.replace(from,to);assert.notEqual(altered,phpOopLab);
    const bad=spawnSync('php',[],{input:altered,encoding:'utf8',timeout:10000});
    assert.notEqual(bad.status,0,bad.stderr);
    assert.notEqual(bad.stdout.trim(),expected);
  }
  console.log('PASS: PHP composition, injected interfaces, order bounds, discount contract and three mutations');
}else console.log('SKIP: PHP executable unavailable; OOP example structure validated, runtime not tested');

const devopsHistory=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-history').body;
const devopsHistoryLab=devopsHistory.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(devopsHistoryLab);
assert(devopsHistory.includes('devops-value-flow.svg'));
assert(win.ATLAS_LEVELS.junior['devops-history'].body.includes('devops-value-flow.svg'));
for(const link of ['devops-slo','devops-observability','devops-cicd'])assert(devopsHistory.includes('atlas:'+link));
const devopsHistoryRun=spawnSync('python3',['-c',devopsHistoryLab],{encoding:'utf8',timeout:10000});
const devopsHistoryExpected='Выпусков: 4\nМедиана доставки: 40 мин\nНеудачных: 1/4\nИсправляющих: 1/4\nВосстановление после выпуска: 13 мин';
assert.equal(devopsHistoryRun.status,0,devopsHistoryRun.stderr);
assert.equal(devopsHistoryRun.stdout.trim(),devopsHistoryExpected);
for(const [from,to] of [['len(rows), median(lead), len(failed)','len(rows), median(lead), 0'],['median(recovery) if recovery else None','external_outage[1]-external_outage[0]']]){
  const altered=devopsHistoryLab.replace(from,to);assert.notEqual(altered,devopsHistoryLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
  assert.notEqual(bad.status,0,bad.stderr);assert.notEqual(bad.stdout.trim(),devopsHistoryExpected);
}
console.log('PASS: DORA synthetic release journal, distinct recovery, two mutations; no real team metrics');

const k8sLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-k8s').body;
const k8sLab=k8sLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(k8sLab);
assert(k8sLesson.includes('devops-k8s-reconcile.svg'));
for(const link of ['docker-volumes','docker-health','devops-slo'])assert(k8sLesson.includes('atlas:'+link));
const k8sRun=spawnSync('python3',['-c',k8sLab],{encoding:'utf8',timeout:10000});
const k8sExpected='После замены: 3 создано; 2 готово\nПосле readiness: 3 готово\nМасштабирование: 5 создано; 3 готово';
assert.equal(k8sRun.status,0,k8sRun.stderr);
assert.equal(k8sRun.stdout.trim(),k8sExpected);
for(const [from,to] of [['pods[next_id] = False','pods[next_id] = True'],['max(0, desired - len(pods))','desired']]){
  const altered=k8sLab.replace(from,to);assert.notEqual(altered,k8sLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
  assert.notEqual(bad.status,0,bad.stderr);
  assert.notEqual(bad.stdout.trim(),k8sExpected);
}
console.log('PASS: Kubernetes educational replica/readiness model and two mutations; no real cluster');

const iacLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-iac').body;
const iacLab=iacLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(iacLab);
assert(iacLesson.includes('devops-iac-state.svg'));
const iacRun=spawnSync('python3',['-c',iacLab],{encoding:'utf8',timeout:10000});
const iacExpected='web: изменение — проверить\ndb: без изменений\nqueue: новый ресурс\nold: удаление — согласовать отдельно\nПовтор: без изменений; посторонний объект сохранён';
assert.equal(iacRun.status,0,iacRun.stderr);
assert.equal(iacRun.stdout.trim(),iacExpected);
for(const [from,to] of [['actual[identity] != memory','False'],['identity not in actual','False'],['state.keys() - desired.keys()','actual.keys() - desired.keys()']]){
  const altered=iacLab.replace(from,to);assert.notEqual(altered,iacLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
  assert.notEqual(bad.status,0,bad.stderr);
  assert.notEqual(bad.stdout.trim(),iacExpected);
}
console.log('PASS: IaC educational plan, drift, missing identity, unrelated object and three mutations; no real infrastructure');

const pickaxeLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='git-history-reading').body;
const pickaxeLab=pickaxeLesson.match(/## Мини-опыт: меняем строку, не меняя число вхождений[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(pickaxeLab);
assert(win.ATLAS_LEVELS.junior['git-history-reading'].body.includes(pickaxeLab));
if(spawnSync('git',['--version'],{encoding:'utf8'}).status===0 && spawnSync('python3',['--version'],{encoding:'utf8'}).status===0){
 const run=spawnSync('python3',['-c',pickaxeLab],{encoding:'utf8',timeout:15000});
 assert.equal(run.status,0,run.stderr);
 assert.equal(run.stdout.trim(),'-S: Introduce mode\n-G: Change mode, Introduce mode\nТри снимка: проверены');
 for(const [from,to] of [['"-S", "mode="','"-G", "mode="'],['"^mode="','"^label="']]){
  const altered=pickaxeLab.replace(from,to);assert.notEqual(altered,pickaxeLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:15000});
  assert.equal(bad.status,1,bad.stderr);assert.match(bad.stderr,/AssertionError/);
 }
 console.log('PASS: actual Git pickaxe count vs matching changed lines, three snapshots, two mutations');
}
const reconcileLab=iacLesson.match(/## Мини-опыт: повторная настройка не должна менять исправный файл[\s\S]*?~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(reconcileLab);
assert(iacLesson.includes('devops-idempotent-config.svg'));
const reconcileRun=spawnSync('python3',['-c',reconcileLab],{encoding:'utf8',timeout:10000});
assert.equal(reconcileRun.status,0,reconcileRun.stderr);
assert.equal(reconcileRun.stdout.trim(),'План: создать, записи нет\nПрименили: 1 запись; повтор: 0 записей\nДрейф найден и исправлен; чужой файл сохранён');
for(const to of ['if apply:','if changed:']){
 const altered=reconcileLab.replace('if apply and changed:',to);assert.notEqual(altered,reconcileLab);
 const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
 assert.equal(bad.status,1,bad.stderr);assert.match(bad.stderr,/AssertionError/);
}
console.log('PASS: actual temporary configuration file, no-write plan, idempotent application, drift, two mutations');

const backupLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-backups').body;
const backupLab=backupLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(backupLab);
assert(backupLesson.includes('devops-backup-timeline.svg'));
const backupRun=spawnSync('python3',['-c',backupLab],{encoding:'utf8',timeout:10000});
const backupExpected='В оригинале: 3 записи\nВосстановлено: 2 записи\nОдна запись появилась после копирования\nЦелостность и содержание: OK';
assert.equal(backupRun.status,0,backupRun.stderr);
assert.equal(backupRun.stdout.trim(),backupExpected);
for(const [from,to] of [['copy.backup(restored)','source.backup(restored)'],['(2, 4)])','(2, 3)])']]){
  const altered=backupLab.replace(from,to);assert.notEqual(altered,backupLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
  assert.notEqual(bad.status,0,bad.stderr);assert.notEqual(bad.stdout.trim(),backupExpected);
}
console.log('PASS: SQLite real backup, isolated restore, late data and two mutations; no service or production data');

const proxyLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-proxy').body;
const proxyLab=proxyLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(proxyLab);
assert(proxyLesson.includes('devops-proxy-path.svg'));
const proxyRun=spawnSync('python3',['-c',proxyLab],{encoding:'utf8',timeout:10000});
const proxyExpected='ok 1/3: 200\ninvalid 1/3: 502\nmaintenance 0/3: 503\nok 4/3: 504\nok 3/3: 200\nmissing 1/3: 404';
assert.equal(proxyRun.status,0,proxyRun.stderr);
assert.equal(proxyRun.stdout.trim(),proxyExpected);
for(const [from,to] of [['elapsed > deadline','elapsed >= deadline'],['return 502','return 504']]){
  const altered=proxyLab.replace(from,to);assert.notEqual(altered,proxyLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
  assert.notEqual(bad.status,0,bad.stderr);assert.notEqual(bad.stdout.trim(),proxyExpected);
}
console.log('PASS: reverse proxy response model and two mutations; no real server or network');

const secretsLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-secrets').body;
const secretsLab=secretsLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(secretsLab);
assert(secretsLesson.includes('devops-secret-lifecycle.svg'));
const secretsRun=spawnSync('python3',['-c',secretsLab],{encoding:'utf8',timeout:10000});
const secretsExpected='Разрешённые поля: service, result\nСлужебное значение исключено\nРезультат отказа сохраняется';
assert.equal(secretsRun.status,0,secretsRun.stderr);
assert.equal(secretsRun.stdout.trim(),secretsExpected);
for(const [from,to] of [['("service", "result")','("service", "result", "token")'],['("service", "result")','("service",)']]){
  const altered=secretsLab.replace(from,to);assert.notEqual(altered,secretsLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
  assert.notEqual(bad.status,0,bad.stderr);assert.notEqual(bad.stdout.trim(),secretsExpected);
}
console.log('PASS: synthetic public event allowlist and two mutations; no real secret read');

const sshLesson=win.ATLAS_DATA.lessons.find(l=>l.id==='devops-ssh').body;
const sshLab=sshLesson.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(sshLab); assert(sshLesson.includes('devops-ssh-trust.svg'));
const sshRun=spawnSync('python3',['-c',sshLab],{encoding:'utf8',timeout:10000});
assert.equal(sshRun.status,0,sshRun.stderr);
assert.equal(sshRun.stdout.trim(),'Хост, пользователь и полномочия проверяются отдельно');
for(const [from,to] of [['if not host_verified:', 'if False:'],['if not allowed:', 'if False:']]){
 const altered=sshLab.replace(from,to);assert.notEqual(altered,sshLab);
 const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
 assert.notEqual(bad.status,0,bad.stderr);
}
console.log('PASS: educational SSH trust model and two mutations; no real SSH/network');

const juniorTransaction=win.ATLAS_LEVELS.junior['arch-transactions'].body;
const juniorTransactionLab=juniorTransaction.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorTransactionLab);
assert(juniorTransaction.includes('arch-junior-transaction.svg'));
const juniorTransactionRun=spawnSync('python3',['-c',juniorTransactionLab],{encoding:'utf8',timeout:10000});
assert.equal(juniorTransactionRun.status,0,juniorTransactionRun.stderr);
assert.equal(juniorTransactionRun.stdout.trim(),'После отката: пусто\nПосле подтверждения: Книга выдана');
for(const [from,to] of [['db.rollback()', 'db.commit()'],['db.commit()\nassert titles() == ["Книга выдана"]','db.rollback()\nassert titles() == ["Книга выдана"]']]){
 const altered=juniorTransactionLab.replace(from,to);assert.notEqual(altered,juniorTransactionLab);
 const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});assert.notEqual(bad.status,0,bad.stderr);
}
console.log('PASS: Junior SQLite commit/rollback and two mutations; in-memory database only');

const juniorTesting=win.ATLAS_LEVELS.junior['arch-testing'].body;
const juniorTestingLab=juniorTesting.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorTestingLab);
assert(juniorTesting.includes('arch-junior-test.svg'));
const juniorTestingRun=spawnSync('python3',['-c',juniorTestingLab],{encoding:'utf8',timeout:10000});
assert.equal(juniorTestingRun.status,0,juniorTestingRun.stderr);
assert.equal(juniorTestingRun.stdout.trim(),'Отрицательное количество отклонено\nВсе четыре проверки пройдены');
for(const [from,to] of [['count * 80','count * 90'],['count < 0','count < -1']]){
 const altered=juniorTestingLab.replace(from,to);assert.notEqual(altered,juniorTestingLab);
 const res=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});
 assert.equal(res.status,1,res.stderr);assert(res.stderr.includes('AssertionError'));
}
console.log('PASS: Junior testing, four cases and two mutations');

const juniorMonolith=win.ATLAS_LEVELS.junior['arch-monolith'].body;
const juniorModuleFiles=[...juniorMonolith.matchAll(/~~~python\n([\s\S]+?)\n~~~/g)].slice(0,3).map(m=>m[1]);
assert.equal(juniorModuleFiles.length,3);
assert(juniorMonolith.includes('arch-junior-monolith.svg'));
const moduleDir=mkdtempSync(join(tmpdir(),'atlas-monolith-junior-'));
try {
 for(const [i,name] of ['catalog.py','checkout.py','main.py'].entries()) writeFileSync(join(moduleDir,name),juniorModuleFiles[i]);
 const runJuniorModules=()=>spawnSync('python3',['-B','main.py'],{cwd:moduleDir,encoding:'utf8',timeout:10000});
 const first=runJuniorModules();assert.equal(first.status,0,first.stderr);
 assert.equal(first.stdout.trim(),'Три книги: 240\nДве ручки: 40');
 const updated=juniorModuleFiles[0].replace('20','25');assert.notEqual(updated,juniorModuleFiles[0]);writeFileSync(join(moduleDir,'catalog.py'),updated);
 const failed=runJuniorModules();assert.equal(failed.status,1,failed.stderr);assert(failed.stderr.includes('AssertionError'));
 const newExpectation=juniorModuleFiles[2].replace('== 40','== 50');assert.notEqual(newExpectation,juniorModuleFiles[2]);writeFileSync(join(moduleDir,'main.py'),newExpectation);
 const accepted=runJuniorModules();assert.equal(accepted.status,0,accepted.stderr);assert.equal(accepted.stdout.trim(),'Три книги: 240\nДве ручки: 50');
 const broken=juniorModuleFiles[1].replace('price(item) * count','price(item) + count');assert.notEqual(broken,juniorModuleFiles[1]);writeFileSync(join(moduleDir,'checkout.py'),broken);
 const rejected=runJuniorModules();assert.equal(rejected.status,1,rejected.stderr);assert(rejected.stderr.includes('AssertionError'));
} finally { rmSync(moduleDir,{recursive:true,force:true}); }
console.log('PASS: Junior three-module Python application, changed catalogue price and two detected mutations');

const juniorIndexes=win.ATLAS_LEVELS.junior['arch-indexes'].body;
const juniorIndexesLab=juniorIndexes.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorIndexesLab); assert(juniorIndexes.includes('arch-junior-index.svg'));
const indexRun=spawnSync('python3',['-c',juniorIndexesLab],{encoding:'utf8',timeout:10000});
assert.equal(indexRun.status,0,indexRun.stderr);
assert.match(indexRun.stdout,/Найдено книг: 10/); assert.match(indexRun.stdout,/До индекса: SCAN/); assert.match(indexRun.stdout,/После индекса: SEARCH.*author_idx/);
for(const [from,to] of [['args = ("Автор 7",)','args = ("Автор 8",)'],['range(1000)','range(999 - 100)']]){
  const altered=juniorIndexesLab.replace(from,to);assert.notEqual(altered,juniorIndexesLab);
  const bad=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});assert.equal(bad.status,1,bad.stderr);assert.match(bad.stderr,/AssertionError/);
}
console.log('PASS: Junior SQLite indexed lookup, same result and two mutations; no timing claim');

const juniorTcp=win.ATLAS_LEVELS.junior['internet-tcp'].body;
const juniorTcpLab=juniorTcp.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorTcpLab); assert(juniorTcp.includes('internet-junior-stream.svg'));
const tcpJuniorRun=spawnSync('python3',['-c',juniorTcpLab],{encoding:'utf8',timeout:10000});
assert.equal(tcpJuniorRun.status,0,tcpJuniorRun.stderr);
assert.equal(tcpJuniorRun.stdout.trim(),'Получено: кот, пёс\nПолучено: кот, пёс\nПолучено: кот, пёс\nНезавершённое сообщение остаётся в буфере');
for(const [from,to] of [['pending += chunk','pending = chunk'],['messages.append(line.decode("utf-8"))','messages.append("другое")']]){
 const altered=juniorTcpLab.replace(from,to);assert.notEqual(altered,juniorTcpLab);
 const failed=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});assert.equal(failed.status,1,failed.stderr);
}
console.log('PASS: Junior byte-stream model, UTF-8 boundaries and two mutations; no network');

const juniorDns=win.ATLAS_LEVELS.junior['internet-dns'].body;
const juniorDnsLab=juniorDns.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorDnsLab); assert(juniorDns.includes('internet-junior-dns.svg'));
const dnsJuniorRun=spawnSync('python3',['-c',juniorDnsLab],{encoding:'utf8',timeout:10000});
assert.equal(dnsJuniorRun.status,0,dnsJuniorRun.stderr);
assert.equal(dnsJuniorRun.stdout.trim(),'10 192.0.2.10\n29 192.0.2.10\n30 192.0.2.20');
for(const [from,to] of [['now < until','now <= until'],['now + ttl','now + 0']]){
 const altered=juniorDnsLab.replace(from,to);assert.notEqual(altered,juniorDnsLab);
 const failed=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});assert.equal(failed.status,1,failed.stderr);assert.match(failed.stderr,/AssertionError/);
}
console.log('PASS: Junior DNS TTL boundary and two known mutations; offline model only');

const juniorHttp=win.ATLAS_LEVELS.junior['internet-http'].body;
const juniorHttpLab=juniorHttp.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorHttpLab); assert(juniorHttp.includes('internet-junior-http.svg'));
const httpJuniorRun=spawnSync('python3',['-c',juniorHttpLab],{encoding:'utf8',timeout:10000});
assert.equal(httpJuniorRun.status,0,httpJuniorRun.stderr);
assert.equal(httpJuniorRun.stdout.trim(),'GET: 200, есть тело\nHEAD: 200, тела нет\nОтсутствующая страница: 404\nНеподдерживаемый метод: 405');
for(const [from,to] of [['body if method == "GET" else b""','body'],['str(len(body))','str(len(pages[path]))']]){
 const altered=juniorHttpLab.replace(from,to);assert.notEqual(altered,juniorHttpLab);
 const failed=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});assert.equal(failed.status,1,failed.stderr);assert.match(failed.stderr,/AssertionError/);
}
console.log('PASS: Junior HTTP methods, UTF-8 byte count and two mutations; offline model only');

const juniorNetwork=win.ATLAS_LEVELS.junior['internet-network'].body;
const juniorNetworkLab=juniorNetwork.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorNetworkLab); assert(juniorNetwork.includes('internet-junior-next-hop.svg'));
const networkJuniorRun=spawnSync('python3',['-c',juniorNetworkLab],{encoding:'utf8',timeout:10000});
assert.equal(networkJuniorRun.status,0,networkJuniorRun.stderr);
assert.equal(networkJuniorRun.stdout.trim(),'Принтер: 192.0.2.50\nСервер через: 192.0.2.1\nКонечный сервер: 198.51.100.40');
for(const [from,to] of [['192.0.2.10/24','192.0.2.10/28'],['return gateway','return target']]){
 const altered=juniorNetworkLab.replace(from,to);assert.notEqual(altered,juniorNetworkLab);
 const failed=spawnSync('python3',['-c',altered],{encoding:'utf8',timeout:10000});assert.equal(failed.status,1,failed.stderr);assert.match(failed.stderr,/AssertionError/);
}
console.log('PASS: Junior local vs remote next hop and two mutations; no network');

const juniorMemory=win.ATLAS_LEVELS.junior['linux-memory'].body;
assert(juniorMemory.includes('linux-junior-memory-pages.svg'));
assert(juniorMemory.includes('собственное **виртуальное адресное пространство**'));
assert(juniorMemory.includes('VmSize') && juniorMemory.includes('VmRSS'));
assert(juniorMemory.includes(':::learn linux-mem-map') && juniorMemory.includes(':::learn linux-mem-resident') && juniorMemory.includes(':::learn linux-mem-check'));
assert(juniorMemory.includes('mmap.mmap(-1,4*1024*1024)') && juniorMemory.includes('assert area[0]==65'));
console.log('PASS: Junior memory explanation, illustration and preserved guided mmap experiment');

const juniorTimers=win.ATLAS_LEVELS.junior['linux-timers'].body;
assert(juniorTimers.includes('linux-junior-timer-flow.svg'));
assert(juniorTimers.includes('Календарное расписание') && juniorTimers.includes('Интервальное расписание'));
assert(juniorTimers.includes(':::learn linux-timer-flow') && juniorTimers.includes(':::learn linux-timer-missed') && juniorTimers.includes(':::learn linux-timer-check'));
assert(juniorTimers.includes('OnCalendar=*-*-* 09:00:00 UTC') && juniorTimers.includes('Persistent=true'));
assert(juniorTimers.includes('Ничего не устанавливайте'));
console.log('PASS: Junior timer explanation, diagram and preserved no-install lab');

const juniorSearch=win.ATLAS_LEVELS.junior['linux-search-text'].body;
assert(juniorSearch.includes('linux-junior-text-flow.svg'));
assert(juniorSearch.includes(':::learn linux-text-search') && juniorSearch.includes(':::learn linux-text-fields') && juniorSearch.includes(':::learn linux-text-check'));
assert(juniorSearch.includes('reports/errors.txt') && juniorSearch.includes('reports/preview.log'));
const juniorSearchLab=juniorSearch.match(/~~~sh\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorSearchLab);
const searchJuniorRun=spawnSync('sh',['-c',juniorSearchLab],{encoding:'utf8',timeout:10000});
assert.equal(searchJuniorRun.status,0,searchJuniorRun.stderr);
assert.equal(searchJuniorRun.stdout.trim(),'2');
const broadSearch=spawnSync('sh',['-c',juniorSearchLab.replace("'^ERROR '","'ERROR'")],{encoding:'utf8',timeout:10000});
assert.equal(broadSearch.status,0,broadSearch.stderr);
assert.equal(broadSearch.stdout.trim(),'3');
console.log('PASS: Junior text search, exact anchored count, broad-match counterexample and preserved guided exercise');

const juniorProcesses=win.ATLAS_LEVELS.junior['linux-processes'].body;
assert(juniorProcesses.includes('linux-junior-process-flow.svg'));
assert(juniorProcesses.includes(':::learn linux-proc-life') && juniorProcesses.includes(':::learn linux-proc-wait') && juniorProcesses.includes(':::learn linux-proc-check'));
assert(juniorProcesses.includes('wait "$report_pid"') && juniorProcesses.includes('reports/background.txt'));
const juniorProcessesLab=juniorProcesses.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorProcessesLab);
const processesJuniorRun=spawnSync('python3',['-c',juniorProcessesLab],{encoding:'utf8',timeout:15000});
assert.equal(processesJuniorRun.status,0,processesJuniorRun.stderr);
assert.equal(processesJuniorRun.stdout.trim(),'ожидали 0, получили 0\nожидали 7, получили 7');
const wrongProcessStatus=spawnSync('python3',['-c',juniorProcessesLab.replace('raise SystemExit({code})','raise SystemExit(0)')],{encoding:'utf8',timeout:15000});
assert.equal(wrongProcessStatus.status,1,wrongProcessStatus.stderr);
assert.match(wrongProcessStatus.stderr,/AssertionError/);
console.log('PASS: Junior processes, own child exits and wrong-status mutation; preserved guided lab');

const juniorSignals=win.ATLAS_LEVELS.junior['linux-signals'].body;
assert(juniorSignals.includes('linux-junior-signal-flow.svg'));
assert(juniorSignals.includes(':::learn linux-signal-flow') && juniorSignals.includes('wait "$atlas_pid"'));
const juniorSignalsLab=juniorSignals.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorSignalsLab);
const signalsJuniorRun=spawnSync('python3',['-c',juniorSignalsLab],{encoding:'utf8',timeout:10000});
assert.equal(signalsJuniorRun.status,0,signalsJuniorRun.stderr);
assert.equal(signalsJuniorRun.stdout.trim(),'Завершение подтверждено');
const resourcesStillOpen=spawnSync('python3',['-c',juniorSignalsLab.replace('resources_closed = True','resources_closed = False')],{encoding:'utf8',timeout:10000});
assert.equal(resourcesStillOpen.status,1,resourcesStillOpen.stderr);
assert.match(resourcesStillOpen.stderr,/AssertionError/);
console.log('PASS: Junior signal lifecycle model and mutation; preserved own-process lab');

const juniorJournal=win.ATLAS_LEVELS.junior['linux-journal'].body;
assert(juniorJournal.includes('linux-junior-journal-flow.svg'));
assert(juniorJournal.includes(':::learn linux-log-chain') && juniorJournal.includes('logs/incident.log'));
const juniorJournalLab=juniorJournal.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorJournalLab);
const journalJuniorRun=spawnSync('python3',['-c',juniorJournalLab],{encoding:'utf8',timeout:10000});
assert.equal(journalJuniorRun.status,0,journalJuniorRun.stderr);
assert.equal(journalJuniorRun.stdout.trim(),'PASS: три независимых наблюдения');
const wrongJournalStatus=spawnSync('python3',['-c',juniorJournalLab.replace('sys.exit(2)','sys.exit(0)')],{encoding:'utf8',timeout:10000});
assert.equal(wrongJournalStatus.status,1,wrongJournalStatus.stderr);
assert.match(wrongJournalStatus.stderr,/AssertionError/);
console.log('PASS: Junior journal, independent streams and exit status; preserved guided lab');

const juniorVfs=win.ATLAS_LEVELS.junior['linux-vfs'].body;
assert(juniorVfs.includes('linux-junior-vfs-links.svg'));
assert(juniorVfs.includes(':::learn linux-vfs-links') && juniorVfs.includes('logs/service.log links/hard.log'));
const juniorVfsLab=juniorVfs.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorVfsLab);
const vfsJuniorRun=spawnSync('python3',['-c',juniorVfsLab],{encoding:'utf8',timeout:10000});
assert.equal(vfsJuniorRun.status,0,vfsJuniorRun.stderr);
assert.equal(vfsJuniorRun.stdout.trim(),'PASS: три вида связей');
const copyInsteadOfHard=spawnSync('python3',['-c',juniorVfsLab.replace('os.link(original, hard)','shutil.copyfile(original, hard)')],{encoding:'utf8',timeout:10000});
assert.equal(copyInsteadOfHard.status,1,copyInsteadOfHard.stderr);
assert.match(copyInsteadOfHard.stderr,/AssertionError/);
console.log('PASS: Junior VFS own temporary files, link/copy mutation and preserved guided lab');

const juniorPackages=win.ATLAS_LEVELS.junior['linux-packages'].body;
assert(juniorPackages.includes('linux-junior-package-plan.svg'));
assert(juniorPackages.includes(':::learn linux-pkg-graph') && juniorPackages.includes('dpkg-deb --build') && juniorPackages.includes(':::learn linux-pkg-check'));
const juniorPackageLab=juniorPackages.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorPackageLab);
const packageJuniorRun=spawnSync('python3',['-c',juniorPackageLab],{encoding:'utf8',timeout:10000});
assert.equal(packageJuniorRun.status,0,packageJuniorRun.stderr);
assert.equal(packageJuniorRun.stdout.trim(),'PASS: план и отсутствующая зависимость');
const wrongPackageOrder=spawnSync('python3',['-c',juniorPackageLab.replace('for dependency in catalog[package]:\n            visit(dependency)\n        ordered.append(package)','ordered.append(package)\n        for dependency in catalog[package]:\n            visit(dependency)')],{encoding:'utf8',timeout:10000});
assert.equal(wrongPackageOrder.status,1,wrongPackageOrder.stderr);
assert.match(wrongPackageOrder.stderr,/AssertionError/);
console.log('PASS: Junior package dependency graph, missing dependency and wrong-order mutation; guided lab preserved');

const juniorMonitoring=win.ATLAS_LEVELS.junior['linux-monitoring'].body;
assert(juniorMonitoring.includes('linux-junior-monitoring.svg'));
assert(juniorMonitoring.includes(':::learn linux-monitor-symptom') && juniorMonitoring.includes('reports/http-timing.txt') && juniorMonitoring.includes(':::learn linux-monitor-check'));
const juniorMonitoringLab=juniorMonitoring.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorMonitoringLab);
const monitoringJuniorRun=spawnSync('python3',['-c',juniorMonitoringLab],{encoding:'utf8',timeout:10000});
assert.equal(monitoringJuniorRun.status,0,monitoringJuniorRun.stderr);
assert.equal(monitoringJuniorRun.stdout.trim(),'PASS: доля занятости за интервал');
for (const mutation of [
  juniorMonitoringLab.replace('busy / (busy + idle)','after[0] / (after[0] + after[1])'),
  juniorMonitoringLab.replace('busy < 0 or idle < 0 or busy + idle <= 0','False'),
]) {
  const bad=spawnSync('python3',['-c',mutation],{encoding:'utf8',timeout:10000});
  assert.equal(bad.status,1,bad.stderr);
  assert.match(bad.stderr,/AssertionError|ZeroDivisionError/);
}
console.log('PASS: Junior monitoring counter deltas and invalid intervals; guided lab preserved');

const juniorDisks=win.ATLAS_LEVELS.junior['linux-disks'].body;
assert(juniorDisks.includes('linux-junior-disk-stack.svg'));
assert(juniorDisks.includes(':::learn linux-disk-stack') && juniorDisks.includes('truncate -s 8M storage-lab/sparse.bin') && juniorDisks.includes(':::learn linux-disk-check'));
const juniorDisksLab=juniorDisks.match(/~~~python\n([\s\S]+?)\n~~~/)?.[1];
assert(juniorDisksLab);
const disksJuniorRun=spawnSync('python3',['-c',juniorDisksLab],{encoding:'utf8',timeout:10000});
assert.equal(disksJuniorRun.status,0,disksJuniorRun.stderr);
assert.equal(disksJuniorRun.stdout.trim(),'PASS: блоки и метаданные ограничивают независимо');
for (const mutation of [
  juniorDisksLab.replace('if free_cards < 1:', 'if False:'),
  juniorDisksLab.replace('if free_blocks < blocks:', 'if free_blocks <= blocks:'),
]) {
  const bad=spawnSync('python3',['-c',mutation],{encoding:'utf8',timeout:10000});
  assert.equal(bad.status,1,bad.stderr);
  assert.match(bad.stderr,/AssertionError/);
}
console.log('PASS: Junior disk capacity model, two independent resource bounds, guided lab preserved');
