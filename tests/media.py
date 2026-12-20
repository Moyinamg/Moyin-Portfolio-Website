"""Optional Chromium regression with Python Playwright and a running Vite preview.

Run python tests/media.py http://127.0.0.1:4173/ with chromium on PATH.
No external catalog, account, or production credentials are needed.
"""
from shutil import which
import sys

from playwright.sync_api import sync_playwright


def check(browser, width):
    page = browser.new_page(
        viewport={"width": width, "height": 800},
        is_mobile=width < 1000, has_touch=width < 1000, reduced_motion="reduce",
    )
    page.goto(sys.argv[1], wait_until="domcontentloaded")
    for _ in range(3):
        page.locator(".trigger").click()
    page.locator(".cut>button").first.click()
    page.wait_for_function('document.querySelector("audio").currentTime > 0.2')
    page.locator(".choices .accent").click()
    page.get_by_test_id("button-view-work").click()
    song = page.locator("audio")
    videos = page.locator("video")
    assert videos.count() == 7
    assert song.evaluate("a => !a.paused && a.webkitAudioDecodedByteCount > 0")

    for index, video in enumerate(videos.all()):
        video.evaluate("v => v.play()")
        page.wait_for_function("""i => {
          const v = document.querySelectorAll('video')[i];
          return v.currentTime > .08 && v.webkitAudioDecodedByteCount > 0 &&
            navigator.mediaSession.metadata?.title === v.dataset.mediaTitle;
        }""", arg=index)
        assert song.evaluate("a => a.paused")
        position = song.evaluate("a => a.currentTime")
        if index == 6:
            video.evaluate("v => v.currentTime = v.duration - .3")
            page.wait_for_function("document.querySelectorAll('video')[6].ended")
        else:
            video.evaluate("v => v.pause()")
        page.wait_for_function("!document.querySelector('audio').paused")
        assert position <= song.evaluate("a => a.currentTime") < position + 1

    videos.first.evaluate("v => v.play()")
    videos.nth(1).evaluate("v => v.play()")
    # Wait beyond the handoff grace period to catch unexpected resume.
    page.wait_for_timeout(350)
    assert videos.first.evaluate("v => v.paused")
    assert song.evaluate("a => a.paused")
    page.get_by_role("button", name="Cancel resume", exact=True).first.click()
    videos.nth(1).evaluate("v => v.pause()")
    page.wait_for_timeout(350)
    assert song.evaluate("a => a.paused")
    page.close()
    print("Passed", width)


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=which("chromium"))
        for size in (1280, 768, 390):
            check(browser, size)
        browser.close()
