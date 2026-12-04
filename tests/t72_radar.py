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
            r = await page.evaluate('''() => { const G = window.__brinebound; G.royale.setActive(true); G.radar.update(1);
              const cv = document.getElementById('radar'), d = cv.getContext('2d').getImageData(0, 0, 180, 180).data;
              let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++;
              return { shown: cv.style.display !== 'none', px: n }; }''')
            print(r)
            assert r['shown'] and r['px'] > 1000
            await shot(page, 'radar')
            errs = [l for l in logs if 'error' in l.lower()]
            print(errs[-5:] or 'no errors')
            await b.close()
    finally:
        srv.terminate()
asyncio.run(main())
