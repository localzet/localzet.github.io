import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,chmodSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

export function verifyDockerCompose(body) {
  const block=body.match(/~~~bash\n(\(\nset -eu[\s\S]*?)\n~~~/)?.[1];
  assert(block,'Missing Compose practice');
  const syntax=spawnSync('bash',['-n'],{input:block,encoding:'utf8'});
  assert.equal(syntax.status,0,syntax.stderr);
  const yaml=block.match(/<<'YAML'\n([\s\S]+?)\nYAML/)?.[1];
  assert(yaml);
  assert.equal((yaml.match(/image: busybox:1\.36/g)||[]).length,2);
  assert.equal((yaml.match(/pull_policy: never/g)||[]).length,2);
  assert.match(yaml,/condition: service_healthy/);
  assert.match(yaml,/internal: true/);
  assert.doesNotMatch(yaml,/^\s*(ports|volumes|build):/m);
  assert.match(block,/--pull never --no-build --abort-on-container-exit --exit-code-from client/);
  assert.match(block,/container ls -aq --filter "label=com.docker.compose.project=\$project"/);
  assert.doesNotMatch(block,/down -v|--remove-orphans/);
  const dir=mkdtempSync(join(tmpdir(),'atlas-compose-guard-'));
  const log=join(dir,'calls'),fake=join(dir,'docker'),sock=join(dir,'docker.sock');
  try {
    writeFileSync(sock,'regular file');
    writeFileSync(fake,`#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$ATLAS_LOG"
case "$1 $2" in
  'context show') echo default ;;
  'context inspect') echo "$ATLAS_ENDPOINT" ;;
  *) exit 99 ;;
esac
`);
    chmodSync(fake,0o700);
    const env={...process.env,PATH:dir+':'+process.env.PATH,ATLAS_LOG:log,ATLAS_ENDPOINT:'unix://'+sock};
    delete env.DOCKER_HOST;delete env.DOCKER_CONTEXT;
    for(const extra of [{DOCKER_HOST:'tcp://example.invalid:2376'},{ATLAS_ENDPOINT:'tcp://127.0.0.1:2376'},{}]){
      writeFileSync(log,'');
      const p=spawnSync('bash',['--noprofile','--norc','-c',block],{env:{...env,...extra},encoding:'utf8',timeout:5000});
      assert.equal(p.status,2,p.stderr);
      assert.doesNotMatch(readFileSync(log,'utf8'),/--host/);
    }
    console.log('PASS: Compose lab syntax, static configuration constraints, 3 preflight refusals (no Engine)');
  } finally {rmSync(dir,{recursive:true,force:true});}
}
