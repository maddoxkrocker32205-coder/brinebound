import asyncio, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from harness import *
async def main():
    srv = serve(); await asyncio.sleep(0.8)
    try:
        async with async_playwright() as p:
            b, page, logs = await setup(p, mobile=False, w=1280, h=720)
            await page.add_init_script("localStorage.clear()")
            await load(page)
            await page.click('#bStart')
            await page.wait_for_timeout(2500)
            await page.click('#sheet button:has-text("Set sail")')
            await page.wait_for_timeout(1500)
            r = await page.evaluate('''() => { const G = window.__brinebound, c = G.camera.position;
              G.dmgNums.spawn(c.x, c.y, c.z - 10, 30, 'ship'); G.dmgNums.spawn(c.x, c.y, c.z - 10, 0.1);
              G.dmgNums.update(0.1);
              const vis = [...document.querySelectorAll('#dmgnums .dn')].filter((e) => e.style.display !== 'none');
              return { n: vis.length, txt: vis.map((e) => e.textContent), cls: vis.map((e) => e.className) }; }''')
            print(r)
            await shot(page, 'dmgnums')
            assert r['n'] == 1 and r['txt'] == ['30'] and 'ship' in r['cls'][0]
            errs = [l for l in logs if 'error' in l.lower()]
            print(errs[-5:] or 'no errors')
            await b.close()
    finally:
        srv.terminate()
asyncio.run(main())
