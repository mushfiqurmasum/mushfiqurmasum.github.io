#!/usr/bin/env python3
"""Renders scripts/og-image.html to public/og-image.png (1200×630)."""
import asyncio, os
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={'width': 1200, 'height': 630}, device_scale_factor=1)
        await page.goto('file://' + os.path.join(ROOT, 'scripts', 'og-image.html'))
        await page.evaluate('document.fonts.ready')
        await page.wait_for_timeout(400)
        await page.screenshot(path=os.path.join(ROOT, 'public', 'og-image.jpg'), type='jpeg', quality=88)
        await browser.close()

asyncio.run(main())
