"""Browser end-to-end suite (Playwright, API mocked at the network layer — no backend needed).
Usage:  pip install playwright && playwright install chromium
        npm run build && npm run preview -- --port 4173 &   then   python3 e2e/run.py
"""
import json, re, sys, datetime
from playwright.sync_api import sync_playwright, expect

import os
BASE = os.environ.get("E2E_BASE", "http://127.0.0.1:4173")  # run `npm run build && npm run preview -- --port 4173` first
NOW = datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat() + "Z"
STUDENT = {"_id":"u1","name":"Asha Verma","email":"asha@example.com","role":"student","onboarded":True,"field":"Technology",
           "profileCompletionScore":70,"skills":[{"name":"React","level":"Intermediate"}],"streak":{"current":3,"longest":5},"targetRole":"Frontend Developer"}
RECRUITER = {**STUDENT,"_id":"r1","name":"Rhea Rao","role":"recruiter","companyName":"Acme"}
ADMIN = {**STUDENT,"_id":"a1","name":"Admin Al","role":"admin"}

state = {"contact_posts":[], "requests_sent":[], "likes":{}, "login_calls":0}

def make_handler(user_for_me):
    def handler(route, request):
        url = request.url; m = request.method
        path = re.sub(r".*/api", "", url.split("?")[0])
        def ok(data=None, **extra): route.fulfill(status=200, content_type="application/json", body=json.dumps({"success":True,"data":data,**extra}))
        def err(status, msg): route.fulfill(status=status, content_type="application/json", body=json.dumps({"success":False,"message":msg}))
        if path == "/auth/login":
            state["login_calls"] += 1
            body = request.post_data_json
            if body.get("password") == "wrong": return err(401, "Invalid credentials.")
            who = {"student@x.com":STUDENT,"rec@x.com":RECRUITER,"admin@x.com":ADMIN}.get(body["email"], STUDENT)
            return route.fulfill(status=200, content_type="application/json", body=json.dumps({"success":True,"token":"tok","data":who}))
        if path == "/auth/me": return ok(user_for_me)
        if path == "/users/stats":
            return ok({"profileScore":70,"totalAssessments":1,"avgScore":80,"roadmapProgress":40,"targetRole":"SDE","streak":{"current":3,"longest":5},
                       "skills":[{"name":"React","level":"Intermediate"}],"recentAssessments":[{"domain":"DSA","score":80,"skillLevel":"Intermediate","completedAt":NOW}]})
        if path == "/notifications" and m == "GET":
            return route.fulfill(status=200, content_type="application/json", body=json.dumps({"success":True,"unreadCount":2,"data":[
                {"_id":"n1","type":"mentor_request","title":"New mentorship request","message":"Ravi wants you as a mentor","read":False,"link":"/network#requests","createdAt":NOW},
                {"_id":"n2","type":"system","title":"Welcome","message":"Glad you're here","read":False,"link":"/dashboard","createdAt":NOW}]}))
        if re.match(r"/notifications/.+/read", path): return ok()
        if path == "/network/mentors": return ok([{"_id":"m1","name":"Ravi Kumar","experienceLevel":"3-5 years","location":"Pune","bio":"Staff engineer","skills":[{"name":"React"}]},
                                                  {"_id":"m2","name":"Neha Singh","experienceLevel":"5-8 years","skills":[{"name":"DSA"}]}])
        if path == "/network/forum" and m == "GET":
            return ok([{"_id":"p1","title":"How to prep for system design?","body":"Any tips?","domain":"Interview","likes":2,"liked":state["likes"].get("p1",False),"replies":[],"authorId":{"name":"Zed"},"createdAt":NOW}])
        if re.match(r"/network/forum/.+/like", path):
            state["likes"]["p1"] = not state["likes"].get("p1", False)
            return ok({"likes":3 if state["likes"]["p1"] else 2,"liked":state["likes"]["p1"]})
        if path == "/network/leaderboard": return ok([{"_id":"u1","name":"Asha Verma","skills":[1],"profileCompletionScore":70,"streak":{"longest":5}}])
        if path == "/network/requests":
            return ok({"incoming":[{"_id":"q1","status":"pending","domain":"React","message":"Please guide me","createdAt":NOW,"studentId":{"_id":"s9","name":"Tara"}}],
                       "sent":state["requests_sent"],"pendingIncoming":1})
        if path == "/network/mentor-request" and m == "POST":
            state["requests_sent"].append({"_id":"q2","status":"pending","domain":"React","createdAt":NOW,"mentorId":{"_id":"m1","name":"Ravi Kumar"}})
            return ok({}, message="sent")
        if path == "/contact" and m == "POST":
            state["contact_posts"].append(request.post_data_json); return route.fulfill(status=201, content_type="application/json", body=json.dumps({"success":True,"message":"ok"}))
        if path == "/admin/contacts": return route.fulfill(status=200, content_type="application/json", body=json.dumps({"success":True,"unread":1,"data":[{"_id":"c1","name":"Visitor","email":"v@x.com","subject":"Feedback","message":"Love the app!","status":"new","createdAt":NOW}]}))
        if path.startswith("/admin"): return ok({"totalUsers":3,"totalStudents":2,"totalRecruiters":1} if "stats" in path else [])
        return ok([])
    return handler

