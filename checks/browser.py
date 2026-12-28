"""Real Chromium inputs. No direct game state changes."""
import sys,json,datetime,platform,subprocess,contextlib,time,importlib.metadata
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[2])
out.mkdir(parents=True,exist_ok=False)
def log(*args):
    line=' '.join(map(str,args))
    print(line,flush=True)
    with (out/'run.txt').open('a',encoding='utf8') as f:f.write(line+'\n')
def save(label,obj):
    with (out/(label+'.json')).open('x',encoding='utf8') as f:json.dump(obj,f,indent=2,ensure_ascii=False)
def now():return datetime.datetime.now().astimezone().isoformat()
@contextlib.contextmanager
def serve(folder):
    proc=subprocess.Popen(['node','serve.mjs','0'],cwd=root/folder,stdout=subprocess.PIPE,text=True)
    try:
        url=proc.stdout.readline().strip()
        assert url.startswith('http://127.0.0.1:')
        log(now(),folder,'node serve.mjs 0','port',url.split(':')[-1].rstrip('/'))
        yield url
    finally:
        proc.terminate();proc.wait(timeout=10)
errors=[]
def page(browser,url):
    p=browser.new_page(viewport={'width':1230,'height':860})
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    p.on('requestfailed',lambda r:errors.append(r.url))
    p.on('response',lambda r:errors.append(r.url) if r.status!=200 else None)
    p.goto(url,timeout=20000)
    p.set_default_timeout(12000)
    return p
def shot(name):p.screenshot(path=str(out/(name+'.png')))
def observe():return json.loads(p.evaluate('JSON.stringify(voyage())'))
def check(name):
    a=observe()
    log(name,*[str(k)+'='+str(a[k]) for k in ['status','t','hp','ammo','kills','mode','waiting','open']],a['boat'])
    save(name,a);shot(name)
    return a
def aim(x,y):
    b=p.locator('canvas').bounding_box()
    p.mouse.click(b['x']+b['width']*x/1100,b['y']+b['height']*y/560)
def to(t):
    k=p.keyboard
    n=t-observe()['t']
    assert n>=0
    for _ in range(n//10):k.press('Shift+Period')
    for _ in range(n%10):k.press('Period')
    assert observe()['t']==t
def fire():
    b=observe()['shells'][0];aim(b['x'],b['y'])
def restart(label):
    p.keyboard.press('r')
    a=check(label)
    assert a['status']=='ready' and a['ammo']==9 and a['hp']==2 and a['t']==a['kills']==0
    assert not any(a[k] for k in ('events','inputs','shells','shots','held','paused','open','waiting','cool'))
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=sys.argv[1],headless=True,args=['--renderer-process-limit=2'])
    log(now(),platform.platform(),platform.python_version(),'playwright',importlib.metadata.version('playwright'),'Chromium',browser.version,'Node',subprocess.check_output(['node','-v'],text=True).strip())
    with serve('starter') as url:
        p=page(browser,url)
        p.wait_for_function("document.querySelector('#clock').textContent.includes('164 / 354')")
        p.keyboard.down('ArrowUp')
        p.wait_for_function("!document.querySelector('#clock').textContent.includes('354')")
        p.keyboard.up('ArrowUp');aim(490,245)
        assert '490' in p.inner_text('#notice')
        log('starter',p.inner_text('#clock'),p.inner_text('#notice'))
        shot('starter');p.close()
    with serve('reference') as url:
        p=page(browser,url)
        p.wait_for_function('typeof voyage === "function"')
        check('ready')
        k=p.keyboard
        k.press('Enter')
        p.wait_for_function("voyage().status==='sunk'",timeout=45000)
        assert check('idle')['t']==383
        restart('restart')
        # Freeze only the browser clock during precise key sequences. Period uses the visible game stepper.
        p.clock.install(time=datetime.datetime(2026,1,1,tzinfo=datetime.timezone.utc))
        p.clock.pause_at(datetime.datetime(2026,1,1,0,0,1,tzinfo=datetime.timezone.utc))
        k.press('Enter');k.press('Space')
        assert observe()['paused'] and observe()['t']==0
        k.press('e');k.down('ArrowRight')
        to(92);aim(302,152)
        to(100);check('salvo')
        to(360);k.up('ArrowRight')
        to(500);a=check('hold')
        assert (a['hp'],a['ammo'],a['waiting'],a['kills'],a['boat']['x'])==(1,8,True,1,880)
        assert [(e['type'],e['id']) for e in a['events'] if e['type'] in ('hit','damage')]==[('hit',60),('damage',240)]
        for n in (550,655,742,810):to(n);fire()
        to(839);assert check('closed')['waiting']
        to(840);assert check('open')['open']
        to(902);a=check('win')
        assert (a['hp'],a['ammo'],a['status'],a['kills'])==(1,4,'docked',5)
        with p.expect_download() as dl:p.locator('#save').click(force=True)
        dl.value.save_as(out/'export.json')
        assert json.loads((out/'export.json').read_text(encoding='utf8'))==a
        restart('resetWin')
        p.set_viewport_size({'width':760,'height':650})
        k.press('Enter');k.press('Space');k.press('e');k.down('ArrowRight')
        to(92);aim(40,400);aim(302,152)
        to(329);a=check('miss')
        assert a['status']=='sunk' and a['kills']==0 and a['ammo']==8
        assert a['inputs'][-1]['result']=='cooldown'
        restart('resetMiss')
        p.close()
        p=page(browser,url);p.wait_for_function('typeof voyage === "function"')
        k=p.keyboard;k.press('Enter');k.press('e');k.down('ArrowRight')
        for t in [92,270,360,540,652,742,810]:
            p.wait_for_function('n=>voyage().t>=n||voyage().status!=="sailing"',arg=t,timeout=30000)
            if t==360:k.up('ArrowRight')
            elif observe()['shells']:fire()
        p.wait_for_function("voyage().status!=='sailing'",timeout=30000)
        a=check('realtime')
        assert a['status']=='docked'
        p.close()
    browser.close()
log(now(),'browser errors',errors)
assert not errors
log('PASS')
