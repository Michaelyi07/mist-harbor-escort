"""Optional packaging checks. Gameplay and its tests require only Node and Chromium."""
from pathlib import Path
import subprocess, json, contextlib, urllib.request, urllib.error
ROOT=Path(__file__).resolve().parents[1]
def test_levels_and_asset_isolation():
    dirs=[ROOT/'starter',ROOT/'reference']
    assert (dirs[0]/'level.json').read_bytes()==(dirs[1]/'level.json').read_bytes()
    assert (dirs[0]/'chart.mjs').read_bytes()==(dirs[1]/'chart.mjs').read_bytes()
    assert 'TODO' in (dirs[0]/'engine.mjs').read_text(encoding='utf8')
    for d in dirs:
        for f in d.iterdir():
            if f.suffix in ('.html','.mjs','.css'):
                text=f.read_text(encoding='utf8')
                assert '../' not in text and 'https://' not in text
def test_local_servers():
    for name in ('starter','reference'):
        d=ROOT/name
        p=subprocess.Popen(['node','serve.mjs','0'],cwd=d,stdout=subprocess.PIPE,text=True)
        try:
            url=p.stdout.readline().strip()
            for file in ['index.html','app.mjs','chart.mjs','level.json','engine.mjs','style.css']:
                with urllib.request.urlopen(url+file,timeout=5) as r:
                    assert r.status==200 and r.read()==(d/file).read_bytes()
            for path in ('../reference/engine.mjs','mission.test.mjs','%2e%2e/README.md'):
                try:urllib.request.urlopen(url+path,timeout=5)
                except urllib.error.HTTPError as ex:assert ex.code==404
                else:raise AssertionError(path)
        finally:p.terminate();p.wait(timeout=10)
def test_rules():
    subprocess.run(['node','--test'],cwd=ROOT,check=True,timeout=30)
def test_wrong_expectation():
    r=subprocess.run(['node','checks/wrong.mjs'],cwd=ROOT,capture_output=True,timeout=10)
    assert r.returncode==1 and b'actual hull 1' in r.stdout and b'1 !== 2' in r.stderr
def test_replay():
    subprocess.run(['node','checks/replay.mjs',*[f'proof/{k}.json' for k in ('idle','hold','closed','open','win','miss','realtime','export','resetWin')]],cwd=ROOT,check=True,timeout=20)
