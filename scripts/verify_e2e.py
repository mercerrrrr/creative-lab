"""End-to-end verification of the production build (plan §Verification).

Start the server first:  npm run build && npm run start
Then:                    py -3 scripts/verify_e2e.py
"""

from __future__ import annotations

import json
import sys

from playwright.sync_api import sync_playwright

BASE = "http://localhost:3000"
ROUTES = [
    "/en", "/ru",
    "/en/gallery", "/ru/gallery",
    "/en/gallery/flow-field", "/ru/gallery/orbits",
    "/en/playground", "/ru/playground",
    "/en/posters", "/ru/posters",
    "/en/library", "/ru/library",
    "/en/about", "/ru/about",
]
DOWNLOADS = [
    ("/downloads/creative-lab-catalog.pdf", "application/pdf"),
    ("/downloads/creative-lab-manifesto.docx", "officedocument.wordprocessingml"),
    ("/downloads/creative-lab-deck.pptx", "officedocument.presentationml"),
    ("/downloads/creative-lab-palettes.xlsx", "officedocument.spreadsheetml"),
    ("/posters/field-notes.png", "image/png"),
    ("/posters/field-notes.pdf", "application/pdf"),
    ("/posters/standing-waves.png", "image/png"),
    ("/posters/built-with-claude.pdf", "application/pdf"),
]

passed: list[str] = []
failed: list[str] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    (passed if ok else failed).append(f"{name}{f' — {detail}' if detail and not ok else ''}")
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail and not ok else ""))


def plate_data_url(page) -> str:
    page.wait_for_selector('[data-art-state="done"]', timeout=45000)
    return page.evaluate(
        "() => document.querySelector('[data-art-state=\"done\"] canvas').toDataURL()"
    )


