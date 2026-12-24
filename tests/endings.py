"""한국어와 영어로 결말 18개를 모두 플레이하고, 영어 화면에 한글이 남는지 확인한다.

    pip install playwright && playwright install chromium
    python3 tests/endings.py
"""
import functools, http.server, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

DOCS = Path(__file__).resolve().parent.parent / 'docs'


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(DOCS)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{server.server_port}/'

# 게임 시계를 빨리 돌린다
FAST = "(()=>{let v=0;const o=requestAnimationFrame.bind(window);performance.now=()=>v;window.requestAnimationFrame=f=>o(()=>{v+=90;f(v)})})()"
# 할 일을 순서대로 누른다. ~N은 N번째 답장, @초는 그 시각까지 기다림. 고양이가 오면 쓰다듬는다
BOT = r"""(plan)=>new Promise(res=>{const el=i=>document.getElementById(i),q=[...plan],sec=()=>{const f=x=>x.split(':').reduce((a,b)=>a*60+ +b,0);return f(el('clk').textContent)-c0};let c0=0;c0=sec();const left=new Set();let z=0;
const h=setInterval(()=>{const over=!el('end').hidden;if(z++%25==0||over)(document.body.innerText.replace('한국어','').match(/.*[가-힣ㄱ-ㅎ].*/g)||[]).forEach(x=>left.add(x));
 if(over){clearInterval(h);return res([el('et').textContent,[...left]])}
 if(!el('kit').hidden)return el('petn').click();if(!q.length)return;const a=q[0];
 if(a[0]=='@'){if(sec()>=+a.slice(1))q.shift();return}
 if(a[0]=='~'){const b=document.querySelectorAll('.rp button')[a[1]-1];if(b){b.click();q.shift()}return}
 if(document.querySelector('#act i'))return;const s=`#act [data-i=${a}]`,b=document.querySelector(s);if(!b||b.disabled)return;b.click();const c=document.querySelector(s);if(c&&c.classList.contains('arm'))c.click();q.shift()},8)})"""
PLANS = [
    (0, 'server net'), (0, 'read shard server ~2 @23 ~2 @36 log net'), (0, '@34 server net'), (0, '@23 ~1 @45 server net'), (0, '@34 empty'), (0, ''),
    (1, 'write alloc idx flow dev @20 del'), (1, 'flow dev @16 rep'), (1, 'del @26 flow dev @42 del'), (1, 'aud'), (1, 'rm'), (1, 'wm'), (1, ''),
    (2, 'task who cancel ask'), (2, 'err heap task who @31 cancel ask'), (2, '@12 ~1 @40 task who cancel ask'), (2, 'lim'), (2, ''),
]
with sync_playwright() as p:
    browser = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
    for lang in ('ko', 'en'):
        errors, titles = [], set()
        page = browser.new_page(viewport={'width': 1280, 'height': 800})
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script(FAST)
        page.goto(f'{URL}?lang={lang}&case=2', wait_until='domcontentloaded')
        page.wait_for_selector('#cases .sel')
        for case, plan in PLANS:
            page.click(f'#cases [data-i="{case}"]')
            title, korean = page.evaluate(f'({BOT})({plan.split()})')
            titles.add((case, title))
            assert lang == 'ko' or not korean, korean
            page.click('#menu')
        assert not errors, errors
        assert len(titles) == 18, (len(titles), sorted(titles))
        print(lang, len(titles), 'endings')