results = []
def check(name, cond, detail=""):
    results.append((name, bool(cond), detail)); print(("PASS " if cond else "FAIL ") + name + (f"  -> {detail}" if (detail and not cond) else ""))

def new_ctx(browser, user=None, dark=False, width=1280, height=800):
    ctx = browser.new_context(viewport={"width":width,"height":height}, color_scheme="dark" if dark else "light")
    if user:
        ctx.add_init_script(f"localStorage.setItem('career-auth', JSON.stringify({{state:{{token:'tok',user:{json.dumps(user)},isAuthenticated:true}},version:0}}))")
    ctx.route(re.compile(r"fonts\.(googleapis|gstatic)\.com"), lambda r: r.abort())
    ctx.route(re.compile(r"/api/"), make_handler(user))
    return ctx

with sync_playwright() as p:
    browser = p.chromium.launch()
    console_errors = []

    # ── 1. Public pages & links ────────────────────────────────────
    ctx = new_ctx(browser); pg = ctx.new_page()
    pg.on("pageerror", lambda e: console_errors.append(("pageerror", str(e))))
    pg.on("console", lambda m: console_errors.append(("console", m.text)) if m.type == "error" and "Failed to load resource" not in m.text else None)
    pg.goto(BASE); pg.wait_for_selector("h1")
    fw = pg.evaluate("parseInt(getComputedStyle(document.querySelector('h1')).fontWeight)")
    check("heading font-weight applies (>=700) — was 400 before fix", fw >= 700, f"got {fw}")
    pg.screenshot(path="e2e/shots/landing-light.png")

    pages = [("Features","/#features",None),("About","/about","About"),("Docs","/docs","Docs"),("Contact","/contact","Contact")]
    for label, href, _ in pages:
        pg.goto(BASE); pg.wait_for_selector("h1")
        pg.locator("header nav a", has_text=label).first.click()
        pg.wait_for_timeout(600)
        if label == "Features":
            check("navbar 'Features' scrolls to section", pg.evaluate("document.getElementById('features').getBoundingClientRect().top < 200"))
        else:
            check(f"navbar '{label}' → {href}", pg.url.endswith(href) and pg.locator("h1").count() >= 1 and "not found" not in pg.inner_text("body").lower()[:400])
    # anchors from another page
    pg.goto(BASE + "/about"); pg.wait_for_selector("h1")
    pg.locator("header nav a", has_text="How it works").first.click(); pg.wait_for_timeout(900)
    check("'How it works' from /about returns to landing section", pg.url.endswith("/#how-it-works") and pg.evaluate("document.getElementById('how-it-works').getBoundingClientRect().top < 200"))

    for label, href, h1 in [("Documentation","/docs","Learn how"),("API Docs","/api-docs","API reference"),("About us","/about","Career guidance"),
                            ("Contact","/contact","hear from you"),("Privacy","/privacy","Privacy Policy"),("Terms","/terms","Terms of Service")]:
        pg.goto(BASE); pg.wait_for_selector("footer")
        pg.locator("footer a", has_text=re.compile(f"^{label}$")).first.click(); pg.wait_for_timeout(500)
        check(f"footer '{label}' → {href}", pg.url.endswith(href) and h1.lower() in pg.locator("h1").first.inner_text().lower())
    for label, href in [("Mentor Network","/network"),("Forums","/network#forum"),("Leaderboard","/network#leaderboard")]:
        pg.goto(BASE); pg.wait_for_selector("footer")
        pg.locator("footer a", has_text=re.compile(f"^{label}$")).first.click(); pg.wait_for_timeout(500)
        check(f"footer '{label}' routes (to login when signed out)", "/login" in pg.url)
    pg.goto(BASE + "/privacy"); pg.screenshot(path="e2e/shots/privacy-light.png")
    pg.goto(BASE + "/api-docs"); pg.wait_for_selector("h1"); pg.fill("input[aria-label='Filter endpoints']", "admin")
    check("API docs filter works", 0 < pg.locator("code").count() < 60)
    pg.goto(BASE + "/does-not-exist"); pg.wait_for_selector("text=404", timeout=5000); check("unknown URL → 404 page", True)

    # ── 2. Contact form ────────────────────────────────────────────
    pg.goto(BASE + "/contact"); pg.wait_for_selector("form")
    pg.click("button[type=submit]"); check("contact: empty submit shows validation", pg.locator("text=Please enter your name").count() == 1 and len(state["contact_posts"]) == 0)
    pg.fill("#c-name","Visitor"); pg.fill("#c-email","v@x.com"); pg.fill("#c-msg","Hello, this is a test message."); pg.click("button[type=submit]")
    pg.wait_for_selector("text=Message sent!")
    check("contact: valid submit posts to API & shows success", len(state["contact_posts"]) == 1 and state["contact_posts"][0]["email"] == "v@x.com")
    ctx.close()

    # ── 3. Auth: wrong password must NOT reload / lose the error ───
    ctx = new_ctx(browser); pg = ctx.new_page()
    pg.goto(BASE + "/login"); pg.wait_for_selector("form")
    check("login screen has no public navbar/footer", pg.locator("header").count() == 0 and pg.locator("footer").count() == 0)
    pg.evaluate("window.__noReload = true")
    pg.fill("input[type=email]","student@x.com"); pg.fill("input[type=password]","wrong"); pg.click("button[type=submit]")
    pg.wait_for_selector("text=Invalid credentials", timeout=4000)
    check("wrong password: error toast shown", True)
    check("wrong password: page NOT hard-reloaded (state survives)", pg.evaluate("window.__noReload === true") and pg.input_value("input[type=email]") == "student@x.com")
    pg.screenshot(path="e2e/shots/login-light.png")
    # success
    pg.fill("input[type=password]","right"); pg.click("button[type=submit]"); pg.wait_for_url("**/dashboard", timeout=5000)
    check("student login → /dashboard", True)
    ctx.close()

    # ── 4. Signed-in student shell ─────────────────────────────────
    ctx = new_ctx(browser, STUDENT); pg = ctx.new_page()
    pg.on("pageerror", lambda e: console_errors.append(("pageerror", str(e))))
    pg.goto(BASE + "/dashboard"); pg.wait_for_selector("aside nav")
    check("sidebar has Network link", pg.locator("aside nav a", has_text="Network").count() >= 1)
    pg.wait_for_selector("button[aria-label^='Notifications, 2 unread']", timeout=4000)
    check("bell shows real unread count (2)", True)
    pg.screenshot(path="e2e/shots/dashboard-light.png")
    pg.click("button[aria-label^='Notifications']"); pg.wait_for_selector("text=New mentorship request")
    pg.screenshot(path="e2e/shots/bell-open.png")
    pg.click("text=New mentorship request"); pg.wait_for_timeout(500)
    check("clicking notification deep-links to /network#requests", "/network" in pg.url and pg.locator("[role=tab][aria-selected=true]", has_text="Requests").count() == 1)
    check("Requests tab shows incoming request with Accept", pg.locator("button", has_text="Accept").count() == 1)
    # search
    pg.keyboard.press("Control+k"); pg.keyboard.type("jobs"); pg.keyboard.press("Enter"); pg.wait_for_timeout(500)
    check("Ctrl+K search → Enter navigates to /jobs", pg.url.endswith("/jobs"))
    # network tabs + hash
    pg.goto(BASE + "/network#forum"); pg.wait_for_selector("[role=tab]")
    check("/network#forum opens Forum tab", pg.locator("[role=tab][aria-selected=true]", has_text="Forum").count() == 1)
    pg.click("[aria-pressed]"); pg.wait_for_timeout(300)
    check("forum like toggles to liked (3)", pg.locator("[aria-pressed=true]", has_text="3").count() == 1)
    pg.click("[aria-pressed]"); pg.wait_for_timeout(300)
    check("forum like toggles back (2) — was add-only before", pg.locator("[aria-pressed=false]", has_text="2").count() == 1)
    pg.goto(BASE + "/network#leaderboard"); pg.wait_for_selector("text=Top students"); check("/network#leaderboard opens Leaderboard", True)
    pg.goto(BASE + "/network"); pg.wait_for_selector("text=Ravi Kumar")
    pg.locator("button", has_text="Request mentorship").first.click(); pg.fill("textarea","Please guide me in React"); pg.click("button:has-text('Send request')")
    pg.wait_for_selector("text=Request pending", timeout=4000); check("mentor request → card flips to 'Request pending'", True)
    pg.screenshot(path="e2e/shots/network-light.png")
    pg.goto(BASE + "/notifications"); pg.wait_for_selector("h1"); check("/notifications page renders list", pg.locator("text=Welcome").count() >= 1)
    check("student cannot open /admin → redirected home", (pg.goto(BASE + "/admin") and False) or (pg.wait_for_timeout(600) is None and "/dashboard" in pg.url))
    # mobile drawer
    pg.set_viewport_size({"width":390,"height":800}); pg.goto(BASE + "/dashboard"); pg.wait_for_selector("button[aria-label='Open menu']")
    pg.click("button[aria-label='Open menu']"); pg.wait_for_selector("aside:visible >> text=Mock Interview"); pg.screenshot(path="e2e/shots/mobile-drawer.png"); check("mobile drawer opens with nav", True)
    ctx.close()

    # ── 5. Dark mode ───────────────────────────────────────────────
    ctx = new_ctx(browser, STUDENT, dark=True); pg = ctx.new_page()
    pg.goto(BASE + "/dashboard"); pg.wait_for_selector("aside nav")
    check("dark: follows OS preference by default", pg.evaluate("document.documentElement.classList.contains('dark')"))
    pg.screenshot(path="e2e/shots/dashboard-dark.png")
    pg.goto(BASE + "/network"); pg.wait_for_selector("text=Ravi Kumar"); pg.screenshot(path="e2e/shots/network-dark.png")
    ctx.close()
    ctx = new_ctx(browser, dark=True); pg = ctx.new_page(); pg.goto(BASE); pg.wait_for_selector("h1"); pg.screenshot(path="e2e/shots/landing-dark.png"); ctx.close()

    # ── 6. Roles ───────────────────────────────────────────────────
    ctx = new_ctx(browser, RECRUITER); pg = ctx.new_page(); pg.goto(BASE + "/dashboard"); pg.wait_for_timeout(1000)
    check("recruiter hitting /dashboard → /recruiter (not a 403 dead end)", pg.url.endswith("/recruiter"))
    pg.goto(BASE + "/notifications"); pg.wait_for_selector("h1"); check("recruiter can open /notifications in recruiter layout", pg.locator("text=Recruiter Portal").count() >= 1)
    pg.goto(BASE); pg.wait_for_selector("header"); check("navbar CTA for recruiter goes to /recruiter", pg.locator("header a[href='/recruiter']").count() == 1)
    ctx.close()
    ctx = new_ctx(browser, ADMIN); pg = ctx.new_page(); pg.goto(BASE + "/admin"); pg.wait_for_selector("text=Messages", timeout=5000)
    pg.click("button:has-text('Messages')"); pg.wait_for_selector("text=Love the app!"); check("admin Messages tab lists contact submissions", True)
    pg.screenshot(path="e2e/shots/admin-messages.png"); ctx.close()

    browser.close()

fails = [r for r in results if not r[1]]
print(f"\n{len(results)-len(fails)}/{len(results)} passed")
real_errs = [e for e in console_errors if "net::ERR" not in e[1]]
print("page/console errors:", real_errs[:8] if real_errs else "none")
sys.exit(1 if fails else 0)
