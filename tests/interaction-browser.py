"""Ejecutar con el build local, tests/pages-qa.mjs y un banner de prueba."""
import os
import subprocess
import sys
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

db = urlparse(os.environ["DATABASE_URL"])
assert (db.hostname, db.port, db.path) == ("127.0.0.1", 49389, "/lvr_qa")
assert os.environ["LVR_MYSQL_QA"] == "isolated"
origin = "http://127.0.0.1:49395"
env = dict(os.environ, EDITORIAL_BLOCKS_ENABLED="true", INTERACTION_COUNTS="true",
           WA_ALERT_CHANNEL="https://whatsapp.com/channel/qa", NEXT_PUBLIC_SITE_URL=origin,
           FEED_BASE_URL="http://127.0.0.1:49391")
server = subprocess.Popen(["node", "node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1",
                           "-p", "49395"], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=sys.argv[1], headless=True)
        for consent in (False, True):
            events = []
            ctx = browser.new_context(viewport={"width": 1024, "height": 900})
            def local(route):
                url = route.request.url
                if url == origin + "/api/interaction":
                    events.append(route.request.headers["x-lvr-event"])
                    return route.fulfill(status=204)
                if url.startswith(origin + "/"):
                    return route.continue_()
                route.abort()
            ctx.route("**/*", local)
            ctx.add_init_script("""localStorage.setItem('lvr_cookie_consent_v1',JSON.stringify({
              analytics:VALUE,ads:VALUE,decidedAt:Date.now()}))""".replace("VALUE", str(consent).lower()))
            page = ctx.new_page()
            assert server.poll() is None
            assert page.goto(origin + "/noticias/ejemplo-agenda", timeout=60000).ok
            page.wait_for_timeout(900)
            ad = page.locator('[data-slot="ARTICLE_AFTER_CONTENT"] img').first
            ad.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})")
            page.wait_for_function("()=>document.querySelector('[data-slot=ARTICLE_AFTER_CONTENT] img').naturalWidth>0")
            page.wait_for_timeout(1600)
            cta = page.locator('.local-evidence a[href^="https://whatsapp.com/"]')
            cta.evaluate("e=>{e.addEventListener('click',ev=>ev.preventDefault()); e.click()}")
            page.wait_for_timeout(400)
            print(consent, events, flush=True)
            assert events == (["visible", "wa_service"] if consent else [])
            ctx.close()
        browser.close()
finally:
    if server.poll() is None:
        server.terminate()
        server.wait(15)