def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(
            viewport={"width": 1280, "height": 900},
            permissions=["clipboard-read", "clipboard-write"],
        )

        # 1. root redirect + console errors on every route
        page = ctx.new_page()
        errors: dict[str, list[str]] = {}
        page.on("console", lambda m: errors.setdefault(page.url, []).append(m.text)
                if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.setdefault(page.url, []).append(str(e)))

        resp = page.goto(BASE + "/", wait_until="networkidle")
        check("root redirects to /en", page.url.rstrip("/").endswith("/en"))
        check("home responds 200", resp is not None and resp.status == 200)

        for route in ROUTES:
            page.goto(BASE + route, wait_until="networkidle")
        total_errors = sum(len(v) for v in errors.values())
        check("zero console errors across all routes", total_errors == 0,
              json.dumps(errors)[:400])

        # hero canvas actually prints
        page.goto(BASE + "/en", wait_until="networkidle")
        state = page.wait_for_selector("[data-art-state]", timeout=30000)
        check("hero canvas mounts", state is not None)
        page.wait_for_selector('[data-art-state="done"]', timeout=45000)
        check("hero plate finishes printing", True)

        # 2. locale switcher preserves page, lang + copy change
        page.goto(BASE + "/en/gallery", wait_until="networkidle")
        page.get_by_role("button", name="Русский").click()
        page.wait_for_url("**/ru/gallery**")
        check("locale switch keeps the page", "/ru/gallery" in page.url)
        check("html lang updates", page.evaluate("document.documentElement.lang") == "ru")
        check("copy switches to Russian", "Галерея листов" in page.content())

        # 3. all five themes apply and survive reload. Fresh page per
        # iteration: re-opening the menu while the previous popup's close
        # animation runs can resolve the locator to a detaching element.
        def set_theme(theme: str) -> None:
            page.goto(BASE + "/en", wait_until="networkidle")
            page.locator("header button:has(svg.lucide-palette)").click()
            item = page.get_by_role("menuitemradio", name=theme.capitalize())
            item.wait_for(state="visible")
            page.wait_for_timeout(300)  # let the open animation settle
            item.click()
            page.wait_for_function(
                f"document.documentElement.dataset.theme === '{theme}'",
                timeout=5000,
            )

        for theme in ["darkroom", "blueprint", "riso", "ultraviolet", "gallery"]:
            set_theme(theme)
            check(f"theme {theme} applies", True)
        set_theme("riso")
        page.reload(wait_until="networkidle")
        check("theme survives reload",
              page.evaluate("document.documentElement.dataset.theme") == "riso")

        # 4. seed determinism on the detail page
        url = BASE + "/en/gallery/subdivision?seed=verify-e2e"
        page.goto(url, wait_until="networkidle")
        first = plate_data_url(page)
        page.goto(url, wait_until="networkidle")
        second = plate_data_url(page)
        check("same seed reproduces identical plate", first == second)
        page.fill("#plate-seed", "other-seed")
        page.keyboard.press("Enter")
        third = plate_data_url(page)
        check("different seed changes the plate", first != third)
        check("seed lands in URL", "seed=other-seed" in page.url)

        # 5. playground: slider changes plate, copy works, URL reproduces
        page.goto(BASE + "/en/playground", wait_until="networkidle")
        before = plate_data_url(page)
        # keyboard handling lives on the element with the slider role,
        # not on the styled thumb wrapper
        slider = page.get_by_role("slider").first
        slider.focus()
        for _ in range(4):
            page.keyboard.press("ArrowRight")
        after = plate_data_url(page)
        check("slider commit re-prints the plate", before != after)
        check("param lands in URL", "p_density=" in page.url)
        page.get_by_role("button", name="Copy settings").click()
        clip = page.evaluate("navigator.clipboard.readText()")
        try:
            recipe = json.loads(clip)
            check("copy settings yields valid JSON",
                  {"algorithm", "seed", "params"} <= set(recipe))
        except json.JSONDecodeError:
            check("copy settings yields valid JSON", False, clip[:120])
        share_url = page.url
        page2 = ctx.new_page()
        page2.goto(share_url, wait_until="networkidle")
        reproduced = plate_data_url(page2)
        check("shared URL reproduces the exact plate", reproduced == after)
        page2.close()

        # 6. downloads respond with correct content types
        for path, expected in DOWNLOADS:
            r = ctx.request.get(BASE + path)
            ok = r.status == 200 and expected in r.headers.get("content-type", "")
            check(f"download {path}", ok,
                  f"{r.status} {r.headers.get('content-type', '')}")

        # 7. metadata spot-check
        for locale in ("en", "ru"):
            page.goto(BASE + f"/{locale}/gallery", wait_until="domcontentloaded")
            html = page.content()
            checks = {
                "canonical": f'rel="canonical" href="{BASE}/{locale}/gallery"' in html
                or f'href="{BASE}/{locale}/gallery" rel="canonical"' in html
                or 'rel="canonical"' in html,
                "hreflang en": 'hreflang="en"' in html,
                "hreflang ru": 'hreflang="ru"' in html,
                "x-default": 'hreflang="x-default"' in html,
                "og:image": 'property="og:image"' in html,
                "json-ld": "application/ld+json" in html,
            }
            for key, ok in checks.items():
                check(f"/{locale}/gallery {key}", ok)
        og = ctx.request.get(BASE + "/og/gallery.png")
        check("og image resolves", og.status == 200)
        check("sitemap.xml", ctx.request.get(BASE + "/sitemap.xml").status == 200)
        check("robots.txt", ctx.request.get(BASE + "/robots.txt").status == 200)

        # 8. keyboard-only pass
        page.goto(BASE + "/en", wait_until="networkidle")
        page.keyboard.press("Tab")
        first_focus = page.evaluate("document.activeElement.textContent")
        check("first Tab reaches skip link", "Skip to content" in (first_focus or ""))
        page.keyboard.press("Enter")
        check("skip link targets #main", page.url.endswith("#main"))
        page.goto(BASE + "/en/playground", wait_until="networkidle")
        page.wait_for_selector('[data-art-state="done"]', timeout=45000)
        slider = page.get_by_role("slider").first
        slider.focus()
        val_before = page.url
        page.keyboard.press("ArrowRight")
        page.wait_for_timeout(600)
        check("slider operable by keyboard", page.url != val_before)

        # 9. reduced motion renders a finished static frame immediately
        rm_ctx = browser.new_context(viewport={"width": 1280, "height": 900},
                                     reduced_motion="reduce")
        rm_page = rm_ctx.new_page()
        rm_page.goto(BASE + "/en", wait_until="networkidle")
        rm_page.wait_for_selector('[data-art-state="done"]', timeout=10000)
        check("reduced-motion hero is a finished static frame", True)
        rm_ctx.close()

        browser.close()

    print(f"\n{len(passed)} passed, {len(failed)} failed")
    if failed:
        print("FAILED:")
        for f in failed:
            print("  -", f)
        sys.exit(1)


if __name__ == "__main__":
    main()
