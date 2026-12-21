"""Local browser checks. Intercept all gift submissions, even if a vault exists."""
from shutil import which
from playwright.sync_api import sync_playwright
import json, subprocess, sys
questions=json.loads(subprocess.check_output(["node_modules/.bin/tsx","-e",'import {questions} from "./shared/paradise";console.log(JSON.stringify(questions))']))
answers={q[0]:q[1] for q in questions}


def check(browser, width):
    p = browser.new_page(viewport={"width": width, "height": 850},
                         is_mobile=width < 900, has_touch=width < 900,
                         reduced_motion="reduce")
    errors = []
    p.on("pageerror", lambda e: errors.append(str(e)))
    requests = []

    def offline(route):
        requests.append(route.request.post_data_json)
        route.fulfill(status=503, body="")

    p.route("**/api/gifts/**", offline)
    p.goto(sys.argv[1], wait_until="domcontentloaded")

    def click(name):
        p.get_by_role("button", name=name, exact=True).first.click()

    for _ in range(3):
        p.locator(".trigger").click()
    p.locator(".cut>button").first.click()
    p.wait_for_function('document.querySelector("audio").currentTime > 0.2')
    p.locator(".choices .accent").click()
    audio = p.locator("audio").first.element_handle()
    start = audio.evaluate("a=>a.currentTime")
    links = p.locator('a[href="/gift-room"]')
    assert links.count() == 3
    links.nth({1280: 0, 768: 1, 390: 2}[width]).click()
    p.wait_for_selector(".gift-world h1")
    assert p.locator(".rail button").count() == 25
    for section, gift in [("Something Sweet", "bear"), ("Made in Nigeria", "garri")]:
        click(section)
        click("Explore gift")
        p.wait_for_selector(f".gift-world[data-room={gift}]")
        click("Gift Room")
        assert p.locator(".rail button[aria-pressed=true]").first.is_visible()
        assert p.locator(".categories [aria-pressed=true]").text_content() == section
    click("Index")
    names=p.locator(".gift-dialog section button").all_text_contents()
    assert len(set(names))==25 and "Ghana Must Go" not in names
    click("Mercedes-AMG GT 63 PRO")
    click("Open doors")
    def earn(retry=False):
        click("Earn this gift")
        while p.locator(".challenge").count():
            buttons=p.locator(".challenge button")
            answer=answers[p.locator('.challenge h3').text_content()]
            if retry:
                buttons.filter(has_not_text=answer).first.click()
                assert 'Try again' in p.locator('.challenge [role=status]').text_content()
                retry=False
            buttons.filter(has_text=answer).first.click()
        click("Personalize gift")
    earn(True)
    p.get_by_label("Virtual ownership name").fill("A friend")
    assert p.get_by_label("License plate").is_editable() is False
    p.get_by_label("Exterior").select_option("Pearl")
    p.get_by_label("Private note for Moyin").fill("Browser test")
    click("Review gift")
    click("Send to Moyin")
    p.wait_for_selector(".gift-dialog [role=alert]")
    click("Retry delivery")
    p.wait_for_selector(".gift-dialog [role=alert]")
    assert requests[0] == requests[1] and len(requests) == 2
    assert requests[0]["finish"] == "Pearl" and requests[0]["plate"] == "MOYIN AMG"
    assert p.locator(".gift-dialog h2").text_content() == "Review"
    assert p.evaluate("document.body.scrollWidth") <= width
    click("Close")
    assert audio.evaluate("a=>a.isConnected && !a.paused && a.currentTime") > start
    click("Gift Room")
    if width==1280:
        for name in names:
            if name.startswith("Mercedes"): continue
            click("Index")
            click(name)
            earn()
            assert p.get_by_label("Virtual ownership name").is_editable()
            click("Close")
            click("Gift Room")
            print(name)
    p.get_by_role("link", name="Portfolio", exact=True).click()
    p.wait_for_selector(".gift-world", state="detached")
    assert audio.evaluate("a=>a.isConnected && !a.paused && a.currentTime") > start
    assert not errors, errors
    p.close()
    print("Passed", width)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"), args=["--disable-webgl"])
    for size in (1280, 768, 390):
        check(browser, size)
    browser.close()
