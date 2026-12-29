import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,rmSync,chmodSync,mkdirSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

// The real socket check is tested with rejected inputs; command paths are unit-tested separately.
export function verifyDockerVolumes(body) {
  const block=body.match(/~~~bash\n(\(\nset -eu[\s\S]*?)\n~~~/)?.[1];
  assert(block,'Missing volume practice');
  const syntax=spawnSync('bash',['-n'],{input:block,encoding:'utf8'});
  assert.equal(syntax.status,0,syntax.stderr);
  assert(!body.includes('docker volume create atlas-data'));
  assert(!body.includes('mkdir -p atlas-bind'));
  const dir=mkdtempSync(join(tmpdir(),'atlas-vol-'));
  const fake=join(dir,'docker'),log=join(dir,'calls'),sock=join(dir,'docker.sock');
  writeFileSync(sock,'not a socket');
  writeFileSync(fake,`#!/usr/bin/env bash
set -eu
printf '%s\\n' "$*" >> "$ATLAS_LOG"
if [[ "$1 $2" == 'context show' ]]; then echo default; exit; fi
if [[ "$1 $2" == 'context inspect' ]]; then echo "$ATLAS_ENDPOINT"; exit; fi
[[ "$1" == '--host' && "$2" == "$ATLAS_ENDPOINT" ]] || exit 90
shift 2
if [[ "$1 $2" == 'image inspect' ]]; then exit; fi
if [[ "$1 $2" == 'volume create' ]]; then
  v=source
  if [[ -d "$ATLAS_STATE/source" ]]; then v=restore; fi
  if [[ "$v" == restore && "$ATLAS_FAIL" == create ]]; then exit 1; fi
  mkdir "$ATLAS_STATE/$v"
  printf '%s' "${'$'}{4#com.localzet.atlas.lab=}" > "$ATLAS_STATE/$v/label"
  echo "$v"; exit
fi
if [[ "$1 $2" == 'volume inspect' ]]; then
  if [[ "$ATLAS_FAIL" == foreign && "$5" == restore ]]; then echo foreign; exit; fi
  cat "$ATLAS_STATE/$5/label"; exit
fi
if [[ "$1 $2" == 'volume rm' ]]; then
  rm -r -- "$ATLAS_STATE/$3"; exit
fi
[[ "$1" == run ]] || exit 91
if [[ "$ATLAS_FAIL" == restore && " $* " == *' -xf - '* ]]; then exit 1; fi
case " $* " in
  *'source=source,target=/data '* ) echo 'Alice: 5' > "$ATLAS_STATE/source/journal.txt" ;;
  *'source=source,target=/data,readonly '* )
    if [[ " $* " == *' -cf - '* ]]; then tar -C "$ATLAS_STATE/source" -cf - journal.txt; else cat "$ATLAS_STATE/source/journal.txt"; fi ;;
  *'source=restore,target=/data '* ) tar -C "$ATLAS_STATE/restore" -xf - ;;
  *'source=restore,target=/data,readonly '* ) cat "$ATLAS_STATE/restore/journal.txt" ;;
  *) exit 92 ;;
esac
`);
  chmodSync(fake,0o700);
  try {
    const env={...process.env,PATH:dir+':'+process.env.PATH,ATLAS_LOG:log,ATLAS_ENDPOINT:'unix://'+sock,ATLAS_FAIL:''};
    delete env.DOCKER_HOST;delete env.DOCKER_CONTEXT;
    let count=0;
    const run=(extra,script=block)=>{
      const state=join(dir,'state-'+(++count));mkdirSync(state);
      writeFileSync(log,'');
      const p=spawnSync('bash',['--noprofile','--norc','-c',script],{
        env:{...env,ATLAS_STATE:state,TMPDIR:state,...extra},encoding:'utf8',timeout:5000
      });
      assert(!p.error,p.error?.message);
      return {p,calls:readFileSync(log,'utf8'),remaining:readdirSync(state)};
    };
    let r=run({DOCKER_CONTEXT:'remote'});
    assert.equal(r.p.status,2);assert.equal(r.calls,'');
    r=run({ATLAS_ENDPOINT:'tcp://127.0.0.1:2376'});
    assert.equal(r.p.status,2);assert.doesNotMatch(r.calls,/--host/);
    r=run({});
    assert.equal(r.p.status,2);assert.doesNotMatch(r.calls,/--host/);
    const action='(\nset -eu\nendpoint="$ATLAS_ENDPOINT"\n'+block.slice(block.indexOf('d() {'));
    r=run({},action);
    assert.equal(r.p.status,0,r.p.stdout+r.p.stderr);assert.match(r.p.stdout,/До: Alice: 5\nПосле: Alice: 5/);
    assert.deepEqual(r.remaining,[]);
    r=run({ATLAS_FAIL:'create'},action);
    assert.notEqual(r.p.status,0);assert.deepEqual(r.remaining,[]);
    r=run({ATLAS_FAIL:'restore'},action);
    assert.notEqual(r.p.status,0);assert.deepEqual(r.remaining,[]);
    r=run({ATLAS_FAIL:'foreign'},action);
    assert.notEqual(r.p.status,0);assert.deepEqual(r.remaining,['restore']);assert.doesNotMatch(r.calls,/volume rm restore/);
    console.log('PASS: volume practice syntax and 7 guard/action checks (mock CLI, actual local tar)');
  } finally {rmSync(dir,{recursive:true,force:true});}
}
