"""Render an HTML page in headless Chrome and save a PNG.
usage: python3 shoot.py <url> <out.png> <width> <height> [scale]
"""
import sys, asyncio
from playwright.async_api import async_playwright

async def main(url, out, w, h, scale=1.0):
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=[
            '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=scale)
        pg.on('console', lambda m: print('console:', m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: print('pageerror:', e))
        await pg.goto(url)
        await pg.wait_for_function('window.done === true', timeout=240000)
        await pg.wait_for_timeout(150)
        await pg.screenshot(path=out, clip={'x': 0, 'y': 0, 'width': w, 'height': h})
        await b.close()

a = sys.argv
asyncio.run(main(a[1], a[2], int(a[3]), int(a[4]), float(a[5]) if len(a) > 5 else 1.0))
