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
            await page.click('#bStart'); await page.wait_for_timeout(2500)
            await page.click('#sheet button:has-text("Set sail")'); await page.wait_for_timeout(1500)
            r = await page.evaluate('''() => { const G = window.__brinebound, w = G.world, P = G.player;
              const sx = Math.floor(w.spawn.x) + 6, sz = Math.floor(w.spawn.z) + 6;
              const gy = Math.ceil(w.groundUnder(sx + 2, 60, sz + 2)) + 0;
              for (const mat of [0, 1]) {
                const ox = sx + mat * 7;
                for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) {
                  const west = x === 0 ? (z === 2 ? 3 : 1) : 0, north = z === 0 ? (x === 1 ? 2 : 1) : 0;
                  w.set(ox + x, gy, sz + z, 128 + mat * 32 + 16 + west * 4 + north);
                }
                for (let k = 0; k < 4; k++) { w.set(ox + k, gy, sz + 4, 128 + mat * 32 + 1); w.set(ox + 4, gy, sz + k, 128 + mat * 32 + 4); }
                for (let x = 0; x < 4; x++) w.set(ox + x, gy + 1, sz + 1, 200 + mat * 4 + 0);
                w.set(ox + 5, gy, sz + 1, 192 + mat * 4 + 0); w.set(ox + 5, gy + 1, sz + 0, 192 + mat * 4 + 0);
                w.set(ox + 5, gy, sz + 3, 208 + mat);
              }
              P.mode = 'foot'; P.pos.set(sx + 6, gy + 1, sz + 12); P.vel.set(0, 0, 0); P.yaw = 0; P.pitch = -0.1;
              return { gy, sx, sz }; }''')
            print(r)
            await page.wait_for_timeout(2500)
            await shot(page, 'house')
            errs = [l for l in logs if 'error' in l.lower()]
            print(errs[-5:] or 'no errors')
            await b.close()
    finally:
        srv.terminate()
asyncio.run(main())
