"""Verificación móvil de doce páginas sintéticas. Todas las imágenes se interceptan."""
import json
import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

db = urlparse(os.environ["DATABASE_URL"])
assert (db.hostname,db.port,db.path) == ("127.0.0.1",49389,"/lvr_qa")
assert os.environ["LVR_MYSQL_QA"]=="isolated"
folder=Path("docs/refactor/evidence/high-final/editorial-close")
folder.mkdir(parents=True,exist_ok=True)
port=49396
with socket.socket() as s:
    s.bind(("127.0.0.1",port))
origin=f"http://127.0.0.1:{port}"
env=dict(os.environ,EDITORIAL_BLOCKS_ENABLED="true",WA_ALERT_CHANNEL="",FEED_BASE_URL="http://127.0.0.1:49391/fixture")
server=subprocess.Popen(["node","node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",str(port)],
    env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
rows=[]
try:
    for _ in range(100):
        with socket.socket() as s:
            if not s.connect_ex(("127.0.0.1",port)):
                break
        time.sleep(0.1)
    assert server.poll() is None
    pairs=json.loads(subprocess.check_output(["node","tests/editorial-close.mjs",sys.argv[2]]).splitlines()[-1])
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=sys.argv[1],headless=True)
        ctx=browser.new_context(viewport={"width":360,"height":850},java_script_enabled=False)
        ctx.route("**/*",lambda route: route.continue_() if route.request.url.startswith(origin+"/")
                  and route.request.resource_type in ("document","stylesheet","font") else route.abort())
        page=ctx.new_page()
        for i,pair in enumerate(pairs,1):
            for mode,slug in zip(["control","candidate"],pair):
                response=page.goto(origin+"/noticias/"+slug,timeout=60000)
                assert response.ok,(response.status,slug)
                raw=response.text()
                assert not any(k in raw for k in ("editorial_card","sourceRevision","factRefs","feed:","context_verified"))
                main=page.locator(".article-main")
                body=main.inner_text()
                assert main.locator("h1").count()==1 and main.locator("time").count()
                assert main.locator(".article-byline-author").inner_text().strip()
                assert page.locator('link[rel="canonical"]').first.get_attribute('href').endswith('/noticias/'+slug)
                assert page.locator('script[type="application/ld+json"]').count()
                empty=main.locator("h2,p,li").evaluate_all("els=>els.filter(e=>!e.textContent.trim()&&!e.children.length).length")
                width=page.evaluate("document.documentElement.scrollWidth")
                assert width<=360 and empty==0,(slug,width,empty)
                if mode=="candidate":
                    assert "Qué se sabe" not in body
                    assert main.locator(".lr-article p").count()>=1
                    expected=["préstamo","sin imputación","documento","2024","suspendió","Total analizado"][i-1]
                    assert expected.lower() in body.lower(),(slug,body[:450])
                    assert main.locator(".local-evidence").count()==int(i in (3,6))
                rows.append(dict(case=i,variant=mode,width=width,empty=empty,h1=main.locator("h1").inner_text(),
                                 lead=main.locator(".article-lead").inner_text(),blocks=main.locator(".local-evidence").count()))
                print(i,mode,width,empty,flush=True)
        browser.close()
    (folder/"ssr.json").write_text(json.dumps(rows,indent=2,ensure_ascii=False)+"\n",encoding="utf8")
finally:
    if server.poll() is None:
        server.terminate()
        server.wait(15)
