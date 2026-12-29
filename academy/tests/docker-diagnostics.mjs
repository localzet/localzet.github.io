import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,chmodSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

// Verify the actual rendered shell example with a fake Docker CLI, not an Engine.
export function verifyDockerDiagnostics(body) {
  const block = body.match(/~~~bash\n(\(\nset -eu[\s\S]*?)\n~~~/)?.[1];
  assert(block, 'Missing diagnostics shell practice');
  const syntax = spawnSync('bash',['-n'],{input:block,encoding:'utf8'});
  assert.equal(syntax.status,0,syntax.stderr);
  const dir=mkdtempSync(join(tmpdir(),'atlas-diag-'));
  const sock=join(dir,'docker.sock'), log=join(dir,'calls');
  const id='a'.repeat(64);
  try {
    writeFileSync(sock,'not a socket');
    const fake=join(dir,'docker');
    writeFileSync(fake,`#!/usr/bin/env bash
printf '%s\\n' "$*" >> "$ATLAS_LOG"
if [[ "$1 $2" == 'context show' ]]; then echo default; exit; fi
if [[ "$1 $2" == 'context inspect' ]]; then echo "$ATLAS_ENDPOINT"; exit; fi
[[ "$1" == '--host' && "$2" == "$ATLAS_ENDPOINT" ]] || exit 90
shift 2
case "$1" in
 image) exit 0 ;;
 create) [[ "$ATLAS_FAIL" != create ]] || exit 1; echo ${id} ;;
 start) [[ "$3" == ${id} ]] || exit 91; echo starting; echo error >&2; exit 7 ;;
 logs) [[ "$3" == ${id} ]] || exit 92; echo starting; echo error ;;
 inspect) [[ "$4" == ${id} ]] || exit 93
   case "$3" in
     *ExitCode*OOMKilled*) echo 'exited 7 false' ;;
     *ExitCode*) echo 7 ;;
     *OOMKilled*) echo false ;;
     *) exit 94 ;;
   esac ;;
 rm) [[ "$3" == ${id} && "$ATLAS_FAIL" != cleanup ]] || exit 95 ;;
 *) exit 96 ;;
esac
`);
    chmodSync(fake,0o700);
    const env={...process.env,PATH:dir+':'+process.env.PATH,ATLAS_LOG:log,ATLAS_ENDPOINT:'unix://'+sock,ATLAS_FAIL:''};
    delete env.DOCKER_HOST; delete env.DOCKER_CONTEXT;
    const run=(extra,script=block)=>{
      writeFileSync(log,'');
      const p=spawnSync('bash',['--noprofile','--norc','-c',script],{env:{...env,...extra},encoding:'utf8',timeout:5000});
      assert(!p.error,p.error?.message);
      return {p,calls:readFileSync(log,'utf8')};
    };
    let r=run({DOCKER_HOST:'tcp://example.invalid:2376'});
    assert.equal(r.p.status,2);assert.equal(r.calls,'');
    r=run({ATLAS_ENDPOINT:'tcp://127.0.0.1:2376'});
    assert.equal(r.p.status,2);assert.doesNotMatch(r.calls,/--host/);
    r=run({});
    assert.equal(r.p.status,2);assert.doesNotMatch(r.calls,/--host/);
    // Test only the post-preflight fragment with a synthetic endpoint.
    // The full unmodified script above must reject a regular file.
    const actionBlock='(\nset -eu\nendpoint="$ATLAS_ENDPOINT"\n'+block.slice(block.indexOf('d() {'));
    r=run({ATLAS_FAIL:'create'},actionBlock);
    assert.notEqual(r.p.status,0);assert.doesNotMatch(r.calls,/rm -f/);
    r=run({},actionBlock);
    assert.equal(r.p.status,0,r.p.stdout+r.p.stderr);assert.match(r.p.stdout,/exited 7 false/);
    assert.equal(r.calls.split('rm -f '+id).length-1,1);
    r=run({ATLAS_FAIL:'cleanup'},actionBlock);
    assert.notEqual(r.p.status,0);assert.match(r.p.stderr,/Проверьте учебный ID/);
    console.log('PASS: diagnostics example syntax and 6 guard/isolated action checks (no Docker Engine)');
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
}
