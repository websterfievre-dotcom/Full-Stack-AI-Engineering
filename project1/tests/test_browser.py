"""Run: py -m pip install playwright; py -m playwright install chromium; py tests/test_browser.py"""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
import os
import re
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
SCREENSHOTS = ROOT / "Documentación/capturas/revision"
SCREENSHOTS.mkdir(parents=True, exist_ok=True)
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=ROOT))
Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as p:
        launch = {"args": ["--no-sandbox"]}
        if os.getenv("CHROMIUM_PATH"):
            launch["executable_path"] = os.environ["CHROMIUM_PATH"]
        browser = p.chromium.launch(**launch)
        context = browser.new_context(viewport={"width": 1280, "height": 900}, permissions=["clipboard-read", "clipboard-write"], reduced_motion="reduce")
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(URL)
        cards = page.locator(".swatch")
        codes = page.locator(".swatch__codigo")
        expect(cards).to_have_count(6)
        assert all(re.fullmatch(r"#[0-9a-f]{6}", c) for c in codes.all_text_contents())
        for size in (8, 9, 6):
            page.select_option("#cantidad", str(size))
            expect(cards).to_have_count(size)
        page.select_option("#cantidad", "9")
        original = codes.all_text_contents()
        page.click("#generar")
        assert original != codes.all_text_contents()
        expect(page.locator("#toast")).to_have_text("Nueva paleta generada")
        print("PASS: 6/8/9 colors, generation and toast")
        page.select_option("#formato", "hsl")
        assert all(re.fullmatch(r"hsl\(\d+, \d+%, \d+%\)", c) for c in codes.all_text_contents())
        page.locator("#toast").wait_for()
        page.screenshot(path=SCREENSHOTS / "01-formato-hsl.png", full_page=True)
        page.select_option("#formato", "hex")
        locked_hex = codes.first.inner_text()
        cards.first.locator(".swatch__color").dblclick()
        expect(cards.first).to_have_class("swatch swatch--locked")
        page.click("#generar")
        expect(codes.first).to_have_text(locked_hex)
        cards.first.locator(".swatch__color").focus()
        page.keyboard.press("Shift+Enter")
        expect(cards.first).to_have_class("swatch")
        assert page.evaluate("document.activeElement.dataset.control") == "copiar"
        cards.first.locator(".swatch__bloqueo").click()
        expect(cards.first.locator(".swatch__bloqueo")).to_have_attribute("aria-pressed", "true")
        cards.first.locator(".swatch__color").click()
        expect(page.locator("#toast")).to_have_text(f"Copiado {locked_hex}")
        assert page.evaluate("navigator.clipboard.readText()") == locked_hex
        page.screenshot(path=SCREENSHOTS / "02-bloqueo-copia.png", full_page=True)
        print("PASS: HSL selector, lock, keyboard focus, copy")
        saved = codes.all_text_contents()
        page.click("#guardar")
        expect(page.locator(".paleta-guardada")).to_have_count(1)
        page.reload()
        expect(page.locator(".paleta-guardada")).to_have_count(1)
        page.get_by_role("button", name="Usar", exact=True).click()
        expect(cards).to_have_count(9)
        assert codes.all_text_contents() == saved
        page.select_option("#formato", "hsl")
        assert all(c.startswith("hsl(") for c in codes.all_text_contents())
        page.screenshot(path=SCREENSHOTS / "03-paleta-guardada.png", full_page=True)
        page.get_by_role("button", name="Eliminar", exact=True).click()
        expect(page.locator(".paleta-guardada")).to_have_count(0)
        page.evaluate("localStorage.setItem('colorfly:paletas', '{}')")
        page.reload()
        expect(cards).to_have_count(6)
        assert not errors, errors
        print("PASS: save, reload, restore HSL, delete, malformed storage")
        page.set_viewport_size({"width": 375, "height": 812})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=SCREENSHOTS / "04-mobile.png", full_page=True)
        print("PASS: mobile no horizontal overflow; no JS errors")
        browser.close()
finally:
    server.shutdown()
