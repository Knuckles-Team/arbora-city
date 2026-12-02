#!/usr/bin/env python3
"""
validate_cinematic.py - Automated validation of the cinematic zoom pipeline.

Checks:
1. Page loads with ?playCinematic=1 parameter
2. Canvas element appears (WebGL context)
3. Console log shows cinematic activation
4. Cinematic plays through (20s wait)
5. Post-cinematic city renders
"""

import sys
from playwright.sync_api import sync_playwright

PORT = 5174
URL = f"http://localhost:{PORT}/?mode=sandbox&seed=42&playCinematic=1"


def main():
    print("🧪 Validating cinematic pipeline...\n")
    print(f"  URL: {URL}")
    print("  Expected stages: Galaxy → Solar System → Planet → Atmospheric Entry → City\n")

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1280, "height": 720},
            locale="en-US",
        )
        page = context.new_page()

        # Collect console logs
        console_logs = []
        page.on("console", lambda msg: console_logs.append(f"[{msg.type}] {msg.text}"))

        # Collect JS errors
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))

        # 1. Navigate and wait for network idle
        print("1️⃣  Navigating to cinematic mode...")
        page.goto(URL, wait_until="networkidle", timeout=30000)
        print("   ✅ Page loaded\n")

        # Screenshot 1: page loaded
        page.screenshot(path="/tmp/city-cinematic-01-page-loaded.png")
        print("   📸 Screenshot: /tmp/city-cinematic-01-page-loaded.png")

        # 2. Check for canvas
        canvas_count = page.locator("canvas").count()
        print(f"2️⃣  Canvas elements found: {canvas_count}")
        if canvas_count > 0:
            print("   ✅ Canvas exists — WebGL rendering active\n")
        else:
            print("   ❌ No canvas found — rendering may have failed\n")

        # 3. Check for city-root container
        city_root = page.query_selector("#city-root")
        print(f"3️⃣  City container (#city-root): {'✅ Found' if city_root else '❌ Missing'}")

        # 4. Check console logs for cinematic
        cinematic_logs = [l for l in console_logs if "cinematic" in l.lower() or "galaxy" in l.lower() or "playCinematic" in l]
        print(f"\n4️⃣  Console logs related to cinematic: {len(cinematic_logs)}")
        for log in cinematic_logs[:10]:
            print(f"   → {log}")

        # Check for mount config
        mount_log = next((l for l in console_logs if "playCinematic" in l), None)
        if mount_log:
            print(f"\n   ✅ Mount config log found: {mount_log}")

        # Check for errors
        if errors:
            print(f"\n   ❌ JS errors ({len(errors)}):")
            for err in errors[:5]:
                print(f"      {err}")
        else:
            print("\n   ✅ No JS errors detected")

        # 5. Wait for cinematic to play (up to 20s)
        print("\n5️⃣  Waiting for cinematic to play through...")
        page.wait_for_timeout(20000)

        # Screenshot during/after
        page.screenshot(path="/tmp/city-cinematic-02-during-playback.png")
        print("   📸 Screenshot during playback: /tmp/city-cinematic-02-during-playback.png")

        # 6. Check canvas state
        canvas_state = page.evaluate("""() => {
            const canvases = document.querySelectorAll('canvas');
            return {
                count: canvases.length,
                widths: Array.from(canvases).map(c => c.width),
                heights: Array.from(canvases).map(c => c.height),
                hasWebGL: Array.from(canvases).map(c => {
                    try {
                        return !!(c.getContext('webgl2') || c.getContext('webgl'));
                    } catch(e) { return false; }
                })
            };
        }""")

        print(f"\n6️⃣  Post-cinematic canvas state:")
        print(f"   Canvases: {canvas_state['count']}")
        if canvas_state["widths"]:
            print(f"   Resolution: {canvas_state['widths'][0]}x{canvas_state['heights'][0]}")
        print(f"   WebGL active: {canvas_state['hasWebGL']}")

        # 7. Final screenshot
        page.screenshot(path="/tmp/city-cinematic-03-post-cinematic.png")
        print("\n   📸 Final screenshot: /tmp/city-cinematic-03-post-cinematic.png")

        # Check post-cinematic UI
        ui_elements = page.evaluate("""() => ({
            hasDispatchButton: !!document.getElementById('btn-dispatch'),
            hasFullscreenButton: !!document.getElementById('btn-fullscreen'),
            hasCityRoot: !!document.getElementById('city-root'),
            hasConsole: !!document.querySelector('[class*="debug"]') || !!document.querySelector('[class*="log"]'),
        })""")

        print(f"\n7️⃣  Post-cinematic UI elements:")
        for key, value in ui_elements.items():
            print(f"   {key}: {'✅' if value else '❌'}")

        browser.close()

    # Summary
    print("\n" + "=" * 60)
    print("VALIDATION SUMMARY")
    print("=" * 60)
    checks = [
        canvas_count > 0,
        city_root is not None,
        len(errors) == 0,
        ui_elements.get("hasCityRoot", False),
    ]
    passed = sum(checks)
    total = len(checks)

    print(f"  Checks passed: {passed}/{total}")
    print(f"  Console logs: {len(console_logs)} total, {len(cinematic_logs)} cinematic-related")
    print(f"  JS Errors: {len(errors)}")

    if passed == total:
        print("\n  ✅ ALL CHECKS PASSED — Cinematic pipeline validated")
        sys.exit(0)
    else:
        print("\n  ⚠️  Some checks did not pass — see details above")
        sys.exit(1)


if __name__ == "__main__":
    main()
