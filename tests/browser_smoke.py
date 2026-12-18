"""Optional end-to-end browser smoke test; requires playwright and Chromium."""
import os
import pathlib
import tempfile
import threading
from http.server import ThreadingHTTPServer
from playwright.sync_api import sync_playwright
import sys
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]))
import server

def main():
    os.environ.pop("OPENAI_API_KEY",None)
    httpd=ThreadingHTTPServer(("127.0.0.1",0),server.Handler)
    thread=threading.Thread(target=httpd.serve_forever,daemon=True);thread.start()
    url=f"http://127.0.0.1:{httpd.server_port}"
    screenshot_dir=pathlib.Path("artifacts");screenshot_dir.mkdir(exist_ok=True)
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
            page=browser.new_page(viewport={"width":1440,"height":1000},accept_downloads=True)
            errors=[]
            page.on("pageerror",lambda error:errors.append(str(error)))
            page.on("dialog",lambda dialog:dialog.accept())
            page.goto(url)
            page.get_by_role("button",name="Try a sample").click()
            page.get_by_role("button",name="Start coaching").click()
            page.get_by_text("YOUR MEETING PLAN",exact=False).wait_for()
            page.get_by_role("button",name="Help me make an agenda").click()
            page.get_by_text("30-MINUTE AGENDA",exact=False).wait_for()
            page.screenshot(path=str(screenshot_dir/"coach360-desktop.png"),full_page=True)
            with page.expect_download() as d:
                page.get_by_role("button",name="Download .txt").click()
            download=d.value
            with tempfile.TemporaryDirectory() as td:
                path=pathlib.Path(td)/"transcript.txt";download.save_as(path)
                assert "30-MINUTE AGENDA" in path.read_text(encoding="utf-8")
            page.get_by_role("button",name="Skill practice").click()
            page.get_by_role("button",name="Try a sample").click()
            page.get_by_role("button",name="Start coaching").click()
            page.get_by_text("ROLE-PLAY SCENARIO",exact=False).wait_for()
            page.locator("#reply").fill("I would explain the uncertainty and suggest a next step.")
            page.get_by_role("button",name="Send message").click()
            page.locator(".message.assistant .bubble").last.filter(has_text="REFLECTION CHECKLIST").wait_for()
            page.get_by_role("button",name="Task workflow").click()
            page.get_by_role("button",name="Try a sample").click()
            page.get_by_role("button",name="Start coaching").click()
            page.get_by_text("WORKFLOW PLAN",exact=False).wait_for()
            page.get_by_role("button",name="Review my risks").click()
            page.get_by_text("RISK REVIEW",exact=False).wait_for()
            page.get_by_role("button",name="Create validation criteria").click()
            page.get_by_text("VALIDATION CHECKLIST",exact=False).wait_for()
            page.set_viewport_size({"width":390,"height":844})
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.screenshot(path=str(screenshot_dir/"coach360-mobile.png"),full_page=True)
            page.get_by_role("button",name="New session").click()
            assert page.locator("#startBtn").is_enabled()
            assert page.locator("#liveOption").is_disabled()
            assert not errors,errors
            static=browser.new_page()
            static.goto((pathlib.Path(__file__).resolve().parents[1]/"web/index.html").as_uri())
            static.get_by_role("button",name="Try a sample").click()
            static.get_by_role("button",name="Start coaching").click()
            static.get_by_text("YOUR MEETING PLAN",exact=False).wait_for()
            # Exercise the UI's live integration without a billable API call.
            live=browser.new_page()
            live.route("**/api/status",lambda route:route.fulfill(json={"live":True}))
            live.route("**/api/coach",lambda route:route.fulfill(json={"reply":"Mocked contextual coaching response."}))
            live.goto(url)
            live.wait_for_function("!document.querySelector('#liveOption').disabled")
            live.get_by_role("button",name="Try a sample").click()
            live.locator("#provider").select_option("live")
            live.get_by_role("button",name="Start coaching").click()
            live.get_by_text("Mocked contextual coaching response.",exact=True).wait_for()
            browser.close()
        print("Browser smoke tests passed: three coaching modes, transcript download, responsive viewport, reset, offline demo, and mocked live UI.")
    finally:
        httpd.shutdown();httpd.server_close();thread.join()
if __name__=="__main__":main()
