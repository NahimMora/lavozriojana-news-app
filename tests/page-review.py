"""Solo QA sin tráfico externo. Ejecutar en el clon aislado con base de fixtures."""
from pathlib import Path
import os
import json
import subprocess
import sys
import time
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

db=urlparse(os.environ["DATABASE_URL"])
assert (db.hostname,db.port,db.path)==("127.0.0.1",49389,"/lvr_qa")
assert os.environ["LVR_MYSQL_QA"]=="isolated"
out=Path("docs/refactor/evidence/high-final")
data=[]
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=sys.argv[1],headless=True)
    for enabled,port in [(False,49392),(True,49393)]:
        origin=f"http://127.0.0.1:{port}"
        env=dict(os.environ,EDITORIAL_BLOCKS_ENABLED=str(enabled).lower(),FEED_BASE_URL="http://127.0.0.1:49391")
        server=subprocess.Popen(["node","node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p",str(port)],
            env=env,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,creationflags=getattr(subprocess,"CREATE_NO_WINDOW",0))
        try:
            time.sleep(3)
            assert server.poll() is None
            ctx=browser.new_context()
            ctx.route("**/*",lambda route:route.continue_() if route.request.url.startswith(origin+"/") else route.abort())
            ctx.add_init_script("""localStorage.setItem('lvr_cookie_consent_v1',JSON.stringify({analytics:false,ads:false,decidedAt:Date.now()}));
              window.qaShift=0;window.qaPaint=null;
              new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.qaShift+=e.value})).observe({type:'layout-shift',buffered:true});
              new PerformanceObserver(l=>l.getEntries().forEach(e=>{window.qaPaint=e.startTime})).observe({type:'largest-contentful-paint',buffered:true});""")
            page=ctx.new_page()
            for endpoint in ["/sitemap-index.xml","/mapas/0.xml","/sitemap-news.xml","/api/public/posts/ejemplo-datos"]:
                check=page.request.get(origin+endpoint,max_redirects=0)
                print(endpoint,check.status,flush=True)
                assert check.ok and "QA_PRIVATE_SENTINEL" not in check.text()
            for slug in ["datos","agenda","senda"]:
                for width in [320,360,768,1280]:
                    page.set_viewport_size({"width":width,"height":850})
                    res=page.goto(origin+"/noticias/ejemplo-"+slug,wait_until="load")
                    assert res.ok and "QA_PRIVATE_SENTINEL" not in res.text()
                    page.wait_for_timeout(400)
                    assert page.locator("h1").count()==1
                    assert page.locator(".local-evidence").count()==int(enabled)
                    name=("after" if enabled else "before")+"-"+slug+"-"+str(width)
                    page.screenshot(path=str(out/(name+".jpg")),quality=70,full_page=True)
                    metrics=page.evaluate("""()=>{let nav=performance.getEntriesByType('navigation')[0];return {
                      ttfb:Math.round(nav.responseStart-nav.requestStart),lcp:window.qaPaint,cls:window.qaShift,
                      width:document.documentElement.scrollWidth, js:performance.getEntriesByType('resource').filter(r=>r.initiatorType==='script').reduce((n,r)=>n+r.transferSize,0)}}""")
                    if enabled:
                        anchor=page.locator(".local-evidence a").first
                        anchor.focus()
                        assert anchor.evaluate("e=>e===document.activeElement")
                        page.evaluate("document.documentElement.style.fontSize='200%'")
                        metrics["zoomWidth"]=page.evaluate("document.documentElement.scrollWidth")
                        if metrics["zoomWidth"]>width:
                            print(page.evaluate("""()=>Array.from(document.querySelectorAll('body *')).filter(x=>x.getBoundingClientRect().right>innerWidth+1 && getComputedStyle(x).position!=='fixed').map(x=>[x.tagName,x.className.toString(),Math.round(x.getBoundingClientRect().right)]).slice(0,15)"""),flush=True)
                    data.append(dict(test=name,**metrics))
                    print(name,metrics["width"],flush=True)
                    (out/"pages.json").write_text(json.dumps(data,indent=2)+"\n")
            ctx.close()
        finally:
            if server.poll() is None:
                server.terminate()
                server.wait(15)
    browser.close()
