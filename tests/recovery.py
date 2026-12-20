"""Live Apple preview smoke test. Run python tests/recovery.py <Vite URL> <width>."""
from shutil import which
import sys
from playwright.sync_api import sync_playwright


def check(browser, url, width):
    p = browser.new_page(viewport={"width": width, "height": 800},
                         reduced_motion="reduce", is_mobile=width < 900,
                         has_touch=width < 900)
    p.goto(url, wait_until="domcontentloaded")
    for _ in range(3):
        p.locator(".trigger").click()
    p.get_by_text("Worldwide", exact=True).click()
    p.locator(".shelf button").filter(has_text="Songs").click()
    p.fill("input[type=search]", "Davido Fall")
    p.locator(".catalog-title").filter(has_text="Fall").first.click()
    player = p.locator('.provider-player iframe[title^="Apple Music"]')
    source = player.get_attribute("src")
    print(width, player.get_attribute("title"))

    def start():
        frame = player.element_handle().content_frame()
        frame.get_by_role("button", name="Play", exact=True).first.click()
        frame.wait_for_function("""Array.from(document.querySelectorAll('audio,video'))
            .some(a=>a.currentTime>.2 && !a.paused && a.webkitAudioDecodedByteCount>0)""")
        return frame

    start()
    p.get_by_text("Enter portfolio", exact=True).first.click()
    p.get_by_test_id("button-view-work").wait_for()
    panel = p.locator(".dock.recovery")
    videos = p.locator("video")
    for i, index in enumerate([0, 0, 1, 2, 0, 3, 4]):
        video = videos.nth(index)
        video.evaluate("v=>v.play()")
        player.wait_for(state="detached")
        if i == 2:
            video.evaluate("v=>v.pause()")
            video = videos.nth(5)
            video.evaluate("v=>v.play()")
            p.wait_for_timeout(800)
            assert not panel.count() and not player.count()
        if i == 3:
            video.evaluate("v=>v.currentTime=v.duration-.3")
        elif i == 6:
            video.evaluate("v=>v.remove()")
        else:
            video.evaluate("v=>v.pause()")
        panel.wait_for()
        assert player.count() == 1 and player.get_attribute("src") == source
        assert panel.evaluate("e=>e.scrollWidth<=e.clientWidth")
        if i == 5:
            panel.get_by_text("Dismiss", exact=True).click()
        else:
            frame = start()
            clock = "document.querySelector('audio,video').currentTime"
            before = frame.evaluate(clock)
            panel.get_by_text("Minimize", exact=True).click()
            frame.wait_for_function("t=>" + clock + ">t+.5", arg=before, polling=200)
            print("Cycle", i+1, "seconds before/after", before, frame.evaluate(clock))
        p.wait_for_timeout(680)
        assert not panel.count()
    print("PASS", width, "dismissal and subsequent recovery")
    p.close()


if __name__ == "__main__":
    with sync_playwright() as w:
        browser = w.chromium.launch(executable_path=which("chromium"))
        check(browser, sys.argv[1], int(sys.argv[2]))
        browser.close()
