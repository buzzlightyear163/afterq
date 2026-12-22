import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        pg = await b.new_page(viewport={'width':1440,'height':900}, device_scale_factor=2)
        await pg.goto('http://127.0.0.1:4173/app/trade'); await pg.wait_for_timeout(1200)
        await pg.evaluate("document.querySelectorAll('.datanote').forEach(e=>e.remove()); document.querySelectorAll('.netpill').forEach(e=>e.style.visibility='hidden')")
        await pg.wait_for_timeout(3000)
        await pg.screenshot(path='/home/claude/gfx/app-trade.png')
        await b.close()
asyncio.run(main())
